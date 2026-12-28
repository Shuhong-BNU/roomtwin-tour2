import {T,scene} from './kit.js'

// Environments sampled from the finished rooms, never from an unregistered
// panorama. The six boxes also bound parallax as the observer changes position.
// Coordinates here are WebGL XYZ, with -Z towards the balcony.
const spaces=[
 [[1.05,1.3,-3.86],[-.665,0,-6.445],[2.56,2.70,-1.20]],
 [[1.778,1.188,1.008],[.665,.02,-1.10],[2.54,2.48,1.35]],
 [[4.80,1.24,-3.61],[3.98,.02,-4.59],[5.82,2.42,-2.99]],
 [[3.94,1.30,-1.46],[2.78,0,-2.80],[5.82,2.70,0]],
 [[4.11,1.36,-5.91],[2.78,0,-7.82],[5.82,2.70,-4.26]],
 [[1.23,1.34,-7.19],[-.665,-.035,-8.29],[2.56,2.65,-6.445]]
]
const axes=[
 [[1,0,0],[0,1,0]],[[-1,0,0],[0,1,0]],[[0,1,0],[0,0,1]],
 [[0,-1,0],[0,0,1]],[[0,0,1],[0,1,0]],[[0,0,-1],[0,1,0]]
]
const v=p=>'vec3('+p.map(a=>Number(a).toFixed(4))+')'
export const probeShader=`
uniform sampler2D interiors;
uniform float probesReady;
vec3 furnishingLight(vec3 p,vec3 r,float rough){
  int i=p.x<2.67?(p.z< -6.445?5:(p.z> -1.20&&p.x>.585?1:0)):(p.z< -4.61?4:p.z< -2.95?2:3);
  vec3 centre,lo,hi;
  ${spaces.map(([c,lo,hi],i)=>'if(i=='+i+'){centre='+v(c)+';lo='+v(lo)+';hi='+v(hi)+';}').join('\n  ')}
  vec3 dist=(mix(lo,hi,step(vec3(.0),r))-p)*sign(r)/max(abs(r),vec3(.001));
  vec3 d=p-centre+r*max(.001,min(dist.x,min(dist.y,dist.z)));
  d=normalize(mix(normalize(d),r,.04+.18*rough));
  vec3 a=abs(d);
  vec2 uv;
  float face;
  if(a.x>a.y&&a.x>a.z){
    uv=vec2(d.z*sign(d.x),d.y)/a.x;
    face=d.x>0.?0.:1.;
  }else if(a.y>a.z){
    uv=vec2(d.x*sign(d.y),d.z)/a.y;
    face=d.y>0.?2.:3.;
  }else{
    uv=vec2(-d.x*sign(d.z),d.y)/a.z;
    face=d.z>0.?4.:5.;
  }
  // Overscan keeps the bilinear footprint on its own cube face at low mips.
  vec2 coord=(vec2(face,float(i))+.5+uv*.41955)/6.;
  return textureLod(interiors,coord,clamp(rough*11.4-.80,.45,3.85)).rgb;
}
`
export function captureInteriors(renderer,shared){
 const edge=matchMedia('(pointer:coarse)').matches?128:192
 const target=new T.WebGLRenderTarget(6*edge,6*edge,{
   minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true
 })
 const cam=new T.PerspectiveCamera(100,1,.035,145)
 const at=new T.Vector3()
 function capture(){
   const old=renderer.getRenderTarget(),clear=renderer.autoClear,sky=scene.background
   const original=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
   const observed=shared.observed.value
   shared.interiors.value=null;shared.probesReady.value=0;shared.observed.value=0
   target.viewport.set(0,0,edge*6,edge*6)
   renderer.setRenderTarget(target)
   scene.background=null
   renderer.setClearColor(sky||0xfffdfa,1)
   renderer.clear()
   renderer.autoClear=false
   for(let i=0;i<spaces.length;i++){
     cam.position.fromArray(spaces[i][0])
     for(let k=0;k<axes.length;k++){
       cam.up.fromArray(axes[k][1])
       cam.lookAt(at.fromArray(axes[k][0]).add(cam.position))
       target.viewport.set(k*edge,i*edge,edge,edge)
       renderer.setRenderTarget(target)
       target.texture.generateMipmaps=i===5&&k===5
       renderer.render(scene,cam)
     }
   }
   renderer.autoClear=clear;scene.background=sky
   renderer.setClearColor(original,alpha)
   renderer.setRenderTarget(old)
   shared.observed.value=observed
   shared.interiors.value=target.texture;shared.probesReady.value=1
 }
 capture()
 return {target,capture}
}
