import {T,paintings,plane,outside,seeded,P} from './kit.js'
export async function getTrack(){
 const forward=new T.Vector3(0,0,-1)
 const data=await fetch('./poses.json').then(r=>r.json())
 const poses=data.samples.map(a=>{
    const q=new T.Quaternion(...a.slice(4,8)).normalize()
    const rot=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(q))
    const transform=new T.Matrix3().set(1,0,0,0,-1,0,0,0,-1).multiply(rot.transpose())
    const pos=new T.Vector3(...a.slice(1,4))
    return {n:a[0],time:a[0]/data.fps,pos,q,transform,available:!!a[8],look:forward.clone().applyQuaternion(q)}
 })
 const samples=poses.filter(p=>p.available),tmp=new T.Vector3()
 function at(t){
    let i=poses.findIndex(p=>p.time>=t)
    if(i<=0)return i<0?poses.at(-1):poses[0]
    const a=poses[i-1],b=poses[i],f=T.MathUtils.clamp((t-a.time)/(b.time-a.time),0,1)
    return {pos:a.pos.clone().lerp(b.pos,f),q:a.q.clone().slerp(b.q,f),time:t}
 }
 function closest(position,look,available=false){
   let best=-Infinity,result
   for(const p of available?samples:poses){
     const d=p.pos.distanceToSquared(position)
     const a=1.-p.look.dot(look)
     const score=-d-2.24*a
     if(score>best){best=score;result=p}
   }
   return result
 }
 return {poses,samples,at,closest,focus:data.focus,fps:data.fps,observed:false}
}

