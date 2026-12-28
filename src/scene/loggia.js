import {T,PI,P,mat,wood,fabric,box,photo,cylinder,torus,tube,rod,group,solid,sphere,mesh,plane,pane,light,home,roof,outside,seeded,movable} from '../render/kit.js'
const bamboo=wood(0x994c24),lacquer=wood(0x893d1e),rattan=mat(0x824121,.59,0,'cane')
const metal=mat(0xbbb8ad,.25,.73),black=mat(0x363739,.27,.73)
function curtain(g,x,d,w,h,side,c,pleats=7,tied=false,yellow=false){
 const U=pleats*10,V=30
 const geo=new T.PlaneGeometry(1,1,U,V)
 const pos=geo.attributes.position
 for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
    const u=i/U,v=j/V,a=2*PI*pleats*(u+.034*Math.sin(v*4+u*5)*v)+.52
    const tie=tied?.52*Math.exp(-Math.pow(11*(v-.728),2)):0
    const flare=(1+.24*v*v-.09*Math.sin(v*2.4*PI)-tie)
    const dx=w*(u-.5)*flare+side*(.019*Math.sin(v*3.4)+tie*w*.28)
    const wave=(Math.sin(a)+.26*Math.cos(a*2+.33))*.034*(1-.577*tie)+.005*Math.sin(12*v+u*6)
    const edge=.006*Math.sin(11*u+.51)+.012*Math.cos(a)*v*v
    pos.setXYZ(j*(U+1)+i,dx,h*(1-v)+.053+edge,wave-.013*Math.cos(17*u))
 }
 geo.computeVertexNormals()
 const material=fabric(c).clone()
 material.side=T.DoubleSide
 const m=mesh(g,geo,x,0,d,material)
 for(let i=0;i<pleats;i++){
   const px=x+w*((i+.5)/pleats-.5)
   torus(g,px,h+.044,d,.018,.0025,metal,'x',12)
 }
 if(tied)torus(g,x+side*.04,.739,d,.091,.009,c).scale.set(1.24,1,.93)
}
function softGoods(){
 const rodFinish=mat(0x916f51,.26,.75)
 function set(x,d,rot,w,c,yellow,tied=false){
  const g=group(home,x,0,d,rot)
  const h=yellow?2.484:2.553
  rod(g,[-w/2-.125,h+.052,0],[w/2+.125,h+.052,0],.012,rodFinish)
  for(const side of [-1,1]){
     sphere(g,side*(w/2+.13),h+.052,0,.032,.02,.02,rodFinish)
     curtain(g,side*(w/2-.036),0,yellow?.211:.286,h,side,c,8,tied)
     if(yellow)curtain(g,side*(w/2-.179),-.007,.078,h,side,0xe9b635,3,false,true)
  }
 }
 set(.964,6.258,0,2.834,0x928783,true)
 set(4.299,7.701,0,2.532,0x819bad,false,true)
 set(5.713,1.393,-P,2.383,0xddd0bb,false,true)

}
function rattanSeat(parent,table=false){
 const r=table?.212:.237
 const c=table?.475:.352
 for(let i=0;i<4;i++){
   const a=(i+.5)*P,p=Math.cos(a),q=Math.sin(a)
   tube(parent,[[.82*r*p,.009,.82*r*q],[.7*r*p,.115,.7*r*q],[.725*r*p,.205,.725*r*q],[r*p,c-.02,r*q]],.015,bamboo)
   const arc=[]
   for(let j=0;j<=6;j++)arc.push([r*.74*Math.cos(a+j*P/6),.176+.083*Math.sin(Math.PI*j/6),r*.74*Math.sin(a+j*P/6)])
   tube(parent,arc,.0085,bamboo)
 }
 torus(parent,0,.15,0,.164,.012,bamboo)
 torus(parent,0,c-.031,0,r-.011,.014,bamboo)
 torus(parent,0,c+.01,0,r,.014,bamboo)
 for(let j=0;j<36;j++){
   const a=j*PI/18
   rod(parent,[r*Math.cos(a),c+.008,r*Math.sin(a)],[r*Math.cos(a+.083),c-.034,r*Math.sin(a+.083)],.003,wood(0xc58552),5)
 }
 cylinder(parent,0,c,0,r-.005,.02,table?mat(0x644632,.17,.1):rattan,0,r-.006,40)
 if(table){
    torus(parent,0,c+.012,0,r-.027,.004,lacquer)
    cylinder(parent,0,c+.012,0,r-.017,.002,mat(0x694f40,.18,.41))
    return
 }
 const back=[]
 for(let i=0;i<=20;i++){
   const a=PI*i/20
   const x=.248*Math.cos(a),z=-.23*Math.sin(a)
   back.push([x,.554+.176*Math.sin(a),z])
 }
 tube(parent,back,.016,bamboo)
 for(const s of [-1,1]){
   tube(parent,[[s*.185,.315,.14],[s*.194,.437,.127],[s*.235,.546,.122],[s*.24,.569,.06],[s*.248,.555,0]],.013,bamboo)
   tube(parent,[[s*.244,.55,.008],[s*.225,.546,.129],[s*.19,.545,.182],[s*.185,.536,.159]],.014,bamboo)
   tube(parent,[[s*.125,.313,-.169],[s*.121,.546,-.187],[s*.137,.691,-.188]],.012,bamboo)
   for(let j=0;j<4;j++){
     const u=PI*(.117+j*.091)
     const p=group(parent,s*.221*Math.cos(u),.475+(j%2)*.051,-.201*Math.sin(u),s===1?u-P:P-u)
     torus(p,0,0,0,.045,.0052,bamboo,'z',18)
   }
 }
 for(let j=-7;j<=7;j++){
   const u=j*.016
   tube(parent,[[u,.367,-.197+.04*Math.abs(j/7)],[u+.005,.478,-.217+.03*Math.abs(j/7)],[u,.688,-.225+.026*Math.abs(j/7)]],.005,j%2?bamboo:lacquer,false,6,6)
 }
 // The backrest is woven around two small curled cane braces.
 for(const sign of [-1,1]){
   const arc=[]
   for(let j=0;j<=24;j++){
     const a=j/24*PI*3.1
     const r=.07-.0054*a
     arc.push([sign*(.088+r*Math.cos(a)),.607+r*Math.sin(a),-.206+.018*Math.cos(a)])
   }
   tube(parent,arc,.0058,bamboo,false,38,6)
   tube(parent,[[0,.53,-.217],[.148*sign,.58,-.171],[.218*sign,.585,-.082],[.202*sign,.552,.12],[.18*sign,.541,.185]],.008,wood(0x834321),false,14,6)
   for(let i=0;i<5;i++)torus(parent,sign*.204,.551,.107+i*.006,.018,.0024,rattan,'z',12)
 }
}
function railAndPots(){
 for(const x of [-.404,.047,.94,1.826,2.28])box(home,x,.65,8.311,.032,1.192,.034,black,.002)
 for(const y of [.157,1.121,1.232])box(home,.94,y,8.31,2.697,y>1.2?.038:.018,.04,black,.002)
 for(let j=0;j<=24;j++)box(home,-.396+j*.111,.632,8.312,.014,.964,.014,black)
 rod(home,[-.578,2.24,7.88],[2.51,2.24,7.88],.014,metal)
 for(let j=0;j<2;j++){
    const y=2.021-.257*j
    rod(home,[2.406-j*.022,y,6.553],[2.406-j*.022,y,8.232],.012,metal)
    rod(home,[2.413,y,8.149],[2.556,y,8.149],.007,metal)
    rod(home,[2.403,y,6.64],[2.55,y,6.64],.007,metal)
 }
 for(let j=0;j<5;j++){
   const g=group(home,2.385,1.67,7.003+.101*j,.6+j*.15)
   tube(g,[[0,.078,-.019],[0,.108,0],[0,.083,.02],[0,.037,0],[-.184,-.042,0],[0,-.058,0],[.177,-.05,0],[0,.037,0]],.002,metal)
 }
 const rng=seeded(372)
 function pot(x,d,y,w,l,h,c){
  const g=group(home,x,y,d)
  box(g,0,h/2,0,w,h,l,c,.009)
  for(const s of [-1,1]){
    box(g,0,h+.016,s*(l/2-.007),w,.043,.017,c,.004)
    box(g,s*(w/2-.008),h+.016,0,.017,.043,l,c,.003)
  }
  box(g,0,h-.019,0,w-.022,.013,l-.021,mat(0x483427,.99,0,'stone'))
  for(let j=0;j<w*38;j++){
    sphere(g,(rng()-.5)*(w-.04),h-.012,(rng()-.5)*(l-.04),.009,.005,.008,0x513a2a)
  }
 }
 box(home,.958,.116,8.065,2.746,.057,.411,0xad9472,.005)
 for(const x of [-.293,1.171,2.219])box(home,x,.029,8.067,.054,.192,.37,black,.006)
 box(home,.848,.029,7.976,.39,.127,.318,mat(0x445882,.419),.014)
 for(let j=0;j<12;j++)box(home,.688+j*.029,.038,7.811,.008,.093,.009,0x39557f)
 for(const x of [-.375,-.304])cylinder(home,x,.031,7.957,.029,.137,0xeee6d5)
 pot(.953,8.187,.156,2.685,.168,.161,0xcdb197)
 pot(.292,7.959,.145,1.424,.244,.172,0xd5b799)
 for(const pos of [1.28,1.996])pot(pos,7.976,.135,.429,.201,.107,0x949486)
 pot(.879,8.069,.354,.39,.312,.077,0xb4afa0)
 for(const u of [7.986,8.09])pot(.902,u,.455,.381,.092,.042,0xb9b2ab)
 pot(-.018,8.205,1.044,.566,.182,.096,0x938a71)
 for(const v of [-.165,.115])tube(home,[[v,1.037,8.083],[v,1.04,8.267],[v,1.137,8.316],[v,1.139,8.343],[v,1.082,8.348]],.005,metal)
 for(let j=0;j<32;j++){
   const x=-.259+rng()*.524,end=.444+rng()*.61
   tube(home,[[x,1.109,8.148],[x+.012,1.01,8.096],[x-.015,end,8.108]],.0022,j%2?0x706134:0x715736,false,5,5)
 }
 solid(.954,8.047,2.75,.431)
 for(const [x,c] of [[-.305,0x4eae4a],[-.205,0x43b94d],[-.366,0xede1cb]]){
   cylinder(home,x,.493,8.1,.053,.174,c,0,.049)
   cylinder(home,x,.599,8.1,.017,.042,c,0,.051)
   cylinder(home,x,.632,8.1,.021,.034,ivoryColor)
 }
 const cord=[[-.487,2.254,7.882],[-.504,2.143,7.865],[-.404,1.282,7.839],[-.391,.435,7.817]]
 tube(home,cord,.003,0xaf3319)
 for(let i=0;i<9;i++){
  const t=i/8
  const x=-.392-.078*t+.023*Math.sin(i*4.4)
  const y=.438+i*.169
  sphere(home,x,y,7.838,.027,.034,.027,0xf0ca90)
  sphere(home,x,y+.045,7.838,.017,.023,.017,0xead295)
 }
}
const ivoryColor=0xf5f1e6
function washer(){
 const g=group(home,2.27,0,7.19)
 box(g,0,.419,0,.507,.852,.568,mat(0xdddeda,.35),.037)
 box(g,.003,.781,-.279,.444,.081,.036,mat(0x838883),.017)
 box(g,0,.857,.012,.495,.043,.527,mat(0xa6aeac,.26),.019)
 box(g,0,.883,.022,.446,.025,.396,mat(0x7d8b8d,.2),.011)
 const cover=fabric(0x98b7b9).clone();cover.side=T.DoubleSide
 // A single fabric strip folds across the lid and over the front left corner.
 function linen(){
   const U=84,V=32
   const geo=new T.PlaneGeometry(1,1,U,V),p=geo.attributes.position
   const seam=[]
   for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
     const u=i/U,v=j/V
     const f=Math.min(1,Math.max(0,9*v))
     const t=Math.min(1,Math.max(0,(u-.445)/.109))
     const phi=t*P
     const a=Math.max(0,(u-.554)/.446)
     const b=Math.min(1,u/.445)
     const fold=.019*Math.sin(u*37+v*3)+.009*Math.sin(u*89-v*6)+.007*Math.sin(u*55+v*12)
     const skirt=.009*Math.cos(v*11+u)+fold
     const length=.851-.616*(1.-Math.pow(1.-a,2.9))+.055*Math.sin(u*21+.83)*v
     const radius=.029+.029*f+(.024+skirt)*v
     const x=-.242+a*.493-radius*Math.cos(phi)
     const z=-.276+b*.532+radius*Math.sin(phi)+(.028+v*.006)*Math.sin(phi)*f
     const y=.9183-.041* Math.pow(f,2.)-Math.max(0,v-.098)*length+.004*Math.sin(14*u+v*6)+fold*v
     p.setXYZ(j*(U+1)+i,x,y,z)
     if(j===V)seam.push([x,y,-z])
   }
   geo.computeVertexNormals();mesh(g,geo,0,0,0,cover)
   tube(g,seam,.0024,mat(0x9db9b6,.81),false,130,5)
 }
 linen()
 box(g,0,.9,.011,.549,.041,.577,cover,.016)
 box(g,.032,.934,.059,.391,.036,.268,0xb9bdb8,.017)
 for(let i=-3;i<=3;i++)box(g,.029,.953,.059+i*.023,.288,.005,.01,0x797e7b,.004)
 cylinder(g,-.077,.955,.031,.052,.005,0x737672)
 cylinder(g,-.077,.958,.031,.032,.005,0xa4a8a2)
 box(g,.032,1.091,.215,.358,.251,.044,0xc7c6bc,.019).rotation.x=-.185
 for(const x of [-.053,.11])sphere(g,x,1.114,.185,.079,.088,.014,0x777a73)
 for(let i=-2;i<=2;i++)tube(g,[[.023+i*.028,.954,.147],[.023+i*.031,.967,.192],[.023+i*.033,1.04,.207]],.004,0x959891)
 solid(2.27,7.19,.536,.618)
 rod(home,[2.468,.027,8.137],[2.468,2.618,8.137],.045,0xfce3b4)
 cylinder(home,2.468,2.33,8.137,.052,.074,0xf7deb1)
 rod(home,[2.554,1.219,7.362],[2.458,1.219,7.362],.018,metal)
 rod(home,[2.46,1.219,7.362],[2.46,1.166,7.362],.014,metal)
 rod(home,[2.457,1.248,7.321],[2.457,1.248,7.402],.008,black)
 tube(home,[[2.46,1.172,7.362],[2.409,1.076,7.535],[2.317,.727,7.535]],.012,0xaaa59a)
 cylinder(home,2.471,2.432,8.137,.065,.142,0x984c39)
}
export function loggia(){
 softGoods();railAndPots();washer()
 for(const [i,x] of [-.196,.864].entries()){
   const c=movable('rattan'+i,'藤椅 '+(i+1),'Cane chair '+(i+1),x,6.935,.502,.529,i?-.43:.44)
   c.position.y=-.03
   rattanSeat(c)
 }
 const t=movable('tea','藤编圆桌','Rattan table',.324,6.903,.454,.447)
 t.position.y=-.03;rattanSeat(t,true)
 for(let i=0;i<8;i++)cylinder(t,-.108+.018*(i%3),.526+(i%2)*.026,-.101+i*.019,.012,.082+.018*i,mat(0x5d3424,.45),0,.009,9)
 for(let i=0;i<4;i++)sphere(t,.067,.516,-.035+i*.028,.042,.014,.013,0xba9754)
 const stand=movable('stand','花架','Plant stand',-.379,7.779,.303,.299)
 stand.scale.setScalar(.68);rattanSeat(stand,true)
}
