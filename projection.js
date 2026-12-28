import {sample} from './assets.js'
// Image-based rendering over the true polygonal scene. A source can only
// contribute to surfaces it could see from its registered centre of projection.
import {T} from './kit.js'
const SLOTS=7
const slots=Array.from({length:SLOTS},(_,i)=>i)
const forward=new T.Vector3(0,0,-1),right=new T.Vector3(1,0,0)
export function sourceUniforms(){
 const uniforms={observed:{value:0},lightField:{value:null},surfaceWeight:{value:0},focusRatio:{value:new T.Vector2(.77745,.44007)}}
 for(const n of slots){
   uniforms['sample'+n]={value:null}
   uniforms['pose'+n]={value:new T.Matrix3()}
   uniforms['origin'+n]={value:new T.Vector4()}
 }
 return uniforms
}
export const projectShader=`
uniform float observed;
uniform vec2 focusRatio;
uniform sampler2D lightField;
uniform float surfaceWeight;
`+slots.map(i=>`uniform sampler2D sample${i};
uniform mat3 pose${i};
uniform vec4 origin${i};
`).join('')+`
void gather(sampler2D tex, mat3 cam, vec4 src, vec3 p, vec3 N, vec3 eye, inout vec4 sum, inout float best){
 if(src.w<=0.)return;
 vec3 delta=p-src.xyz;
 vec3 pcam=cam*delta;
 if(pcam.z<=.08)return;
 vec2 q=pcam.xy*focusRatio/pcam.z+.5;
 vec2 margin=min(q,1.-q);
 if(min(margin.x,margin.y)<.003)return;
 vec3 from=-normalize(delta);
 float cosN=dot(N,from);
 if(cosN<=.043)return;
 float angle=length(eye-from);
 if(angle>1.05)return;
 float edge=smoothstep(.014,.134,margin.x)*smoothstep(.014,.112,margin.y);
 // Source images have been de-warped. The opaque mask is additionally faded
 // along the top-left recording overlay to avoid sampling compression fringes.
 edge*=smoothstep(.025,.155,max(q.x-.615,q.y-.287));
 vec4 reference=texture2D(tex,q);
 float error=abs(128.+26.*log2(pcam.z)-255.*reference.w);
 float visible=1.-smoothstep(.65,1.7+.016/pcam.z,error);
 if(visible<=0.)return;
 vec3 relocation=src.xyz-cameraPosition;
 float dist2=dot(relocation,relocation);
 float coherence=1./(1.+.96*dist2+5.2*angle*angle);
 float quality=visible*edge*smoothstep(.04,.32,cosN)*src.w;
 float conf=quality*coherence;
 // Penalise parallax and grazing angles. The weights are continuous in 3D,
 // including when turning around and looking back at the same surface.
 float weight=conf*conf*(.23+.77*cosN)*(.3+.7*edge);
 sum+=vec4(reference.rgb,1.)*weight;
 best=max(best,conf);
}
vec3 reproject(vec3 model, vec3 p, vec3 n, vec3 eye, int style){
 if(observed<.01)return model;
 // Keep the cleared entrance wall free of colour transferred from old posters.
 if(abs(p.x+.665)<.003 && n.x>.99 && p.z> -6.445)return model;
 vec4 accum=vec4(0.);float best=0.;
`+slots.map(i=>` gather(sample${i},pose${i},origin${i},p,n,eye,accum,best);\n`).join('')+`
 vec3 steady=vec3(.0);
 if(vAtlas.x>0.&&surfaceWeight>.0){
   steady=(texture2D(lightField,vAtlas).rgb-.50196)*.69863*surfaceWeight;
   if(style==17||style==1)steady*=.74;
 }
 vec3 shift=accum.w<.0001?vec3(0.):(accum.rgb/accum.w-.50196)*.69863;
 float influence=smoothstep(.006,.33,best)*(.51+.45*best);
 if(style==9||style==10||style==15)influence*=.24;
 if(style==1)shift*=.72;
 vec3 base=max(model,vec3(.0001));
 vec3 encoded=max(pow(base,vec3(1./2.4))*1.055-.055,vec3(.0));
 vec3 delta=mix(steady,shift,influence);
 vec3 outColor=clamp(encoded+delta*observed,vec3(.024),vec3(1.));
 return pow((outColor+.055)/1.055,vec3(2.4));
}
`
export async function getTrack(config){
 if(!config.projection)return null
 const data=await fetch('./poses.json').then(r=>r.json())
 const poses=data.samples.map(a=>{
    const q=new T.Quaternion(...a.slice(4,8)).normalize()
    const rot=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(q))
    const transform=new T.Matrix3().set(1,0,0,0,-1,0,0,0,-1).multiply(rot.transpose())
    const pos=new T.Vector3(...a.slice(1,4))
    return {n:a[0],time:a[0]/data.fps,pos,q,transform,available:!!a[8],look:forward.clone().applyQuaternion(q)}
 })
 const samples=poses.filter(p=>p.available),tmp=new T.Vector3()
 function at(t){
    let i=poses.findIndex(p=>p.time>=t)
    if(i<=0)return i<0?poses.at(-1):poses[0]
    const a=poses[i-1],b=poses[i],f=T.MathUtils.clamp((t-a.time)/(b.time-a.time),0,1)
    return {pos:a.pos.clone().lerp(b.pos,f),q:a.q.clone().slerp(b.q,f),time:t}
 }
 function closest(position,look,available=false){
   let best=-Infinity,result
   for(const p of available?samples:poses){
     const d=p.pos.distanceToSquared(position)
     const a=1.-p.look.dot(look)
     const score=-d-2.24*a
     if(score>best){best=score;result=p}
   }
   return result
 }
 return {poses,samples,at,closest,key:data.key,focus:data.focus,fps:data.fps,observed:config.lighting.includes('c0000.webp')}
}
export function projector(track,shared,refresh){
 if(!track)return null
 const cache=new Map(),current=new Set()
 const small=matchMedia('(pointer:coarse)').matches || innerWidth<640
 const limit=small?13:25
 let sequence=0,enabled=true,view=[],requests=[],strength=1,previous=0
 shared.focusRatio.value.set(track.focus/720,track.focus/1272)
 const blank=new T.DataTexture(new Uint8Array(4),1,1)
 blank.needsUpdate=true
 const nvec=new T.Vector3(),rvec=new T.Vector3()
 const lastPosition=new T.Vector3(),lastDirection=new T.Vector3()
 function remove(c){
   if(c.t){c.t.dispose();c.t.image?.close?.()}
   cache.delete(c.p.n)
 }
 async function request(c){
  try{
   const image=await sample('c'+String(c.p.n).padStart(4,'0')+'.webp')
   const opts={premultiplyAlpha:'none',colorSpaceConversion:'none'}
   
   const b=await createImageBitmap(image,opts)
   if(cache.get(c.p.n)!==c){b.close();return}
   const t=new T.Texture(b)
   t.colorSpace=T.NoColorSpace;t.flipY=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter
   t.generateMipmaps=false;t.needsUpdate=true;c.t=t
   if(current.has(c.p.n))refresh()
  }catch{c.failed=true}
 }
 function prepare(p){
   let c=cache.get(p.n)
   if(!c){c={p,t:null};cache.set(p.n,c);c.promise=request(c)}
   c.last=sequence
   return c
 }
 function update(camera,immediate=false){
   sequence++
   if(!enabled){shared.observed.value=0;return}
   shared.observed.value=strength
   const C=camera.position,N=camera.getWorldDirection(nvec),R=rvec.copy(right).applyQuaternion(camera.quaternion)
   // Pick a set that covers the whole horizontal field, including the side
   // views revealed by a landscape browser around a portrait recording.
   const span=Math.min(1.35,Math.tan(camera.fov*Math.PI/360)*camera.aspect/camera.zoom)
   const ranked=[],chosen=[]
   for(const p of track.samples){
    const distance=p.pos.distanceToSquared(C)
    const facing=p.look.dot(N)
    if(distance>7.3||facing<-.21)continue
    p.score=distance+1.48*(1-facing)
    p.angle=Math.atan2(p.look.dot(R),facing)
    p.d2=distance
    ranked.push(p)
   }
   ranked.sort((a,b)=>a.score-b.score)
   for(const a of [0,-.76,.76,-.34,.34,-1.13,1.13]){
    let champ=null,score=Infinity
    const goal=Math.atan(a*span)
    for(const p of ranked){
     if(chosen.includes(p))continue
     const d=p.angle-goal
     const test=p.d2+2.5*d*d+.08*p.score
     if(test<score){champ=p;score=test}
    }
    if(champ)chosen.push(champ)
   }
   const now=performance.now()
   const dt=Math.min(.05,Math.max(0,(now-previous)*.001))
   const cut=immediate||!previous||C.distanceToSquared(lastPosition)>.4||N.dot(lastDirection)<.72
   lastPosition.copy(C);lastDirection.copy(N);previous=now
   current.clear()
   requests=chosen.map(p=>{current.add(p.n);return prepare(p)})
   // Keep a departing observation in its sampler until its contribution
   // has faded. A turn should not switch the entire wall at a frame boundary.
   if(cut){
     view=[...requests]
     for(const c of view)c.opacity=1
   }else{
     for(const c of view){
       if(!current.has(c.p.n))c.opacity=c.t?Math.max(0,c.opacity-dt/.119):0
       else if(c.t)c.opacity=Math.min(1,c.opacity+dt/.157)
     }
     view=view.filter(c=>c.opacity>0||current.has(c.p.n))
     for(const c of requests){
       if(view.length===SLOTS)break
       if(!view.includes(c)){c.opacity=0;view.push(c)}
     }
     if(view.some(c=>c.t&&(c.opacity<1||!current.has(c.p.n))))refresh()
   }
   for(const c of view)current.add(c.p.n)
   for(const p of ranked.slice(0,small?5:10))prepare(p)
   for(const n of slots){
     const c=view[n]
     const ready=c?.t
     const org=shared['origin'+n].value
     shared['sample'+n].value=ready||blank
     if(!ready){org.w=0;continue}
     const p=c.p
     shared['pose'+n].value.copy(p.transform)
     org.set(p.pos.x,p.pos.y,p.pos.z,c.opacity)
   }
   if(cache.size>limit){
     const old=[...cache.values()].filter(c=>!current.has(c.p.n)&&c.last<sequence-1).sort((a,b)=>a.last-b.last)
     while(old.length&&cache.size>limit)remove(old.shift())
   }
 }
 function enable(v){enabled=v;shared.observed.value=v?strength:0}
 function amount(v){strength=v;shared.observed.value=enabled?v:0}
 function release(){
   for(const n of slots)shared['sample'+n].value=blank
   for(const c of cache.values())remove(c)
   current.clear();view=[];requests=[];previous=0
 }
 return {update,enable,amount,release,ready:()=>Promise.all(requests.map(c=>c.promise)),status:()=>({used:view.map(c=>[c.p.n,!!c.t,c.opacity]),cached:cache.size})}
}
