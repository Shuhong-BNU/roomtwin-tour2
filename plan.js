// Approximate metres. Origin = the entry sill, d = -Z toward the loggia.
// Survey anchors belong to the model. Titles and destinations do not define walls.
export const rooms = {
  entry:['玄关','Entry',-.72,.60,-.09,1.17, .066,.269,.131,-.132,2.28],
  kitchen:['厨房','Kitchen',.60,2.63,-1.35,1.17, 1.09,.55,2.024,-.214,4.80],
  dining:['餐厅','Dining',-.72,2.63,1.17,3.04, .34,2.38,1.572,-.24,12.2],
  living:['客厅','Living',-.72,2.63,3.04,6.44, .759,3.135,.111,-.163,45.85],
  balcony:['阳台','Balcony',-.72,2.63,6.44,8.31, 1.61,6.84,-.781,-.204,19.1],
  hall:['过道','Passage',2.63,3.88,2.92,4.13, 2.919,3.54,1.565,-.186,31.5],
  study:['次卧','Bedroom 2',2.63,5.89,-.052,2.92, 3.38,2.55,2.736,-.227,26],
  bath:['卫生间','Bathroom',3.88,5.89,2.92,4.68, 4.015,3.522,1.43,-.17,33.1],
  master:['主卧','Bedroom 1',2.63,5.89,4.13,7.88, 3.375,4.48,.492,-.181,36.94]
}
export const order=['entry','living','dining','kitchen','balcony','hall','master','study','bath']
// Physical traversal regions. The two bedrooms face one another, across the passage.
export const areas=[
 ['entry',-.665,.60,-.09,1.17],['kitchen',.60,2.54,-1.35,1.17],
 ['dining',-.665,2.63,1.17,3.04],['living',-.665,2.63,3.04,6.44],
 ['balcony',-.665,2.56,6.44,8.29],['hall',2.63,3.88,2.92,4.13],
 ['study',2.63,5.82,0,2.92],['bath',3.88,5.82,2.92,4.68],
 ['master',2.63,5.82,4.13,7.82]]
export function which(x,d){
 if(x>=-.46&&x<=.46&&d>=-1.174&&d<-.09)return 'entry'
 for(const [name,l,r,t,b] of areas)if(x>=l && x<=r && d>=t && d<=b)return name
 return null
}
export const fixed=[],furniture=[],footprints=[],walls=[],windows=[]
export const r=.148
export function clear(x,d,skip=null,pad=r){
 if(!which(x,d))return false
 for(const list of [fixed,furniture]){
   for(const o of list){
     if(o===skip)continue
     const a=Math.abs(x-o.x)-o.w/2,b=Math.abs(d-o.d)-o.l/2
     if(a>=pad||b>=pad)continue
     if(a<=0||b<=0||a*a+b*b<pad*pad)return false
   }
 }
 return true
}
export function step(p,dx,dd){
 const n=Math.ceil(Math.hypot(dx,dd)/.04)
 for(let i=0;i<n;i++){
  if(clear(p.x+dx/n,p.d)) p.x+=dx/n
  if(clear(p.x,p.d+dd/n)) p.d+=dd/n
 }
}
export function nearest(x,d,pad=r,max=1.6){
 if(clear(x,d,null,pad))return {x,d}
 for(let ring=.035;ring<=max;ring+=.035){
   const n=Math.ceil(ring*180)
   for(let i=0;i<n;i++){
    const t=2*Math.PI*i/n,a=x+Math.cos(t)*ring,b=d+Math.sin(t)*ring
    if(clear(a,b,null,pad))return {x:a,d:b}
   }
 }
 return null
}
