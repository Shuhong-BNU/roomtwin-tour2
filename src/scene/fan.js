import {T,spinners} from '../render/kit.js'

// The living-room fan is turning in the walkthrough. Integrate a short shutter
// interval with copies of the actual pitched blades, sharing two instanced draws.
export function fan(){
 const rotor=spinners[0]
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const sphere=new T.Sphere(new T.Vector3(.94,2.319,-4.74),.619)
 const pv=new T.Matrix4(),frustum=new T.Frustum()
 const blades=[...rotor.children],shutter=new T.Group()
 for(const i of [0,1]){
   const template=blades[0].children[i],count=i?3:12
   const paint=template.material.clone()
   paint.transparent=true;paint.opacity=i?.48:.112
   paint.depthWrite=false;paint.side=T.FrontSide
   const copies=new T.InstancedMesh(template.geometry,paint,blades.length*count)
   const transform=new T.Matrix4(),offset=new T.Matrix4()
   for(const [j,hub] of blades.entries()){
     const obj=hub.children[i]
     obj.updateMatrix();hub.updateMatrix()
     transform.multiplyMatrices(hub.matrix,obj.matrix)
     for(let k=0;k<count;k++){
       const a=((k+.5)/count-.5)*(i?.213:.324)
       copies.setMatrixAt(j*count+k,offset.makeRotationY(a).multiply(transform))
     }
   }
   copies.instanceMatrix.needsUpdate=true
   copies.computeBoundingSphere();shutter.add(copies)
 }
 rotor.add(shutter)
 let last=0,spinning
 function show(enabled){
   if(spinning===enabled)return
   spinning=enabled;shutter.visible=enabled
   for(const b of blades)b.visible=!enabled
   if(!enabled)rotor.rotation.y=0
 }
 show(false)
 function tick(now,camera){
   const canSpin=!reduce.matches&&!document.hidden
   if(!canSpin&&spinning){show(false);return true}
   if(!canSpin||now-last<1000/30-.5)return false
   pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   frustum.setFromProjectionMatrix(pv)
   if(!frustum.intersectsSphere(sphere))return false
   if(camera.position.z< -6.57||camera.position.x>2.79)return false
   if(camera.position.x>.65&&camera.position.z> -1.12)return false
   last=now;show(true)
   rotor.rotation.y=(now*.00972)%(Math.PI*2)
   return true
 }
 return {tick,still:()=>show(false)}
}
