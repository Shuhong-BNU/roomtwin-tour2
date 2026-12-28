import {T,scene} from './kit.js'

// A single camera response for geometry, calibrated light and the exterior.
// Mip levels measure local highlight spill in angular units. There is no blur
// across frames, so fine details stay attached during a turn.
export function optics(renderer){
 const texSize=new T.Vector2()
 const film=new T.WebGLRenderTarget(1,1,{
   colorSpace:T.SRGBColorSpace,
   generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
   samples:4,depthBuffer:true,stencilBuffer:false
 })
 const uniforms={frame:{value:film.texture},stops:{value:0},gain:{value:1}}
 const mat=new T.ShaderMaterial({
   depthWrite:false,depthTest:false,uniforms,
   vertexShader:`
    varying vec2 st;
    void main(){st=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
   `,
   fragmentShader:`
    uniform sampler2D frame;
    uniform float stops;
    uniform float gain;
    varying vec2 st;
    float luma(vec3 c){return dot(c,vec3(.222,.714,.064));}
    float noise(vec2 p){return fract(52.982*.1*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){
      vec3 source=textureLod(frame,st,0.).rgb;
      vec3 nearField=textureLod(frame,st,1.08).rgb;
      vec3 middle=textureLod(frame,st,3.54+stops).rgb;
      vec3 surround=textureLod(frame,st,5.96+stops).rgb;
      vec2 q=2.*(st-.5);
      float r2=dot(q,q);
      float spread=.104+.084*r2;
      vec3 light=mix(source,nearField,spread);
      // A bright window washes out a little detail in the adjacent reveals.
      float inner=smoothstep(.53,.976,luma(middle));
      float outer=smoothstep(.42,.915,luma(surround));
      vec3 bloom=middle*(.16*inner)+surround*(.11*outer);
      vec3 c=light*(1.-.071*r2);
      c=pow(max(c,vec3(.00001)),vec3(1.066,1.066,1.057));
      c=mix(vec3(luma(c)),c,.97);
      c+=bloom*vec3(1.0,1.023,1.056);
      c+=vec3(.00315,.00335,.00365)*exp(-5.*luma(c));
      float edge=clamp(luma(light-middle)*.045,-.015,.027);
      c*=1.+edge;
      c=mix(source,c,gain);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(noise(gl_FragCoord.xy)-.5)*.0044;
    }
   `
 })
 const tri=new T.BufferGeometry()
 tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const mesh=new T.Mesh(tri,mat)
 mesh.frustumCulled=false
 const output=new T.Scene()
 output.add(mesh)
 function render(eye){
   renderer.getDrawingBufferSize(texSize)
   if(texSize.x!==film.width||texSize.y!==film.height){
     film.samples=Math.min(renderer.capabilities.maxSamples,texSize.x*texSize.y>2500000?2:4)
     film.setSize(texSize.x,texSize.y)
     uniforms.stops.value=T.MathUtils.clamp(Math.log2(texSize.y/850),-1.55,1.)
   }
   const base=renderer.getRenderTarget()
   renderer.setRenderTarget(film)
   renderer.render(scene,eye)
   renderer.setRenderTarget(base)
   renderer.render(output,camera)
 }
 return {render,uniforms,release:()=>film.dispose()}
}
