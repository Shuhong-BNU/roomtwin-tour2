import {textureFromPack} from '../render/assets.js'
import {T,paintings} from '../render/kit.js'
import {bamboo} from '../render/varnish.js'
export {footage} from './film.js'
export {getTrack,projector,sourceUniforms,projectShader} from '../render/projection.js'
const loader=new T.TextureLoader()

function texture(name){
 return textureFromPack(loader,name+'.webp').then(t=>{
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return t
 })
}
async function applyPhotos(config,shared){
 const names=new Set(config.photos)
 const loaded=new Map()
 const promises=paintings.map(async p=>{
   const key=p.userData.photo,opts=p.userData.opts||{}
   p.visible=false
   if(!names.has(key))return
   if(!loaded.has(key))loaded.set(key,texture(key))
   const map=await loaded.get(key)
   if(opts.repeat){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...opts.repeat)}
   p.material=new T.MeshBasicMaterial({map,color:new T.Color(0xffffff).multiplyScalar(opts.gain??1.02),alphaTest:.37,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
   if(key==='balconyView'||key==='trees'){
     // Outside the sliding door the phone meters for daylight. Inside the
     // living room and the deeper bedroom it exposes for the room instead.
     p.material.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 exterior;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nexterior=(modelMatrix*vec4(position,1.)).xyz;')
       s.fragmentShader='varying vec3 exterior;\n'+s.fragmentShader
       s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         float mainRoom=smoothstep(2.5,2.84,cameraPosition.x);
         float depth=-cameraPosition.z;
         float inside=1.-smoothstep(4.2,6.8,depth);
         vec3 ray=exterior-cameraPosition;
         float x=cameraPosition.x+ray.x*(depth-6.445)/min(-.01,ray.z);
         float openDoor=smoothstep(.976,1.31,x)*(1.-smoothstep(1.98,2.32,x));
         float living=.659+.49*inside+.37*(1.-smoothstep(.45,2.46,depth))+inside*openDoor*1.88;
         float bedroom=mix(.73,1.586,max(smoothstep(4.12,4.66,depth),
             (1.-smoothstep(3.68,4.02,cameraPosition.x))*smoothstep(2.93,3.63,depth)));
         diffuseColor.rgb*=mix(living,bedroom,mainRoom);
       `)
     }
   }
   if(key==='studyMat'||key==='mainMat')p.material=bamboo(map,shared.plan)
   if(key==='studyView'){
     // Restrict the observed skyline to rays crossing the smaller bay window.
     p.material.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 posW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nposW=(modelMatrix*vec4(position,1.)).xyz;')
       s.fragmentShader='varying vec3 posW;\n'+s.fragmentShader.replace('#include <map_fragment>',`
         vec3 sight=posW-cameraPosition;
         float d=-cameraPosition.z-(6.52-cameraPosition.x)*sight.z/sight.x;
         if(d<.48||d>2.26)discard;
         #include <map_fragment>`)
     }
   }
   if(key==='entry'){
     // Keep the raised metal panels visible below the paper door ornaments.
     p.material.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(vMapUv.y<.396)discard;')
     }
   }
   p.visible=true
 })
 await Promise.all(promises)
}
export async function surfaces(config,key,shared){
 const tint='diffuse-'+key+'.png'
 const corrected=config.lighting?.includes(tint)
    ?textureFromPack(loader,tint).then(t=>{
       t.colorSpace=T.NoColorSpace;t.flipY=false
       t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false
       shared.lightField.value=t;shared.surfaceWeight.value=.81
     }):null
 const furnishing=async()=>{
    const names=['stripe','cushion','coffee','cover']
    if(!names.every(n=>config.photos?.includes(n)))return
    const maps=await Promise.all(names.map(texture))
    maps[3].wrapT=maps[3].wrapS=T.RepeatWrapping
    const s=shared
    ;[s.stripes.value,s.cushions.value,s.tabletop.value,s.textile.value]=maps
    s.detailed.value=1
 }
 await Promise.all([applyPhotos(config,shared),furnishing(),corrected])
}
