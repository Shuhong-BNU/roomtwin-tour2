import {T,PI,P,palette as C,mat,wood,fabric,box,photo,cylinder,glass,torus,tube,rod,group,solid,sphere,mesh,plane,pane,light,home,roof,scene,outside,seeded} from '../render/kit.js'
import {windows} from '../viewer/plan.js'
const wall=mat(0xf2f0ea,.82,0,'plaster'),ceiling=mat(0xfaf8f4,.85,0,'ceiling')
const stone=mat(0x8f705a,.27,0,'stone'),skirting=mat(0xc2b292,.36,0,'stone')
const tile=mat(0xe4d5be,.28,0,'tile'),cold=mat(0xebe3cf,.25,0,'tile')
const bath=mat(0xf3ecdd,.28,0,'bath'),kitchen=mat(0xf2eddf,.27,0,'kitchen')
const balcony=mat(0xf6dcaa,.83,0,'plaster'),black=mat(0x262830,.36,.57),al=mat(0xaaa8a0,.3,.68)
const flush=wood(0x8e4933),trim=wood(0x6a3829)
const H=2.7
function slab(parent,x1,x2,d1,d2,y,thick,color){
 return box(parent,(x1+x2)/2,y,(d1+d2)/2,x2-x1,thick,d2-d1,color)
}
function floor(l,r,a,b,c=tile,h=H,y=0){
 slab(home,l,r,a,b,y-.045,.09,c)
 if(h>0)slab(roof,l,r,a,b,h+.05,.10,ceiling)
}
// Input wall rectangles use the finished inside wall faces. This also supplies
// the collision boundary and the linework in both the plan and mini-map.
function block(l,r,a,b,c=wall,h=H,base=0,head=false){
 if(l>=r||a>=b)return
 if(!head)solid((l+r)/2,(a+b)/2,r-l,b-a,'wall')
 return slab(head?roof:home,l,r,a,b,(base+h)/2,h-base,c)
}
function wallX(x1,x2,d1,d2,left=wall,right=wall){
 block(x1,x2,d1,d2)
 faceX(x1,d1,d2,-1,left);faceX(x2,d1,d2,1,right)
}
function wallD(d1,d2,x1,x2,near=wall,far=wall){
 block(x1,x2,d1,d2)
 faceD(d1,x1,x2,-1,near);faceD(d2,x1,x2,1,far)
}
function faceX(x,d1,d2,sign,c){
 if(c===wall){
   box(home,x+.006*sign,.039,(d1+d2)*.5,.013,.078,d2-d1,skirting,.002)
   box(roof,x+.016*sign,H-.044,(d1+d2)*.5,.032,.089,d2-d1,ceiling)
   box(roof,x+.035*sign,H-.019,(d1+d2)*.5,.035,.038,d2-d1,ceiling,.012)
 }else if(c)box(home,x+.001*sign,H/2,(d1+d2)*.5,.0028,H,d2-d1,c)
}
function faceD(d,x1,x2,sign,c){
 if(c===wall){
   box(home,(x1+x2)/2,.039,d+.006*sign,x2-x1,.078,.013,skirting,.002)
   box(roof,(x1+x2)/2,H-.044,d+.016*sign,x2-x1,.089,.032,ceiling)
   box(roof,(x1+x2)/2,H-.019,d+.035*sign,x2-x1,.038,.035,ceiling,.012)
 }else if(c)box(home,(x1+x2)/2,H/2,d+.001*sign,x2-x1,H,.0028,c)
}
function portal(x,d,w,h,angle,depth,entry=false){
 const g=group(home,x,0,d,angle)
 const c=entry?wood(0x321c1c):trim
 for(const s of [-1,1]){
    box(g,s*(w/2+.006),h/2,0,.026,h,depth,c)
    box(g,s*(w/2-.001),h/2,.025,.027,h,.018,c,.003)
    for(const edge of [-1,1]){
      box(g,s*(w/2+.026),h/2,edge*(depth/2+.009),.065,h+.004,.024,c,.003)
      box(g,s*(w/2+.051),h/2,edge*(depth/2+.021),.009,h+.004,.006,wood(0x60291f),.002)
    }
 }
 const top=group(roof,x,0,d,angle)
 box(top,0,h+.011,0,w+.04,.04,depth,c)
 for(const s of [-1,1])box(top,0,h+.024,s*(depth/2+.01),w+.115,.067,.026,c,.004)
 box(g,0,.003,0,w,.013,depth+.025,stone,.002)
 if(entry){
   for(const [d,y,l] of [[-.122,.018,.035],[-.098,.028,.011],[-.144,.021,.013]]){
     box(g,0,y,d,w-.02,.018,l,mat(0xbebdb8,.24,.66),.003)
   }
   for(const side of [-1,1])box(g,(w/2+.009)*side,1.01,-.116,.041,2.054,.047,wood(0x301c1d),.003)
 }
}
function door(x1,d1,x2,d2,type,flip=false){
 const a=Math.atan2(d2-d1,x2-x1)+(flip?PI:0)
 const w=Math.hypot(x2-x1,d2-d1),entry=type==='entry',win=type==='bath'||type==='kitchen'
 const h=entry?2.03:1.987
 const g=group(home,(x1+x2)/2,0,(d1+d2)/2,a)
 const c=entry?wood(0x472827):win?wood(0xa55437):flush
 const side=(flip?-1:1)
 for(let j=0;j<6;j++){
    const f=(j+.5)/6
    solid(T.MathUtils.lerp(x1,x2,f),T.MathUtils.lerp(d1,d2,f),Math.abs(x2-x1)/6+.042,Math.abs(d2-d1)/6+.042,'door')
 }
 if(win){
   box(g,0,1,0,w-.083,1.91,.017,mat(type==='bath'?0xc6d0c2:0xa9bcb2,.38))
   for(const s of [-1,1]){
     box(g,s*(w/2-.026),h/2+.014,0,.053,h,.038,c,.004)
     box(g,0,s<0?.046:h-.013,0,w,.063,.039,c,.004)
   }
   for(const y of [.557,1.000,1.637])box(g,0,y,0,w-.08,.018,.028,c,.002)
   box(g,0,.857,0,.014,1.565,.028,c,.002)
 }else{
   box(g,0,h/2+.013,0,w,h,.046,c,.004)
   for(const s of [-1,1]){
    const gd=group(g,0,0,0,s===1?0:PI)
    if(entry){
      for(const x of [-.199,.199])for(const [y,hh] of [[.42,.605],[1.37,1.10]]){
        box(gd,x,y,-.0236,.316,hh,.011,c,.005)
        box(gd,x,y,-.030,.286,hh-.042,.006,wood(0x3e2423),.004)
      }
    }else{
       for(const v of [-1,1]){
         box(gd,v*(w/2-.111),1.018,-.0231,.004,1.715,.0015,0x5c291c)
         box(gd,0,1.018+v*.857,-.0231,w-.219,.004,.0015,0x5c291c)
       }
    }
   }
 }
 for(const s of [-1,1]){
   const x=side*(w/2-.071)
   const hdl=entry?mat(0x4f4241,.25,.75):mat(0xc8c5b9,.23,.79)
   box(g,x,.946,.027*s,.045,.169,.013,hdl,.008)
   rod(g,[x,.966,.025*s],[x,.966,.074*s],.012,hdl)
   box(g,x-.042*side,.968,.076*s,.11,.025,.021,hdl,.009)
   cylinder(g,x,.905,.036*s,.009,.006,hdl).rotation.x=P
 }
 for(const y of [.269,1.146,1.777]){
   const edge=-side*(w/2-.004)
   const c=entry?mat(0x9d9283,.23,.64):mat(0x2f2623,.29,.45)
   cylinder(g,edge,y,-.028,.008,.099,c,0,.008,12)
   for(const v of [-1,1])box(g,edge+.012*side,y+.021*v,-.025,.025,.032,.004,c,.001)
 }
 if(entry){
   photo(g,'entry',0,1.024,-.043,w,2.026)
   box(g,0,.03,-.025,w-.046,.03,.013,0x58493f)
 }else if(type==='kitchen'){
   photo(g,'kitchenCharm',-.119,1.232,-.019,.122,.457)
   photo(g,'kitchenCharmR',.108,1.234,-.019,.12,.45)
 }else if(type==='bath'){
   photo(g,'diningFu',0,1.38,-.021,.411,.411)
 }else{
   photo(g,'doorFu',0,1.358,-.029,.476,.476)
   tube(g,[[0,1.126,-.033],[.005,1.077,-.033],[-.001,.969,-.035]],.008,0xa01916)
   cylinder(g,0,.973,-.034,.013,.133,0xa41412,0,.018,12)
   sphere(g,0,1.05,-.034,.017,.021,.017,0xedb73d)
 }
}
function bay(x,d,w,a){
 const g=group(home,x,0,d,a),top=group(roof,x,0,d,a),thick=.153
 const l=a===0?.72:.79
 box(g,0,.039,-.006,w,.078,.013,skirting,.002)
 box(top,0,H-.044,-.016,w,.089,.032,ceiling)
 box(top,0,H-.019,-.035,w,.038,.035,ceiling,.012)
 // Interior opening, deep window seat, the three glazed faces and security rail.
 box(g,0,.313,l*.5,w,.626,l,wall)
 box(g,0,.627,l/2-.0125,w+.028,.026,l+.025,mat(0xf8f6eb,.23,0,'stone'),.002)
 box(top,0,2.455,l/2,w,.49,l,wall)
 const f=mat(0x25292e,.35,.56)
 for(const s of [-1,1]){
   box(g,s*(w/2-.018),1.419,thick+.014,.036,1.561,.036,f)
   box(g,s*(w/2-.021),1.422,l-.023,.042,1.557,.048,f)
   for(const y of [.67,1.073,2.171])box(g,s*(w/2-.018),y,(l+thick)/2,.038,.046,l-thick,f)
   pane(g,s*(w/2-.018),1.413,(l+thick)/2,l-thick,1.53,P,0x838d93,.068)
   box(g,s*(w/2-.062),1.078,.127,.018,.85,.018,al)
   rod(g,[s*(w/2-.063),1.498,.121],[s*w/2,1.498,.124],.019,al)
   rod(g,[s*(w/2-.065),.655,.124],[s*(w/2-.065),.655,.247],.015,al)
 }
 for(const y of [.668,1.056,1.119,2.177])box(g,0,y,l-.034,w,.049,.042,f)
 box(g,-.005,1.645,l-.041,.061,1.055,.052,f)
 box(g,.018,.873,l-.039,.035,.383,.052,f)
 for(const side of [-1,1])pane(g,side*w/4,1.416,l-.036,w/2-.012,1.493,0,side===-1?0x579593:0x8ec4d1,side===-1?.367:.085)
 const n=Math.round(w/.124)
 for(let j=1;j<n;j++)box(g,(j/n-.5)*(w-.117),1.06,.126,.012,.837,.012,mat(0x787b79,.31,.68))
 box(g,0,.682,.124,w-.126,.021,.023,al)
 rod(g,[-w/2,1.498,.124],[w/2,1.498,.124],.018,al)
 for(const side of [-1,1]){
   box(g,side*(w/2-.085),.65,.13,.088,.016,.064,al,.006)
 }
}
function frame(x,d,w,base,top){
 const g=group(home,x,0,d,-P)
 for(const v of [-1,0,1])box(g,v*(w/2-.017),(base+top)/2,0,v===0?.051:.034,top-base,.044,black)
 for(const h of [base+.016,top-.016])box(g,0,h,0,w,.035,.047,black)
 pane(g,0,(top+base)/2,0,w-.05,top-base-.05,0,0xa2bac0,.107)
}
function slidingDoor(){
 const g=group(home,0,0,6.445)
 block(-.665,-.216,6.353,6.534)
 block(2.122,2.56,6.353,6.534)
 block(-.225,2.127,6.353,6.534,wall,H,2.22,true)
 solid(.478,6.445,1.39,.118,'glass')
 windows.push([-.22,6.44,2.12,6.44])
 for(const y of [.013,2.197])box(g,.952,y,0,2.342,.033,.132,black)
 for(const d of [-.05,0,.05])box(g,.952,.0295,d,2.339,.01,.006,al)
 for(const x of [-.183,2.092])box(g,x,1.118,0,.06,2.197,.126,black)
 for(const [xl,xr,d] of [[-.169,.989,.038],[.025,1.145,-.034]]){
    for(const u of [xl,xr])box(g,u,1.105,d,.058,2.146,.051,black,.003)
    for(const y of [.076,2.152])box(g,(xl+xr)/2,y,d,xr-xl-.055,.062,.049,black)
    const panel=pane(g,(xl+xr)/2,1.107,d,xr-xl-.03,2.117,0,d<0?0x1f3835:0x38534d,d<0?.374:.272)
    panel.userData.sliding=true
 }
 box(g,.582,1.096,-.034,1.108,.059,.047,black)
 box(g,1.133,1.051,-.064,.033,.174,.014,0x191a1b,.007)
}
function exteriorHall(){
 const g=group(outside)
 g.name='landing'
 // The return view only establishes the opposite door and front wheel.
 // Close the unobserved edges of this small approach to the entrance.
 slab(g,-2.59,.69,-2.19,-.087,-.05,.068,mat(0xdfcfb8))
 slab(g,-2.59,.69,-2.19,-.087,2.5,.08,ceiling)
 box(g,.596,1.25,-1.112,.094,2.5,2.03,0xece4d5)
 box(g,-.98,1.25,-2.14,3.28,2.5,.096,0xebdfd2)
 box(g,-2.555,1.25,-1.1,.10,2.5,2.06,0xeee5db)
 box(g,-1.52,1.25,-.048,2.044,2.5,.116,0xefe5d8)
 box(g,.535,1.25,-.048,.073,2.5,.116,0xefe5d8)
 box(g,0,2.304,-.048,.999,.47,.116,0xefe5d8)
 for(const [x,d,w,l] of [[.537,-1.097,.022,1.99],[-2.493,-1.1,.025,2.0],[-.981,-2.08,3.02,.028],[-1.505,-.118,1.987,.026]]){
   box(g,x,.053,d,w,.137,l,0x978877)
   box(g,x,2.435,d,w+.028,.065,l+.028,0xefe4d6)
 }
 cylinder(g,-.76,2.447,-1.07,.152,.033,0x918978)
 cylinder(g,-.76,2.42,-1.07,.138,.041,0xfffff3)
 box(g,.029,1.036,-2.05,1.016,2.11,.105,0x573735)
 box(g,.029,1.003,-1.98,.891,1.964,.043,0x432722)
 for(const x of [-.289,.347]){
   box(g,x,1.026,-1.957,.026,1.692,.013,0x52332e)
   for(const f of [-1,1])box(g,x+.015*f,1.026,-1.956,.006,1.692,.014,0x34201d)
 }
 for(const y of [.188,.733,1.877])box(g,.029,y,-1.955,.662,.026,.015,0x52332e)
 box(g,.029,1.572,-1.948,.162,.106,.019,0x6e4134)
 box(g,.029,1.572,-1.936,.127,.075,.005,0xd6ad73)
 box(g,.029,.004,-1.838,1.041,.015,.395,0xa98062)
 box(g,0,-.011,-.239,1.035,.027,.294,0x504239)
 box(g,.386,.928,-1.936,.053,.242,.033,0x8d7967,.008)
 box(g,.336,.944,-1.896,.139,.021,.023,0xad9880,.009)
 sphere(g,.029,1.43,-1.95,.011,.011,.011,0x9a815e)
 // Retain the recorded front wheel silhouette. The far side is inferred.
 const bike=group(g,-.778,.323,-1.235,.082)
 const frame=mat(0x392f2b),tyre=mat(0x242120)
 for(const x of [0,-1.038]){
   const wheel=group(bike,x,0,0,x===0?-.145:0)
   torus(wheel,0,0,0,.316,.023,tyre,'z',48)
   torus(wheel,0,0,0,.294,.009,al,'z',48)
   for(let i=0;i<28;i++){
     const a=i*PI/14
     rod(wheel,[0,0,(i%2-.5)*.054],[Math.cos(a)*.293,Math.sin(a)*.293,0],.0013,al,5)
   }
   rod(wheel,[0,0,-.055],[0,0,.055],.018,al)
 }
 for(const s of [-1,1]){
   rod(bike,[0,0,.048*s],[-.108,.349,.012*s],.013,frame)
   rod(bike,[-1.038,0,.053*s],[-.623,-.058,.018*s],.012,frame)
   rod(bike,[-1.038,0,.053*s],[-.719,.386,.018*s],.01,frame)
   rod(bike,[-.136,.668,0],[-.186,.69,.236*s],.012,al)
   rod(bike,[-.173,.684,.143*s],[-.193,.694,.248*s],.021,tyre)
   rod(bike,[-.622,-.055,.053*s],[-.622+.14*s,-.06,.053*s],.011,al)
   box(bike,-.622+.14*s,-.061,.097*s,.057,.027,.077,tyre,.005)
 }
 rod(bike,[-.098,.33,0],[-.151,.524,0],.025,frame)
 rod(bike,[-.111,.368,0],[-.622,-.056,0],.023,frame)
 rod(bike,[-.144,.481,0],[-.722,.365,0],.017,frame)
 rod(bike,[-.622,-.056,0],[-.745,.431,0],.019,frame)
 rod(bike,[-.152,.503,0],[-.181,.653,0],.014,al)
 rod(bike,[-.177,.641,0],[-.136,.668,0],.013,al)
 rod(bike,[-.745,.431,0],[-.77,.553,0],.014,al)
 sphere(bike,-.77,.556,0,.124,.032,.076,tyre)
 torus(bike,-.622,-.056,-.043,.086,.009,frame,'z',32)
 rod(bike,[-.65,-.063,.035],[-.725,-.341,.144],.009,tyre)
 tube(bike,[[-.133,.667,.12],[-.023,.568,.047],[-.015,.459,.03],[-.12,.369,.01]],.004,tyre)
}
export function shell(){
 floor(-.665,.608,-.09,1.2,tile,2.3)
 floor(-.665,2.67,1.2,6.445)
 floor(.608,2.67,-1.35,1.20,cold,2.48)
 floor(-.665,2.67,6.445,8.38,mat(0xe1c9a0,.31,0,'tile'),2.65,-.033)
 floor(2.67,5.82,0,2.92)
 floor(2.67,3.885,2.92,4.13,tile,2.20)
 floor(3.885,5.82,2.92,4.68,cold,2.42)
 floor(2.67,3.885,4.13,4.68)
 floor(2.67,5.82,4.68,7.82)
 // Entrance, alcoves and soffits.
 wallX(-.82,-.665,-.09,6.448,null,wall)
 wallD(-.102,.09,-.665,-.458,null,wall)
 wallD(-.102,.09,.456,.568,null,wall)
 block(-.463,.463,-.102,.09,wall,H,2.065,true)
 block(-.665,.56,1.125,1.222,wall,H,2.30,true)
 portal(0,0,.915,2.06,0,.196,true)
 door(-.42,-.05,-.285,.79,'entry')
 solid(0,-1.174,1.31,.03,'limit')
 for(const side of [-1,1])solid(.46*side,-.618,.03,1.065,'limit')
 exteriorHall()
 // Narrow entry return, with the small folded rack and hooks seen from the sofa.
 box(home,-.624,.334,.425,.039,.657,.38,mat(0xf3efdf,.47),.005).rotation.z=-.041
 for(const d of [.265,.574])box(home,-.588,.267,d,.027,.493,.019,al,.004).rotation.z=-.112
 for(const y of [.067,.123,.327,.423])box(home,-.571,y,.416,.014,.013,.352,al,.003)
 for(const [d,y] of [[.53,1.379],[.703,1.411]]){
   box(home,-.653,y,d,.015,.082,.041,0xede5cd,.006)
   rod(home,[-.642,y,d],[-.59,y+.022,d],.006,al)
 }
 for(const d of [.062,.156]){
   sphere(home,.455,.047,d,.066,.046,.045,0xcfbd9e)
   cylinder(home,.505,.08,d,.039,.084,0xe2d6b5,0,.034,14)
 }
 // Kitchen
 wallX(.56,.665,-1.35,.229,wall,kitchen)
 wallX(.56,.665,1.012,1.2,wall,kitchen)
 block(.56,.665,.225,1.016,wall,H,2.027,true)
 wallD(-1.475,-1.35,.56,2.677,null,kitchen)
 wallD(1.101,1.2,.665,2.56,kitchen,wall)
 wallX(2.54,2.78,-1.475,-1.11,kitchen,null)
 wallX(2.54,2.78,-.36,1.20,kitchen,wall)
 block(2.54,2.69,-1.11,-.36,kitchen,.98)
 block(2.54,2.69,-1.11,-.36,kitchen,H,2.15,true)
 frame(2.661,-.735,.75,.98,2.15)
 windows.push([2.61,-1.11,2.61,-.36])
 portal(.614,.62,.784,2.035,P,.119)
 door(.65,.952,1.33,.998,'kitchen')
 // Z-shaped partition between dining, passage and bedrooms.
 wallX(2.56,2.78,1.2,3.04)
 wallX(2.56,2.78,4.0,7.82)
 block(2.56,2.78,3.04,4.0,wall,H,2.2,true)
 wallD(2.8,3.04,2.78,2.96)
 wallD(2.8,3.04,3.71,3.98)
 wallD(4,4.26,2.78,2.96)
 wallD(4,4.26,3.71,3.98)
 for(const [d,thick] of [[2.92,.24],[4.13,.26]]){
    block(2.96,3.71,d-thick/2,d+thick/2,wall,H,2.018,true)
    portal(3.335,d,.75,2.012,0,thick)
 }
 door(2.973,2.804,2.93,2.055,'study',true)
 door(2.982,4.253,2.945,5.016,'master')
 // Smaller bedroom
 wallD(-.125,0,2.78,5.94,null,wall)
 wallX(5.82,5.98,0,.56,wall,null)
 wallX(5.82,5.98,2.20,2.99,wall,null)
 block(5.82,5.98,.56,2.2,wall,.615)
 block(5.82,5.98,.56,2.2,wall,H,2.21,true)
 bay(5.82,1.38,1.64,-P);windows.push([5.82,.56,5.82,2.2])
 // Bath between the bedrooms
 wallX(3.79,3.98,3.04,3.159,wall,bath)
 wallX(3.79,3.98,3.81,4.0,wall,bath)
 wallX(3.88,3.98,4.26,4.78,wall,bath)
 block(3.79,3.98,3.14,3.82,wall,H,2.02,true)
 wallD(2.8,2.99,3.98,5.82,wall,bath)
 wallD(4.59,4.78,3.98,5.98,bath,wall)
 faceD(4.78,3.88,3.98,1,wall)
 faceX(3.98,2.99,3.04,1,bath);faceX(3.98,4,4.26,1,bath)
 portal(3.885,3.4845,.651,2.012,P,.19)
 door(3.91,3.153,4.566,3.193,'bath',true)
 wallX(5.82,5.98,2.99,3.06,bath,null)
 wallX(5.82,5.98,3.95,4.59,bath,null)
 block(5.82,5.98,3.06,3.95,bath,.95)
 block(5.82,5.98,3.06,3.95,bath,H,2.17,true)
 frame(5.922,3.505,.89,.95,2.17)
 windows.push([5.91,3.06,5.91,3.95])
 // Larger bedroom
 wallX(5.82,5.98,4.78,7.82,wall,null)
 wallD(7.82,7.974,2.56,3.42,wall,null)
 wallD(7.82,7.974,5.16,5.98,wall,null)
 block(3.42,5.16,7.82,7.974,wall,.615)
 block(3.42,5.16,7.82,7.974,wall,H,2.21,true)
 bay(4.29,7.82,1.74,0);windows.push([3.42,7.82,5.16,7.82])
 slidingDoor()
 // Loggia
 block(-.82,-.665,6.448,8.44,balcony,H,-.04)
 block(2.56,2.78,7.82,8.44,balcony,H,-.04)
 slab(home,2.56,2.78,6.445,7.82,-.021,.044,balcony)
 faceX(2.56,6.527,7.82,-1,balcony)
 faceD(6.534,-.665,-.216,1,balcony)
 faceD(6.534,2.122,2.56,1,balcony)
 block(-.665,-.415,8.254,8.44,balcony,H,-.04)
 block(2.30,2.56,8.254,8.44,balcony,H,-.04)
 block(-.416,2.301,8.267,8.438,balcony,H,2.102,true)
 block(-.416,2.301,8.285,8.438,balcony,.095,-.034)
 windows.push([-.41,8.35,2.3,8.35])
 // Electrical boxes and switches.
 for(const [d,y,w,h] of [[.946,1.705,.44,.194],[1.0,.37,.358,.257]]){
   box(home,-.651,y,d,.03,h,w,mat(0xf4f0e7),.004)
   box(home,-.634,y,d,.012,h-.04,w-.034,y>1?0x655d56:0xe9e6dc,.004)
 }
 for(const [x,d,rot,y] of [[.858,1.21,PI,1.268],[2.805,3.055,PI,1.26],[2.81,3.99,0,1.26],[2.55,4.78,-P,.334],[2.55,2.75,-P,.35],[-.654,3.947,P,.34]]){
   let g=group(home,x,y,d,rot)
   box(g,0,0,0,.083,.083,.013,0xe6e3da,.003)
   box(g,0,0,-.008,.059,.058,.006,0xf7f5ee,.002)
 }
}
