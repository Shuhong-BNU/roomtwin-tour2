import * as T from '../../vendor/three.module.js'
import {RoundedBoxGeometry} from '../../vendor/RoundedBoxGeometry.js'
import {fixed,furniture,footprints,walls,windows} from '../viewer/plan.js'
export {T}
export const scene=new T.Scene(),home=new T.Group(),roof=new T.Group(),outside=new T.Group()
export const units=[home,roof]
export const emissive=[], mirrors=[], paintings=[], glass=[], spinners=[]
export const PI=Math.PI,P=PI/2
export const styles={plain:0,tile:1,wall:2,wood:3,plaster:4,stone:5,weave:6,cane:7,metal:8,ceiling:9,stripe:10,damask:11,kitchen:12,bath:13,denim:14,cushion:15}
export const palette={
 paint:0xf1eee7,white:0xf9f6ef,wall:0xf0efe9,ivory:0xeae5d7,bone:0xd7cbb5,cocoa:0x713521,
 chestnut:0x8e4227,mahogany:0x67291b,walnut:0x50251a,wine:0x501f17,red:0xba171f,black:0x202022,door:0x793725,
 slate:0x363838,ink:0x1f2329,metal:0xbfc5c5,brass:0xa68342,porcelain:0xfffefb,cream:0xf4e5c5,
 linen:0xbacdc5,mint:0x8aaca4,sliding:0x202326
}
scene.add(home,roof,outside)
home.name='apartment';roof.name='ceiling';outside.name='horizon'
const materials=new Map(),geo=new Map()
const cache=(key,f)=>{if(!geo.has(key))geo.set(key,f());return geo.get(key)}
export function mat(color,roughness=.62,metalness=0,style=0){
 if(color?.isMaterial)return color
 if(typeof style==='string')style=styles[style]
 const key=[color,roughness,metalness,style].join('/')
 if(!materials.has(key)){
    let m=new T.MeshStandardMaterial({color,roughness,metalness})
    m.userData.style=style
    materials.set(key,m)
 }
 return materials.get(key)
}
export function wood(color,rough=.38){return mat(color,rough,0,styles.wood)}
export function fabric(color,style='weave'){return mat(color,.91,0,style)}
export function group(parent=home,x=0,y=0,d=0,rot=0){
 const g=new T.Group()
 g.position.set(x,y,-d);g.rotation.y=rot
 parent.add(g);return g
}
export function mesh(parent,geometry,x,y,d,color,rotation=0){
 const m=new T.Mesh(geometry,mat(color))
 m.position.set(x,y,-d);m.rotation.y=rotation
 parent.add(m)
 return m
}
const unit=new T.BoxGeometry()
export function box(g,x,y,d,w,h,l,color,rad=0,rot=0){
 const bevel=Math.min(rad,.4999*Math.min(w,h,l))
 const shape=bevel>0?cache(['b',w,h,l,bevel].join('/'),()=>new RoundedBoxGeometry(w,h,l,bevel<.02?1:2,bevel)):unit
 const o=mesh(g,shape,x,y,d,color,rot)
 if(!bevel)o.scale.set(w,h,l)
 o.userData.dim=[w,h,l]
 return o
}
export function cylinder(g,x,y,d,rt,h,c,rotZ=0,rb=rt,n=24){
 const m=mesh(g,cache(['c',rt,h,rb,n].join('/'),()=>new T.CylinderGeometry(rt,rb,h,n)),x,y,d,c)
 m.rotation.z=rotZ
 return m
}
export function sphere(g,x,y,d,rx,ry,rz,c){
 const m=mesh(g,cache('sphere',()=>new T.SphereGeometry(1,16,12)),x,y,d,c)
 m.scale.set(rx,ry,rz);return m
}
export function point([x,y,d]){return new T.Vector3(x,y,-d)}
export function tube(g,points,r,c,closed=false,precision=0,sides=8){
 const curve=new T.CatmullRomCurve3(points.map(point),closed,'centripetal')
 return mesh(g,new T.TubeGeometry(curve,precision||Math.max(points.length*3,7),r,sides,closed),0,0,0,c)
}
export function rod(g,a,b,r,c,sides=12){
 const start=point(a),end=point(b)
 const v=end.clone().sub(start),m=cylinder(g,0,0,0,r,v.length(),c,0,r,sides)
 m.position.lerpVectors(start,end,.5)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 return m
}
export function torus(g,x,y,d,r,thickness,c,axis='y',n=36){
 const m=mesh(g,cache(['r',r,thickness,n].join('/'),()=>new T.TorusGeometry(r,thickness,8,n)),x,y,d,c)
 if(axis==='y')m.rotation.x=P
 if(axis==='x')m.rotation.y=P
 return m
}
export function plane(g,x,y,d,w,h,c,rot=0){
 const m=mesh(g,cache('plane',()=>new T.PlaneGeometry(1,1)),x,y,d,c,rot)
 m.scale.set(w,h,1);m.userData.dim=[w,h,0]
 return m
}
export function solid(x,d,w,l,kind='fixture'){
 const rect={x,d,w,l,kind}
 fixed.push(rect)
 if(kind==='wall')walls.push(rect)
 if(kind==='fixture')footprints.push(rect)
 return rect
}
export function movable(id,zh,en,x,d,w,l,angle=0){
 const g=group(home,x,0,d,angle)
 g.name=id
 const item={id,zh,en,x,d,w,l,group:g,origin:[x,d,w,l,angle],turns:0}
 g.userData.furniture=item
 furniture.push(item)
 units.push(g)
 return g
}
// Photographic overlays are distinct from the material mesh so the public build
// can omit every source sample without changing geometry or light-map coordinates.
export function photo(g,key,x,y,d,w,h,rot=0,opts={}){
 const m=plane(g,x,y,d,w,h,0xffffff,rot)
 m.userData.photo=key
 m.userData.opts=opts
 paintings.push(m)
 return m
}
export function pane(g,x,y,d,w,h,rot=0,color=0x465557,opacity=.22){
 const m=plane(g,x,y,d,w,h,new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false}),rot)
 m.userData.glass=true
 glass.push(m)
 return m
}
export function light(g,x,y,d,r,h,color=0xfff9dc){
 const m=cylinder(g,x,y,d,r,h,new T.MeshBasicMaterial({color}))
 m.userData.glow=true;emissive.push(m)
 return m
}
export function movablePart(g){
 g.userData.unbaked=true
 return g
}
export function seeded(seed){
 return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
}
