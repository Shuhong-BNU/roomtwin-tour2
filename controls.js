export const $=id=>document.getElementById(id)
const paths={
 down:'m6 9 6 6 6-6',close:'M6 6l12 12M6 18 18 6',
 movie:'M3 5h18v14H3z M10 9l5 3-5 3z',full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',exit:'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',
 info:'M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M12 11v5m0-9v.5',
 walk:'M3 12q9-14 18 0-9 14-18 0z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 doll:'m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10m-4-8 4 2 4-2',
 plan:'M4 4h16v16h-5m-5 0H4V4m0 6h8V4m0 12v-2h3m3 0h2',
 edit:'M5 12V8q0-3 3-3h8q3 0 3 3v4M6 14h12v-2a2 2 0 0 1 4 0v4q0 2-2 2H4q-2 0-2-2v-4a2 2 0 0 1 4 0ZM5 18v2m14-2v2',
 expand:'m9 5 10 0v10M19 5 6 18',play:'m7 4 12 8-12 8z',pause:'M8 5v14m8-14v14',
 rotate:'M4 10a8 8 0 1 1 2 8m-2-8V4m0 6h6',
 reset:'M4 9h10a6 6 0 0 1 0 12H9M4 9l5-5M4 9l5 5',
 resetAll:'M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v6l4 2',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 center:'M12 2v4M12 18v4M2 12h4m12 0h4m-3 0a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
 quiet:'M3 6h18v12H3zM8 9l-2 3 2 3m8-6 2 3-2 3',
 restore:'m5 16 7-7 7 7',
 align:'M5 5h14v14H5zM9 12h6m-3-3v6',
 follow:'m12 3 8 17-8-4-8 4z'
}
export const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
export function button(id,name,label,words=false){
 const el=$(id)
 el.title=label;el.setAttribute('aria-label',label)
 el.innerHTML=icon(name)+(words?'<span>'+label+'</span>':'')
}
export function pressed(id,on){
 $(id).classList.toggle('on',on)
 $(id).setAttribute('aria-pressed',String(on))
}
export function language(en,local){
 const t=(a,b)=>en?b:a
 document.documentElement.lang=t('zh-CN','en')
 document.title=t('RoomTwin · 室内漫游','RoomTwin · Home tour')
 $('view').setAttribute('aria-label',document.title)
 $('lang').textContent=t('EN','中')
 $('lang').title=t('English','简体中文')
 $('movie').hidden=$('divider').hidden=!local
 for(const [id,zh,eng,show=false,key=id] of [
   ['movie','实拍对照','Footage',true],['full','全屏','Full screen'],['info','操作与还原说明','Controls and accuracy'],
   ['walk','漫游','Walk',true],['doll','立体户型','Dollhouse',true],['plan','平面图','Floor plan',true],
   ['closeFilm','关闭实拍','Close footage',false,'close'],['closeHelp','关闭','Close',false,'close'],
   ['align','对齐机位','Align',true],['follow','跟随实拍','Follow',true],
   ['play','播放','Play'],['rotate','旋转','Rotate',true],['reset','复位','Reset',true],['resetAll','全部复位','Reset all',true],
   ['plus','放大','Zoom in'],['minus','缩小','Zoom out'],['center','居中','Recenter'],
   ['quiet','隐藏工具栏 H','Hide controls H'],['restore','显示工具栏 H','Show controls H']
 ])button(id,key,t(zh,eng),show)
 $('expand').innerHTML=icon('expand')
 $('map').title=t('打开平面图','Open floor plan')
 $('map').setAttribute('aria-label',$('map').title)
 $('seek').setAttribute('aria-label',t('实拍进度','Footage timeline'))
 $('helpTitle').textContent=t('漫游与还原说明','Exploring the home')
 const sections=[
   ['自由行走','Walking',
   '拖动画面环顾，点地面走过去。键盘 WASD 移动，Q / E 转向，按住 Shift 加速，滚轮缩放。手机用摇杆行走，双指缩放。按 H 收起界面。',
   'Drag to look around. Tap the floor to walk. Use WASD to move, Q / E to turn, Shift to speed up and the wheel to zoom. On mobile, use the joystick and pinch. Press H to hide controls.'],
   ['切换位置','Finding a room',
   '从左上角选择房间，或按数字 1 至 9。点立体户型或平面图的地面进入房间。双指拖动或按住 Shift 拖动平移。切回漫游会保留站位与朝向。',
   'Choose a room at the top left or press 1–9. Pick a spot in the dollhouse or floor plan to enter it. Use two fingers or Shift-drag to pan. Choose Walk to keep your position and heading.'],
   ['布置家具','Trying a layout',
   '点选家具拖动，或用方向键微调。再点一次取消选择。平面图中也可布置。点「查看原貌」在原处对照，再点「布置家具」恢复本标签页的试摆。站位被占用时会移至邻近空地。',
   'Drag furniture or nudge it with the arrow keys, including on the floor plan. Tap again to deselect. Choose Original to compare, then Arrange to return to your layout in this tab. If blocked, your viewpoint moves to a nearby open spot.'],
   ...(local?[['实拍对照','Footage',
   '实拍按当前位置与朝向匹配。拖动进度条后可对齐机位，或跟随镜头移动。视频已静音并遮去文字，修补区域未参与还原。',
   'Footage matches your position and heading. Scrub to align the view or follow the recorded walk. The clip is muted. Masked text areas were excluded from reconstruction.']]:[]),
   ['还原范围','What is inferred',
   '依据一次手机走拍重建。未拍到的家具背面、柜内、入户门外及部分窗景为推测。主次卧按空间大小命名。尺寸以约 60 厘米方砖估算，按房间最大跨度标注，仅供参考。'+(local?'':'此静态版不含实拍视频、照片或相机轨迹。'),
   'Reconstructed from one phone walkthrough. Unseen backs, hidden surfaces, the landing and parts of the views outside are inferred. Bedroom 1 is the larger room. Dimensions are approximate maximum spans, scaled using an assumed 60 cm tile.'+(local?'':' This static edition contains no footage, photographs or camera track.')]
 ]
 $('helpText').innerHTML=sections.map(v=>'<h3>'+v[en]+'</h3><p>'+v[en+2]+'</p>').join('')
}
let noteTimer
export function notice(text){
 $('notice').textContent=text;$('notice').hidden=false
 clearTimeout(noteTimer)
 noteTimer=setTimeout(()=>$('notice').hidden=true,1950)
}
