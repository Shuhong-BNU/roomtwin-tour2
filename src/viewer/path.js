// Navigation uses the same rounded clearance test as continuous keyboard motion.
// Plan over a fine 2D grid on demand, then only keep corners visible to the walker.
import {clear,nearest} from './plan.js'
const grid=.04, nx=176, nd=258
const directions=[nx,1,-nx,-1,nx-1,nx+1,-nx-1,-nx+1]
const index=(x,d)=>Math.round(x/grid)+24+nx*(Math.round(d/grid)+40)
const point=i=>({x:(i%nx-24)*grid,d:(Math.floor(i/nx)-40)*grid})
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.d-b.d)
export function unobstructed(a,b){
 const n=Math.ceil(distance(a,b)/.018)
 for(let i=1;i<=n;i++){
    const t=i/n
    if(!clear(a.x+t*(b.x-a.x),a.d+t*(b.d-a.d)))return false
 }
 return true
}
export function route(a,b){
 const goal=nearest(b.x,b.d,undefined,.48)
 if(!goal)return null
 if(unobstructed(a,goal))return [goal]
 const lookup=new Int8Array(nx*nd),queue=new Uint32Array(nx*nd),prev=new Int32Array(nx*nd)
 function walkable(i){
   if(i<0||i>=nx*nd)return false
   if(!lookup[i]){
     const p=point(i)
     lookup[i]=clear(p.x,p.d)?1:-1
   }
   return lookup[i]===1
 }
 function snap(v){
   const i=index(v.x,v.d)
   if(walkable(i)&&unobstructed(v,point(i)))return i
   return directions.map(k=>k+i).find(j=>walkable(j)&&unobstructed(v,point(j)))
 }
 const start=snap(a),end=snap(goal)
 if(!start||!end)return null
 queue[0]=start;prev[start]=-1
 let tail=1
 for(let i=0;i<tail&&!prev[end];i++){
   const k=queue[i]
   for(const off of directions){
     const n=k+off
     if(prev[n]||!walkable(n))continue
     if(Math.abs(off)!==nx&&Math.abs(off)!==1){
       const row=Math.sign(off)*nx
       if(!walkable(k+row)||!walkable(n-row))continue
     }
     queue[tail++]=n;prev[n]=k
   }
 }
 if(!prev[end])return null
 const steps=[goal]
 for(let i=end;i>=0;i=prev[i])steps.push(point(i))
 const path=[]
 let last=a
 for(let i=steps.length-1;i>=0;){
   let j=0
   while(j<i&&!unobstructed(last,steps[j]))j++
   path.push(steps[j]);last=steps[j];i=j-1
 }
 return path
}
