import {T,PI,P,palette as C,mat,wood,fabric,box,photo,cylinder,torus,tube,rod,group,solid,sphere,mesh,plane,pane,light,home,roof,outside,seeded,movable,spinners} from './kit.js'
const mahogany=wood(0x713325), cherry=wood(0x8b4430),redWood=wood(0x7c3521,.31),darkWood=wood(0x512018)
const honey=wood(0xb86c36),nickel=mat(0xb9bdbd,.2,.85),ivory=mat(0xeeeae1,.29),brass=mat(0xc69860,.29,.72)
const dark=mat(0x201e21,.34),aqua=fabric(0xb2c9c5)
function charge(g,x,y,d,color){
 cylinder(g,x,y+.032,d,.033,.064,color,0,.027)
 cylinder(g,x,y+.066,d,.034,.006,ivory)
 cylinder(g,x,y+.071,d,.029,.005,0xe5deca)
}
function decor(){
 const gray=mat(0xb5b2ab,.52)
 for(const [key,d] of [['world',1.76],['china',2.62]]){
   box(home,-.662,1.605,d,.005,.593,.84,0xe5e4db)
   photo(home,key,-.658,1.605,d,.839,.59,P)
   for(const pos of [-.397,.397])cylinder(home,-.656,1.877,d+pos,.0045,.005,gray,P,.004,10)
 }
 photo(home,'knot',-.626,1.657,4.982,.65,1.32,P)
 photo(home,'tvFu',2.554,1.66,5.17,.461,.461,-P)
 photo(home,'diningPrint',2.554,1.70,2.04,.296,.398,-P)
 photo(home,'diningFu',1.72,1.67,1.205,.465,.465,PI)
 // The opaque cores also carry shadows from raised ornaments.
 for(const [x,d,y,r,a] of [[-.64,4.982,1.915,.325,P],[2.557,5.17,1.66,.312,-P],[1.72,1.202,1.67,.312,PI]]){
  const q=box(home,x,y,d,r,r,.002,0xa31317,0,a)
  q.rotateZ(PI/4)
 }
 for(let i=-4;i<=4;i++)cylinder(home,-.645,1.284,4.982+i*.013,.0065,.508,0xa3141b,0,.0065,6)
}
// Free-form fabrics are modelled in 3D so the hems stay anchored in reverse views.
function cover(g,x,d,w,l,h,drop=true){
 const U=64,V=25
 const geo=new T.PlaneGeometry(1,1,U,V)
 const at=geo.attributes.position
 const lim=.025
 for(let i=0;i<at.count;i++){
   const u=(i%(U+1))/U,v=Math.floor(i/(U+1))/V
   const along=(u-.5)*l
   const t=v*(drop?1.44:1),a=Math.min(t,1)
   const wrinkle=.0028*Math.sin(17*u+9*t)+.0018*Math.cos(55*u-11*t)+.0013*Math.sin(84*u+22*t)
   const folds=.011*Math.sin(41*u)+.008*Math.cos(62*u+3)+.006*Math.cos(114*u+4*t)
   const edge=Math.max(0,t-.925)
   const down=drop?Math.max(0,t-1):0
   const yy=h+wrinkle+Math.sin(PI*u*4)*.002-down*.772+Math.min(1,9*down)*folds*1.2-Math.min(lim,edge*edge*2.5)
   const xx=(a-.5)*w+Math.min(.03,down*.151)+Math.min(1,edge*9)*folds
   at.setXYZ(i,xx,yy,-along)
 }
 geo.computeVertexNormals()
 const m=mesh(g,geo,x,0,d,aqua)
 m.userData.surface=drop?'cover':'chaise'
 // Winding is corrected for a +Y top face.
 if(geo.attributes.normal.getY(300)<0){
  const ia=geo.index.array
  for(let j=0;j<ia.length;j+=3){const a=ia[j+1];ia[j+1]=ia[j+2];ia[j+2]=a}
  geo.computeVertexNormals()
 }
 return m
}
function pillow(g,x,y,d,w,h,l,color,lean=0){
 const geo=new T.BoxGeometry(w,h,l,6,12,18)
 const at=geo.attributes.position
 for(let i=0;i<at.count;i++){
   let a=at.getX(i)*2/w,b=at.getY(i)*2/h,c=at.getZ(i)*2/l
   const e=Math.pow(Math.pow(Math.abs(a),3.65)+Math.pow(Math.abs(b),3.65)+Math.pow(Math.abs(c),3.65),-.274)
   const crease=(.005*Math.sin(c*16.3+b*3)+.003*Math.cos(c*31-b*2))*Math.pow(Math.abs(b),4)
   at.setXYZ(i,a*w*e/2+crease,b*h*e*.5+.004*Math.sin(c*6.7),c*l*e/2)
 }
 geo.computeVertexNormals()
 const o=mesh(g,geo,x,y,d,color);o.rotation.z=lean
 return o
}
function sofa(){
 const g=movable('sofa','长沙发','Long sofa',-.245,4.99,.794,2.51)
 box(g,0,.168,0,.747,.176,2.462,darkWood,.017)
 box(g,-.343,.473,0,.092,.639,2.443,mahogany,.014)
 for(const side of [-1,1]){
   for(const x of [-.325,.325]){
     box(g,x,.309,1.224*side,.058,.586,.058,redWood,.009)
     box(g,x,.019,1.224*side,.068,.038,.068,0x948375,.003)
   }
   box(g,0,.602,1.22*side,.76,.047,.084,redWood,.012)
   box(g,0,.291,1.22*side,.739,.066,.045,mahogany,.004)
   for(let j=-1;j<=1;j++)box(g,j*.151,.438,1.217*side,.04,.24,.037,redWood,.006)
 }
 box(g,.016,.317,0,.672,.103,2.36,fabric(0xc5d3cf),.033)
 cover(g,.022,0,.716,2.355,.381)
 for(let j=0;j<4;j++){
   const p=-.894+j*.596
   const b=pillow(g,-.216,.617,p,.188,.441,.6,fabric(0xe4dbca,'stripe'),.07)
   b.rotation.x=(j%2-.5)*.011
   const c=pillow(g,-.074,.493,p+.007*(j-1),.138,.226,.469,fabric(0x89b7b1,'cushion'),.173)
   c.rotation.x=.024*Math.sin(j*4.31)
 }
 box(g,.024,.389,-.587,.133,.005,.143,0x9f2232,0,-.11)
 box(g,.023,.409,-.58,.088,.022,.111,dark,.009,-.12)
 // Chaise, with a wood end and pale blue cover.
 const chaise=movable('chaise','贵妃榻','Chaise',.709,5.841,1.071,.795)
 box(chaise,0,.18,0,1.048,.189,.716,mahogany,.012)
 for(const s of [-1,1])for(const v of [-1,1])box(chaise,s*.493,.119,v*.327,.052,.238,.053,mahogany,.007)
 box(chaise,0,.31,0,1.066,.121,.776,aqua,.031)
 const cc=group(chaise,0,0,0,P)
 cover(cc,0,0,.808,1.111,.383,false)
 // Electric kettle flask beside the arm.
 cylinder(home,-.385,.144,3.545,.081,.283,ivory,0,.093)
 cylinder(home,-.385,.297,3.545,.065,.027,0xd6c7ae)
 tube(home,[[-.341,.249,3.51],[-.273,.238,3.49],[-.27,.094,3.49],[-.33,.096,3.51]],.012,ivory)
 tube(home,[[-.45,.092,3.58],[-.507,.013,3.61],[-.598,.011,3.685],[-.623,.249,3.73]],.004,0xa89e89)
 solid(-.385,3.545,.18,.18)
}
function tables(){
 const g=movable('coffee','茶几','Coffee table',.855,4.705,.69,1.27)
 box(g,0,.415,0,.69,.052,1.27,wood(0x86392a,.26),.007).userData.surface='coffee'
 box(g,0,.133,0,.638,.028,1.218,mahogany,.004).userData.surface='shelf'
 for(const i of [-1,1]){
  for(const j of [-1,1]){
   box(g,.309*i,.223,.60*j,.048,.385,.054,redWood,.005)
   box(g,.309*i,.025,.60*j,.053,.048,.059,mat(0xacaaa7,.27,.72),.004)
  }
  box(g,.308*i,.36,0,.043,.062,1.206,mahogany,.003)
  box(g,0,.36,.6*i,.618,.061,.048,mahogany,.003)
 }
 const t=movable('table','餐桌','Dining table',1.895,2.424,1.216,.815)
 const finish=wood(0x713226,.235)
 box(t,0,.709,0,1.216,.037,.815,finish,.009)
 for(const u of [-1,1]){
   box(t,0,.646,u*.322,1.07,.093,.034,mahogany,.004)
   box(t,u*.521,.646,0,.036,.096,.662,mahogany,.004)
   for(const v of [-1,1]){
     box(t,u*.523,.36,v*.326,.064,.72,.059,mahogany,.007)
     box(t,u*.523,.012,v*.326,.068,.024,.064,0x948579,.004)
   }
 }
 const tray=group(t,.134,.728,-.274,-.027)
 box(tray,0,.009,0,.424,.017,.239,0x33292a,.004)
 box(tray,0,.019,0,.399,.004,.22,0x504447,.002)
 box(tray,-.027,.032,.052,.175,.022,.042,dark,.007,-.142)
 for(let i=0;i<7;i++)box(tray,-.038+(i-3)*.018,.043,.053+(3-i)*.0027,.008,.002,.024,0x90918b,.001)
 box(tray,.061,.043,.033,.052,.039,.142,0x181516,.012,-.201)
 cylinder(tray,.074,.062,-.006,.016,.002,0x514844)
 box(tray,-.188,.024,.118,.036,.018,.018,0xba324f,.004)
 cylinder(tray,.147,.054,.07,.043,.07,mat(0xb3b0a2,.26,.51),0,.039)
 cylinder(tray,.147,.093,.07,.044,.011,0xf4eee2)
 cylinder(tray,.147,.064,.07,.0435,.029,0x8e9d65)
 const chairs=[[1.818,1.527,0],[2.283,1.523,0],[1.929,2.762,PI],[1.389,2.383,-P]]
 // Back is at local -d. The carried objects follow the chair in layout mode.
 for(const [i,[x,d,a]] of chairs.entries()){
    const ch=movable('chair'+i,'餐椅 '+(i+1),'Dining chair '+(i+1),x,d,.402,.422,a)
    const c=wood(0x75402b,.37)
    box(ch,0,.433,0,.395,.039,.399,c,.018)
    for(const s of [-1,1]){
      box(ch,s*.161,.22,.153,.039,.418,.043,c,.005)
      box(ch,s*.175,.448,-.16,.039,.884,.042,c,.005).rotation.x=.047
      box(ch,s*.165,.383,0,.032,.07,.345,c,.005)
      box(ch,s*.161,.022,.153,.046,.044,.047,0x998676,.005)
      box(ch,s*.175,.022,-.141,.046,.044,.047,0x998676,.005)
    }
    box(ch,0,.383,.173,.35,.066,.027,c,.004)
    for(const y of [.568,.657])box(ch,0,y,-.176,.339,.058,.023,c,.008).rotation.x=.057
    const shape=new T.Shape()
    shape.moveTo(-.195,-.042);shape.lineTo(.195,-.042);shape.lineTo(.195,.051)
    shape.bezierCurveTo(.132,.092,-.14,.092,-.195,.051);shape.closePath()
    const cut=new T.Path()
    cut.absellipse(0,.022,.048,.021,0,2*PI,true)
    shape.holes.push(cut)
    mesh(ch,new T.ExtrudeGeometry(shape,{depth:.024,bevelThickness:.002,bevelSize:.003,bevelSegments:1,curveSegments:12}),0,.812,-.18,c)
    if(i===1){
      box(ch,.014,.474,.012,.307,.037,.202,0x51463c,.009)
      box(ch,.009,.503,.021,.288,.017,.185,0x71746b,.004)
      cylinder(ch,-.075,.54,.046,.041,.061,mat(0xaea891,.19,.51))
      cylinder(ch,-.075,.58,.046,.042,.016,mat(0x97a88a,.24))
    }
 }
 for(const [i,col] of [0x3b9bbd,0xc62326].entries()){
   const y=.395+i*.076,d=.222
   box(t,.411,y,d,.304,.069,.282,col,.022)
   for(const v of [-1,1])for(const u of [-1,1])box(t,.411+.117*u,.203+i*.038,d+.108*v,.052,y,.055,col,.008).rotation.z=u*.077
   box(t,.411,y-.068,d+.113,.271,.084,.035,col,.02)
   box(t,.411,y-.094,d-.111,.273,.127,.027,col,.019)
   box(t,.411,.074+i*.111,d+.12,.288,.059,.043,col,.016)
 }
}
function television(){
 const g=movable('media','电视与地柜','TV & cabinet',2.34,5.055,.417,2.073)
 const c=wood(0x672b20,.351)
 box(g,0,.171,0,.397,.323,2.07,c,.012)
 box(g,0,.34,0,.417,.037,2.081,mahogany,.005)
 box(g,0,.023,0,.325,.046,2.015,darkWood)
 for(let j=0;j<3;j++){
   box(g,-.20,.186,(j-1)*.684,.017,.28,.678,wood(0x6e2f22),.004)
   box(g,-.211,.303,(j-1)*.684,.005,.005,.662,darkWood)
 }
 const tv=group(g,-.053,.786,.106,-P)
 box(tv,0,0,0,1.252,.695,.045,0x14161b,.008)
 box(tv,0,0,.032,.738,.402,.066,0x29292e,.019)
 box(tv,0,-.34,-.024,1.222,.015,.012,0x363433,.003)
 photo(tv,'tv',0,.003,-.0245,1.225,.67,0,{screen:true})
 for(const v of [-1,1]){
    for(const side of [-1,1])rod(tv,[v*.438,-.333,0],[v*.49,-.421,side*.113],.009,0x282724)
    box(tv,v*.491,-.422,0,.027,.012,.23,dark,.003)
 }
 box(g,.038,.371,-.866,.153,.029,.208,dark,.008)
 for(const x of [-1,1])for(const z of [-1,1])rod(g,[.038+x*.062,.376,-.866+z*.083],[.038+x*.087,.542,-.866+z*.11],.005,dark)
 cylinder(g,-.084,.363,-.8,.0555,.006,0x29a2ac)
 cylinder(g,-.084,.366,-.8,.018,.004,0x988873)
 charge(g,.015,.36,-.594,0xcd8c7c)
 charge(g,-.072,.36,-.636,0xf4e9de)
 for(let j=0;j<4;j++)box(g,.061,.37+j*.021,.854,.184,.02,.205,j%2?0x9d5143:0xe4c998,.003,.077*j)
 tube(g,[[.127,.41,-.793],[.129,.41,-.355],[.078,.654,-.258],[.007,.675,.046]],.004,dark)
}
function airConditioner(x,d,angle){
 const g=group(home,x,2.411,d,angle)
 box(g,0,0,0,.857,.289,.212,mat(0xf7f6ed,.3),.044)
 box(g,0,.012,-.034,.823,.228,.165,mat(0xfffef8,.2),.047)
 box(g,0,-.106,-.067,.757,.049,.077,mat(0xdad9d2,.33),.019)
 box(g,0,-.119,-.089,.704,.009,.029,0x5b574d,.003)
 box(g,0,-.126,-.09,.72,.013,.044,0xf0eee7,.005)
 for(let i=0;i<6;i++)box(g,0,.14,.018+(i-3)*.021,.621,.003,.006,0xacaca7)
 box(g,-.22,-.031,-.117,.05,.008,.002,0x8a8a84)
 tube(g,[[-.36,-.04,.074],[-.473,-.161,.087],[-.51,-.315,.072],[-.45,-.341,.088],[-.428,-.255,.09]],.006,0x949186)
 tube(g,[[-.348,-.072,.05],[-.422,-.135,.062],[-.538,-.188,.08]],.026,0xdddacf)
}
function fixtures(){
 airConditioner(2.445,5.858,-P)
 airConditioner(4.885,2.688,0)
 const b=mat(0x524239,.288,.66)
 const fan=group(roof,.94,0,4.74)
 cylinder(fan,0,2.669,0,.089,.061,b,0,.068)
 cylinder(fan,0,2.499,0,.017,.291,b)
 cylinder(fan,0,2.365,0,.086,.074,b,0,.137)
 cylinder(fan,0,2.306,0,.138,.071,b)
 cylinder(fan,0,2.257,0,.136,.035,b,0,.087)
 for(const y of [2.36,2.33,2.284])torus(fan,0,y,0,.139,.004,b)
 for(let i=0;i<20;i++){
   const a=i*PI/10
   box(fan,.1395*Math.cos(a),2.307,.1395*Math.sin(a),.003,.019,.014,0x281f19,.001,a)
 }
 const blades=group(fan)
 blades.userData.unbaked=true;spinners.push(blades)
 for(let j=0;j<5;j++){
   const hub=group(blades,0,2.315,0,j*PI*.4+.73)
   box(hub,.354,0,0,.474,.011,.123,wood(0x5c3525),.005).rotation.x=.146
   box(hub,.142,-.01,0,.141,.025,.047,0x564335,.009)
 }
 for(let j=0;j<4;j++){
  const bulb=group(fan,0,0,0,j*P+.35)
  rod(bulb,[.023,2.23,0],[.092,2.18,0],.015,b)
  const shade=group(bulb,.101,2.172,0)
  shade.rotation.z=.759
  cylinder(shade,0,0,0,.027,.103,mat(0xf0ebe0,.24),0,.054)
  torus(shade,0,-.051,0,.053,.004,0xe3dfcf)
  sphere(shade,0,-.039,0,.036,.037,.036,0xfcf8ed)
 }
 for(const [x,h] of [[.013,.448],[.069,.392]]){
   cylinder(fan,x,2.222-h/2,.051,.0011,h,b,0,.0011,7)
   sphere(fan,x,2.221-h,.051,.009,.018,.009,brass)
 }
 for(const [x,d,h,r] of [[.95,2.02,2.70,.166],[4.27,6.53,2.7,.184],[4.27,1.43,2.70,.164],[.013,.569,2.3,.058],[3.14,3.57,2.20,.054]]){
   cylinder(roof,x,h-.021,d,r,.041,mat(0xe7e6dc,.37),0,r+.006)
   light(roof,x,h-.045,d,r-.007,.022,r>.1?0xfffdfa:0xfff5cb)
 }
 for(const [x,d,h] of [[1.524,.042,2.48],[4.78,3.677,2.42]]){
   box(roof,x,h-.009,d,.348,.018,.355,0xcecdc6)
   const lm=box(roof,x,h-.02,d,.303,.008,.308,new T.MeshBasicMaterial({color:0xf4ffff}))
   lm.userData.glow=true
 }
}
export function living(){
 decor()
 sofa()
 tables()
 television()
 fixtures()
}
