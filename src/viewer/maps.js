import {T,roof,home,scene,outside,paintings,glass,emissive,spinners} from '../render/kit.js'
import {areas,rooms,walls,windows,footprints,furniture,fixed} from './plan.js'

const names={
 balcony:[.96,7.56,'3.2 × 1.8'],master:[4.35,6.46,'3.0 × 3.6'],
 living:[.98,5.04,'3.2 × 3.4'],bath:[4.91,3.77,'1.8 × 1.6'],
 hall:[3.26,3.52,''],study:[4.32,1.39,'3.0 × 2.8'],
 dining:[1.43,2.44,''],kitchen:[1.60,-.21,'1.9 × 2.4'],entry:[-.007,.61,'']
}
const PI=Math.PI
const font=' system-ui, "PingFang SC", sans-serif'
const ratio=()=>Math.min(2.5,devicePixelRatio*1.25)
function context(el,w,h){
 const s=ratio()
 if(el.width!==Math.round(w*s)||el.height!==Math.round(h*s)){
   el.width=Math.round(w*s);el.height=Math.round(h*s)
 }
 const c=el.getContext('2d')
 c.setTransform(s,0,0,s,0,0)
 c.clearRect(0,0,w,h)
 return c
}
function disc(c,x,y,r,fill,line,w=1){
 c.beginPath();c.arc(x,y,r,0,2*PI)
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
}
function pin(c,x,y,yaw,s=1){
 c.save()
 c.translate(x,y);c.rotate(yaw);c.scale(s,s)
 const glow=c.createRadialGradient(0,0,8,0,0,47)
 glow.addColorStop(0,'#01bcafa8');glow.addColorStop(1,'#00bbaa00')
 c.beginPath();c.moveTo(0,0);c.arc(0,0,47,-2.36,-.78);c.closePath()
 c.fillStyle=glow;c.fill()
 c.shadowColor='#07363465';c.shadowBlur=6;c.shadowOffsetY=2
 disc(c,0,0,9.6,'#04887e','#fff',2.2)
 c.shadowColor='transparent'
 c.beginPath();c.moveTo(0,-5.5);c.lineTo(4.6,4.7);c.lineTo(0,2.6);c.lineTo(-4.6,4.7);c.closePath()
 c.fillStyle='white';c.fill()
 c.restore()
}
function rect(c,x,y,w,h,r,fill,stroke){
 c.beginPath();c.roundRect(x,y,w,h,r)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.stroke()}
}
function furnishing(c,o,selected,mini){
 const {w,l,id}=o
 c.save()
 c.translate(o.x,-o.d)
 const fill=selected?'#6bcab9':mini?'#efefea61':'#e1d6c5'
 const fine=selected?'#0b7e78':mini?null:'#aa9c88'
 const stroke=selected?'#008b80':mini?null:'#968b7c'
 c.lineWidth=selected?.025:.014
 const round=/rattan|tea|stand|fan/.test(id)
 if(round)disc(c,0,0,w*.49,fill,stroke,c.lineWidth)
 else rect(c,-w/2,-l/2,w,l,.035,fill,stroke)
 if(!mini){
   const [,,u,v,a]=o.origin
   c.rotate(-PI/2*o.turns)
   const box=(x,y,w,h,r=.03,bg=null)=>rect(c,x,y,w,h,r,bg,fine)
   if(id==='sofa'){
    box(-u*.44,-v*.46,.161,v*.92)
    for(let j=0;j<3;j++)box(-u*.21,-v*.44+j*v*.296,u*.66,v*.29,.052)
   }else if(id==='chaise'){
    box(-u*.48,-v*.41,u*.96,v*.16)
    box(-u*.435,-v*.21,u*.87,v*.642,.05)
   }else if(id.startsWith('chair')||id==='deskChair'){
    c.rotate(-a)
    box(-.17,.125,.34,.047)
   }else if(id.endsWith('Bed')){
    let width=u,len=v
    if(id==='masterBed'){c.rotate(-PI/2);width=v;len=u}
    box(-width*.47,-len*.482,width*.94,len*.921,.035,selected?'#9ee0d3':'#f4eadd')
    for(const x of [-.222,.222])box(x*width-.29,len*.213,.58,.33,.07,selected?'#dff4eb':'#fff9ed')
    box(-width*.47,-len*.482,width*.94,len*.552,.025,selected?'#b3e1d0':'#eee1c8')
   }else if(id==='media')box(-.121,-.657,.061,1.291)
   else if(id.startsWith('rattan')){
    c.rotate(-a);c.beginPath();c.arc(0,0,.183,-.05,PI+.05);c.strokeStyle=fine;c.stroke()
   }else if(id==='wardrobe'||id==='rack'){
    for(const x of [-.33,0,.33])box((x-.152)*u,-v*.433,u*.304,v*.87,.01)
   }else if(id==='desk')box(-.23,-.14,.396,.245,.012)
 }
 c.restore()
}
function diagram(el,pos,room,en,selection,mini,layout){
 const w=mini?el.clientWidth:innerWidth,h=mini?el.clientHeight:innerHeight
 if(!w||!h)return
 const c=context(el,w,h)
 const {scale:s,x,y}=mini?{scale:Math.min((w-14)/6.96,(h-14)/10.17),x:w/2,y:h/2}:layout
 const x0=x-2.56*s,y0=y+3.49*s
 c.save();c.translate(x0,y0);c.scale(s,s)
 const roomFill=mini?'#fffff51f':'#fffdf6'
 for(const [key,l,r,t,b] of areas){
   c.fillStyle=key===room?(mini?'#a2edda6b':'#e2f3ec'):roomFill
   c.fillRect(l,-b,r-l,b-t)
 }
 // The short approach to the sill lies outside the surveyed interior.
 c.lineWidth=mini?.045:.019
 c.setLineDash([.092,.057])
 rect(c,-.458,.09,.914,1.065,0,mini?'#ffffff18':'#f5f2ea70',mini?'#ffffff9a':'#8d8e83')
 c.setLineDash([])
 if(!mini){
   c.lineWidth=.019;c.strokeStyle='#8d8e83'
   rect(c,3.42,-8.55,1.74,.73,0,'#f1ede3','#a8a99d')
   rect(c,5.82,-2.20,.79,1.64,0,'#f1ede3','#a8a99d')
   c.strokeStyle='#c3c3b3'
   c.setLineDash([.052,.039]);c.lineWidth=.015
   for(const [a,b,d] of [[-.665,2.56,3.04],[-.665,.56,1.2]]){
     c.beginPath();c.moveTo(a,-d);c.lineTo(b,-d);c.stroke()
   }
   c.setLineDash([])
 }
 c.lineWidth=.012
 for(const o of footprints){
   rect(c,o.x-o.w/2,-o.d-o.l/2,o.w,o.l,.023,mini?'#fff4':'#dce1df',mini?null:'#97a2a1')
 }
 if(!mini){
   rect(c,2.071,-.287,.35,.457,.044,'#f5f7f5','#97a2a1')
   rect(c,4.147,-4.46,.46,.258,.082,'#f5f7f5','#97a2a1')
   disc(c,5.092,-4.118,.147,'#fafaf8','#97a2a1',.018)
   for(const x of [1.484,1.815])disc(c,x,1.093,.113,'#c0c3c1','#849490',.019)
 }
 for(const o of furniture)furnishing(c,o,o===selection,mini)
 for(const {x,d,w,l} of walls){
   const bw=Math.max(w,mini?.12:.08),bl=Math.max(l,mini?.12:.08)
   c.fillStyle=mini?'#fffff6da':'#414d4d'
   c.fillRect(x-bw/2,-d-bl/2,bw,bl)
 }
 c.fillStyle=mini?'#e3f8f5d8':'#847063'
 for(const {kind,x,d,w,l} of fixed){
   if(kind==='door'||kind==='glass')c.fillRect(x-w/2,-d-l/2,w,l)
 }
 for(const [x,d,u,v] of windows){
   const width=Math.max(.085,u-x),height=Math.max(.085,v-d)
   rect(c,(x+u-width)/2,(-d-v-height)/2,width,height,0,mini?'#8fd6d7':'#c1e3e3',mini?null:'#48888d')
 }
 c.restore()
 if(!mini){
   const size=Math.max(s<36?10:11,Math.min(16,Math.round(s*(en?.165:.206))))
   c.textAlign='center';c.textBaseline='middle'
   for(const [key,[px,pd,dim]] of Object.entries(names)){
     if(key==='hall'&&s<39)continue
     if(selection&&s<39)continue
     const label=rooms[key][en]
     const xx=x0+px*s,yy=y0-pd*s
     const small=key==='hall'||key==='entry'
     const dimension=dim&&s>41&&!selection
     const focus=key===room
     c.font='600 '+(small?Math.min(size,12):size)+'px'+font
     const wide=c.measureText(label).width+(s<39?8:16)
     if(selection&&Math.abs(selection.x-px)*s<(wide+selection.w*s)/2+4&&
         Math.abs(selection.d-pd)*s<(size*1.68+selection.l*s)/2+4)continue
     c.save()
     c.globalAlpha=selection?.67:1
     rect(c,xx-wide/2,yy-size*.84-(dimension?6:0),wide,1.68*size+(dimension?2:0),6,focus?'#137a73':'#fffffff0')
     c.fillStyle=focus?'#fff':'#313d3e'
     c.fillText(label,xx,yy-(dimension?5:0))
     if(dimension){
       c.font='520 '+Math.max(10,size-3)+'px'+font
       const m='≈ '+dim+' m'
       const w=c.measureText(m).width+10
       rect(c,xx-w/2,yy+size*.54,w,size*1.25,5,'#fffefbe6')
       c.fillStyle='#4c5c5b';c.fillText(m,xx,yy+size*1.15)
     }
     c.restore()
   }
   if(selection){
     const {x,d,w,l}=selection
     c.strokeStyle='#187e74';c.lineWidth=2
     c.strokeRect(x0+(x-w/2)*s,y0-(d+l/2)*s,w*s,l*s)
   }
 }
 pin(c,x0+pos.x*s,y0-pos.d*s,pos.yaw,mini?.665:1.05)
}
function section(){
 const cap=new T.Group()
 cap.name='Section at 1.46 m'
 const cube=new T.BoxGeometry(),mat=new T.MeshBasicMaterial({color:0xfffcf2})
 for(const {x,d,w,l} of walls){
   if(windows.some(([u,v,a,b])=>Math.abs(x-(a+u)/2)<.11&&Math.abs(d-(b+v)/2)<.11))continue
   const m=new T.Mesh(cube,mat)
   m.position.set(x,1.465,-d);m.scale.set(w+.006,.022,l+.006)
   cap.add(m)
 }
 const base=new T.MeshBasicMaterial({color:0x69665f})
 for(const [x,d,w,l] of [[.939,4.179,3.51,8.45],[1.597,-.78,2.08,1.365],[4.326,3.923,3.317,8.02]]){
   const m=new T.Mesh(cube,base)
   m.position.set(x,-.147,-d);m.scale.set(w,.145,l)
   cap.add(m)
 }
 scene.add(cap)
 cap.visible=false
 return cap
}
export function maps(mini,overlay,lights){
 const doll=new T.OrthographicCamera(-6,6,6,-6,.1,65)
 const cap=section(),sky=scene.background
 const hide=[...glass,...emissive,...spinners,scene.getObjectByName('vanityMirror')].filter(Boolean)
 for(const t of paintings)if(t.getWorldPosition(new T.Vector3()).y>1.15)hide.push(t)
 const visible=new Map(hide.map(o=>[o,o.visible]))
 const v=new T.Vector3()
 const controls={panX:0,panY:0,zoom:1,angle:-.49,elev:1.065}
 let mode='walk',layout={}
 function show(name){
   if(name!==mode)Object.assign(controls,{panX:0,panY:0,zoom:1})
   mode=name
   const cut=mode==='doll'
   scene.background=cut?null:sky
   roof.visible=outside.visible=!cut;cap.visible=cut
   lights.shared.plan.value=cut?1:0
   for(const [o,normal] of visible)o.visible=!cut&&normal
   overlay.hidden=mode==='walk'
 }
 function frame(top,bottom,side){
   const landscape=innerWidth>=580&&innerHeight<=560
   const margin=landscape?Math.min(181,Math.round(innerWidth*.238)):0
   if(landscape){top=9;bottom=9}
   const w=innerWidth-Math.max(margin,side)-margin,h=Math.max(90,innerHeight-top-bottom)
   const {angle:a,elev:b,panX,panY,zoom}=controls
   const x=margin+w*.5+panX,y=top+h*.5+panY
   layout={scale:Math.min((w-24)/7.77,(h-12)/10.14)*zoom,x,y}
   if(mode!=='doll')return
   const cos=Math.cos(a),sin=Math.sin(a)
   const width=7.47*Math.abs(cos)+10.12*Math.abs(sin)
   const height=(10.12*Math.abs(cos)+7.47*Math.abs(sin))*Math.sin(b)+2.02*Math.cos(b)
   const scale=Math.min((w-16)/width,(h-2)/height)*zoom
   const at=new T.Vector3(2.79,.605,-3.485)
   doll.position.set(sin*Math.cos(b),Math.sin(b),cos*Math.cos(b)).multiplyScalar(22).add(at)
   doll.lookAt(at)
   Object.assign(doll,{left:-x/scale,right:(innerWidth-x)/scale,top:y/scale,bottom:(y-innerHeight)/scale})
   doll.updateProjectionMatrix();doll.updateMatrixWorld()
 }
 function flat(x,d){return {x:layout.x+layout.scale*(x-2.56),y:layout.y-layout.scale*(d-3.49)}}
 function inverse(x,y){return {x:2.56+(x-layout.x)/layout.scale,d:3.49+(layout.y-y)/layout.scale}}
 function draw(pos,room,en,selection){
   if(mode==='walk'){
     if(mini.clientWidth)diagram(mini,pos,room,en,null,true)
   }else if(mode==='plan')diagram(overlay,pos,room,en,selection,false,layout)
   else{
     const c=context(overlay,innerWidth,innerHeight)
     v.set(pos.x,.18,-pos.d).project(doll)
     pin(c,(v.x+1)*innerWidth*.5,(1-v.y)*innerHeight*.5,Math.atan2(Math.sin(pos.yaw+controls.angle),Math.cos(pos.yaw+controls.angle)*Math.sin(controls.elev)),1.08)
   }
 }
 return {doll,controls,show,frame,draw,flat,inverse}
}
