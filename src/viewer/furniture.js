import {T,home,scene} from '../render/kit.js'
import {fixed,furniture,which,nearest,r} from './plan.js'

// Each edit is stored as a centre and a quarter-turn relative to the surveyed
// transform. The measured layout always remains available as a separate view.
const initial=o=>[o.origin[0],o.origin[1],0]
const isHome=(o,x,d,t)=>Math.abs(o.origin[0]-x)+Math.abs(o.origin[1]-d)<1e-5&&!t
const size=(o,t)=>t%2?[o.origin[3],o.origin[2]]:o.origin.slice(2,4)
function place(o,x,d,turns){
 const [w,l]=size(o,turns)
 Object.assign(o,{x,d,turns,w,l})
 o.group.position.set(x,d>6.445&&x<2.63?-.03:0,-d)
 if(isHome(o,x,d,turns))o.group.position.y=o.height
 o.group.rotation.y=o.origin[4]+turns*Math.PI/2
 o.group.updateMatrixWorld(true)
}
function fits(o,x,d,t,viewer){
 const [w,l]=size(o,t)
 for(const u of [-1,1])for(const v of [-1,1]){
   if(!which(x+u*w/2,d+v*l/2))return false
 }
 for(const list of [fixed,furniture])for(const b of list){
   if(o===b)continue
   // A small stand sits behind the raised edge of the balcony planter.
   if(b.kind==='fixture'&&isHome(o,x,d,t))continue
   if(Math.abs(x-b.x)>=(b.w+w)/2-.0005||Math.abs(d-b.d)>=(b.l+l)/2-.0005)continue
   // Two seats tuck under the dining top. The backs have to stay outside
   // the apron and the seats between the two legs while sliding in or out.
   if((o.id==='table'||b.id==='table')&&t===0&&!b.turns){
     const chair=o.id==='table'?b:o
     const sign=chair===o?1:-1
     const dx=(x-b.x)*sign,dd=(d-b.d)*sign
     if(chair.id==='chair2'&&dd>.29&&Math.abs(dx)<.259)continue
     if(chair.id==='chair3'&&dx<-.454&&Math.abs(dd)<.073)continue
   }
   return false
 }
 if(viewer){
   const u=Math.max(0,Math.abs(x-viewer.x)-w/2)
   const v=Math.max(0,Math.abs(d-viewer.d)-l/2)
   if(u*u+v*v<r*r)return false
 }
 return true
}
function contactMap(){
 const size=128,a=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=Math.abs((x+.5)/size*2-1),v=Math.abs((y+.5)/size*2-1)
    const q=Math.hypot(Math.max(0,u-.48),Math.max(0,v-.48))
    const i=(x+y*size)*4
    a[i]=43;a[i+1]=28;a[i+2]=16
    a[i+3]=Math.round(255*Math.exp(-10*q*q))
 }
 const tex=new T.DataTexture(a,size,size)
 tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
function contactShadows(){
 const map=contactMap(),geo=new T.PlaneGeometry(1,1)
 const all=new T.Group()
 all.name='Contact shadows'
 home.add(all)
 for(const o of furniture){
   const solid=/Bed|wardrobe|media|nightstand|sofa|chaise/.test(o.id)
   const shadow=new T.Mesh(geo,new T.MeshBasicMaterial({map,depthWrite:false,transparent:true,opacity:solid?.43:.20}))
   shadow.rotation.x=-Math.PI/2
   shadow.raycast=()=>{}
   all.add(shadow)
 }
 return {
   draw(on){
     all.visible=on
     if(!on)return
     for(const [i,o] of furniture.entries()){
       const shadow=all.children[i]
       shadow.position.set(o.x,o.d>6.445&&o.x<2.63?-.0315:.0014,-o.d)
       shadow.scale.set(o.w*1.37+.18,o.l*1.37+.18,1)
     }
   }
 }
}
export function arrangement(lights,pos,refresh){
 let enabled=false,selected=null
 const placed=new Map(),shadows=contactShadows()
 for(const o of furniture)o.height=o.group.position.y
 shadows.draw(false)
 const key='RoomTwin-layout-'+lights.key
 function read(){
   try{
     const json=JSON.parse(sessionStorage.getItem(key))
     if(!Array.isArray(json))return
     for(const [id,x,d,t] of json){
       const o=furniture.find(a=>a.id===id)
       if(!o||![x,d,t].every(Number.isFinite)||t%1||t>3||t<0)continue
       placed.set(o,[x,d,t])
     }
     for(const [o,a] of placed)place(o,...a)
     const valid=[...placed].every(([o,a])=>fits(o,...a,null))
     for(const o of placed.keys())place(o,...initial(o))
     if(!valid)placed.clear()
   }catch{}
 }
 read()
 function save(){
   try{
     sessionStorage.setItem(key,JSON.stringify([...placed].map(([o,p])=>[o.id,...p])))
   }catch{}
 }
 function light(){
   lights.edit(enabled,enabled&&placed.size>0)
   shadows.draw(enabled&&placed.size>0)
   scene.updateMatrixWorld(true)
   refresh()
 }
 function select(item){
   if(selected)selected.group.userData.selection.value=0
   selected=enabled?item:null
   if(selected)selected.group.userData.selection.value=1
   refresh()
 }
 function unstick(){
   const dest=nearest(pos.x,pos.d,undefined,3)
   if(dest)Object.assign(pos,dest)
 }
 function toggle(on){
   enabled=on;select(null)
   for(const [o,a] of placed)place(o,...(enabled?a:initial(o)))
   unstick();light()
 }
 function move(x,d,t=selected?.turns,slide=false){
   const o=selected
   if(!enabled||!o||![x,d,t].every(Number.isFinite))return false
   t=(t+4)%4
   if(!fits(o,x,d,t,pos)){
     if(!slide||t!==o.turns)return false
     if(Math.abs(x-o.x)>.001&&fits(o,x,o.d,t,pos))d=o.d
     else if(Math.abs(d-o.d)>.001&&fits(o,o.x,d,t,pos))x=o.x
     else return false
   }
   place(o,x,d,t)
   if(isHome(o,x,d,t))placed.delete(o)
   else placed.set(o,[x,d,t])
   light();save()
   return true
 }
 function rotate(){
   if(!selected)return false
   const o=selected,t=(o.turns+1)%4
   // Near a wall, allow a small centre adjustment to keep the turn inside.
   if(move(o.x,o.d,t))return true
   for(let r=.03;r<=.43;r+=.03)for(let k=0;k<16;k++){
     if(move(o.x+r*Math.sin(k*Math.PI/8),o.d+r*Math.cos(k*Math.PI/8),t))return true
   }
   return false
 }
 function restore(all=false){
   if(!enabled)return false
   if(!all&&selected){
     if(!fits(selected,...initial(selected),null))return false
     place(selected,...initial(selected));placed.delete(selected)
   }else{
     for(const o of placed.keys())place(o,...initial(o))
     placed.clear()
   }
   unstick();light();save()
   return true
 }
 return {toggle,select,move,restore,rotate,get enabled(){return enabled},get selected(){return selected},get count(){return placed.size}}
}
