import {T,scene,paintings,glass as panes} from './kit.js'

// One reflected camera per visible plane. Mirrors use an oblique near clip
// (Lengyel) to keep walls and objects on the far side of the plane out of view.
const vec=()=>new T.Vector3()
const py=new T.Vector3(0,1,0),zero=vec()
const vshader=`
varying vec4 samplePos;
varying vec3 world;
varying vec3 normalW;
varying vec2 vUv;
uniform mat4 sampleMatrix;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 world=p.xyz;vUv=uv;
 normalW=normalize(mat3(modelMatrix)*normal);
 samplePos=sampleMatrix*p;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const glossy=`
uniform sampler2D reflected;
uniform float screen;
uniform float surfaceOn;
varying vec4 samplePos;
varying vec3 world;
varying vec3 normalW;
varying vec2 vUv;
void main(){
 vec2 st=samplePos.xy/samplePos.w*.5+.5;
 float cosA=abs(dot(normalize(cameraPosition-world),normalW));
 vec3 incoming=textureLod(reflected,st,screen*1.22).rgb;
 vec3 color;
 if(screen>.5){
   float edge=pow(1.-cosA,4.);
   float l=max(incoming.r,max(incoming.g,incoming.b));
   float strong=smoothstep(.51,.93,l);
   color=vec3(.005,.006,.012)+incoming*(.124+.63*edge+strong*.52)*vec3(.87,.968,1.124)*surfaceOn;
   color+=vec3(.005,.005,.006)*vUv.y;
 }else{
   color=mix(vec3(.32,.392,.367),vec3(.012,.021,.018)+incoming*vec3(.82,.92,.889),surfaceOn);
   float edge=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y));
   color+=.064*(1.-smoothstep(.0,.01,edge));
 }
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`
function buffer(width,height){
 return new T.WebGLRenderTarget(width,height,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,depthBuffer:true})
}
// The two overlapping leaves share one reflection plane. Both are transparent
// and can be seen from either side. A scene reflection keeps the trial layout
// visible through and in the door as furniture moves.
function slidingGlass(small){
 const target=buffer(small?316:552,small?316:552),matrix=new T.Matrix4()
 const enabled={value:0}
 const doors=panes.filter(o=>o.userData.sliding)
 for(const p of doors){
   const {opacity,color}=p.material
   const uniforms={
     reflected:{value:target.texture},sampleMatrix:{value:matrix},surfaceOn:enabled,
     tint:{value:color},density:{value:opacity}
   }
   p.material=new T.ShaderMaterial({
    uniforms,vertexShader:vshader,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    fragmentShader:`
     varying vec4 samplePos;
     varying vec3 normalW;
     varying vec3 world;
     uniform sampler2D reflected;
     uniform vec3 tint;
     uniform float density;
     uniform float surfaceOn;
     void main(){
       vec2 uv=samplePos.xy/max(.01,samplePos.w)*.5+.5;
       float ct=abs(dot(normalize(cameraPosition-world),normalW));
       float f=(.068+.57*pow(1.-ct,4.))*surfaceOn;
       float alpha=density*(1.-f)+f;
       vec3 refl=textureLod(reflected,uv,.68).rgb;
       vec3 shade=mix(tint,refl,f/alpha);
       gl_FragColor=vec4(shade,alpha);
       #include <colorspace_fragment>
     }`
   })
 }
 return {doors,target,matrix,enabled,origin:vec().set(.49,1.107,-6.445),n:vec()}
}
export function reflections(renderer,shared){
 const frustum=new T.Frustum(),pv=new T.Matrix4()
 const virtual=new T.PerspectiveCamera()
 const tmp=vec(),normal=vec(),origin=vec(),look=vec(),clip=new T.Plane()
 const q=new T.Vector4(),c=new T.Vector4()
 const small=matchMedia('(pointer:coarse)').matches
 const glass=[]
 for(const obj of [scene.getObjectByName('vanityMirror'),paintings.find(p=>p.userData.opts?.screen)]){
   if(!obj)continue
   const tv=!!obj.userData.opts?.screen
   const target=buffer(small?448:768,small?448:768),matrix=new T.Matrix4()
   const uniforms={sampleMatrix:{value:matrix},reflected:{value:target.texture},screen:{value:Number(tv)},surfaceOn:{value:0}}
   obj.material=new T.ShaderMaterial({uniforms,vertexShader:vshader,fragmentShader:glossy})
   obj.visible=true
   glass.push({obj,tv,matrix,target,uniforms})
 }
 const floor=buffer(small?288:464,small?288:400)
 const sliding=slidingGlass(small)
 // Reflections are also correct on a very wide or portrait field of view.
 function pass(camera,target,matrix,n,p){
   virtual.position.copy(camera.position).sub(p).reflect(n).add(p)
   virtual.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(n)
   camera.getWorldDirection(look).reflect(n)
   virtual.lookAt(tmp.copy(virtual.position).add(look))
   virtual.far=camera.far
   virtual.updateMatrixWorld(true)
   virtual.projectionMatrix.copy(camera.projectionMatrix)
   const m=virtual.projectionMatrix.elements
   m[8]=-m[8];m[12]=-m[12]
   matrix.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse)
   clip.setFromNormalAndCoplanarPoint(n,p)
   clip.constant-=.001
   clip.applyMatrix4(virtual.matrixWorldInverse)
   c.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant)
   q.set((Math.sign(c.x)+m[8])/m[0],(Math.sign(c.y)+m[9])/m[5],-1,(1+m[10])/m[14])
   const k=c.dot(q)
   if(k<=.0001)return false
   c.multiplyScalar(2/k)
   m[2]=c.x;m[6]=c.y;m[10]=c.z+1;m[14]=c.w
   virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert()
   renderer.setRenderTarget(target)
   renderer.render(scene,virtual)
   return true
 }
 const cached=new T.Matrix4()
 let reset=true
 function update(camera,includeFloor=true){
   pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   if(!reset&&pv.equals(cached))return
   cached.copy(pv);reset=false
   frustum.setFromProjectionMatrix(pv)
   const base=renderer.getRenderTarget()
   const value=shared.observed.value
   shared.observed.value=0
   shared.floorReflection.value=null;shared.reflectFloor.value=0
   sliding.enabled.value=0
   for(const m of glass)m.obj.visible=false
   for(const {obj,matrix,target,tv,uniforms} of glass){
     obj.getWorldPosition(origin)
     obj.getWorldDirection(normal)
     const gap=tmp.subVectors(camera.position,origin)
     const need=gap.dot(normal)>.015&&gap.lengthSq()<(tv?40:13)&&frustum.intersectsObject(obj)
     uniforms.surfaceOn.value=need&&pass(camera,target,matrix,normal,origin)?1:0
   }
   for(const m of glass)m.obj.visible=true
   const {doors,target,matrix,enabled,origin:centre,n}=sliding
   const side=camera.position.z-centre.z
   if(camera.position.x<3.86&&Math.abs(side)>.074&&doors.some(p=>frustum.intersectsObject(p))){
     n.set(0,0,Math.sign(side))
     for(const p of doors)p.visible=false
     enabled.value=pass(camera,target,matrix,n,centre)?1:0
     for(const p of doors)p.visible=true
   }
   const dir=camera.getWorldDirection(tmp)
   const visible=dir.y<Math.sin(camera.getEffectiveFOV()*Math.PI/360)-.035
   if(includeFloor&&visible&&pass(camera,floor,shared.floorMatrix.value,py,zero)){
     shared.floorReflection.value=floor.texture
     shared.reflectFloor.value=1
   }
   shared.observed.value=value
   renderer.setRenderTarget(base)
 }
 function release(){
   for(const m of glass){m.uniforms.surfaceOn.value=0;m.target.dispose()}
   floor.dispose();sliding.target.dispose();sliding.enabled.value=0;reset=true
 }
 return {update,invalidate(){reset=true},release,glass,floor}
}
