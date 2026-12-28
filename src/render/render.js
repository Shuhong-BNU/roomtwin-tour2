import {T,scene,home,roof,outside,units,paintings,box,plane,P} from './kit.js'
import {make} from '../scene/model.js'
import {layOut} from '../viewer/atlas.js'
import {shaders} from './materials.js'
import {surfaces} from '../viewer/source.js'
import {furniture} from '../viewer/plan.js'
const loader=new T.TextureLoader()
const v=new T.Vector3(),nor=new T.Matrix3()
function combine(parts,material,root) {
 let nv=0,ni=0
 for(const {o} of parts){
  nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?.count??o.geometry.attributes.position.count
 }
 const position=new Float32Array(nv*3),normal=new Int16Array(nv*3),pigment=new Uint8Array(nv*3)
 const makeup=new Float32Array(nv*3),index=nv<=65535?new Uint16Array(ni):new Uint32Array(ni)
 const atlas=new Float32Array(nv*2),uvs=new Float32Array(nv*2)
 let vi=0,ii=0
 for(const {o,M,uv} of parts){
   nor.getNormalMatrix(M)
   const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,m=o.material
   const col=m.color,tint=[Math.sqrt(col.r)*255,Math.sqrt(col.g)*255,Math.sqrt(col.b)*255],info=[m.roughness??.6,m.metalness||0,({coffee:17,cover:16,chaise:18,shelf:19}[o.userData.surface]||m.userData.style||0)]
   for(let j=0;j<p.count;j++){
     let k=3*(vi+j)
     v.fromBufferAttribute(p,j).applyMatrix4(M).toArray(position,k)
     v.fromBufferAttribute(n,j).applyNormalMatrix(nor).multiplyScalar(32767).toArray(normal,k)
     pigment.set(tint,k);makeup.set(info,k)
   }
   atlas.set(uv,2*vi)
   if(g.attributes.uv)uvs.set(g.attributes.uv.array,2*vi)
   if(g.index)for(let j=0;j<g.index.count;j++)index[ii++]=g.index.array[j]+vi
   else for(let j=0;j<p.count;j++)index[ii++]=vi+j
   vi+=p.count
   o.removeFromParent()
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(position,3))
 geo.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 geo.setAttribute('pigment',new T.BufferAttribute(pigment,3,true))
 geo.setAttribute('makeup',new T.BufferAttribute(makeup,3))
 geo.setAttribute('atlas',new T.BufferAttribute(atlas,2))
 geo.setAttribute('uv',new T.BufferAttribute(uvs,2))
 geo.setIndex(new T.BufferAttribute(index,1))
 geo.computeBoundingSphere()
 const b=new T.Mesh(geo,material)
 b.name='batch-'+root.name
 root.add(b)
 return b
}
function landing(){
 // This space is outside the calibrated light volume. Simulate the small
 // ceiling light and contact falloff without adding it to the interior atlas.
 const root=outside.getObjectByName('landing')
 const parts=[]
 root.traverse(o=>{if(o.isMesh)parts.push({o,M:o.matrixWorld,uv:[]})})
 const material=new T.ShaderMaterial({
   vertexShader:`
    attribute vec3 pigment;
    attribute vec3 makeup;
    varying vec3 col,p,n;
    varying float metal;
    void main(){
      col=pigment*pigment;p=position;n=normal;metal=makeup.y;
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }
   `,
   fragmentShader:`
    varying vec3 col,p,n;
    varying float metal;
    void main(){
      vec3 N=normalize(n);
      vec3 L=vec3(-.76,2.418,1.07)-p;
      vec3 V=normalize(cameraPosition-p);
      vec3 H=normalize(normalize(L)+V);
      vec3 edges=min(p-vec3(-2.505,-.016,.093),vec3(.549,2.46,2.092)-p);
      edges+=.91*abs(N);
      float border=max(0.,min(edges.x,min(edges.y,edges.z)));
      float ao=1.-.42*exp(-8.*border);
      float diffuse=.53+1.36*max(0.,dot(normalize(L),N))/(1.+.55*dot(L,L));
      if(p.y<.006){
        vec2 grout=abs(fract((p.xz+vec2(.25,.11))/.60)-.5);
        float line=min(grout.x,grout.y);
        ao*=.85+.15*smoothstep(.0,.003,line);
        vec2 d=(p.xz-vec2(-1.31,1.28))*vec2(1.16,2.9);
        ao*=1.-.46*exp(-dot(d,d));
      }
      if(p.z>2.05)ao*=1.-.32*exp(-17.*abs(abs(p.x-.029)-.516));
      float grain=fract(sin(dot(floor(p*552.),vec3(12.72,9.43,23.17)))*26819.);
      vec3 c=col*diffuse*ao*vec3(1.04,.985,.922)*(.984+.032*grain);
      c+=pow(max(dot(H,N),0.),36.)*(.036+.48*metal)*ao;
      if(p.y>2.39&&length(L)<.15)c=vec3(1.,.98,.914);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }
   `
 })
 combine(parts,material,root)
}
function batching(layout,sh){
 const groups=new Map()
 for(const part of layout.parts){
   if(part.o.name==='vanityMirror')continue
   const {o,root}=part,side=o.material.side
   let zone='object'
   if(root===home){
    const m=o.matrixWorld.elements
    zone=m[12]<2.65?(m[14]>-1.17?'entry':m[14]<-6.35?'balcony':'living'):(m[14]>-2.9?'study':m[14]<-4.63?'master':'bath')
   }
   const key=root.uuid+'/'+side+'/'+zone
   if(!groups.has(key))groups.set(key,{root,side,parts:[]})
   groups.get(key).parts.push(part)
 }
 for(const {root,side,parts} of groups.values())combine(parts,sh.get(root,side),root)
}
function outdoors(config){
 const sky=new T.Color(0xfffdfa);scene.background=sky
 const basic=(color)=>new T.MeshBasicMaterial({color})
 const names=new Set(config.photos)
 if(names.has('balconyView')){
    const front=plane(outside,7,1.4,38,120,67.2,basic(0xffffff))
    front.userData.photo='balconyView';front.userData.opts={gain:1.68};paintings.push(front)
 }
 if(names.has('trees')){
   for(const [x,d,rot,w] of [[44,4,-P,72],[-31,3,P,62]]){
     const tree=plane(outside,x,1.41,d,w,44,basic(0xffffff),rot)
     tree.userData.photo='trees';tree.userData.opts={gain:1.43};paintings.push(tree)
   }
 }
 if(names.has('studyView')){
   const skyline=plane(outside,30,1.4,1.4,72,40.5,basic(0xffffff),-P)
   skyline.userData.photo='studyView';skyline.userData.opts={gain:1.21}
   paintings.push(skyline)
 }
 box(outside,3.56,2,-1.25,.16,8.6,2.20,basic(0xffe9c5))
 box(outside,0,-23,0,140,.4,160,basic(0xb6c591))
}
async function lightmap(key,type='sunlight'){
 const early=type==='sunlight'?await window.startup.light:null
 const url=early?URL.createObjectURL(early):'./baked/'+type+'-'+key+'.png'
 let t
 try{t=await loader.loadAsync(url)}finally{if(early)URL.revokeObjectURL(url)}
 t.colorSpace=T.NoColorSpace;t.flipY=false
 t.magFilter=t.minFilter=T.LinearFilter;t.generateMipmaps=false
 return t
}
export async function create(config,refresh){
 make()
 window.startup.update(2)
 const layout=layOut(),sh=shaders()
 const lightPromise=lightmap(layout.key).then(t=>{
   sh.shared.bounce.value=t;sh.shared.baked.value=1
 })
 batching(layout,sh)
 landing()
 outdoors(config)
 scene.add(new T.HemisphereLight(0xfffdfa,0xd4c3af,2.61))
 window.startup.update(3)
 await Promise.all([lightPromise,surfaces(config,layout.key,sh.shared)])
 scene.updateMatrixWorld(true)
 const daylight=sh.shared.bounce.value
 let empty=null,wantEmpty=false,promise
 function edit(enabled,modified){
   wantEmpty=modified
   sh.shared.edit.value=Number(modified)
   if(enabled&&!promise){
     promise=lightmap(layout.key,'vacant').then(map=>{
       empty=map
       if(wantEmpty)sh.shared.bounce.value=empty
       refresh?.()
     }).catch(()=>{promise=null})
   }
   sh.shared.bounce.value=modified&&empty?empty:daylight
 }
 return {...sh,key:layout.key,edit}
}
