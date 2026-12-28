import {T,scene,home} from '../render/kit.js'
import {getTrack,projector,footage} from './source.js'
import {create} from '../render/render.js'
import {rooms,which,step,order,nearest,clear,furniture} from './plan.js'
import {route,distance} from './path.js'
import {maps} from './maps.js'
import {arrangement} from './furniture.js'
import {$,icon,language,pressed,notice,button} from './controls.js'
import {reflections} from '../render/reflections.js'
import {fan} from '../scene/fan.js'
import {optics} from '../render/optics.js'
import {captureInteriors} from '../render/probes.js'

const clamp=T.MathUtils.clamp
const canvas=$('view')
const coarse=matchMedia('(pointer:coarse)').matches
const defaults={panX:0,panY:0,zoom:1,angle:-.49,elev:1.065}
const pos={x:0,y:1.366,d:0,yaw:0,pitch:0,roll:0}
const camera=new T.PerspectiveCamera(65,1,.025,151)
const keys=new Set(),joy={x:0,y:0},pointers=new Map()
let mode='walk',en=0,room='',dirty=true,zoom=1,trip=[],drag=null,pinch=null,quiet=false,suspended=false
let renderer,config,lights,track,survey,editor,atlas,film,gloss,fanMotor,lens,probes
let tipTimer=0,first=true,last=performance.now(),manualCamera=false,contextLost=false
const t=(a,b)=>en?b:a
const refresh=()=>{dirty=true}
const activeCamera=()=>mode==='doll'?atlas.doll:camera
const ray=new T.Raycaster(),mouse=new T.Vector2(),horizontal=new T.Plane(new T.Vector3(0,1,0),0)
const target=new T.Mesh(new T.RingGeometry(.103,.124,48),new T.MeshBasicMaterial({color:0xe4fff7,transparent:true,opacity:.94,depthWrite:false}))
target.rotation.x=-Math.PI/2;target.visible=false;target.raycast=()=>{}
scene.add(target)
function menu(id,open){
 $(id).hidden=!open
 $(id==='places'?'where':'objects').setAttribute('aria-expanded',String(open))
}
function menus(){
 menu('places',false);menu('choices',false)
}
function setRoom(){
 const id=which(pos.x,pos.d)||'entry'
 if(room===id)return
 room=id
 $('where').innerHTML=rooms[room][en]+icon('down')
 $('where').title=t('前往房间','Choose a room')
 for(const b of $('places').children)b.classList.toggle('on',room===b.dataset.room)
}
function hint(){
 let text
 if(editor.enabled)text=editor.selected?
   t('拖动摆放 · 方向键微调','Drag to place · Arrow keys to nudge'):t('点选并拖动家具 · 在平面图中更方便','Drag furniture · Try the floor plan for precise placement')
 else if(mode==='walk')text=coarse?t('摇杆行走 · 滑动环顾 · 点地前往','Joystick to walk · Swipe to look · Tap the floor'):
    t('WASD 行走　·　拖动环顾　·　点地前往','WASD to walk  ·  Drag to look  ·  Click the floor')
 else if(mode==='doll')text=t('拖动旋转 · 点击地面进入','Drag to orbit · Tap the floor to enter')
 else text=t('点击进入房间 · 尺寸为估算值','Tap to enter · Dimensions are approximate')
 $('tip').textContent=text;$('tip').style.opacity=1
 clearTimeout(tipTimer)
 if(mode==='walk'||editor.enabled)tipTimer=setTimeout(()=>$('tip').style.opacity=0,6200)
}
function setEditor(){
 const item=editor.selected
 document.body.classList.toggle('editing',editor.enabled)
 button('edit','edit',editor.enabled?t('查看原貌','Original'):t('布置家具','Arrange'),true)
 pressed('edit',editor.enabled)
 $('editBar').hidden=!editor.enabled
 $('objects').innerHTML=(item?(en?item.en:item.zh):t('选择家具','Select item'))+icon('down')
 $('reset').disabled=$('rotate').disabled=!item
 $('resetAll').disabled=!editor.count
 for(const b of $('choices').children)b.classList.toggle('on',b.dataset.id===item?.id)
 refresh()
}
function select(item){
 editor.select(item)
 menu('choices',false)
 setEditor();hint()
}
function languageUI(){
 language(en,config.film)
 $('places').replaceChildren(...order.map((key,i)=>{
   const b=document.createElement('button')
   b.dataset.room=key
   b.innerHTML='<span>0'+(i+1)+'</span>'+rooms[key][en]
   b.onclick=()=>go(key)
   return b
 }))
 $('choices').replaceChildren(...furniture.map(item=>{
   const b=document.createElement('button')
   b.dataset.id=item.id;b.textContent=en?item.en:item.zh
   b.onclick=()=>{
     select(item)
     if(mode==='walk'&&distance(pos,item)>3.6)change('plan')
   }
   return b
 }))
 room='';setRoom();setEditor();film.language();hint();refresh()
}
function stop(){
 trip=[];target.visible=false;keys.clear();joy.x=joy.y=0
 $('stick').firstElementChild.style.transform=''
}
function manual(){
 film.independent()
 if(manualCamera){
   const p=nearest(pos.x,pos.d)
   if(p)Object.assign(pos,p)
   pos.roll=0;pos.y=1.366;manualCamera=false
 }
 if(trip.length){trip=[];target.visible=false}
 if(mode==='walk')$('tip').style.opacity=0
 refresh()
}
function fitFilm(){
 if(film.visible()&&!film.paired&&(innerWidth<730||innerHeight<=560)&&(mode!=='walk'||editor.enabled))film.toggle()
}
function change(name,fromMovie=false){
 stop();menus()
 if(!fromMovie)manual()
 mode=name
 if(!fromMovie)fitFilm()
 document.body.dataset.mode=mode
 atlas.show(mode)
 for(const k of ['walk','doll','plan'])pressed(k,k===mode)
 $('zoom').hidden=mode==='walk';$('map').hidden=mode!=='walk'
 if(!fromMovie)hint()
 refresh()
}
function toggleEdit(){
 if(quiet)hideControls()
 manual();stop();menus()
 editor.toggle(!editor.enabled)
 fitFilm()
 setEditor();hint()
}
function go(id){
 if(!rooms[id])return
 change('walk')
 const [x,d,yaw,pitch]=rooms[id].slice(6)
 const p=nearest(x,d,undefined,2.6)
 if(!p){notice(t('此处已被家具占用','No open spot here'));return}
 Object.assign(pos,p,{y:1.366,yaw,pitch,roll:0})
 if(editor.selected)select(null)
 zoom=1;resize()
 setRoom()
}
function align(sample){
 if(mode!=='walk')change('walk',true)
 if(editor.enabled){editor.toggle(false);setEditor()}
 stop();manualCamera=true
 Object.assign(pos,sample)
 $('tip').style.opacity=0;refresh()
}
function hideControls(){
 if(film.paired)film.independent()
 quiet=!quiet
 $('hud').hidden=quiet;$('restore').hidden=!quiet
 menus();stop();refresh()
}
function resize(){
 let width=innerWidth,height=innerHeight
 fitFilm()
 if(film.paired){
   const top=document.querySelector('header').getBoundingClientRect().bottom+9
   const bottom=height>560?innerHeight-$('modes').getBoundingClientRect().top+13:10
   const space=Math.max(96,height-top-bottom-91)
   width=Math.floor(Math.min((width-36)*.5,space*720/1272))
   height=Math.round(width*1272/720)
   document.body.style.setProperty('--frame-width',width+'px')
   document.body.style.setProperty('--frame-height',height+'px')
   document.body.style.setProperty('--frame-top',Math.floor(top+(space-height)*.5)+'px')
 }
 camera.aspect=width/height
 camera.fov=film.paired?2*Math.atan(636/track.focus)*180/Math.PI:clamp(2*Math.atan(Math.tan(.85)/camera.aspect)*180/Math.PI,59,94)
 camera.zoom=film.paired?1:zoom;camera.updateProjectionMatrix()
 if(renderer.getPixelRatio()!==Math.min(1.8,devicePixelRatio))renderer.setPixelRatio(Math.min(1.8,devicePixelRatio))
 renderer.setSize(width,height,false)
 refresh()
}
function scale(mult){
 if(film.paired)return
 if(mode==='walk'){
   zoom=clamp(zoom*mult,.88,1.76)
   camera.zoom=zoom;camera.updateProjectionMatrix()
 }else atlas.controls.zoom=clamp(atlas.controls.zoom*mult,.67,3.3)
 refresh()
}
function pointAt(x,y,height=0){
 if(mode==='plan')return atlas.inverse(x,y)
 ray.setFromCamera(mouse.set(2*x/innerWidth-1,1-2*y/innerHeight),activeCamera())
 horizontal.constant=-height
 const v=ray.ray.intersectPlane(horizontal,new T.Vector3())
 return v?{x:v.x,d:-v.z}:null
}
function hit(x,y){
 if(mode==='plan'){
   const p=atlas.inverse(x,y)
   return {p,item:furniture.find(o=>Math.abs(o.x-p.x)<o.w/2&&Math.abs(o.d-p.d)<o.l/2)}
 }
 ray.setFromCamera(mouse.set(2*x/innerWidth-1,1-2*y/innerHeight),activeCamera())
 const hits=ray.intersectObject(home,true)
 outer:for(const h of hits){
   let item=null
   for(let o=h.object;o;o=o.parent){
     if(!o.visible)continue outer
     if(o.userData.furniture)item=o.userData.furniture
   }
   if(mode==='doll'&&!item&&h.point.y>1.46)continue
   return {p:{x:h.point.x,d:-h.point.z},height:h.point.y,item,object:h.object}
 }
 return {}
}
function walkTo(p){
 if(!p)return false
 const path=route(pos,p)
 if(!path){notice(t('这里无法落脚','There is no clear path here'));return false}
 if(distance(pos,path.at(-1))<.055)return true
 trip=path
 const g=trip.at(-1)
 target.position.set(g.x,g.d>6.445&&g.x<2.63?-.027:.015,-g.d)
 target.visible=true;refresh()
 return true
}
function arrive(p){
 if(!p)return
 if(mode==='walk'){
   walkTo(p);return
 }
 const id=which(p.x,p.d)
 if(!id)return
 const dest=nearest(p.x,p.d,undefined,1.42)
 if(!dest||which(dest.x,dest.d)!==id){go(id);return}
 change('walk')
 const [, ,az,el]=rooms[id].slice(6)
 const [,,l,r,b,a]=rooms[id]
 const x=(r+l)*.5-dest.x,d=(b+a)*.5-dest.d
 const yaw=distance(dest,{x:rooms[id][6],d:rooms[id][7]})<.55||Math.hypot(x,d)<.3?az:Math.atan2(x,d)
 Object.assign(pos,dest,{y:1.366,yaw,pitch:el,roll:0})
 setRoom()
}
function pointerDown(e){
 if(e.button!==0&&e.button!==2)return
 if(film.paired){manual();return}
 menus()
 const x=e.clientX,y=e.clientY
 canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x,y})
 if(pointers.size>1){
   const [a,b]=[...pointers.values()]
   pinch=Math.hypot(a.x-b.x,a.y-b.y)
   drag=null;return
 }
 manual()
 drag={id:e.pointerId,x,y,sx:x,sy:y,pan:e.button===2||e.shiftKey,active:false,blocked:false}
 if(editor.enabled){
   const h=hit(x,y)
   if(h.item){
     const repeated=editor.selected===h.item
     select(h.item)
     drag.repeated=repeated
     const plane=mode==='walk'?clamp(h.height,.035,Math.min(1.13,pos.y-.18)):0
     const p=pointAt(x,y,plane)
     if(p)drag.object={plane,p,x:h.item.x,d:h.item.d}
   }
 }
}
function pointerMove(e){
 if(!pointers.has(e.pointerId))return
 const x=e.clientX,y=e.clientY,prior=pointers.get(e.pointerId)
 pointers.set(e.pointerId,{x,y})
 if(pointers.size>1){
   const [a,b]=[...pointers.values()]
   const d=Math.hypot(a.x-b.x,a.y-b.y)
   if(mode!=='walk'&&pointers.size===2)pan((x-prior.x)*.5,(y-prior.y)*.5)
   if(pinch&&d>15)scale(d/pinch)
   pinch=d;return
 }
 if(e.pointerId!==drag?.id)return
 if(!drag.active&&Math.hypot(x-drag.sx,y-drag.sy)<(e.pointerType==='touch'?7:3))return
 drag.active=true
 const u=x-drag.x,v=y-drag.y
 drag.x=x;drag.y=y
 if(drag.object){
   const a=drag.object,p=pointAt(x,y,a.plane)
   if(!p)return
   drag.blocked=!editor.move(a.x+p.x-a.p.x,a.d+p.d-a.p.d,undefined,true)
   $('resetAll').disabled=!editor.count
 }else if(mode==='walk'){
   const speed=(e.pointerType==='touch'?.0052:.00345)/zoom
   pos.yaw-=u*speed
   pos.pitch=clamp(pos.pitch+v*speed,-1.46,1.46)
 }else{
   const c=atlas.controls
   if(mode==='plan'||drag.pan)pan(u,v)
   else{
     c.angle-=u*.007
     c.elev=clamp(c.elev+v*.005,.46,1.51)
   }
 }
 refresh()
}
function pan(dx,dy){
 const c=atlas.controls
 c.panX=clamp(c.panX+dx,-innerWidth*.82,innerWidth*.82)
 c.panY=clamp(c.panY+dy,-innerHeight*.87,innerHeight*.87)
 refresh()
}
function pointerEnd(e){
 pointers.delete(e.pointerId)
 if(pointers.size<2)pinch=null
 if(!drag||drag.id!==e.pointerId)return
 const a=drag;drag=null
 if(e.type!=='pointerup')return
 if(a.repeated&&!a.active){select(null);return}
 if(a.blocked)notice(t('已避开障碍物','Furniture cannot overlap'))
 if(!a.active&&!a.object&&!a.pan){
   const h=hit(e.clientX,e.clientY)
   if(editor.enabled){
     if(editor.selected&&!h.item&&h.p&&(mode!=='walk'||h.height<.05)){
       if(!editor.move(h.p.x,h.p.d))notice(t('空间不足，请换个位置','Not enough space here'))
       setEditor()
     }else if(!editor.selected&&!h.item&&mode==='walk'&&h.height<.047)arrive(h.p)
     else select(h.item||null)
   }else if(mode!=='walk'||h.height<.047)arrive(h.p)
 }
}
function steer(e){
 const stick=$('stick')
 if(!stick.hasPointerCapture(e.pointerId))return
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 const m=Math.max(34,Math.hypot(x,y))
 joy.x=x/m;joy.y=y/m
 stick.firstElementChild.style.transform='translate('+joy.x*31+'px,'+joy.y*31+'px)'
}
function bind(){
 // A background tab can lose its GPU buffers while the JS scene remains.
 // Rebuild the offscreen maps without reloading or clearing trial furniture.
 canvas.addEventListener('webglcontextlost',event=>{
   event.preventDefault()
   contextLost=true
   stop();drag=null;pointers.clear()
   film.independent()
   survey?.release();gloss.release();lens.release();probes.target.dispose()
   window.startup.restore(t('正在恢复三维画面…','Restoring the 3D view…'))
   $('loading').hidden=false
   $('loading').classList.remove('done')
 })
 canvas.addEventListener('webglcontextrestored',()=>{
   const controls={...atlas.controls}
   atlas.show('walk')
   const trial=editor.enabled,selected=editor.selected,pose={...pos}
   if(trial)editor.toggle(false)
   lights.shared.reflectFloor.value=0
   lights.shared.floorReflection.value=null
   probes.capture()
   if(trial){
     editor.toggle(true);editor.select(selected)
     Object.assign(pos,pose)
   }
   atlas.show(mode)
   Object.assign(atlas.controls,controls)
   gloss.invalidate()
   contextLost=false;first=true;last=performance.now()
   resize();refresh()
 })
 $('where').onclick=()=>{menu('places',$('places').hidden);menu('choices',false)}
 $('objects').onclick=()=>{menu('choices',$('choices').hidden);menu('places',false)}
 $('movie').onclick=()=>{
   menus()
   if(!film.visible()&&(innerWidth<730||innerHeight<=560)){
     if(mode!=='walk')change('walk')
     if(editor.enabled)toggleEdit()
   }
   film.toggle()
 }
 $('lang').onclick=()=>{en=1-en;languageUI()}
 $('map').onclick=()=>change('plan')
 for(const key of ['walk','doll','plan'])$(key).onclick=()=>change(key)
 $('edit').onclick=toggleEdit
 $('rotate').onclick=()=>{if(!editor.rotate())notice(t('周围空间不足','Not enough room to turn'));setEditor()}
 $('reset').onclick=()=>{if(!editor.restore())notice(t('原位已被占用，可全部复位','Original spot occupied. Try Reset all.'));setEditor()}
 $('resetAll').onclick=()=>{editor.restore(true);select(null)}
 $('quiet').onclick=$('restore').onclick=hideControls
 $('info').onclick=()=>{menus();stop();$('about').showModal()}
 $('closeHelp').onclick=()=>$('about').close()
 $('about').onclick=e=>{if(e.target===$('about'))$('about').close()}
 $('full').onclick=async()=>{
   if(document.fullscreenElement)await document.exitFullscreen()
   else try{await document.documentElement.requestFullscreen()}catch{hideControls()}
 }
 document.onfullscreenchange=()=>button('full',document.fullscreenElement?'exit':'full',document.fullscreenElement?t('退出全屏','Exit full screen'):t('全屏','Full screen'))
 $('plus').onclick=()=>scale(1.2)
 $('minus').onclick=()=>scale(1/1.2)
 $('center').onclick=()=>{Object.assign(atlas.controls,defaults);refresh()}
 window.addEventListener('resize',resize)
 canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0012))},{passive:false})
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=pointerDown;canvas.onpointermove=pointerMove
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=pointerEnd
 $('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);manual();steer(e)}
 $('stick').onpointermove=steer
 $('stick').onlostpointercapture=()=>{joy.x=joy.y=0;$('stick').firstElementChild.style.transform=''}
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||$('about').open)return
   if(e.key==='Escape'){
     if(quiet)hideControls()
     else if(!$('places').hidden||!$('choices').hidden)menus()
     else if(editor.selected)select(null)
     else if(editor.enabled)toggleEdit()
     else if(film.visible())film.toggle()
     else if(mode!=='walk')change('walk')
     stop();refresh();return
   }
   if(e.code==='KeyH'&&!e.repeat)hideControls()
   if(/^[1-9]$/.test(e.key)){go(order[Number(e.key)-1]);return}
   if(e.target===$('seek')&&e.code.startsWith('Arrow'))return
   if(!/^(Key[WASDQE]|Arrow(Up|Left|Right|Down)|Shift(Left|Right))$/.test(e.code))return
   e.preventDefault()
   if(editor.selected&&e.code.startsWith('Arrow')){
     const u=(e.code==='ArrowRight')-(e.code==='ArrowLeft'),v=(e.code==='ArrowUp')-(e.code==='ArrowDown')
     const o=editor.selected,a=mode==='walk'?pos.yaw:mode==='plan'?0:-atlas.controls.angle
     const m=e.shiftKey?.10:.025
     if(!editor.move(o.x+m*(u*Math.cos(a)+v*Math.sin(a)),o.d+m*(v*Math.cos(a)-u*Math.sin(a)),o.turns,true))notice(t('已到边界','No space in that direction'))
     setEditor();return
   }
   if(mode==='walk'){keys.add(e.code);if(!e.repeat)manual()}
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{stop();drag=null;pointers.clear();refresh()})
}
const held=(...codes)=>Number(codes.some(c=>keys.has(c)))
function motion(dt){
 if(mode!=='walk')return
 const x=held('KeyD')-held('KeyA')+joy.x,z=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')-joy.y,rot=held('ArrowRight','KeyE')-held('ArrowLeft','KeyQ')
 if(x||z||rot){
   pos.yaw+=rot*dt*1.83
   const m=dt*(held('ShiftLeft','ShiftRight')?2.31:1.34)/Math.max(1,Math.hypot(x,z)),a=pos.yaw
   step(pos,(x*Math.cos(a)+z*Math.sin(a))*m,(z*Math.cos(a)-x*Math.sin(a))*m)
   refresh()
 }else if(trip.length){
   let budget=dt*1.65
   while(trip.length&&budget>0){
     const p=trip[0],d=distance(pos,p)
     if(d<=budget){Object.assign(pos,p);trip.shift();budget-=d}
     else{
       const x=pos.x+(p.x-pos.x)*budget/d,z=pos.d+(p.d-pos.d)*budget/d
       if(clear(x,z)){pos.x=x;pos.d=z}
       else{trip=[]}
       budget=0
     }
   }
   target.visible=!!trip.length
   refresh()
 }
}
function show(c){
 if(lens&&c.isPerspectiveCamera)lens.render(c)
 else renderer.render(scene,c)
}
function draw(){
 setRoom()
 camera.position.set(pos.x,pos.y,-pos.d)
 camera.rotation.set(pos.pitch,-pos.yaw,pos.roll,'YXZ')
 camera.updateMatrixWorld()
 film.sync()
 survey?.enable(mode==='walk'&&!editor.enabled)
 if(mode==='walk'){
   survey?.update(camera)
   gloss?.update(camera)
 }
 if(mode!=='walk'){
   const top=quiet?8:document.querySelector('header').getBoundingClientRect().bottom+6
   const bottom=quiet?8:innerHeight-document.querySelector('.dock').getBoundingClientRect().top+6
   atlas.frame(top,bottom,!quiet&&film.visible()?$('film').clientWidth+20:0)
 }
 if(mode!=='plan')show(activeCamera())
 atlas.draw(pos,room,en,editor.selected)
 if(first){
   first=false
   window.startup.update(6)
   requestAnimationFrame(()=>{if(!contextLost)$('loading').classList.add('done')})
   setTimeout(()=>{if(!contextLost)$('loading').hidden=true},400)
 }
}
function loop(now){
 if(suspended||contextLost){requestAnimationFrame(loop);return}
 const delta=Math.min(.075,(now-last)*.001);last=now
 film.tick();motion(delta)
 const rotating=mode==='walk'&&fanMotor?.tick(now,camera)
 if(dirty){dirty=false;draw()}
 else if(rotating)show(camera)
 requestAnimationFrame(loop)
}
async function run(){
 window.startup.update(1)
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 config=await fetch('./tour.json').then(r=>r.json())
 ;[lights,track]=await Promise.all([create(config,refresh),getTrack(config)])
 window.startup.update(4)
 await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
 probes=captureInteriors(renderer,lights.shared)
 window.startup.update(5)
 survey=track?.key===lights.key&&track.observed?projector(track,lights.shared,refresh):null
 gloss=reflections(renderer,lights.shared)
 fanMotor=fan()
 lens=optics(renderer)
 atlas=maps($('mini'),$('diagram'),lights)
 editor=arrangement(lights,pos,()=>{gloss?.invalidate();refresh()})
 film=footage(track,camera,align,refresh,t,resize)
 bind();go('entry');languageUI()
 window.tour={go,pos,camera,renderer,scene,lights,survey,track,atlas,editor,film,gloss,lens,probes,show,change,walkTo,invalidate:refresh,
   suspend(on){suspended=on;if(on)fanMotor?.still()},
   get mode(){return mode},get walking(){return !!trip.length},get room(){return room}}
 requestAnimationFrame(loop)
}
run().catch(err=>{
 console.error(err)
 window.startup.fail(err instanceof TypeError?'资源加载失败，请检查网络后重试':'无法启动三维漫游，请检查 WebGL 2 和硬件加速。')
})
