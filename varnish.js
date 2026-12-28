import {T} from './kit.js'

// Split-bamboo sleeping mats. Their long strips scatter an image of the window
// preferentially along one axis. The highlight is evaluated at the eye position,
// separately from the colour measured on the mat itself.
export function bamboo(map,plan){
 return new T.ShaderMaterial({
  uniforms:{pigment:{value:map},plan},
  vertexShader:`
  varying vec3 p;
  varying vec2 coord;
  void main(){
   vec4 v=modelMatrix*vec4(position,1.);
   p=v.xyz;coord=uv;gl_Position=projectionMatrix*viewMatrix*v;
  }`,
  fragmentShader:`
  varying vec3 p;
  varying vec2 coord;
  uniform float plan;
  uniform sampler2D pigment;
  float windowImage(vec3 p,vec3 v,float wall,vec2 centre,vec2 size,float spread){
    if(v.z<.001)return 0.;
    float t=(wall-p.z)/v.z;
    if(t<=.0)return 0.;
    vec2 q=abs(p.xy+v.xy*t-centre);
    vec2 width=vec2(.281,.342)*spread*(1.+t*.46);
    vec2 edge=1.-smoothstep(size-width,size+width,q);
    return edge.x*edge.y;
  }
  void main(){
    vec3 L=texture2D(pigment,coord).rgb;
    float slat=coord.y*144.;
    float f=fract(slat);
    float rib=smoothstep(.0,.1,f)*smoothstep(.0,.14,1.-f);
    float groove=mix(.93+.07*rib,1.,smoothstep(.12,.71,fwidth(slat)));
    float sheen=texture2D(pigment,coord).g;
    vec2 delta=vec2(dFdx(sheen),dFdy(sheen));
    float slope=.22*clamp(delta.y-delta.x,-.15,.15)+.008*sin(slat*6.283);
    vec3 eye=normalize(cameraPosition-p);
    vec3 v=reflect(-eye,normalize(vec3(slope,.997,-slope)));
    float light=0.;
    if(p.x>2.67&&p.z< -4.21)
      light=windowImage(vec3(p.xy,-p.z),vec3(v.xy,-v.z),7.94,vec2(4.29,1.55),vec2(.737,.785),1.11);
    else if(p.x>2.67)
      light=windowImage(p.zyx,v.zyx,5.99,vec2(-1.36,1.53),vec2(.73,.776),1.08);
    else light=windowImage(vec3(p.xy,-p.z),vec3(v.xy,-v.z),6.48,vec2(1.17,1.37),vec2(1.13,1.09),1.);
    float fresnel=pow(1.-max(0.,eye.y),3.);
    vec3 reflex=vec3(.49,.76,1.08)*(.483+fresnel*1.83)*light*(.92+sheen*.32)*(1.-plan);
    float edge=1.-smoothstep(.866,1.,coord.y);
    vec3 c=groove*L*vec3(.845,.782,.79)*(.79+.21*edge)+reflex;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 })
}
