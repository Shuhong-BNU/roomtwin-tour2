import {T} from '../render/kit.js'
import {$,button,pressed,notice} from './controls.js'

// Matching is bidirectional. Free navigation seeks the closest recovered pose
// when the user stops. Only explicit alignment or follow can move the camera.
export function footage(track,camera,align,refresh,t,resize){
 const panel=$('film'),video=panel.querySelector('video'),seek=$('seek')
 const forward=new T.Vector3(),pose=new T.Euler()
 const fps=track?.fps||30
 let locked=false,paired=false,tag=0,timeout,pending=0,manual=false,prior='',lastTime=-1
 let presented=null
 const visible=()=>!panel.hidden
 const label=(s)=>{if(prior!==s){$('match').textContent=s;prior=s}}
 function state(){
   button('play',video.paused?'play':'pause',video.paused?t('播放','Play'):t('暂停','Pause'))
   button('follow','follow',locked?t('停止跟随','Unlink'):t('跟随实拍','Follow'),true)
   pressed('follow',locked)
   $('modelBadge').textContent=t('三维还原','3D view')
   button('align','align',paired?t('返回漫游','Back to walk'):t('对齐机位','Align'),true)
   pressed('align',paired)
   if(paired)label(t('实拍 · 已遮字','Footage · masked'))
 }
 function compare(on){
   if(paired===on)return
   paired=on;document.body.classList.toggle('paired',on)
   $('view').title=on?t('点击返回漫游','Tap to return to the walk'):''
   state();resize()
 }
 // The range input rounds a rational frame boundary to a decimal. Seek just
 // inside that frame so that the decoder cannot land on its predecessor.
 function seekTime(time){
   pending=time
   if(!video.readyState)return
   const frame=Math.max(0,Math.min(Math.round(video.duration*fps)-1,Math.round(time*fps)))
   const position=(frame+.01)/fps
   if(Math.abs(video.currentTime-position)>.0001){
     presented=null
     video.currentTime=position
   }
 }
 function poseTime(){
   const t=video.currentTime
   if(!video.paused&&!paired)return t
   if(!video.seeking&&presented!==null&&Math.abs(t-presented)<.086)return presented
   return Math.floor(t*fps+.0001)/fps
 }
 function displayed(_,data){
   if(!video.seeking)presented=data.mediaTime
   video.requestVideoFrameCallback(displayed)
 }
 video.requestVideoFrameCallback?.(displayed)
 function sync(immediate=false){
   if(!visible()||!track||locked||manual||!video.paused)return
   const look=camera.getWorldDirection(forward)
   const best=track.closest(camera.position,look)
   const gap=best.pos.distanceTo(camera.position)
   const match=best.look.dot(look)
   label(match<.64||gap>1.16?t('未拍到此视角','Nearest view'):gap<.42&&match>.944?t('相近机位','Matched view'):t('附近机位','Nearby view'))
   if(!immediate&&tag===best.n+1)return
   tag=best.n+1
   clearTimeout(timeout)
   if(immediate)seekTime(best.time)
   else timeout=setTimeout(()=>{if(!manual&&visible()&&!locked)seekTime(best.time)},150)
 }
 function scrub(){
   const time=video.currentTime
   $('clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0')
   seek.value=time
 }
 function place(){
   if(!track)return
   const time=poseTime()
   const sample=track.at(time)
   pose.setFromQuaternion(sample.q,'YXZ')
   align({x:sample.pos.x,d:-sample.pos.z,y:sample.pos.y,pitch:pose.x,yaw:-pose.y,roll:pose.z})
   label(paired?t('实拍 · 已遮字','Footage · masked'):locked?t('跟随实拍中','Following'):t('已对齐机位','Aligned'))
   lastTime=time
 }
 function pauseFollow(stop=true){
   if(!locked)return
   locked=false;state()
   if(stop)video.pause()
   if(!paired)label(t('实拍片段','Footage'))
 }
 function independent(){
   if(!visible())return
   pauseFollow();compare(false)
   if(!video.paused)video.pause()
   manual=false;tag=0
 }
 function toggle(){
   clearTimeout(timeout)
   if(visible()){
     independent()
     panel.hidden=true
   }else{
     panel.hidden=false
     if(!video.src)video.src='./walk.mp4'
     manual=false;tag=0;sync(true);state()
   }
   pressed('movie',visible())
   document.body.classList.toggle('film',visible())
   refresh()
 }
 function play(){
   manual=true;clearTimeout(timeout)
   if(!video.paused){video.pause();return}
   if(video.ended)video.currentTime=0
   video.play().catch(()=>{pauseFollow();notice(t('请再次轻点播放','Tap play again'))})
 }
 video.onloadedmetadata=()=>{
   seek.max=video.duration
   seekTime(pending);scrub()
 }
 video.onerror=()=>notice(t('无法加载实拍视频','Footage unavailable'))
 video.ontimeupdate=scrub
 video.onplay=()=>{clearTimeout(timeout);if(!locked&&!paired)label(t('实拍片段','Footage'));state()}
 video.onpause=()=>{state();scrub()}
 video.onended=()=>pauseFollow(false)
 video.onclick=$('play').onclick=play
 $('closeFilm').onclick=toggle
 $('align').onclick=()=>{
   manual=true;clearTimeout(timeout);pauseFollow();video.pause()
   if(paired){compare(false);label(t('已对齐机位','Aligned'));return}
   place();compare(true)
 }
 $('follow').onclick=()=>{
   manual=true;clearTimeout(timeout)
   if(locked){pauseFollow();return}
   locked=true;place()
   if(video.paused)play()
   state()
 }
 seek.oninput=()=>{
   manual=true;clearTimeout(timeout)
   seekTime(Number(seek.value))
   if(locked||paired)place()
   else label(t('实拍片段','Footage'))
   scrub()
 }
 $('align').hidden=$('follow').hidden=!track
 function tick(){
   if((locked||paired)&&visible()&&lastTime!==poseTime()){place();scrub()}
 }
 function language(){
   state();prior=''
   if(paired)label(t('实拍 · 已遮字','Footage · masked'))
   else if(locked)label(t('跟随实拍中','Following'))
   else if(manual)label(t('实拍片段','Footage'))
   else sync(true)
 }
 return {toggle,sync,tick,visible,independent,language,get following(){return locked},get paired(){return paired}}
}