export const projector=()=>null
export function sourceUniforms(){return {observed:{value:0}}}
export const projectShader='vec3 reproject(vec3 c, vec3 p, vec3 n, vec3 eye, int style){return c;}'
export {footage} from './film.js'
function illustration(w,h,draw){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 draw(el.getContext('2d'),w,h)
 const map=new T.CanvasTexture(el)
 map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map,alphaTest:.36,alphaToCoverage:true})
}
function mark(c,x,y,r,fill,line,width=1){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2)
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
function seal(c,x,y,r,foreground='#f9ca69'){
 c.save();c.translate(x,y);c.rotate(Math.PI/4)
 const side=r*1.412
 c.fillStyle='#c31116';c.fillRect(-side/2,-side/2,side,side)
 c.strokeStyle='#e2742a';c.lineWidth=r*.036
 c.strokeRect(-side*.446,-side*.446,side*.892,side*.892)
 c.rotate(-Math.PI/4)
 c.fillStyle=foreground;c.font='900 '+r+'px "Songti SC",serif'
 c.textAlign='center';c.textBaseline='middle';c.fillText('福',0,0)
 c.restore()
}
function charm(c,x,y,r){
 mark(c,x,y,r,'#9c1116','#ecc769',r*.066)
 mark(c,x,y,r*.83,'#b6181e','#ecae58',r*.032)
 for(let j=0;j<12;j++){
   const a=Math.PI*j/6
   mark(c,x+Math.cos(a)*r*.54,y+Math.sin(a)*r*.54,r*.211,null,'#ffd891',r*.045)
 }
 mark(c,x,y,r*.32,'#bc321d','#f7d075',r*.056)
}
function art(key){
 if(key==='world'||key==='china')return illustration(720,500,(c,w,h)=>{
   const rand=seeded(key==='world'?812:199)
   c.fillStyle='#efe9d9';c.fillRect(0,0,w,h)
   c.fillStyle=key==='world'?'#87b6d1':'#d3dcc3';c.fillRect(18,22,w-36,h-40)
   const colors=['#e8b5a0','#d5ce8a','#b5c884','#c1d2b6','#d6adb8','#e1bea2','#efcd86']
   const islands=key==='world'?[[153,135,111,67],[197,213,58,31],[247,272,67,50],[238,343,36,73],[358,143,53,38],[371,238,67,91],[477,144,133,63],[510,213,89,37],[581,352,55,37]]:[[272,231,190,95],[440,248,121,116],[538,102,68,59],[478,154,84,46]]
   for(const [x,y,a,b] of islands){
     c.save();c.beginPath()
     for(let j=0;j<48;j++){
       const u=j*Math.PI/24,k=.77+rand()*.39
       c.lineTo(x+a*k*Math.cos(u),y+b*k*Math.sin(u))
     }
     c.closePath();c.clip();c.fillStyle=colors[Math.floor(rand()*colors.length)]
     c.fillRect(x-a*1.22,y-b*1.22,a*2.44,b*2.44)
     for(let j=0;j<23;j++)mark(c,x+(rand()-.5)*a*2,y+(rand()-.5)*b*2,b*(.11+rand()*.31),colors[Math.floor(rand()*colors.length)],'#a59583',.84)
     c.restore()
   }
   c.strokeStyle='#76888855';c.lineWidth=1
   for(let i=0;i<19;i++){
     c.beginPath();c.moveTo(19+i*38,22);c.lineTo(19+i*38,h-18);c.stroke()
     if(i<13){c.beginPath();c.moveTo(18,23+38*i);c.lineTo(w-18,23+38*i);c.stroke()}
   }
   for(let i=0;i<480;i++){
     c.fillStyle='#384b665f';c.fillRect(30+rand()*647,29+rand()*424,rand()*19,1.9)
   }
 })
 if(key==='entry')return illustration(400,880,c=>{
   for(let i=0;i<3;i++){
     const x=24+i*174
     if(i===1)continue
     c.fillStyle='#aa1518';c.fillRect(x-24,9,48,468)
     for(let j=0;j<7;j++)charm(c,x,43+j*66,21)
   }
   c.fillStyle='#a81612';c.fillRect(50,11,299,40)
   for(let j=0;j<7;j++)charm(c,74+j*42,32,16)
   seal(c,199,218,114)
   for(const x of [166,232]){
     charm(c,x,341,23)
     c.fillStyle='#bf0e0e';c.fillRect(x-6,357,12,142)
   }
 })
 if(key.startsWith('kitchenCharm'))return illustration(138,480,c=>{
   c.strokeStyle='#b71823';c.lineWidth=9
   c.beginPath();c.arc(69,74,44,0,Math.PI*2);c.stroke()
   seal(c,69,144,67);charm(c,69,221,35)
   c.fillStyle='#a61919';c.fillRect(65,254,8,68);c.fillRect(57,309,24,156)
 })
 if(key==='knot')return illustration(370,753,c=>{
   c.strokeStyle='#98111c';c.lineWidth=11
   c.translate(185,210);c.rotate(Math.PI/4)
   for(let i=-6;i<=6;i++){
     c.beginPath();c.roundRect(-111,14*i-14,222,28,14);c.stroke()
     c.beginPath();c.roundRect(14*i-14,-111,28,222,14);c.stroke()
   }
   c.resetTransform();charm(c,185,378,34)
   c.lineWidth=2
   for(let i=-14;i<=14;i++){
     c.strokeStyle=i%3?'#ba181c':'#8c1721'
     c.beginPath();c.moveTo(185+i*1.16,404);c.lineTo(185+i*1.85,742-i%7);c.stroke()
   }
 })
 if(key==='diningPrint')return illustration(230,308,c=>{
   c.fillStyle='#8e1e1a';c.fillRect(0,0,230,308)
   c.fillStyle='#d39d44';c.fillRect(4,4,222,300)
   c.fillStyle='#b92826';c.fillRect(6,6,218,296)
   charm(c,115,149,103);seal(c,115,149,76)
   for(const x of [34,196])for(const y of [32,276])charm(c,x,y,19)
 })
 if(key.endsWith('Fu'))return illustration(320,320,c=>seal(c,160,160,159,key==='doorFu'?'#3e1719':'#d4ae81'))
}
function horizon(){
 const rand=seeded(4814)
 const material=illustration(2400,1080,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#8cc4ef');g.addColorStop(.49,'#fffffb')
   g.addColorStop(.52,'#c0cecb');g.addColorStop(1,'#77896b')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let k=0;k<4;k++){
     for(let i=0;i<135;i++){
       const x=rand()*w,H=6+rand()*(27+8*k),width=10+rand()*46
       c.fillStyle=['#d4dae0','#bed1db','#d4d5ce','#dee0da'][i%4]
       c.fillRect(x,552+18*k-H,width,H+18)
       for(let j=0;j<width/4;j++)for(let y=4;y<H;y+=6){
         c.fillStyle='rgba(89,122,139,'+(.1+rand()*.36)+')'
         c.fillRect(x+j*4,552+18*k-H+y,2,3)
       }
     }
   }
   for(let k=0;k<18;k++)for(let j=0;j<116;j++){
     const x=w*rand(),y=596+k*23+rand()*29,r=11+rand()*(10+k*1.4)
     const tone=Math.round(65-k*1.2+rand()*10)
     mark(c,x,y,r,'hsl(95 17% '+tone+'%)')
     for(let i=0;i<28;i++)mark(c,x+r*(rand()-.5)*1.63,y-r*.54+rand()*r*.72,r*.33*rand(),'hsl('+Math.floor(79+rand()*44)+' 27% '+(tone-7+rand()*20)+'%)')
   }
 })
 for(const [x,d,a] of [[0,59,0],[58,2,-P],[-45,1,P]])plane(outside,x,1.4,d,132,59.4,material,a)
 function tower(x,d,w,a,floors,lit){
   const facade=illustration(1176,1560,(c,w,h)=>{
     c.fillStyle=lit?'#f0dfbb':'#bfbaa5';c.fillRect(0,0,w,h)
     for(let i=0;i<12;i++)for(let j=0;j<6;j++){
       const x=j*196,y=i*130,r=j%3===1
       c.fillStyle=r?'#ae7963':lit?'#e9d7b3':'#b3ab97';c.fillRect(x+7,y,177,126)
       c.fillStyle=r?'#505757':'#a79d87';c.fillRect(x+16,y+4,153,96)
       for(let z=0;z<3;z++){
         const hue=188+Math.round(rand()*22)
         const l=27+Math.round(rand()*34)+(lit?14:4)
         c.fillStyle='hsl('+hue+' 17% '+l+'%)';c.fillRect(x+19+z*50,y+8,48,86)
         if(rand()<.36){c.fillStyle='#cfdfde88';c.fillRect(x+22+z*50,y+10,23,70)}
       }
       c.fillStyle='#d6dfd7';c.fillRect(x+18,y+57,151,3);c.fillRect(x+12,y+97,161,5)
       if(r){c.fillStyle='#313f4d';c.fillRect(x+8,y+68,177,4);for(let k=0;k<14;k++)c.fillRect(x+8+k*13,y+72,1.6,28)}
       c.fillStyle='#f9ebcd';c.fillRect(x+184,y,12,130)
       c.fillStyle='#a3978668';c.fillRect(x,y,10,129)
     }
   })
   facade.map.wrapT=T.RepeatWrapping;facade.map.repeat.y=floors/12
   plane(outside,x,-5.4,d,w,floors*3.05,facade,a)
 }
 tower(-9.8,38,26.65,0,20,false)
 tower(22.6,39,18,-.46,18,true)
 tower(-36,33,17,.65,16,true)
 tower(34,16,15,-1.29,14,true)
}
export function surfaces(){
 horizon()
 const images=new Map()
 for(const o of paintings){
   const key=o.userData.photo
   if(!images.has(key))images.set(key,art(key))
   const material=images.get(key)
   o.visible=!!material
   if(material)o.material=material
 }
}
