// Working dimensions in approximate metres, with d = -world.z. Model details
// follow the kitchen (frames 95–220) and bathroom (950–1040) camera passes.
// These meshes also build in Node for baking. No image is required for shape.
export function wet(K){
 const {T,home,box,cylinder,group,solid,photo,mat,sphere,tube,mesh,rod,plane}=K
 const pi=Math.PI,P=pi/2
 const chrome=mat(0xe1e6e7,.18,.62), steel=mat(0xc1c4c3,.32,.48,'metal')
 const satin=mat(0x979b9e,.31,.43,'metal'), shadow=mat(0x343738,.35,.25)
 const charcoal=mat(0x27262a,.31,.15), black=mat(0x15161b,.16,.18)
 const porcelain=mat(0xfffef9,.18), ivory=mat(0xf5f3e9,.38)
 const pale=mat(0xe7e4da,.37), rubber=mat(0x29282a,.73)
 const oak=mat(0xc78c54,.46,0,'wood'), wood=mat(0x88432b,.36,0,'wood')
 const stone=mat(0xf8eed8,.29,0,'stone'), red=mat(0xd32733,.32)
 const aqua=mat(0x66bfba,.35), jade=mat(0x338b89,.32)
 const cloth=mat(0xf1eee7,.9,0,'weave')
 const kitchen=group(home), bath=group(home)
 kitchen.name='kitchenFixtures'
 bath.name='bathFixtures'

 // A succession of rounded rectangular contours. The same surface can run
 // back down its inside wall to form a real recess, e.g. a washbasin.
 // row = [height, width, depth, corner radius (or [front,back]), x, d]
 function shell(g,x,d,rows,c,n=4){
   const pos=[],uv=[],idx=[],stride=4*(n+1)
   for(let i=0;i<rows.length;i++){
     const [y,w,l,r,ox=0,od=0]=rows[i]
     for(let side=0;side<4;side++){
       const rad=Math.min(Array.isArray(r)?r[side<2?1:0]:r,w*.49999,l*.49999)
       const cx=ox+(side===0||side===3?1:-1)*(w/2-rad)
       const cd=od+(side<2?1:-1)*(l/2-rad)
       for(let j=0;j<=n;j++){
         const theta=(side+j/n)*P
         const a=pos.length/3,b=i*stride+(a+1)%stride
         pos.push(cx+Math.cos(theta)*rad,y,-cd-Math.sin(theta)*rad)
         uv.push((a%stride)/stride,i/(rows.length-1))
         if(i>0)idx.push(a-stride,b-stride,b,b,a,a-stride)
       }
     }
   }
   for(const i of [0,rows.length-1]){
     const [y,,,,ox=0,od=0]=rows[i],center=pos.length/3
     pos.push(ox,y,-od)
     uv.push(.5,.5)
     for(let j=0;j<stride;j++){
       const a=i*stride+j,b=i*stride+(j+1)%stride
       if(i)idx.push(center,a,b)
       else idx.push(center,b,a)
     }
   }
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geometry.setIndex(idx)
   geometry.computeVertexNormals()
   return mesh(g,geometry,x,0,d,c)
 }

 // Profile coordinates are [radius, height], starting at the underside.
 function turn(g,x,y,d,profile,c,n=24){
   const geom=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
   return mesh(g,geom,x,y,d,c)
 }

 function pin(g,x,y,d,r,h,c,n=16){return cylinder(g,x,y,d,r,h,c,0,r,n)}
 function line(g,a,b,r,c,n=8){return rod(g,a,b,r,c,n)}
 function wire(g,p,r,c,steps=14){return tube(g,p,r,c,false,steps,7)}

 // Doubled fabric sides are independent of shared paint materials.
 function fabric(g,w,h,c,warp){
   const geo=new T.PlaneGeometry(1,1,w,h),pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
     const [x,y,d]=warp((i%(w+1))/w,Math.floor(i/(w+1))/h)
     pos.setXYZ(i,x,y,-d)
   }
   geo.computeVertexNormals()
   const m=c.clone()
   m.side=T.DoubleSide
   return mesh(g,geo,0,0,0,m)
 }
 function towel(g,x,y,d,w,h,c=cloth){
   fabric(g,22,16,c,(u,v)=>{
     const wave=Math.sin(u*17+.9*v)+.25*Math.cos(29*u+v*3)
     const drop=h*(v<.25?.36*(1-v*4):(v-.25)/.75)
     const fold=Math.tanh((v-.25)*12)
     return [x+(u-.49)*w*(.93+.14*v),y-drop+.003*wave+.012*Math.cos(u*9)*v,
       d-.022*fold+.015*(.34+.66*v)*wave-.007*v]
   })
 }
 // Gathered synthetic mesh. Displacement carries the small wet highlights
 // around the silhouette, including when viewed from the side.
 function puff(g,x,y,d,r,c){
   const geo=new T.SphereGeometry(1,40,24),pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
     const a=pos.getX(i),b=pos.getY(i),z=pos.getZ(i)
     const scale=r*(1+.1*Math.sin(a*11+b*7)*Math.cos(z*13-b*4)
       +.055*Math.sin(a*29-z*7+b*13)*Math.cos(z*26-a*11)+.058*Math.cos(a*6+b*9-z*3))
     pos.setXYZ(i,scale*a,scale*b,scale*z)
   }
   geo.computeVertexNormals()
   mesh(g,geo,x,y,d,c)
 }
 function cap(g,x,y,d,r,depth,c){
   return line(g,[x,y,d-depth/2],[x,y,d+depth/2],r,c,20)
 }
 function plate(g,x,y,d){
   box(g,x,y,d,.076,.078,.015,ivory,.004)
   for(const i of [-1,1])box(g,x+i*.012,y,d-.008,.003,.011,.001,shadow,0).rotation.z=i*.45
   box(g,x,y+.013,d-.008,.003,.01,.001,shadow)
 }
 function chase(g,x,d,w,l,H,style){
   box(g,x,H/2,d,w,H,l,style==='kitchen'?mat(0xf2eddf,.27,0,'kitchen'):mat(0xf3ecdd,.28,0,'bath'))
   solid(x,d,w,l,'wall')
 }

 // Top and rear appliances. Local +Z points out of the refrigerator.
 function refrigerator(){
   const g=group(kitchen,1.95,0,.783,-P)
   const champagne=mat(0xc6b9a5,.33,.28,'metal')
   solid(2.23,.783,.56,.51)
   box(g,0,.794,.307,.507,1.52,.501,champagne,.012)
   box(g,0,.041,.256,.463,.077,.436,shadow,.008)
   box(g,0,.794,.054,.491,1.512,.036,shadow)
   for(const [a,b] of [[.037,.575],[.586,.841],[.856,1.551]]){
     box(g,0,(a+b)/2,.032,.504,b-a,.064,champagne,.008)
     if(b<1)box(g,0,b-.002,.014,.496,.007,.025,satin,.002)
   }
   // The three doors remain modelled beneath the rectified source surface.
   box(g,.171,1.475,-.001,.067,.13,.002,ivory)
   for(const [y,h,c] of [[1.532,.012,0x276496],[1.5,.006,0x699968],[1.454,.006,0x5f83a4],[1.417,.005,0x345e7e]])
     box(g,.171,y,-.0025,.062,h,.001,c)
   photo(g,'fridge',0,.795,-.004,.5,1.509)
   // Compact countertop oven, dial, packages and shallow tray.
   box(g,-.026,1.638,.29,.384,.172,.279,charcoal,.014)
   box(g,-.052,1.637,.147,.302,.144,.009,black,.005)
   box(g,-.054,1.622,.141,.272,.096,.004,shadow,.003)
   for(const y of [1.609,1.655])box(g,-.054,y,.138,.261,.002,.003,satin)
   box(g,-.053,1.698,.133,.183,.014,.028,black,.006)
   for(const y of [1.606,1.664]){
     cap(g,.128,y,.14,.022,.021,satin)
     cap(g,.128,y,.125,.019,.014,charcoal)
     box(g,.13,y+.011,.117,.002,.012,.002,ivory)
   }
   box(g,.053,1.767,.327,.185,.091,.154,pale,.006)
   box(g,.078,1.757,.249,.028,.033,.003,0xe19947)
   box(g,.037,1.754,.249,.029,.01,.003,0x587787)
   box(g,-.114,1.567,.074,.167,.028,.12,steel,.008,.09)
   box(g,.076,1.567,.067,.192,.024,.099,0x466086,.007,-.1)
   box(g,.118,1.569,.065,.046,.026,.103,0xe2b44d,.004,-.1)
   box(g,.176,1.58,.082,.106,.03,.1,0xb9c4b9,.009,.13).rotation.z=.19
   // Narrow storage gap between refrigerator and counter.
   box(kitchen,2.21,.439,.48,.464,.83,.052,mat(0x942932,.79,0,'weave'),.012)
   box(kitchen,2.18,.472,.458,.35,.883,.014,oak,.004).rotation.x=.034
   box(kitchen,1.972,.11,.473,.083,.203,.043,ivory,.015)
   box(kitchen,1.991,.234,.473,.062,.038,.028,ivory,.007).rotation.z=.48
 }

 function waterJug(x,d,flipped){
   const g=group(kitchen,x,0,d)
   solid(x,d,.219,.209)
   const pet=mat(0xb9c1ad,.17,.12),rim=mat(0xd7d9c8,.2,.16)
   const profile=[[0,.004],[.076,.004],[.096,.01],[.106,.028],[.109,.064],
     [.105,.071],[.109,.076],[.108,.245],[.113,.252],[.109,.264],[.107,.304],
     [.101,.325],[.09,.344],[.065,.359],[.032,.368],[.031,.391],[0,.391]]
   turn(g,0,0,0,profile,pet,24)
   for(const y of [.043,.057,.234,.258,.277,.291,.304])
     pin(g,0,y,0,y===.258?.112:.109,.0035,rim,24)
   pin(g,0,.153,0,.11,.094,ivory,28)
   pin(g,0,.171,0,.111,.053,red,28)
   for(let i=0;i<7;i++){
     const a=-P+(i-3)*.119
     box(g,.111*Math.sin(a),.17,-.111*Math.cos(a),.008,.022,.003,ivory,.001,a)
   }
   if(flipped){
     const p=group(g,0,.429,0,-.3)
     p.rotation.x=.1
     turn(p,0,0,0,[[0,-.074],[.031,-.066],[.081,-.048],[.106,-.013],[.11,.057],[.102,.078],[0,.078]],rim,24)
     pin(p,0,.077,0,.079,.002,pet)
     box(p,0,.079,0,.048,.002,.08,0xd69a91)
   }else{
     pin(g,0,.392,0,.04,.026,red)
     pin(g,0,.42,0,.032,.032,red)
     wire(g,[[0,.389,.025],[0,.43,.064],[0,.47,.058],[0,.47,-.029],[0,.457,-.04],[0,.394,-.028]],.006,red)
   }
 }

 function counter(){
   const g=kitchen
   solid(2.238,-.459,.603,1.782)
   solid(1.567,-1.055,.741,.59)
   // Recessed toe kicks, timber faces, aluminium finger pulls.
   box(g,2.272,.046,-.468,.514,.092,1.763,mat(0x998470,.52,.15))
   box(g,1.61,.046,-1.086,.812,.092,.526,mat(0x998470,.52,.15))
   box(g,2.251,.318,-.46,.549,.456,1.762,wood)
   box(g,2.252,.619,-.802,.536,.251,1.081,wood)
   box(g,2.501,.654,.053,.064,.216,.622,wood)
   box(g,2.243,.637,.381,.536,.248,.092,wood)
   box(g,2.214,.622,-.515,.5,.261,.508,wood)
   box(g,1.602,.418,-1.073,.789,.657,.535,wood)
   for(const [a,b] of [[-.799,-.02],[-.016,.425]]){
     box(g,1.97,.411,(a+b)/2,.026,.653,b-a,wood,.003)
     box(g,1.968,.729,(a+b)/2,.029,.026,b-a-.003,satin,.002)
     box(g,1.949,.741,(a+b)/2,.009,.01,b-a-.002,steel,.002)
   }
   for(const x of [1.402,1.782]){
     box(g,x,.408,-.785,.375,.651,.024,wood,.003)
     box(g,x,.731,-.783,.37,.026,.026,satin,.002)
     box(g,x,.743,-.769,.374,.012,.01,steel,.002)
     for(const y of [.257,.604]){
       cap(g,x,y,-.771,.019,.006,steel)
       cap(g,x,y,-.766,.011,.005,satin)
     }
   }
   // Four lengths of quartz around the inset stainless sink. No surface
   // spans the opening, so the bowl and drain remain visible from above.
   box(g,2.236,.77,-.799,.608,.05,1.102,stone)
   box(g,2.236,.77,.395,.608,.05,.078,stone)
   box(g,1.987,.77,.054,.11,.05,.604,stone)
   box(g,2.495,.77,.054,.09,.05,.604,stone)
   box(g,1.566,.77,-1.055,.732,.05,.59,stone)
   box(g,2.519,.818,-.464,.034,.047,1.758,stone,.006)
   box(g,1.849,.818,-1.329,1.298,.047,.034,stone,.006)
   box(g,1.219,.818,-1.084,.036,.046,.493,stone,.005)
   box(g,2.235,.818,.417,.603,.046,.035,stone,.005)
 }

 function kitchenSink(){
   const g=group(kitchen,2.245,0,.054,-P)
   const ss=mat(0xbfc3c2,.23,.56,'metal')
   shell(g,0,0,[
     [.576,.482,.316,.044],[.581,.528,.357,.052],[.789,.588,.411,.014],
     [.794,.616,.421,.006],[.8,.619,.425,.006],[.804,.611,.419,.008],
     [.804,.576,.386,.027],[.799,.565,.378,.032],[.786,.559,.373,.035],
     [.637,.524,.332,.042],[.604,.501,.306,.043],[.594,.47,.267,.048],
     [.59,.255,.146,.039],[.589,.184,.12,.034]],ss,6)
   pin(g,0,.592,0,.045,.006,chrome,28)
   pin(g,0,.596,0,.037,.002,shadow,28)
   pin(g,0,.597,0,.029,.002,satin,24)
   for(let i=0;i<8;i++){
     const a=i*pi/4
     pin(g,.019*Math.cos(a),.599,.019*Math.sin(a),.003,.002,shadow,8)
   }
   line(g,[.256,.709,.043],[.275,.709,.043],.036,chrome,20)
   box(g,.252,.686,.043,.014,.041,.043,0x9fca45,.006)
   // Gooseneck tap with a cloth draped over the crook.
   pin(g,.162,.802,.196,.029,.012,chrome)
   pin(g,.162,.836,.196,.019,.063,chrome)
   wire(g,[[.162,.86,.196],[.162,.99,.196],[.149,1.087,.19],[.123,1.116,.138],
     [.097,1.094,.061],[.091,1.047,.038]],.011,chrome,26)
   pin(g,.091,1.036,.038,.016,.035,steel)
   line(g,[.162,.842,.192],[.22,.862,.192],.006,chrome)
   towel(g,.126,1.127,.138,.138,.089)
   // Dish soap, cutting board, draining glass, scourer and folded rag.
   box(g,.005,.891,.239,.166,.186,.02,oak,.007,-.087)
   for(let i=0;i<4;i++){
     box(g,-.021+.017*i,.89,.227,.002,.101,.002,0x986736).rotation.z=.13*i
   }
   turn(g,.068,.804,.209,[[.029,0],[.036,.011],[.034,.128],[.026,.146],[.012,.152],[.011,.166],[0,.166]],mat(0xd7ad48,.27))
   pin(g,.068,.888,.209,.036,.079,0xf5d787)
   box(g,.068,.897,.173,.032,.012,.004,0xd96f47,.001)
   box(g,.068,.877,.173,.024,.004,.003,0x919f66)
   pin(g,.068,.939,.209,.033,.013,0xc94c34)
   pin(g,.068,.977,.209,.014,.014,ivory)
   line(g,[.068,.987,.209],[.095,.988,.209],.005,ivory)
   turn(g,-.135,.802,.217,[[0,0],[.035,.002],[.037,.083],[.034,.085],[.031,.012],[0,.01]],mat(0xcaccc1,.16,.2),16)
   wire(g,[[-.104,.879,.219],[-.084,.864,.219],[-.087,.834,.219],[-.103,.826,.219]],.004,steel)
   wire(g,[[.217,.85,.17],[.227,.871,.148],[.226,.802,.119]],.003,aqua)
   puff(g,.226,.795,.119,.044,mat(0x9acbc4,.79,0,'weave'))
   for(let i=0;i<3;i++){
     const layer=mat([0x819b8b,0x728e80,0x90ac98][i],.89,0,'weave')
     fabric(g,12,10,layer,(u,v)=>[
       -.351+.127*u+.003*i+.005*Math.sin(v*9+i),
       .805+.008*i+.004*Math.cos(15*u+v*2)+.002*Math.sin(14*v-u)-.019*u**9,
       .111+.097*v+.005*Math.sin(u*13+i*.4)])
   }
   // Pink perforated utensil basket and its contents.
   const pink=mat(0xff5fb7,.34),g2=group(g,-.085,0,.23)
   box(g2,0,1.141,.022,.146,.123,.061,pink,.008)
   box(g2,0,1.189,.052,.103,.026,.024,pink,.003)
   box(g2,0,1.203,.01,.155,.012,.085,pink,.003)
   box(g2,0,1.144,-.012,.127,.09,.009,mat(0x792852,.73),.004)
   for(let i=-3;i<=3;i++)box(g2,i*.019,1.144,-.018,.006,.097,.004,pink)
   for(let i=-2;i<=2;i++)box(g2,0,1.145+i*.022,-.018,.133,.008,.004,pink)
   for(let i=0;i<8;i++){
     const x=-.052+i*.006
     line(g2,[x,1.192,.022],[x+(i-5)*.005,1.27+(i%3)*.016,.026+.008*Math.sin(i)],.004,i%2?oak:wood)
   }
   line(g2,[.048,1.201,.007],[.039,1.298,.01],.008,steel,12)
   line(g2,[.02,1.199,.018],[.014,1.27,.044],.009,charcoal,12)
   sphere(g2,-.006,1.216,-.001,.033,.029,.009,ivory)
   plate(g,-.298,1.007,.286)
   plate(g,.05,1.34,.286)
   for(const [x,y] of [[-.207,1.025],[.216,1.215],[.311,1.226]]){
     box(g,x,y,.286,.033,.035,.009,satin,.001)
     wire(g,[[x,y,.285],[x,y-.035,.277],[x,y-.029,.267]],.002,chrome,6)
   }
 }

 function cooking(){
   const g=group(kitchen,1.699,0,-1.048,pi)
   const enamel=mat(0x18181f,.115,.27)
   box(g,0,.801,0,.678,.012,.401,enamel,.004)
   for(const x of [-.171,.171]){
     pin(g,x,.812,0,.106,.011,steel,28)
     pin(g,x,.82,0,.092,.01,shadow,28)
     pin(g,x,.829,0,.066,.011,satin,24)
     pin(g,x,.837,0,.057,.01,charcoal,24)
     for(let i=0;i<4;i++){
       const ring=group(g,x,.84,0,i*P+.2)
       box(ring,.083,0,0,.055,.044,.007,rubber,.002)
       box(ring,.08,.021,0,.064,.005,.009,charcoal,.002)
     }
   }
   for(const x of [-.044,.044]){
     pin(g,x,.814,-.147,.021,.015,shadow)
     pin(g,x,.825,-.147,.019,.012,steel)
     box(g,x,.833,-.148,.006,.005,.032,chrome,.001)
   }
   // Lidded wok with a domed spun-steel lid and short handle.
   const wok=group(g,-.171,.863,0)
   turn(wok,0,0,0,[[0,0],[.059,0],[.081,.01],[.112,.03],[.133,.057],[.145,.091],
     [.146,.104],[.138,.104],[0,.098]],charcoal,32)
   turn(wok,0,0,0,[[.139,.097],[.15,.098],[.152,.103],[.149,.111],[.144,.114],
     [.14,.122],[.124,.141],[.094,.158],[.067,.169],[.028,.174],[0,.175]],chrome,36)
   turn(wok,0,0,0,[[.032,.171],[.028,.18],[.014,.186],[.012,.2],[.025,.214],[.026,.222],[.02,.225],[0,.225]],charcoal)
   line(wok,[.008,.067,-.108],[.015,.084,-.153],.018,steel)
   line(wok,[.015,.084,-.147],[.031,.094,-.233],.017,charcoal,12)
   wire(wok,[[.112,.084,.064],[.156,.092,.092],[.121,.091,.14],[.068,.084,.115]],.009,charcoal)
   // The electric pressure cooker sits on a square sheet above burner two.
   box(g,.171,.87,0,.305,.014,.295,mat(0xd6dfe6,.32),.002,.016)
   const rice=group(g,.171,.877,0)
   turn(rice,0,0,0,[[0,0],[.085,.001],[.101,.009],[.117,.026],[.125,.051],[.126,.077],[0,.078]],charcoal,28)
   turn(rice,0,0,0,[[.122,.056],[.13,.068],[.13,.18],[.133,.188],[.126,.192],[0,.192]],
     mat(0x90817d,.23,.52,'metal'),32)
   turn(rice,0,0,0,[[.124,.181],[.137,.19],[.141,.202],[.134,.212],[.129,.213],[0,.213]],charcoal,28)
   pin(rice,0,.216,0,.12,.015,steel,28)
   for(const s of [-1,1])box(rice,.143*s,.197,.005,.055,.019,.106,charcoal,.008)
   const lid=group(rice,0,.225,0)
   lid.rotation.z=.038
   turn(lid,0,0,0,[[0,0],[.117,0],[.125,.007],[.121,.047],[.113,.057],[.057,.066],[0,.067]],enamel,28)
   turn(lid,0,0,0,[[.017,.063],[.018,.074],[.032,.082],[.034,.095],[.026,.098],[0,.099]],charcoal)
   box(lid,.06,.009,-.102,.057,.024,.023,charcoal,.009)
   const panel=new T.CylinderGeometry(.131,.131,.089,18,1,true,-.805,1.61)
   mesh(rice,panel,0,.125,0,black)
   box(rice,-.057,.146,-.119,.025,.012,.005,red,0,-.45)
   for(const y of [.1,.113,.126,.143]){
     for(const x of [-.053,-.02,.013,.046,.072]){
       if(y>.13 && x<-.03)continue
       const d=-Math.sqrt(.132**2-x*x)
       box(rice,x,y,d,.018,.003,.002,satin,0,Math.asin(x/.132))
     }
   }
   const label=photo(rice,'cooker',0,.125,0,.213,.089)
   label.geometry=new T.CylinderGeometry(.134,.134,.089,20,1,true,-.805,1.61)
   label.scale.set(1,1,1)
   wire(g,[[.094,.923,.091],[.051,.889,.18],[.014,.864,.185],[-.019,.835,.151],[-.02,.81,.152]],.0045,rubber)
   pin(g,-.02,.822,.152,.011,.033,black)

   // Extractor, five pushbuttons, under-hood filter and drip cup.
   const hood=group(g,-.025,0,-.196)
   box(hood,0,1.519,.239,.9,.071,.479,satin,.005)
   box(hood,0,1.519,-.002,.356,.039,.006,black,.003)
   photo(hood,'hood',0,1.519,-.006,.895,.069)
   for(let i=-2;i<=2;i++)cap(hood,i*.021,1.519,-.009,.0069,.01,chrome)
   box(hood,0,2.012,.335,.337,.925,.287,satin,.009)
   box(hood,.002,1.693,.189,.047,.008,.002,shadow)
   box(hood,0,1.48,.237,.729,.013,.352,shadow,.004)
   for(const j of [-1,1]){
     const filter=group(hood,j*.161,1.46,.236)
     filter.rotation.z=j*.139
     box(filter,0,0,0,.33,.009,.316,satin,.002)
     for(let i=-9;i<=9;i++)box(filter,i*.016,-.005,0,.009,.003,.289,shadow)
   }
   turn(hood,0,1.431,.235,[[0,-.04],[.043,-.037],[.047,-.027],[.048,-.009],[.054,-.005],[.055,0]],steel)
   box(hood,-.34,1.566,.087,.065,.023,.043,0xdb4928,.006)
   pin(hood,.241,1.562,.094,.041,.016,0x387cb4)
   wire(hood,[[.161,1.802,.35],[.206,1.773,.402],[.217,1.851,.453],[.215,1.907,.479]],.006,rubber)
   box(hood,.213,1.913,.479,.069,.071,.017,pale,.004)
   cap(hood,.213,1.908,.467,.017,.023,charcoal)
   // Surface-mounted power strip with its cable routed along the sill.
   box(g,-.573,1.282,.272,.047,.164,.044,pale,.008)
   for(const j of [-1,0,1]){
     box(g,-.573,1.282+j*.047,.249,.032,.033,.004,0xa1bdca,.002)
     for(const i of [-1,1])box(g,-.573+i*.008,1.277+j*.047,.246,.003,.01,.001,shadow)
   }
   wire(g,[[-.573,1.204,.273],[-.593,.968,.271],[-.638,.824,.263],[-.764,.814,.231],
     [-.795,.804,.126],[-.8,.803,-.82]],.004,ivory,25)
 }

 function kitchenStorage(){
   chase(kitchen,.9325,-1.095,.535,.51,2.48,'kitchen')
   const g=group(kitchen,.938,0,-.84,pi)
   // A pair of bamboo boards, cleaver, mandoline and hand towel.
   box(g,-.019,1.398,-.019,.345,.041,.038,oak,.006)
   box(g,-.002,1.406,-.035,.201,.079,.026,oak,.008)
   box(g,.017,1.407,-.052,.139,.071,.01,steel,.003)
   for(let j=-3;j<=3;j++)box(g,j*.012+.018,1.407,-.058,.003,.05,.002,shadow).rotation.z=.15
   box(g,-.016,1.143,-.022,.315,.231,.028,oak,.013)
   box(g,.01,1.094,-.047,.176,.092,.011,steel,.003)
   box(g,-.124,1.114,-.047,.128,.026,.025,wood,.006)
   for(const x of [-.058,.077])wire(g,[[x,1.071,-.019],[x,1.043,-.064],[x,1.116,-.064]],.0045,satin,8)
   line(g,[-.114,.864,-.051],[.12,.864,-.051],.007,chrome)
   towel(g,.018,.876,-.051,.235,.16)
   for(const x of [-.114,.12])cap(g,x,.864,-.027,.007,.054,chrome)
   const jug=group(kitchen,.884,0,-.684)
   turn(jug,0,0,0,[[0,.01],[.074,.01],[.087,.022],[.093,.193],[.102,.219],[.103,.346],
     [.098,.39],[.079,.415],[.034,.424],[.027,.436],[0,.436]],mat(0x92b5a9,.27,.1))
   pin(jug,0,.006,0,.076,.012,0x638e85)
   for(const y of [.202,.211,.338,.37])pin(jug,0,y,0,.104,.005,0xb1c9b9,24)
   pin(jug,0,.439,0,.028,.016,satin)
   wire(jug,[[-.093,.22,0],[-.14,.167,0],[-.148,.265,0],[-.093,.325,0]],.006,ivory)
   solid(.884,-.684,.21,.214)
   const g2=group(kitchen,.909,0,-.21,-.025)
   solid(.909,-.21,.44,.6)
   const kraft=mat(0x936846,.84)
   box(g2,0,.098,0,.419,.196,.563,kraft,.005)
   box(g2,0,.197,0,.074,.004,.556,0x845635)
   for(const z of [-.181,.154]){
     box(g2,0,.2,z,.421,.006,.012,ivory)
     box(g2,.21,.101,z,.004,.195,.012,ivory)
   }
   box(g2,-.125,.259,.042,.132,.121,.42,0xa87f5d,.003,-.035)
   box(g2,-.112,.321,.069,.089,.003,.136,ivory,0,-.03)
   for(let i=0;i<5;i++)box(g2,-.105,.323,.026+i*.014,.06,.001,.004,0x80807a,0,-.03)
   box(g2,.105,.248,-.051,.109,.093,.118,shadow,.009,-.18)
   box(g2,.104,.296,-.058,.098,.003,.019,steel,0,-.18)
   turn(g2,.058,.199,.095,[[.025,0],[.03,.017],[.027,.098],[.013,.11],[.012,.136],[0,.136]],mat(0x24645a,.24),16)
   pin(g2,.058,.333,.095,.015,.025,0xde6729)
 }

 function vanity(){
   const g=group(bath,4.377,0,4.351)
   solid(4.377,4.351,.662,.456)
   const bamboo=mat(0xc9986d,.42,0,'wood')
   for(const x of [-.278,.278]){
     for(const z of [-.167,.161]){
       pin(g,x,.064,z,.015,.121,satin,12)
       pin(g,x,.007,z,.022,.011,rubber,12)
     }
   }
   box(g,0,.408,.007,.621,.596,.412,bamboo,.004)
   box(g,0,.619,-.202,.612,.058,.009,shadow)
   for(const x of [-.154,.154]){
     box(g,x,.355,-.209,.304,.477,.021,bamboo,.003)
     box(g,x,.603,-.206,.301,.024,.024,steel,.003)
     box(g,x,.615,-.218,.301,.009,.01,chrome,.002)
   }
   box(g,0,.675,-.209,.612,.054,.021,bamboo,.003)
   // Vitreous china basin with the top at .82 m. Rim and inner bowl share
   // a continuous glaze, including the sloped shoulder toward the drain.
   shell(g,0,0,[
     [.684,.634,.421,.008],[.689,.657,.448,.012],[.699,.662,.452,.012],
     [.808,.663,.452,.011],[.817,.658,.447,.011],[.82,.647,.441,.01],
     [.82,.494,.292,.024,0,-.029],[.817,.484,.28,.02,0,-.029],
     [.802,.467,.272,.018,0,-.029],[.741,.412,.201,.027,0,-.023],
     [.722,.376,.172,.031,0,-.02],[.714,.302,.14,.034,0,-.015],
     [.71,.127,.081,.031,0,-.009]],porcelain,5)
   pin(g,0,.712,-.009,.029,.005,chrome,24)
   pin(g,0,.715,-.009,.022,.003,shadow)
   pin(g,0,.717,-.009,.015,.004,satin)
   cap(g,0,.79,.098,.011,.014,steel)
   cap(g,0,.79,.09,.008,.006,black)
   pin(g,0,.824,.141,.033,.009,chrome)
   pin(g,0,.885,.141,.022,.125,chrome,24)
   pin(g,0,.952,.141,.024,.018,chrome)
   box(g,0,.968,.116,.034,.012,.086,chrome,.005)
   wire(g,[[0,.924,.143],[0,.925,.112],[0,.912,.049],[0,.899,.044]],.016,chrome,14)
   pin(g,0,.89,.044,.014,.015,satin)
   box(g,.044,.86,.14,.068,.023,.058,pale,.009,-.06).rotation.z=-.36

   box(g,0,1.437,.212,.638,.706,.036,bamboo,.004)
   const mirror=plane(g,0,1.438,.192,.605,.665,mat(0x9badac,.18,.24))
   mirror.name='vanityMirror'
   box(g,0,1.085,.172,.665,.019,.128,bamboo,.003)
   box(g,0,1.776,.193,.602,.008,.015,steel,.002)
   // Pump dispenser with dark collar ribbon. The adjacent bottle in the
   // walkthrough is its reflection in this mirror.
   const lotion=mat(0xeca79c,.36)
   shell(g,.27,.145,[
     [1.095,.049,.052,.011],[1.1,.066,.062,.013],[1.18,.064,.06,.012],
     [1.196,.04,.045,.01],[1.199,.024,.026,.009]],lotion)
   pin(g,.27,1.205,.145,.013,.018,ivory)
   box(g,.258,1.221,.145,.046,.008,.012,lotion,.003)
   wire(g,[[.258,1.201,.14],[.247,1.185,.113],[.263,1.159,.109],[.277,1.178,.107],[.262,1.2,.137],[.295,1.177,.117]],.0031,shadow)
   box(g,-.16,1.101,.15,.14,.012,.027,mat(0x9f4646,.43),.004,.098)
   for(let i=0;i<11;i++)box(g,-.213+i*.007,1.102,.133,.003,.006,.017,0x904342)
 }

 function toilet(){
   const g=group(bath,5.093,0,4.225)
   solid(5.093,4.225,.363,.68)
   const glazed=mat(0xf8f7f1,.19)
   // Front half-round, nearly flat back, tapered ceramic foot.
   shell(g,0,0,[
     [.004,.254,.584,[.115,.025],0,.038],[.014,.276,.592,[.128,.024],0,.036],
     [.047,.279,.594,[.134,.026],0,.035],[.146,.27,.588,[.13,.024],0,.039],
     [.187,.266,.591,[.13,.026],0,.038],[.228,.29,.62,[.142,.026],0,.023],
     [.27,.324,.651,[.157,.026],0,.009],[.316,.351,.671,[.172,.024]],
     [.354,.361,.679,[.179,.023]],[.37,.356,.675,[.177,.022]],
     [.376,.345,.667,[.17,.021]],[.377,.313,.629,[.15,.02]]],glazed,8)
   shell(g,0,-.108,[
     [.377,.321,.429,[.157,.032]],[.381,.341,.446,[.169,.035]],
     [.383,.338,.445,[.168,.035]]],mat(0xaaa9a1,.35),8)
   shell(g,0,-.108,[
     [.383,.336,.441,[.167,.036]],[.386,.35,.453,[.174,.037]],
     [.405,.35,.453,[.174,.038]],[.418,.343,.448,[.17,.037]],
     [.424,.322,.429,[.16,.034]],[.425,.305,.411,[.152,.032]]],porcelain,8)
   for(const x of [-.102,.102])box(g,x,.391,.13,.04,.026,.053,porcelain,.008)
   shell(g,0,.245,[
     [.357,.312,.16,.027],[.387,.329,.172,.023],[.683,.36,.19,.021],
     [.695,.357,.188,.023]],glazed)
   box(g,0,.697,.245,.345,.008,.174,shadow,.003)
   shell(g,0,.245,[
     [.698,.35,.179,.02],[.703,.364,.191,.022],[.721,.365,.191,.024],
     [.732,.359,.188,.027],[.74,.33,.167,.026],[.743,.288,.147,.03]],porcelain)
   pin(g,0,.744,.245,.03,.006,satin,24)
   pin(g,0,.747,.245,.025,.003,chrome,24)
   box(g,0,.749,.245,.002,.001,.048,satin)
 }

 function heater(){
   const g=group(bath,5.052,2.042,4.318)
   const tank=turn(g,0,0,0,[[0,-.446],[.205,-.446],[.22,-.442],[.231,-.432],
     [.238,-.419],[.24,-.392],[.24,.394],[.237,.421],[.231,.433],[.206,.442],[0,.442]],ivory,40)
   tank.rotation.z=-P
   for(const s of [-1,1]){
     line(g,[s*.414,0,0],[s*.42,0,0],.24,pale,36)
     line(g,[s*.445,0,0],[s*.448,0,0],.206,porcelain,36)
     box(g,s*.247,-.054,.233,.041,.23,.075,pale,.004)
   }
   const ctrl=group(g,-.003,-.193,-.127)
   ctrl.rotation.x=.772
   box(ctrl,0,0,0,.395,.142,.074,charcoal,.022)
   box(ctrl,0,0,-.031,.372,.117,.021,black,.009)
   box(ctrl,0,-.051,-.041,.333,.004,.004,red)
   for(const x of [-.118,-.085,.087,.119])cap(ctrl,x,-.013,-.041,.008,.003,shadow)
   box(ctrl,.02,.01,-.042,.071,.038,.003,mat(0x14222a,.17),.001)
   for(const s of [-1,1]){
     const x=5.125+s*.063
     pin(bath,x,1.788,4.374,.019,.066,chrome)
     pin(bath,x,1.785,4.374,.02,.013,s<0?red:0x437ab3)
     const y=s>0?1.682:1.731,xx=x-.095
     wire(bath,[[x,1.764,4.374],[x,y+.02,4.374],[x-.013,y,4.386],
       [xx+.01,y,4.51],[xx,y-.013,4.52],[xx,1.591,4.52]],.012,ivory)
     cap(bath,xx,1.59,4.58,.031,.019,chrome)
     cap(bath,xx,1.59,4.531,.018,.091,chrome)
     pin(bath,xx,1.606,4.519,.016,.028,steel)
   }
   plate(bath,4.621,1.872,4.574)
   box(bath,4.623,1.875,4.548,.052,.084,.045,pale,.005)
   box(bath,4.651,1.875,4.548,.005,.045,.026,red)
   wire(bath,[[4.618,1.835,4.546],[4.644,1.73,4.47],[4.826,1.632,4.353],
     [4.964,1.665,4.321],[5.081,1.741,4.343],[5.123,1.769,4.344]],.0052,ivory,26)
   // Double towel rail above the cistern.
   for(const x of [4.821,5.28]){
     box(bath,x,1.379,4.573,.026,.083,.019,satin,.003)
     line(bath,[x,1.382,4.566],[x,1.382,4.459],.008,chrome)
   }
   for(const d of [4.47,4.526])line(bath,[4.807,1.385,d],[5.294,1.385,d],.008,chrome,12)
   towel(bath,4.926,1.397,4.47,.105,.095)
 }

 function shower(){
   const g=group(bath,5.341,0,2.99,pi)
   // Wall mixer, lever, diverter, threaded flanges and the hanging hose.
   for(const x of [-.075,.075]){
     cap(g,x,1.035,-.012,.031,.021,chrome)
     cap(g,x,1.035,-.05,.017,.075,chrome)
     cap(g,x,1.035,-.058,.022,.019,satin)
   }
   line(g,[-.085,1.035,-.088],[.085,1.035,-.088],.021,chrome,16)
   pin(g,0,1.064,-.092,.028,.071,chrome)
   pin(g,0,1.102,-.092,.029,.01,chrome)
   box(g,0,1.108,-.14,.028,.01,.129,chrome,.004)
   box(g,-.008,1.099,-.117,.008,.003,.003,red)
   cap(g,0,1.043,-.152,.019,.134,chrome)
   pin(g,0,1.029,-.209,.015,.026,chrome)
   pin(g,0,1.067,-.166,.011,.035,chrome)
   pin(g,0,1.087,-.166,.014,.009,satin)
   pin(g,.024,1.019,-.13,.014,.037,satin)
   const hose=tube(g,[[.024,1.007,-.13],[.027,.88,-.15],[.031,.77,-.14],
     [.022,.715,-.12],[.016,.684,-.083],[.011,.68,-.059],[.007,.689,-.04],
     [.004,.712,-.029],[.001,.784,-.024],[-.008,1.023,-.036],
     [-.023,1.5,-.049],[-.014,1.759,-.062],[0,1.854,-.084]],.0063,steel,false,213,8)
   const ribs=hose.geometry.attributes
   for(let j=0;j<ribs.position.count;j++){
     const radius=.00038*Math.cos(Math.floor(j/9)*pi*.65)
     const v=new T.Vector3().fromBufferAttribute(ribs.position,j)
     v.addScaledVector(new T.Vector3().fromBufferAttribute(ribs.normal,j),radius)
     ribs.position.setXYZ(j,v.x,v.y,v.z)
   }
   hose.geometry.computeVertexNormals()
   cap(g,0,1.875,-.029,.046,.055,pale)
   box(g,0,1.869,-.066,.061,.048,.064,satin,.009)
   line(g,[0,1.844,-.067],[.01,2.029,-.249],.015,chrome,16)
   line(g,[0,1.844,-.067],[0,1.864,-.087],.019,satin,16)
   const head=group(g,.012,2.052,-.272)
   head.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.23,-.77,.61).normalize())
   turn(head,0,0,0,[[0,-.03],[.038,-.029],[.056,-.018],[.062,-.01],[.062,.006],[.059,.01],[0,.01]],chrome,28)
   pin(head,0,.011,0,.055,.004,satin,28)
   for(const [r,n] of [[.013,6],[.029,12],[.045,18]]){
     for(let i=0;i<n;i++){
       const a=2*pi*i/n+r*12
       pin(head,r*Math.cos(a),.014,r*Math.sin(a),.0026,.0037,shadow,6)
     }
   }
   // Small dark wall tap below the mixer and a slotted floor drain.
   cap(g,.023,.511,-.018,.032,.03,shadow)
   cap(g,.023,.511,-.062,.022,.081,charcoal)
   pin(g,.023,.492,-.091,.017,.033,charcoal)
   pin(g,.023,.539,-.042,.011,.036,satin)
   box(g,.023,.561,-.042,.023,.015,.052,charcoal,.005)
   box(bath,5.583,.002,3.245,.104,.004,.105,satin)
   for(let i=-3;i<=3;i++)box(bath,5.583+i*.012,.0045,3.245,.006,.001,.074,shadow)
 }

 function stool(){
   const g=group(bath,5.579,0,3.24,-.035)
   solid(5.579,3.24,.31,.313)
   const teal=mat(0x428f8c,.31)
   shell(g,0,0,[
     [.24,.264,.264,.029],[.275,.261,.261,.029],[.297,.25,.25,.028],
     [.309,.233,.233,.024],[.314,.205,.205,.022],[.316,.16,.16,.021]],teal,5)
   // Arched apertures are true holes, including in off-axis views.
   const panel=new T.Shape()
   panel.moveTo(-.137,.005)
   panel.lineTo(-.121,.267)
   panel.lineTo(.121,.267)
   panel.lineTo(.137,.005)
   panel.lineTo(.084,.005)
   panel.lineTo(.079,.037)
   panel.quadraticCurveTo(.076,.055,.061,.055)
   panel.lineTo(-.061,.055)
   panel.quadraticCurveTo(-.076,.055,-.079,.037)
   panel.lineTo(-.084,.005)
   panel.closePath()
   const hole=new T.Path()
   hole.moveTo(-.066,.092)
   hole.lineTo(.066,.092)
   hole.quadraticCurveTo(.077,.092,.077,.103)
   hole.lineTo(.071,.178)
   hole.quadraticCurveTo(.064,.231,.014,.231)
   hole.lineTo(-.014,.231)
   hole.quadraticCurveTo(-.064,.231,-.071,.178)
   hole.lineTo(-.077,.103)
   hole.quadraticCurveTo(-.077,.092,-.066,.092)
   hole.closePath()
   panel.holes.push(hole)
   const geo=new T.ExtrudeGeometry(panel,{depth:.006,bevelSegments:1,bevelSize:.003,bevelThickness:.003,curveSegments:5})
   for(let i=0;i<4;i++){
     const part=group(g,0,0,0,i*P)
     mesh(part,geo,0,0,-.14,teal).rotation.x=-.088
     line(part,[.134,.012,-.133],[.113,.266,-.113],.015,teal,10)
     pin(part,.129,.01,-.129,.024,.02,teal,12)
   }
   pin(g,0,.317,0,.021,.002,ivory)
   pin(g,0,.318,0,.017,.002,0x982725)
   box(g,-.004,.32,.002,.014,.001,.003,ivory)
 }

 function utilityCorner(){
   chase(bath,5.68,4.414,.28,.352,2.42,'bath')
   // Triangular chrome racks around both faces of the plumbing chase.
   function rack(x,y,d,rot,size){
     const g=group(bath,x,y,d,rot)
     box(g,-.059,.017,-.002,.046,.034,.019,steel,.003)
     box(g,-.002,.017,-.059,.019,.034,.046,steel,.003)
     for(const h of [0,.043]){
       wire(g,[[0,h,-.005],[-size+.01,h,-.005],[-size,h,-.012],
         [-.91*size,h,-.44*size],[-.701*size,h,-.701*size],[-.44*size,h,-.91*size],
         [-.012,h,-size],[-.005,h,-size+.01],[0,h,-.005]],.0034,chrome,22)
     }
     for(const [a,b] of [[.025,.025],[.987,.1],[.707,.707],[.1,.987]])
       line(g,[-a*size,0,-b*size],[-a*size,.044,-b*size],.003,chrome)
     for(let i=1;i<9;i++){
       const a=i/9,b=Math.sqrt(1-a*a)
       line(g,[-a*size,0,-.006],[-a*size,0,-b*size],.0019,satin,6)
     }
   }
   rack(5.533,1.488,4.581,0,.267)
   rack(5.812,1.488,4.231,0,.233)
   rack(5.812,1.17,4.231,0,.234)
   // Hanging blue bath pouf.
   wire(bath,[[5.327,1.49,4.442],[5.309,1.403,4.414],[5.311,1.325,4.4]],.002,ivory)
   const foam=mat(0xa9d9da,.89,0,'weave')
   puff(bath,5.319,1.318,4.416,.068,foam)
   // The upright squeegee, mop, small brush and blue wall clip.
   line(bath,[5.47,.151,4.294],[5.42,1.426,4.285],.009,satin,12)
   line(bath,[5.42,1.426,4.285],[5.424,1.334,4.286],.012,shadow)
   line(bath,[5.47,.16,4.294],[5.463,.332,4.293],.013,aqua)
   box(bath,5.464,.161,4.29,.058,.023,.235,aqua,.004)
   box(bath,5.464,.144,4.29,.057,.011,.231,shadow)
   box(bath,5.514,1.177,4.306,.052,.054,.072,mat(0x3287bf,.32),.008)
   line(bath,[5.504,1.177,4.306],[5.414,1.177,4.294],.009,chrome)
   line(bath,[5.348,.069,4.406],[5.408,1.292,4.404],.009,satin)
   line(bath,[5.393,.965,4.404],[5.401,1.095,4.404],.013,jade)
   box(bath,5.372,.072,4.429,.114,.074,.137,jade,.013)
   line(bath,[5.298,.021,4.49],[5.377,.647,4.449],.01,0xdf336b)
   box(bath,5.376,.658,4.448,.037,.084,.018,0xea3072,.008).rotation.z=.1
   wire(bath,[[5.38,.689,4.448],[5.363,.72,4.45],[5.314,.727,4.459]],.005,0xdb2c67)
   solid(5.416,4.382,.221,.395)

   // Inverted salmon pail and tilted blue basin by the window.
   const pail=group(bath,5.643,0,3.97)
   solid(5.608,3.972,.397,.369)
   pin(pail,0,.045,0,.127,.089,mat(0x962d31,.37),24)
   turn(pail,0,.07,0,[[.147,0],[.158,.003],[.16,.012],[.158,.019],[.148,.021],
     [.117,.295],[.111,.312],[.103,.317],[0,.317]],mat(0xe88383,.33),32)
   box(pail,-.135,.173,.022,.003,.072,.067,shadow)
   for(const y of [.152,.166,.178])box(pail,-.137,y,.028,.003,.003,.043,ivory)
   wire(pail,[[0,.11,.134],[-.073,.104,.143],[-.13,.026,.071],[-.14,.01,-.027],
     [-.103,.045,-.121],[0,.114,-.138]],.0026,satin)
   const bowl=group(pail,.081,.551,0,-1.423)
   bowl.rotation.order='YXZ'
   bowl.rotation.x=1.32
   const blue=mat(0x74b4d9,.3)
   turn(bowl,0,0,0,[[0,0],[.116,0],[.13,.003],[.143,.014],[.166,.051],[.188,.096],
     [.198,.1],[.199,.108],[.195,.113],[.186,.113],[.18,.109],[.174,.096],
     [.154,.054],[.139,.03],[.126,.018],[.118,.015],[.11,.014],[0,.014]],blue,36)
   for(const [x,d,c] of [[-.032,.038,0x478abd],[.045,-.036,0xe3c34e]]){
     sphere(bowl,x,.016,d,.031,.002,.025,c)
     sphere(bowl,x-.014,.019,d+.008,.005,.001,.005,shadow)
     sphere(bowl,x+.032,.016,d,.011,.002,.012,c)
   }
   for(let i=0;i<4;i++)pin(bowl,-.05+.006*Math.sin(i*2),.016,-.014-i*.013,.003,.001,ivory,8)
 }

 function bathWindow(){
   line(bath,[5.747,2.179,3.031],[5.747,2.179,3.974],.008,steel,12)
   for(const d of [3.037,3.968]){
     line(bath,[5.747,2.179,d],[5.816,2.179,d],.007,steel)
     line(bath,[5.81,2.179,d],[5.82,2.179,d],.017,steel,12)
   }
   const curtain=mat(0x80a4b5,.88,0,'weave')
   fabric(bath,38,16,curtain,(u,v)=>{
     const f=1+.31*v,fold=Math.sin(u*32+.34*Math.sin(5*v)+.58*Math.sin(u*11))
     return [5.741+.026*fold+.014*v+.004*Math.sin(u*13+v),2.168-1.071*v-.014*Math.sin(u*4)*v-.005*fold*v,
       3.919-u*.224*f+.009*Math.sin(v*3+u)]
   })
   for(let i=0;i<6;i++){
     const d=3.908-.041*i
     wire(bath,[[5.726,2.153,d],[5.727,2.189,d],[5.747,2.193,d],
       [5.765,2.188,d],[5.763,2.155,d]],.0027,ivory,10)
   }
   box(bath,5.776,.939,3.506,.088,.023,.88,porcelain,.004)
   box(bath,5.779,.974,3.854,.067,.044,.122,mat(0xa9bb52,.53),.007)
   sphere(bath,5.773,1.011,3.846,.032,.028,.042,ivory)
 }

 refrigerator()
 waterJug(1.374,.827,true)
 waterJug(1.626,.954,false)
 counter()
 kitchenSink()
 cooking()
 kitchenStorage()
 vanity()
 toilet()
 heater()
 shower()
 stool()
 utilityCorner()
 bathWindow()
}
