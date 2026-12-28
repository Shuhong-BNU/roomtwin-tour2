import {sourceUniforms,projectShader} from '../viewer/source.js'
import {probeShader} from './probes.js'
// A shared, colour-managed shader for all opaque surfaces. Diffuse irradiance is
// integrated offline, while highlights and glazing respond to the actual eye.
import {T,seeded} from './kit.js'
function noiseMap(){
 const n=256,r=seeded(781),data=new Uint8Array(n*n*4)
 for(let i=0;i<data.length;i++)data[i]=Math.floor(r()*256)
 const t=new T.DataTexture(data,n,n)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter
 t.minFilter=T.LinearMipMapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
const vertex=`
attribute vec2 atlas;
attribute vec3 pigment;
attribute vec3 makeup;
varying vec3 vP;
varying vec3 vN;
varying vec3 vBase;
varying vec3 vInfo;
varying vec2 vSt;
varying vec2 vAtlas;
varying vec3 vCurve;
uniform sampler2D bounce;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 vP=world.xyz;
 vN=normalize(mat3(modelMatrix)*normal);
 vInfo=makeup;vSt=uv;
 vBase=pigment*pigment;
 vAtlas=atlas;
 vCurve=vec3(0.);
 if(atlas.x<0.){
   vec3 L=texture2D(bounce,vec2(-atlas.x,atlas.y)).rgb;
   vCurve=8.*L*L;
 }
 gl_Position=projectionMatrix*viewMatrix*world;
}
`
const fragment=`
varying vec3 vP;
varying vec3 vN;
varying vec3 vBase;
varying vec3 vInfo;
varying vec2 vSt;
varying vec2 vAtlas;
varying vec3 vCurve;
uniform sampler2D bounce;
uniform sampler2D grit;
uniform sampler2D stripes;
uniform sampler2D cushions;
uniform sampler2D textile;
uniform sampler2D tabletop;
uniform float detailed;
uniform float baked;
uniform float exposure;
uniform float edit;
uniform float selected;
uniform float cut;
uniform float plan;
uniform float time;
uniform sampler2D floorReflection;
uniform float reflectFloor;
uniform mat4 floorMatrix;
${projectShader}
${probeShader}
float value(vec2 q){return texture2D(grit,q*.00390625).r;}
float fnoise(vec2 q){return value(q)*.56+value(q*2.12)*.26+value(q*4.45)*.13+value(q*8.3)*.05;}
float grout(vec2 q,vec2 cell,float thick){
 vec2 d=(.5-abs(fract(q/cell)-.5))*cell;
 vec2 aa=max(vec2(.00015),fwidth(q)*.68);
 vec2 edge=(1.-smoothstep(-aa,aa,d-thick))*min(vec2(1.),vec2(1.45*thick)/aa);
 return max(edge.x,edge.y);
}
float gridLine(float p,float f){
 float d=.5-abs(fract(p)-.5);
 float dd=max(.002,fwidth(p))*.6;
 return (1.-smoothstep(f-dd,f+dd,d))*min(1.,f*1.6/dd);
}
float rectRefl(vec3 point,vec3 ray,vec3 emitter,vec2 halfSize,float blur){
 float t=(emitter.z-point.z)/max(.00001,ray.z);
 if(t<=.0 || ray.z<=.0)return 0.;
 vec2 q=abs(point.xy+t*ray.xy-emitter.xy)-halfSize;
 float d=length(max(q,0.))+min(max(q.x,q.y),0.);
 return 1.-smoothstep(-blur*(1.+t),blur*(1.+t),d);
}
vec3 rollOff(vec3 x){
 vec3 above=max(x-.57,0.);
 return min(x,vec3(.57))+.43*above/(above+.43);
}
void main(){
 vec3 p=vP; vec3 n=normalize(vN);
 if(plan>.5&&cut>.5&&vP.y>1.46)discard;
 if(!gl_FrontFacing)n=-n;
 vec3 eye=normalize(cameraPosition-p);
 vec3 ray=reflect(-eye,n);
 vec3 a=abs(n);
 vec3 base=vBase;
 int style=int(vInfo.z+.5);
 float rough=vInfo.x;
 float metal=vInfo.y;
 vec2 q=a.y>max(a.z,a.x)?p.xz:(a.x>a.z?p.zy:p.xy);
 vec3 L=vCurve;
 if(vAtlas.x>0.){
    vec3 color=texture2D(bounce,vAtlas).rgb;
    L=color*color*8.;
 }
 if(baked<.5){
   vec3 windowVec=normalize(vec3(.87,1.48,-6.2)-p);
   L=vec3(.55+.19*n.y+.24*max(dot(n,windowVec),0.));
 }
 if(style==1){
    bool fine=(p.x>.58&&p.z>-1.19)||(p.x>3.85&&p.z<-2.9&&p.z>-4.7)||(p.x<2.65&&p.z< -6.448);
    vec2 k=vec2(p.x,-p.z);
    vec2 scale=fine?vec2(.297):vec2(.594);
    if(p.x<2.65&&p.z < -6.448)k-=vec2(1.659,7.389);
    else if(p.x>.575 && p.z> -1.19)k-=vec2(1.43,.219);
    else if(p.x>3.85&&p.z< -2.9&&p.z> -4.7)k-=vec2(4.565,3.665);
    else if(p.x>2.65&&p.z> -2.81)k-=vec2(3.143,2.195);
    else if(p.x>2.65&&p.z< -4.24)k-=vec2(3.209,5.19);
    else k-=vec2(.336,.086);
    float shade=texture2D(grit,(floor(k/scale)+.5)*.00390625).r;
    float g=grout(k,scale,.0013);
    float m=fnoise(q*6.)*.039+fnoise(q*53.)*.036+fnoise(q*275.)*.028;
    base*=vec3(.771,.711,.642)*(.922+m+shade*.057);
    base*=1.-.705*g;
    rough+=.53*g;
 }else if(style==2||style==4||style==9){
    base*=.965+.028*fnoise(q*2.75)+.043*value(q*660.);
 }else if(style==3||style==17||style==19){
    // The elongated pores follow the grain of varnished Chinese hardwood.
    vec2 b=q;
    if(a.y>.72 && p.x<1.4)b=b.yx;
    if(a.y<.32&&p.y<.74)b=b.yx;
    float topography=.023*fnoise(b*vec2(2.,13.))+.004*sin(b.x*6.7+b.y*10.);
    vec2 uv=vec2(b.x,b.y+topography);
    float pattern=fnoise(uv*vec2(2.,105.))*.6+fnoise(uv*vec2(13.,513.))*.36;
    base*=.757+.455*pattern+.071*value(uv*vec2(29.,780.));
    rough+=.044*(pattern-.5);
    if(style==17&&detailed>.5&&n.y>.76)base=texture2D(tabletop,vSt).rgb*1.05;
 }else if(style==16||style==18){
    if(detailed>.5){
       vec2 uv=style==16?vSt*vec2(3.1,2.3):vSt*vec2(1.8,1.93);
       base=texture2D(textile,uv).rgb*vec3(1.09,1.13,1.16);
    }
    base*=.96+.082*value(q*651.);
 }else if(style==5){
    float n1=fnoise(q*24.);
    base*=.765+.32*fnoise(q*47.+vec2(n1*5.))+.12*fnoise(q*570.);
    base+=.09*smoothstep(.718,.825,n1);
 }else if(style==10){
    float pos=(p.z+.027)*8.05;
    float line=1.-smoothstep(.206,.236,abs(fract(pos)-.5));
    base=mix(base,vec3(.071,.101,.14),line);
    if(detailed>.5)base=texture2D(stripes,vSt).rgb*1.11;
    base*=.885+.205*value(q*473.);
 }else if(style==15){
    vec2 c=mod(vec2(q.x+q.y,q.y-q.x)*22.,4.);
    vec2 b=abs(c-vec2(2.));
    float f=max(b.x,b.y), ink=gridLine(f*.89,.124);
    ink=max(ink,gridLine((c.x-c.y)*.52,.09)*step(.92,f));
    base=mix(vec3(.121,.255,.249),vec3(.634,.787,.714),ink);
    if(detailed>.5)base=texture2D(cushions,vSt).rgb*1.13;
    base*=.88+.23*value(q*668.);
 }else if(style==6||style==11||style==14){
    base*=.869+.12*value(q*439.)+.082*value(q*vec2(175.,419.))+.063*fnoise(q*63.);
 }else if(style==7){
    float weave=gridLine(q.x*285.,.087)+.56*gridLine(q.y*31.,.042);
    base*=.936-.235*weave+.166*fnoise(q*vec2(401.,14.));
 }else if(style==8){
    base*=.95+.1*value(q*vec2(103.,655.));
 }else if(style==12||style==13){
    float g=grout(q-vec2(.085,.01),vec2(.6,.30),.00105);
    base*=mix(vec3(.887,.815,.672),vec3(1.),step(.907,p.y));
    base*=1.-.205*g;
    rough+=.43*g;
 }
 float cosE=clamp(dot(n,eye),0.,1.);
 float fresnel=.027+.36*pow(1.-cosE,4.);
 float gloss=1.-smoothstep(.22,.86,rough);
 float w=.017+.32*rough*rough;
 float windowSpec=0.;
 if(gloss>.003){
  if(p.x<2.67){
   windowSpec=rectRefl(vec3(p.x,p.y,-p.z),vec3(ray.x,ray.y,-ray.z),vec3(.933,1.12,6.47),vec2(1.103,1.089),w);
   windowSpec*=.55+.45*smoothstep(.8,1.5,p.x);
  }else if(p.z< -4.64){
   windowSpec=rectRefl(vec3(p.x,p.y,-p.z),vec3(ray.x,ray.y,-ray.z),vec3(4.29,1.457,7.83),vec2(.87,.799),w);
  }else{
   float zp=p.z< -2.94?-3.52:-1.38;
   windowSpec=rectRefl(p.zyx,ray.zyx,vec3(zp,1.46,5.828),vec2(.82,.8),w);
  }
 }
 vec3 spec=mix(.62,1.,step(.5,base.r))*gloss*fresnel*windowSpec*vec3(1.63,1.94,2.29);
 spec+=vec3((.005+.009*ray.y)*gloss)*max(.1,L.g);
 if((style==17||style==19)&&n.y>.86&&p.x<2.69&&p.z> -6.4){
   vec3 start=vec3(p.x,p.y,-p.z);
   vec3 outgoing=vec3(ray.x,ray.y,-ray.z);
   float clearPanel=rectRefl(start,outgoing,vec3(1.643,1.27,6.492),vec2(.455,.936),.094);
   float hotspot=rectRefl(start,outgoing,vec3(1.631,1.33,6.53),vec2(.348,.693),.071);
   float exposed=style==17?1.:.91*smoothstep(.10,.56,vSt.y)*smoothstep(.23,.75,1.-cosE);
   spec+=vec3(.43,.726,1.34)*(clearPanel+.82*hotspot)*(.71+fresnel*3.5)*exposed;
   spec+=windowSpec*vec3(.025,.044,.075);
   base*=vec3(.85,.84,.91);
 }
 if(style==1&&n.y>.9&&reflectFloor>.5&&p.y<.005&&p.y>-.01){
   vec4 proj=floorMatrix*vec4(p,1.);
   vec2 tex=proj.xy/proj.w*.5+.5;
   float softness=1.68+.87*(1.-cosE)+.33*value(p.xz*70.);
   vec3 ref=textureLod(floorReflection,tex,softness).rgb;
   float k=clamp(.038+fresnel*.51,.035,.195)*gloss;
   float bright=smoothstep(.38,.88,max(ref.g,ref.b));
   base*=1.-k*.75;
   spec=spec*.43+(k+bright*.134)*ref*vec3(.91,.96,1.08);
   if(p.x<2.56&&p.z< -1.2){
     float glow=rectRefl(vec3(p.x,p.y,-p.z),vec3(ray.x,ray.y,-ray.z),vec3(1.648,1.24,6.486),vec2(.475,.99),.064);
     float sky=glow*gloss*smoothstep(.106,.615,ref.b);
     spec+=sky*vec3(.172,.386,.723);
     float spread=rectRefl(vec3(p.x,p.y,-p.z),vec3(ray.x,ray.y,-ray.z),vec3(1.697,1.58,6.524),vec2(.399,1.14),.163);
     spec+=spread*vec3(.032,.117,.223)*smoothstep(.39,.72,1.-cosE)*gloss;
   }
 }
 bool shiny=(style==3||style==17||style==19||style==12||style==13||style==5||style==0)&&rough<.483;
 bool fixedRoom=(p.z> -1.12&&p.x>.666&&p.x<2.56)||(p.x>3.94&&p.z< -2.98&&p.z> -4.59);
 if(probesReady>.5&&plan<.5&&(edit<.5||fixedRoom)&&(metal>.01||shiny)){
  vec3 incoming=furnishingLight(p,ray,rough+(metal>.01?.065:0.));
  float lightest=max(incoming.r,max(incoming.g,incoming.b));
  vec3 radiance=incoming*(.91+.83*smoothstep(.66,1.,lightest));
  if(metal>.01){
    float conductive=smoothstep(.12,.63,metal)*(.054+.946*smoothstep(.017,.164,base.g));
    float polish=.82-.64*rough;
    vec3 sheen=mix(vec3(.81),sqrt(base),.36);
    spec=spec*(1.-.89*conductive)+sheen*radiance*(.017+conductive*polish);
    base*=1.-(.96-.47*rough)*conductive;
  }else{
    float amount=clamp((fresnel+.012)*gloss,.0,.16);
    if(style==12||style==13)amount*=.78;
    if(style==17)amount*=.64;
    base*=1.-amount;
    spec+=radiance*amount;
  }
 }else if(metal>.01){
  float fac=.29+.74*pow(abs(ray.y),2.);
  vec3 s=vec3(fac)+vec3(1.64)*exp(-abs(ray.y-.33)*67.);
  spec+=metal*base*s*(.24+L*.57);
  base*=1.-.56*metal;
 }
 vec3 corrected=max(L,vec3(.004));
 corrected=pow(corrected,vec3(.88))*vec3(1.036,1.044,1.087);
 if(plan>.5)corrected=mix(corrected,vec3(.76+.15*n.y),.45);
 vec3 c=base*corrected+spec;
 c=rollOff(c*exposure);
 c=reproject(c,p,n,eye,style);
 c=mix(c,c*vec3(.71,1.05,1.04)+vec3(.018,.048,.042),selected*.66);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
`
export function shaders(){
 const shared={
    ...sourceUniforms(),
    bounce:{value:null},baked:{value:0},grit:{value:noiseMap()},
    stripes:{value:null},cushions:{value:null},textile:{value:null},tabletop:{value:null},detailed:{value:0},
    edit:{value:0},plan:{value:0},exposure:{value:1.07},time:{value:0},
    reflectFloor:{value:0},floorReflection:{value:null},floorMatrix:{value:new T.Matrix4()},
    probesReady:{value:0},interiors:{value:null}
 }
 const materials=new Map()
 function get(root,side){
   const key=root.uuid+'/'+side
   if(!materials.has(key)){
     const selected=root.userData.selection??={value:0}
     const cut={value:root.userData.furniture?0:1}
     const m=new T.ShaderMaterial({uniforms:{...shared,selected,cut},vertexShader:vertex,fragmentShader:fragment,side})
     materials.set(key,m)
   }
   return materials.get(key)
 }
 return {shared,get}
}
