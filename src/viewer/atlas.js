// Separate planar lightmap charts from curve samples. The same deterministic
// layout runs at bake time and at load time, so no copy of the mesh is shipped.
import {T,units,scene} from '../render/kit.js'
const V=T.Vector3
export const density=52, width=2048
export function layOut(){
 scene.updateMatrixWorld(true)
 const parts=[],patches=[],dots=[]
 let vertexCount=0,triangles=0, stamp=0
 for(const root of units){
   const inv=root.matrixWorld.clone().invert()
   function walk(o){
     if(o!==root&&(units.includes(o)||o.userData.unbaked))return
     if(o.isMesh && !o.userData.glow && !o.userData.glass && !o.userData.photo){
       const g=o.geometry,p=g.attributes.position
       const part={o,root,M:inv.clone().multiply(o.matrixWorld),offset:vertexCount,uv:new Float32Array(p.count*2)}
       parts.push(part)
       vertexCount+=p.count;triangles+=(g.index?g.index.count:p.count)/3
       const corners=o.userData.dim
       const isBox=corners && corners[2]>0 && (g.type==='BoxGeometry'||g.type==='RoundedBoxGeometry')
       const lengths=isBox?(g.type==='BoxGeometry'?[1,1,1]:corners):null
       const vectors=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
       const scales=vectors.map(v=>v.applyMatrix3(new T.Matrix3().setFromMatrix4(o.matrixWorld)).length())
       if(isBox){
         for(let s=0;s<6;s++){
           const c=s>>1,u=(c+1)%3,v=(c+2)%3,sign=(s%2)?-1:1
           const m=Math.round(scales[u]*lengths[u]*1e5)/1e5,n=Math.round(scales[v]*lengths[v]*1e5)/1e5
           if(Math.max(m,n)<.13 || (m*n<.008 && Math.max(m,n)<.47))continue
           const W=Math.max(2,Math.ceil(m*density)+1),H=Math.max(2,Math.ceil(n*density)+1)
           const origin=o.getWorldPosition(new V()).addScaledVector(vectors[c],sign*lengths[c]*.5)
           const fu=vectors[u].clone().multiplyScalar(lengths[u])
           const fv=vectors[v].clone().multiplyScalar(lengths[v])
           const normal=vectors[c].clone().normalize().multiplyScalar(sign)
           const start=s*p.count/6,stop=start+p.count/6
           patches.push({W,H,part,start,stop,u,v,lu:lengths[u],lv:lengths[v],origin,fu,fv,normal})
           for(let j=start;j<stop;j++)part.uv[j*2]=1
         }
       }
       for(let j=0;j<p.count;j++)if(part.uv[j*2]===0)dots.push(part.offset+j)
     }
     for(const k of o.children)walk(k)
   }
   walk(root)
 }
 patches.sort((a,b)=>b.H-a.H||b.W-a.W)
 let x=0,y=0,line=0
 for(const patch of patches){
   const {W,H,part,start,stop,u,v,lu,lv}=patch
   if(x+W+2>width){x=0;y+=line;line=0}
   const pos=part.o.geometry.attributes.position.array
   patch.x=x+1;patch.y=y+1
   for(let i=start;i<stop;i++){
    part.uv[2*i]=x+1.5+T.MathUtils.clamp(.5+pos[3*i+u]/lu,0,1)*(W-1)
    part.uv[2*i+1]=y+1.5+T.MathUtils.clamp(.5+pos[3*i+v]/lv,0,1)*(H-1)
   }
   x+=W+2;line=Math.max(line,H+2)
 }
 const rows=y+line,height=rows+Math.ceil(dots.length/width)
 let j=0
 for(const part of parts){
   const uv=part.uv
   for(let i=0;i<uv.length;i+=2){
     if(!uv[i]){
       uv[i]=-(.5+j%width);uv[i+1]=.5+rows+Math.floor(j/width);j++
     }
     uv[i]/=width;uv[i+1]/=height
   }
   const m=part.o.matrixWorld.elements
   for(const n of m)stamp=(Math.imul(stamp,31)+Math.round(n*10000))|0
 }
 const key=[width,height,vertexCount,stamp>>>0].join('-')
 return {parts,patches,dots,width,height,rows,vertexCount,triangles,key}
}
