// Bedroom furnishings. Hand measured against the registered room passes.
// Every dimension is in metres. Local d is -Z, with the head of a bed at +d.
export function bedrooms(K){
 const {T,home,group,movable,solid,mesh,mat,wood,fabric,photo,box,plane,
   cylinder,rod,tube,torus,seeded,PI,P}=K
 const {sin,cos,pow,max,min,abs,sqrt,exp}=Math, tau=2*PI, random=seeded(3691)
 const oak=wood(0x93452a), mahogany=wood(0x78301b), grain=wood(0xa95431)
 const edge=wood(0x5e2619), dark=wood(0x441f19), bright=wood(0xb96940)
 const pale=mat(0xf3ede0,.52), ivory=mat(0xfffaf2,.43)
 const silver=mat(0xc6c5bf,.27,.55,'metal'), steel=mat(0x929393,.29,.54,'metal')
 const black=mat(0x1f1f23,.45,.13), charcoal=mat(0x353438,.46)
 const brass=mat(0xe4b15a,.33,.36,'metal')
 const wine=mat(0x78141d,.44), red=mat(0xce1e27,.37), ink=mat(0x30181a,.65)
 const canvas=fabric(0xe7dfcf),paper=mat(0xf1dfbd,.87)
 const deep=mat(0x100d10,.7)
 const lerp=(x,y,k)=>x+(y-x)*k
 const clip=x=>min(1,max(0,x))
 const lin=(g,a,b,r,c,n=8)=>rod(g,a,b,r,c,n)
 const braid=(g,pts,r,c,n=16,closed=false,s=6)=>tube(g,pts,r,c,closed,n,s)
 const pin=(g,x,y,d,r,h,c,n=14)=>cylinder(g,x,y,d,r,h,c,0,r,n)
 const disc=(g,x,y,d,r,t,c,n=24)=>lin(g,[x,y,d-t*.5],[x,y,d+t*.5],r,c,n)
 const ellipse=new T.SphereGeometry(1,10,8)
 function bead(g,x,y,d,w,h,l,c){
   const o=mesh(g,ellipse,x,y,d,c)
   o.scale.set(w,h,l)
   return o
 }
 function lathe(g,x,y,d,profile,c,n=22){
   return mesh(g,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),x,y,d,c)
 }

 // Parameterised fabric patches. Give open hems a separately lit reverse
 // surface so their silhouette survives static mesh batching and orbit views.
 function patch(g,nu,nv,c,position,reverse=false,lined=false){
   const xyz=[],uv=[],indices=[],stride=nu+1
   for(let v=0;v<=nv;v++)for(let u=0;u<=nu;u++){
     const [x,y,d]=position(u/nu,v/nv,u,v)
     xyz.push(x,y,-d)
     uv.push(u/nu,v/nv)
     if(u<nu&&v<nv){
       const a=v*stride+u,b=a+1,e=a+stride,f=e+1
       if(reverse)indices.push(a,e,b,b,e,f)
       else indices.push(a,b,e,b,f,e)
     }
   }
   if(lined){
     const n=xyz.length/3
     xyz.push(...xyz.slice())
     uv.push(...uv.slice())
     const len=indices.length
     for(let i=0;i<len;i+=3)indices.push(indices[i]+n,indices[i+2]+n,indices[i+1]+n)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(indices)
   geo.computeVertexNormals()
   return mesh(g,geo,0,0,0,c)
 }
 function traced(g,steps,f,r,c,closed=false,s=5){
   return braid(g,Array.from({length:steps+(closed?0:1)},(_,i)=>f(i/steps)),r,c,steps,closed,s)
 }

 // Rounded rectangular perimeter, from the near-left corner via the right side.
 // Normals here refer to the x,d plane. A free hanging edge is displaced
 // along those normals without stretching the flat top of the bedding.
 function border(w,l,r,nx,nz,nr=5){
   const a=w*.5-r,b=l*.5-r,points=[]
   const line=(x0,d0,x1,d1,nx,nd,n)=>{
     for(let i=0;i<n;i++)points.push([lerp(x0,x1,i/n),lerp(d0,d1,i/n),nx,nd])
   }
   const arc=(x,d,start)=>{
     for(let i=0;i<nr;i++){
       const t=start+P*i/nr
       points.push([x+r*cos(t),d+r*sin(t),cos(t),sin(t)])
     }
   }
   line(-a,-b-r,a,-b-r,0,-1,nx)
   arc(a,-b,-P)
   line(a+r,-b,a+r,b,1,0,nz)
   arc(a,b,0)
   line(a,b+r,-a,b+r,0,1,nx)
   arc(-a,b,P)
   line(-a-r,b,-a-r,-b,-1,0,nz)
   arc(-a,-b,PI)
   return points
 }
 function cord(g,w,l,r,y,d,c,t=.002){
   const loop=border(w,l,r,4,5,4).map(([x,z])=>[x,y,d+z])
   braid(g,loop,t,c,48,true,5)
 }

 function bedspread(g,w,l,y,d,small){
   const outer=fabric(small?0x9698a8:0x574469,small?'denim':'weave')
   const thread=fabric(small?0xbfc2c5:0x756086)
   const outline=border(w,l,.062,43,51,7)
   const height=small?.343:.107
   const rows=[[-.045,0],[-.022,.004],[-.009,.012],[-.002,.025],
     [.003,.048],[.005,.06],[.007,height*.5+.035],[.009,height*.81+.012],
     [.01,height-.009],[.011,height]]
   function drape(p,k,extra=0){
     const [x,z,nx,nd]=p,[off,drop]=rows[k]
     const t=drop/height
     const s=17*x+11*z
     const corner=exp(-max(0,w*.5-abs(x)) * 15)*exp(-max(0,l*.5-abs(z)) * 15)
     const ripple=sin(3.63*s-.9*t)+.53*cos(7.46*s+t)+.36*sin(12.5*s+.5*t)
     const fold=(.002+.004*t)*ripple+.011*t*sin(s*1.12+1.7*t)
     const m=off+extra+clip(k/3)*max(-.009,fold)*(small?1:.47)+corner*t*.019
     const length=drop+t*t*(.009*sin(s)+.004*sin(s*8.7)+(small?.044:.091)*corner)
     return [x+nx*m,y-length,d+z+nd*m]
   }
   // The cloth rounds the mattress before falling along the bed frame.
   patch(g,outline.length,rows.length-1,outer,(u,v,i,k)=>drape(outline[i%outline.length],k),true,true)
   const hem=outline.map(p=>drape(p,rows.length-1,.0012))
   braid(g,hem,.0025,thread,outline.length,true,5)
   const upper=outline.map(p=>drape(p,1,.0005))
   braid(g,upper,.0019,thread,outline.length,true,5)
   if(!small)return
   // Three woven bands and short loops along the exposed edge of the blue cover.
   const blue=fabric(0x657185)
   for(const side of [-1,1]){
     for(const [center,width,c] of [[-.649,.036,thread],[-.533,.062,blue],[-.431,.036,thread]]){
       // Interpolate along the same tessellated fabric edge as the skirt.
       function lineAt(s,t,k,extra){
         const z=center+s*width,b=l/2-.062,step=2*b/51
         const i=(z+b)/step,a=Math.floor(i)
         const f=j=>drape([w*.5*side,step*j-b,side,0],k,extra)
         const p=f(a),q=f(a+1)
         return p.map((v,n)=>lerp(v,q[n],i-a))
       }
       patch(g,5,rows.length-1,c,(u,v,i,k)=>lineAt(u-.5,v,k,.003),side>0)
       for(let j=0;j<11;j++){
         const t=(j+.65)/12,z=.006*(j%2?1:-1)/width
         const k=t<.47?5:t<.78?6:7
         const a=lineAt(z,0,k,.0048),b=lineAt(z,0,k+1,.0048)
         const yy=lerp(rows[5][1],rows[8][1],t)
         const x=lerp(a[0],b[0],clip((yy-rows[k][1])/(rows[k+1][1]-rows[k][1])))
         box(g,x,y-yy,d+center+z*width,.003,.009,.01,
           c===blue?thread:blue)
       }
     }
     for(let j=0;j<23;j++){
       const z=lerp(-l*.44,l*.42,j/22)
       const a=drape([side*w*.5,z,side,0],9)
       lin(g,a,[a[0]+.006*side,a[1]-.016-random()*.012,a[2]+.007],.0025,thread,5)
     }
   }
 }

 function rushMat(g,y,d,w,l,small){
   const trim=fabric(small?0xd19571:0xc68b70)
   const body=wood(small?0xb46e49:0xc8805d,.45)
   box(g,0,y-.0065,d,w,.011,l,trim,.005)
   box(g,0,y-.0027,d,w-.059,.004,l-.062,body,.0018)
   // The fine battens and edging stay in the offline model when the locally
   // rectified image surface is unavailable.
   const tones=(small?[0xb36d4c,0xbd7851,0xa85b3c,0xbc7558,0xcf906a,0xad6544]:
     [0xbd7758,0xc47f5e,0xd18a6b,0xc77958,0xc88062]).map(c=>wood(c,.40))
   const n=Math.round(l/.013)
   for(let j=0;j<n;j++){
     const length=(l-.071)/n
     const z=d+(j+.5-n/2)*length
     plane(g,0,y+.0001,z,w-.068,length-.00065,tones[Math.floor(random()*tones.length)]).rotation.x=-P
   }
   for(const s of [-1,1]){
     box(g,s*(w/2-.023),y-.0007,d,.0022,.0016,l-.052,0xa36b48)
     box(g,0,y-.0007,d+s*(l/2-.022),w-.052,.0016,.0022,0xebbc87)
   }
   cord(g,w-.012,l-.012,.027,y-.001,d,trim,.002)
   const film=photo(g,small?'studyMat':'mainMat',0,y+.0017,d,w-.016,l-.016)
   film.rotation.x=-P
 }

 function pillow(g,y,d){
   const p=group(g,.131,y,d,-.053)
   const flax=fabric(0xb27e61), sand=fabric(0xd5af87), umber=fabric(0x986958)
   function puff(u,v,up=1,dy=0){
     const a=2*u-1,b=2*v-1,t=pow(max(0,(1-a*a)*(1-b*b)),.58)
     const pinch=(sin(25*u-4*v)+cos(v*19-3*u))*.0035*pow(1-t,2)
     return [.258*a*(.964+.036*b*b),.025+pinch+.005*a*a+up*(up>0?.066:.022)*t+dy,
       .138*b*(.963+.037*a*a)]
   }
   patch(p,22,12,umber,(u,v)=>puff(u,v))
   patch(p,20,9,umber,(u,v)=>puff(u,v,-1),true)
   patch(p,16,12,flax,(u,v)=>puff(.201+u*.598,v,1,.0012))
   for(const [a,b] of [[.164,.215],[.77,.82]]){
     patch(p,3,12,sand,(u,v)=>puff(lerp(a,b,u),v,1,.0028))
   }
   for(const s of [0,1]){
     traced(p,22,u=>puff(u,s),.0037,sand)
     traced(p,12,u=>puff(s,u),.0037,sand)
   }
   box(p,.095,.004,-.149,.047,.003,.028,ivory,.001)
 }

 function spindleBoard(g,w,h){
   const post=w/2-.042,d=h-.056
   for(const s of [-1,1]){
     const x=s*post
     box(g,x,.406,d,.074,.809,.081,mahogany,.009)
     box(g,x,.798,d,.083,.037,.087,oak,.006)
     lathe(g,x,.815,d,[[0,0],[.035,0],[.033,.018],[.023,.024],[.035,.042],[.031,.056],[.019,.063],[0,.065]],oak,14)
     for(const k of [.35,.527])box(g,k*s,.596,d,.042,.292,.035,oak,.006)
     disc(g,.358*s,.759,d-.027,.011,.004,pale)
   }
   box(g,0,.582,d,.471,.278,.045,oak,.009)
   box(g,0,.563,d-.025,.437,.206,.012,mahogany,.005)
   for(let i=-6;i<=6;i++)box(g,i*.032,.552,d-.033,.025,.185,.01,grain,.004)
   box(g,0,.662,d-.033,.466,.013,.012,bright,.004)
   const arc=t=>.776+.034*sin(PI*t)**2+.008*sin(t*5*PI)
   // Solid, scalloped crest with a narrow highlight along its top edge.
   const pp=[]
   for(let i=0;i<=38;i++)pp.push(new T.Vector2((i/38-.5)*(w-.11),arc(i/38)))
   for(let i=38;i>=0;i--)pp.push(new T.Vector2((i/38-.5)*(w-.11),arc(i/38)-.079))
   const rim=new T.ExtrudeGeometry(new T.Shape(pp),{depth:.044,bevelSegments:2,bevelThickness:.004,bevelSize:.004,curveSegments:1})
   mesh(g,rim,0,0,d+.022,oak)
   traced(g,36,t=>[(t-.5)*(w-.11),arc(t)-.01,d-.027],.0028,grain)
   for(let i=-2;i<=2;i++)disc(g,i*.067,.698+.014*cos(i*.8),d-.032,.012,.004,dark,12)
   photo(g,'studyHead',0,.604,d-.042,.469,.267)
 }

 function waveBoard(g,w,h){
   const d=h-.049
   box(g,0,.569,d,w-.018,1.048,.077,mahogany,.015)
   box(g,0,.79,d-.045,w-.084,.539,.021,oak,.008)
   box(g,0,.799,d-.056,w-.119,.456,.012,grain,.005)
   for(const s of [-1,1]){
     box(g,s*(w/2-.032),.544,d,.058,1.085,.084,mahogany,.008)
     box(g,s*(w/2-.058),.794,d-.063,.008,.47,.008,dark,.003)
   }
   for(const y of [.565,1.031]){
     box(g,0,y,d-.064,w-.109,.009,.009,dark,.004)
     box(g,0,y+.009,d-.063,w-.109,.006,.006,bright)
   }
   // Parallel fluted bands cut across the walnut panel. Small shifts in phase
   // reproduce the varying gap between the carvings at either end.
   for(let k=0;k<4;k++){
     const f=t=>[(t-.5)*(w-.13),.736+.031*k+(.043+.002*k)*sin(t*6.24+3.72-.10*k),d-.063]
     traced(g,45,f,.0051,edge)
     traced(g,45,t=>{const [x,y,z]=f(t);return[x,y-.007,z-.001]},.0038,bright)
   }
   photo(g,'mainHead',0,.811,d-.073,w-.045,.559)
 }

 function bed(small){
   const w=small?1.526:1.818,l=small?2.081:2.159
   const base=small?
     movable('studyBed','次卧木床','Study bed',4.949,1.072,w,l):
     movable('masterBed','主卧大床','Main bed',4.716,6.787,l,w)
   const g=group(base,0,0,0,small?PI:-P)
   const y=small?.486:.516,h=l/2
   const blanket=small?fabric(0x9698a8,'denim'):fabric(0x574469)
   const bolster=fabric(small?0xb0a391:0x887978)
   for(const s of [-1,1]){
     box(g,s*(w/2-.078),.217,0,.059,.137,l-.176,mahogany,.007)
     box(g,s*(w/2-.082),.154,-h+.09,.081,.303,.081,mahogany,.009)
     box(g,0,.214,s*(h-.089),w-.14,.143,.058,mahogany,.004)
     box(g,0,.264,s*(h-.089),w-.142,.021,.069,oak,.004)
   }
   box(g,0,.267,0,w-.082,.034,l-.114,edge,.009)
   box(g,0,(.282+y-.023)/2,-.047,w-.074,y-.305,l-.169,bolster,.038)
   cord(g,w-.064,l-.163,.05,.305,-.047,fabric(0xd1c1aa),.003)
   box(g,0,y-.049,-.052,w-.058,.066,l-.151,blanket,.028)
   bedspread(g,w-.042,l-.146,y-.011,-.052,small)
   rushMat(g,y,-.038,w-.095,l-.192,small)
   if(small){
     spindleBoard(g,w,h)
     pillow(g,y+.002,h-.31)
   }else{
     waveBoard(g,w,h)
     box(g,-.806,.545,h-.185,.095,.048,.057,pale,.012,-.19)
   }
 }

 function book(g,x,y,d,w,l,h,color,angle=0){
   const b=group(g,x,y,d,angle)
   box(b,.002,h/2,0,w-.009,h-.004,l-.005,paper,.002)
   for(const k of [0,h])box(b,0,k,0,w,.003,l,color,.001)
   box(b,-w/2+.004,h/2,0,.009,h,l,color,.004)
   for(const f of [.27,.37,.68,.80])
     box(b,0,h*f,-l/2+.002,.93*w,.0009,.001,0xcfb894)
   return b
 }

 function flacon(g,x,y,d,r,h,c,pump=false){
   const f=group(g,x,y,d)
   lathe(f,0,0,0,[[0,0],[r*.86,0],[r,.018*h],[r,h*.64],[r*.91,h*.71],
     [r*.40,h*.79],[r*.40,h*.88],[0,h*.88]],c,14)
   pin(f,0,h*.435,0,r+.0009,h*.344,pale)
   pin(f,0,h*.509,0,r+.0011,h*.039,c)
   pin(f,0,h*.817,0,r*.51,h*.08,black)
   if(pump){
     pin(f,0,h*.901,0,r*.22,h*.113,ivory)
     box(f,r*.43,h*.96,0,r*1.36,h*.064,.014,ivory,.004)
   }else pin(f,0,h*.916,0,r*.465,h*.164,c)
   return f
 }

 function cabinet(){
   const W=1.536,D=.574
   const g=group(movable('wardrobe','主卧衣柜','Wardrobe',5.013,5.117,1.564,.647),0,0,-.014,PI)
   const front=-D/2, walnut=wood(0x894128,.36),face=wood(0x99502d,.35)
   box(g,0,1.01,.007,W,1.95,D-.039,walnut,.008)
   box(g,0,.05,0,W+.012,.086,D+.017,mahogany,.007)
   box(g,0,.087,-.004,W+.023,.019,D+.029,oak,.005)
   box(g,0,2.004,-.002,W+.022,.061,D+.037,oak,.008)
   box(g,0,1.963,0,W+.007,.017,D+.013,mahogany,.004)
   box(g,0,1.024,front+.014,W-.042,1.867,.028,dark)
   for(const s of [-1,1]){
     box(g,s*(W*.5-.013),1.014,front+.015,.021,1.854,.031,oak,.004)
     box(g,s*(W*.5-.002),1.012,front+.044,.011,1.857,.011,edge,.004)
   }
   // A small ogee profile runs around each panel. The curves splay in the
   // middle and taper into the recessed, darker seam near the door handles.
   function relief(x,y,w,h,curve){
     const outline=border(w,h,.016,8,2,4)
     const path=[[0,.005],[-.005,.007],[-.009,.002],[-.013,.001],[-.019,.006]]
     function section(i,j){
       const [a,b,na,nb]=outline[i%outline.length],[s,depth]=path[j]
       return [x+a+s*na,y+b+s*nb+curve*(1-(2*a/w)**2),front-.022-depth]
     }
     patch(g,outline.length,path.length-1,face,(u,v,i,j)=>section(i,j))
     braid(g,outline.map((_,i)=>section(i,3)),.0017,edge,outline.length,true,5)
     braid(g,outline.map((_,i)=>section(i,0)),.0018,bright,outline.length,true,5)
   }
   const dw=(W-.047)/4
   for(let i=0;i<4;i++){
     const x=(i-1.5)*dw
     box(g,x,1.025,front-.003,dw-.004,1.852,.044,face,.005)
     relief(x,1.52,dw-.068,.727,.027)
     relief(x,.591,dw-.068,.695,-.013)
     box(g,x,1.039,front-.028,dw-.07,.005,.007,bright,.002)
     const s=i%2?-1:1
     const hx=x+s*(dw*.5-.032)
     // Each pair of carved crescent-shaped handles forms a single oval.
     const handle=t=>[hx-s*.039*sin(t*PI),1.05+.256*(t-.5),front-.027-.037*sin(t*PI)]
     traced(g,19,handle,.021,oak,false,9)
     traced(g,17,t=>{
       const [a,b,c]=handle(t)
       return [a-s*.009,b,c-.017]
     },.004,bright)
     for(const t of [0,1])disc(g,...handle(t),.024,.023,grain,14)
   }
   const carry=group(g,-.243,2.039,-.079,.02)
   const canvasBlue=fabric(0x576271), graphite=fabric(0x30323d)
   box(carry,0,.107,0,.805,.208,.482,canvasBlue,.063)
   box(carry,0,.136,0,.821,.086,.492,fabric(0x7b8189),.037)
   for(const side of [-1,1]){
     box(carry,.214*side,.213,0,.045,.012,.427,graphite,.005)
     box(carry,.214*side,.119,-.243,.045,.186,.011,graphite,.005)
     disc(carry,side*.315,.079,-.237,.036,.033,black,14)
     disc(carry,side*.315,.079,-.255,.016,.008,steel,12)
   }
   box(g,.43,2.145,.041,.457,.204,.431,fabric(0x212331),.04)
   box(g,.444,2.146,-.169,.38,.125,.026,graphite,.011)
 }

 function nightstand(){
   const g=group(movable('nightstand','书柜边几','Bedside cabinet',4.075,5.044,.296,.45))
   g.scale.set(.786,1,.95)
   box(g,0,.225,0,.329,.431,.445,oak,.007)
   box(g,0,.442,0,.349,.034,.47,grain,.006)
   box(g,-.168,.307,0,.018,.201,.416,mahogany,.004)
   box(g,-.168,.11,0,.017,.168,.416,mahogany,.004)
   for(const y of [.12,.325])lin(g,[-.178,y,0],[-.193,y,0],.012,brass)
   let y=.463
   for(const [w,l,h,c,a] of [[.275,.192,.043,0x88462c,-.043],[.283,.193,.021,0xbb9773,.07],
     [.246,.182,.045,0x734527,-.073],[.236,.172,.027,0x8f3826,.011]]){
     book(g,-.008,y,.023,w,l,h,c,a)
     y+=h+.004
   }
   box(g,-.002,y,.043,.202,.002,.134,ivory,0,.011)
   flacon(g,.081,.458,.164,.034,.175,0x91c9d8,true)
   flacon(g,.003,.458,.171,.025,.123,0xc4ab97)
   box(g,-.07,.46,-.168,.162,.01,.117,paper,.003,-.08)
 }

 function stool(g,x,d){
   const z=group(g,x,0,d,-.063)
   const teal=mat(0x167f8d,.34),edge=mat(0x218899,.38)
   box(z,0,.426,0,.277,.067,.264,teal,.031)
   box(z,0,.393,0,.281,.017,.269,edge,.007)
   pin(z,0,.461,0,.021,.003,steel,20)
   pin(z,0,.463,0,.017,.002,wine,20)
   for(const i of [-1,1]){
     for(const j of [-1,1]){
       const leg=box(z,i*.123,.206,j*.117,.046,.401,.044,teal,.008)
       leg.rotation.z=i*.057
       leg.rotation.x=j*.050
       box(z,i*.133,.011,j*.126,.048,.022,.046,edge,.005)
     }
     box(z,0,.123,i*.122,.254,.052,.038,teal,.009)
     box(z,i*.129,.116,0,.035,.05,.249,teal,.008)
     for(const k of [0,1]){
       const p=group(z,0,0,0,k*P)
       const h=.115*i
       braid(p,[[-.108,.311,h],[-.096,.366,h],[-.067,.382,h],[.067,.382,h],[.096,.366,h],
         [.108,.311,h]],.014,teal,14)
     }
   }
 }

 function desk(){
   // The low teal stool tucks under the end of the desk and travels with it.
   const g=group(movable('desk','次卧书桌和方凳','Desk and stool',3.485,.331,1.33,.521),0,0,.039)
   const top=.743,laminate=wood(0xc99a6b,.48),tint=wood(0xab7854)
   box(g,-.057,top-.012,.002,1.186,.024,.59,laminate,.006)
   box(g,-.057,top-.019,.296,1.179,.009,.006,tint,.002)
   for(const z of [-.232,.238]){
     box(g,-.058,.699,z,.972,.028,.028,black,.004)
     for(const x of [-.493,.341]){
       pin(g,x,.358,z,.014,.686,black)
       pin(g,x,.016,z,.017,.031,charcoal)
       lin(g,[x,.519,z],[x-.16*Math.sign(x),.695,z],.008,charcoal)
       lin(g,[x,.526,z-.017],[x,.526,z+.017],.012,steel,10)
     }
   }
   for(const x of [-.493,.341])box(g,x,.701,0,.025,.029,.48,black,.004)
   stool(g,.491,.034)
   const pad=group(g,-.514,top,.012,-.053)
   book(pad,0,.008,.038,.185,.323,.024,0x5b6173)
   book(pad,-.012,.041,.005,.167,.324,.018,0xd7af59,.071)
   book(pad,.002,.067,.011,.183,.266,.022,0xb68657,-.092)
   // Papers, glasses case, pen and scissors on the stack by the wall.
   box(pad,.019,.095,.011,.142,.006,.21,pale,.002,.047)
   box(pad,-.024,.111,.049,.043,.029,.151,mat(0x3e4872,.33),.014,.095)
   for(const j of [-1,1]){
     torus(pad,.038+j*.019,.105,.052,.016,.004,0xe9a847,'y',14).scale.z=1.32
     lin(pad,[.038+j*.017,.106,.037],[.038-j*.018,.106,-.057],.003,steel,6)
   }
   lin(pad,[.074,.106,.069],[.067,.106,-.075],.004,0x424650,6)
   const green=mat(0x9eaa78,.35)
   flacon(g,-.352,top,-.207,.039,.183,0x422529,true)
   flacon(g,-.291,top,-.164,.034,.134,ivory)
   box(g,-.274,top+.047,-.085,.103,.096,.081,green,.005)
   disc(g,-.276,top+.051,-.041,.026,.003,0x78824e,12)
   pin(g,-.274,top+.094,-.084,.039,.012,pale)
   pin(g,-.274,top+.112,-.084,.017,.032,black)
   pin(g,-.274,top+.134,-.084,.009,.026,brass)
   const mug=mat(0x9fa798,.29,.17)
   pin(g,-.424,top+.055,-.215,.036,.108,mug)
   pin(g,-.424,top+.11,-.215,.033,.003,deep)
   const colors=[0xd98e64,0x40536d,0x717877,0xd43e37,0x171c25]
   for(let i=0;i<5;i++){
     lin(g,[-.44+.008*i,top+.09,-.21],[-.455+.015*i,top+.187+.04*random(),-.22+.046*random()],.004,colors[i],6)
   }
   flacon(g,-.547,top,-.215,.026,.116,0xd48660)
   box(g,-.61,top+.151,-.244,.047,.294,.04,black,.004)
   box(g,.361,top+.027,-.201,.141,.054,.082,0xcddbb8,.01)
   box(g,.374,top+.058,-.202,.071,.011,.072,0x81a786,.004)
   for(const x of [.331,.410])pin(g,x,top+.054,-.191,.018,.011,ivory)
   braid(g,[[.411,.796,-.192],[.457,.77,-.182],[.478,.749,-.105],
     [.387,.75,-.084],[.379,.76,-.19]],.0029,0x495044,16)
   box(g,.38,.75,-.084,.022,.013,.027,0x779f87,.003)
 }

 function chair(){
   // The rear of the seat is clear of the desktop. Its front edge tucks below.
   const g=group(movable('deskChair','书桌椅','Desk chair',3.35,.789,.512,.371),0,.003,-.087,.117)
   const seat=fabric(0x292529),back=fabric(0x363034)
   // A continuous sled-base cantilever, with a second loop at the armrests.
   braid(g,[[-.225,.461,-.166],[-.225,.117,-.183],[-.226,.035,-.176],
     [-.226,.014,-.113],[-.225,.014,.157],[-.212,.013,.201],[-.166,.013,.218],
     [.166,.013,.218],[.211,.013,.201],[.225,.014,.157],[.225,.014,-.113],
     [.225,.035,-.176],[.225,.117,-.183],[.225,.461,-.166]],.012,silver,42,false,9)
   for(const s of [-1,1]){
     const x=s*.222
     braid(g,[[x,.431,-.174],[x,.459,.014],[x,.47,.157],[x,.524,.19],[x,.775,.228],[x,.836,.23]],.013,steel,22)
     braid(g,[[x,.42,-.16],[x,.562,-.158],[x,.587,-.133],[x,.588,.128],[x,.621,.201]],.01,silver,16)
     box(g,x,.6,-.004,.04,.026,.273,black,.011)
     for(const y of [.464,.754,.818])lin(g,[x-.018,y,.189+.049*(y-.45)],[x+.018,y,.189+.049*(y-.45)],.008,steel)
   }
   box(g,0,.446,0,.411,.052,.402,seat,.023)
   cord(g,.396,.391,.025,.452,0,charcoal,.002)
   const arch=(u,v,t=0)=>[(u-.5)*.426,.48+v*.403,
     .173+.05*v+.026*sin(u*PI)+.017*sin(v*PI)+t]
   patch(g,20,6,back,(u,v)=>arch(u,.46*v),false,true)
   for(let k=0;k<5;k++)traced(g,12,t=>arch(t,.065+k*.096,.0015),.0013,seat)
   for(let j=0;j<29;j++)patch(g,13,1,back,(u,v)=>arch(u,.46+.0186*(j+v*.82)),false,true)
   for(let j=1;j<24;j++)patch(g,1,4,black,(u,v)=>arch(j/24+u*.003,.46+.535*v,.001),false,true)
   for(const s of [0,1])traced(g,10,v=>arch(s,v),.01,black)
   braid(g,[[-.22,.764,.224],[-.194,.757,.26],[-.121,.754,.272],[.121,.754,.272],
     [.194,.757,.26],[.22,.764,.224]],.011,silver,18,false,8)
   box(g,0,.886,.236,.449,.038,.043,black,.013)
   box(g,0,.848,.251,.139,.038,.012,charcoal,.005)
 }

 function hangingClothes(g){
   const graphite=fabric(0x272630),smoke=fabric(0x928d83),cotton=fabric(0xc5beb4)
   const trim=fabric(0xad2830)
   // Separate hangers are visible through the shoulders of the pullover.
   for(const [x,a,w,c] of [[.275,.44,.441,steel],[.458,-.15,.431,pale],[.61,-.58,.435,steel]]){
     const h=group(g,x,0,.243,a)
     braid(h,[[.022,1.683,0],[.027,1.704,0],[.001,1.714,0],[-.018,1.693,0],
       [0,1.658,0],[0,1.609,0]],.003,steel,13)
     braid(h,[[0,1.611,0],[-.085,1.594,0],[-w/2,1.506,0],[-w/2+.013,1.49,0],
       [0,1.488,0],[w/2-.013,1.491,0],[w/2,1.503,0],[.081,1.594,0]],.004,c,24,true)
   }
   // The inner garments splay and crease near their bottom edges.
   function coat(x,z,w,h,c,offset){
     const shell=group(g,x,1.546,z,offset)
     function cloth(u,v){
       const t=2*u-1,b=sin(19*u+2*v),fall=pow(v,1.16)
       return [(u-.5)*w*(.88+.16*fall)+.026*sin(v*5),
         -.033*t*t-h*v+.021*sin(u*9+v+.9)*fall,
         .027*cos(u*11+v)*(.62+.42*v)+.014*b+.014*sin(29*u-1.2*v)-.07*v]
     }
     patch(shell,21,9,c,cloth,true,true)
     traced(shell,26,u=>cloth(u,1),.004,c)
     traced(shell,21,u=>cloth(u,0),.004,silver)
   }
   coat(.434,.343,.405,.744,graphite,-.23)
   coat(.681,.316,.369,.672,fabric(0x99714e),.11)
   coat(.562,.234,.309,.735,fabric(0x454241),-.31)
   const shirt=group(g,.352,1.493,.179,.263)
   function body(u,v){
     const x=u-.5,neck=.086*exp(-x*x*56)
     const width=.36+.06*v
     return [x*width+.017*sin(4*v+.8),
       -neck*(1-v)-.316*v-.047*abs(x)*2+.014*sin(11*u+v),
       -.014*cos(u*32+3*v)-.014*sin(u*17-2*v)+.042*x*x-.06*v]
   }
   patch(shirt,27,14,smoke,body,true,true)
   traced(shirt,28,u=>body(u,0),.007,cotton)
   traced(shirt,27,u=>body(u,1),.005,trim)
   // Sleeves fold over a second box on the shelf, with one cuff pulled low.
   for(const sign of [-1,1]){
     const sleeve=(u,v)=>{
       const r=.057-.011*v, phi=tau*u
       const long=sign===1,t=long?1:.45
       return [sign*(.168+.068*v)+r*cos(phi)+.018*sin(v*5),
         -.029-.674*v*t+.037*sin(phi*3+v)*v,
         -.012-.141*v+.039*sin(phi)+.009*sin(phi*3-2*v)]
     }
     patch(shirt,12,10,sign===1?cotton:smoke,sleeve,false,true)
     traced(shirt,18,u=>sleeve(u,1),.006,sign===1?cotton:trim,true)
   }
   // A long dark strap hanging in front of the boxes.
   const f=(u,v)=>[.391+.071*u+.035*sin(4*v),1.117-.405*v+.014*sin(u*5),
     .121-.175*v-.025*sin(6*v)]
   patch(g,5,11,graphite,f,true,true)
   const shoulder=group(g,.534,1.551,.194,-.19)
   braid(shoulder,[[-.148,-.08,.016],[-.043,.021,0],[.008,.035,0],[.108,-.042,0],[.176,-.119,0]],.018,canvas,16)
   const pack=group(g,.233,.915,.123,.123)
   box(pack,0,0,0,.288,.214,.2,fabric(0x9b241f),.052)
   for(let i=-1;i<=1;i++)traced(pack,13,t=>[i*.082+.016*sin(t*5),-.066+.146*t,-.092-.014*sin(t*PI)],.006,wine)
   braid(pack,[[-.11,.092,-.031],[-.089,.129,.001],[.062,.134,.026],[.12,.088,.028]],.011,wine)
 }

 function rack(){
   const rack=movable('rack','次卧挂衣架','Clothes rack',5.102,2.462,1.13,.619)
   const g=group(rack,-.505,0,-.132,.026)
   const w=.898,l=.415,metal=mat(0xcacbca,.38,.47,'metal')
   const enamel=mat(0xe3ded3,.37),tape=mat(0x118455,.31)
   for(const x of [0,w]){
     for(const d of [0,l]){
       box(g,x,.872,d,.017,1.684,.017,metal,.0035)
       for(const y of [.055,.367,1.328,1.708])box(g,x,y,d,.031,.031,.031,enamel,.006)
       pin(g,x,.024,d,.015,.043,charcoal,10)
     }
     for(const y of [.055,.367,1.328,1.708])box(g,x,y,l/2,.015,.017,l,metal,.003)
   }
   for(const y of [.055,.367,1.328,1.708]){
     for(const d of [0,l])box(g,w*.5,y,d,w,.017,.016,metal,.003)
   }
   lin(g,[0,1.678,.237],[w,1.678,.237],.012,steel,12)
   for(const y of [.059,.366])box(g,w*.5,y,l/2,w-.014,.011,l-.022,black,.003)
   // Black suitcase, stacked expanded foam coolers and green packing tape.
   box(g,.559,.211,.16,.632,.283,.432,fabric(0x252429),.02)
   box(g,.195,.145,.143,.302,.14,.301,0x887c64,.012)
   box(g,.198,.267,.124,.307,.087,.337,0x364330,.01)
   for(const [cx,y,d,width,z,h] of [[.246,.376,.133,.455,.493,.281],[.669,.379,.176,.366,.439,.356]]){
     box(g,cx,y+h*.5,d,width,h,z,mat(0xf0eadf,.86,0,'plaster'),.016)
     box(g,cx,y+h,d,width+.017,.056,z+.02,enamel,.011)
     box(g,cx,y+h+.043,d,width+.011,.039,z+.008,canvas,.011)
     for(const s of [-1,1]){
       const x=cx+s*(width/2-.061)
       const c=cx>.5?tape:ivory
       box(g,x,y+h+.064,d,.036,.006,z+.015,c)
       box(g,x,y+.5*h,d-z/2-.005,.034,h,.006,c)
     }
     if(cx>.5){
       for(const level of [.18,.374,.397,.416])box(g,cx,y+level,d,width+.021,.014,z+.022,tape,.004)
     }
   }
   const coal=fabric(0x2d2d37)
   box(g,.968,.87,.201,.129,1.719,.401,coal,.027)
   box(g,.955,.803,-.004,.108,.016,.016,steel,.004)
   box(g,.955,1.344,-.005,.118,.019,.016,black,.004)
   const bag=group(g,.699,1.798,.198,-.05)
   box(bag,0,0,0,.626,.179,.316,fabric(0x20202a),.083)
   for(const i of [-1,1]){
     box(bag,i*.188,.078,0,.041,.027,.254,coal,.01)
     box(bag,i*.188,.002,-.149,.041,.103,.018,coal,.006)
   }
   box(bag,.091,-.065,-.153,.164,.035,.023,0x95735e,.006)
   hangingClothes(g)
 }

 function fan(){
   const base=movable('fan','落地扇和支架','Standing fan and stand',4.217,2.459,.614,.611)
   const g=group(base,.057,0,-.007,-.532)
   lathe(g,0,0,0,[[0,.005],[.177,.005],[.18,.01],[.175,.027],[.153,.035],
     [.082,.043],[.047,.058],[.033,.103],[0,.103]],black,32)
   pin(g,0,.348,0,.019,.528,black)
   pin(g,0,.638,0,.014,.409,steel)
   pin(g,0,.465,0,.025,.105,charcoal)
   box(g,0,.776,0,.068,.142,.078,black,.016)
   disc(g,0,.786,-.042,.017,.01,steel,12)
   disc(g,0,.786,-.052,.011,.01,black,12)
   box(g,0,.864,.057,.059,.173,.15,charcoal,.024).rotation.x=.14
   const head=group(g,0,1.098,-.016)
   head.rotation.x=-.074
   disc(head,0,0,.08,.079,.131,black)
   const cloth=fabric(0xcec5b9),stripe=fabric(0xece3d6),flesh=fabric(0xbeafa4)
   // The striped dust cover is taut around the fan cage, loose below the hub.
   function hood(u,v,dz=0){
     const b=(v-.5)*PI*.998,a=(u-.5)*tau,r=cos(b)
     const gathering=.012*sin(6*a+3*b)*pow(1-v,2)+.004*cos(13*a-3*b)*r
     const rx=.244+gathering
     return [rx*r*sin(a)+.004*cos(12*b),.247*sin(b)+.007*cos(5*a)*pow(1-v,2),
       -(.092+gathering)*cos(a)*r+.007*cos(6*b)*r+.005*sin(19*a)*r*(1-v)-dz]
   }
   patch(head,46,31,cloth,(u,v)=>hood(u,v))
   for(let j=-27;j<=27;j++){
     const q=Math.asin(j/28)/PI+.5
     const width=(j%3===0?.0046:.0021)/PI/max(.29,sin(q*PI))/.247
     patch(head,24,1,j%3===0?stripe:flesh,(u,v)=>hood(.255+.49*u,q+(v-.5)*width,.0014))
   }
   for(const s of [-1,0,1])traced(head,36,t=>{
     const [x,y,d]=hood(.5,t,.0025)
     return [x+s*.009,y,d]
   },s?.005:.0048,s?stripe:red)
   for(const s of [-1,1]){
     const flap=(u,v)=>[s*(.182+.047*sin(v*2.5)+u*(.048+.034*v))+.009*sin(u*12+4*v),
       .126-.489*v+.025*cos(8*u)*v+.037*(u-.5),.033*sin(u*PI*2)-.028*v-.02]
     patch(head,12,15,canvas,flap,true,true)
     traced(head,16,t=>flap(.987,t),.0018,stripe)
   }
   disc(head,.106,.093,-.084,.018,.003,fabric(0xbb7771),12)
   braid(head,[[.006,-.051,-.088],[-.061,-.148,-.081],[-.13,-.174,-.071],[-.169,-.145,-.068]],.005,stripe)
   // Low folding stand beside the fan, black cable, and the red two-hole box.
   const stand=group(base,-.118,0,.142)
   for(const a of [0,2.2,4.21]){
     const x=.152*cos(a),d=.125*sin(a)
     lin(stand,[0,.37,0],[x,.01,d],.0065,black)
     lin(stand,[0,.184,0],[x*.68,.121,d*.68],.004,charcoal)
     pin(stand,x,.021,d,.009,.039,black,8)
   }
   pin(stand,0,.551,0,.008,.708,black,10)
   for(const y of [.193,.371,.541,.872])pin(stand,0,y,0,.016,.047,charcoal,10)
   lin(stand,[-.104,.905,0],[.027,.905,0],.009,black)
   lin(stand,[-.111,.905,-.015],[-.111,.905,.018],.017,black)
   braid(base,[[.03,.76,.054],[-.012,.541,.056],[.073,.238,.107],[.11,.014,.179],
     [.05,.004,.265],[-.092,.004,.234],[-.087,.007,.122]],.003,black)
   const crate=group(base,.197,.002,-.101,.081)
   box(crate,0,.126,0,.201,.245,.282,wine,.018)
   box(crate,0,.246,0,.209,.033,.292,wood(0xcfa672),.014)
   for(const s of [-1,1]){
     const d=s*.067
     pin(crate,0,.263,d,.053,.004,dark,18).scale.x=1.46
     pin(crate,0,.266,d,.046,.003,deep,18).scale.x=1.48
   }
   pin(base,.178,.078,.167,.084,.144,0x446069)
   pin(base,.18,.189,.156,.052,.132,0xb59c78)
   pin(base,.186,.266,.158,.024,.06,black)
   flacon(base,.247,.121,.195,.031,.163,0xab221e)
 }

 // Readable enamel strokes are also present when no private images are loaded.
 function seal(g,r,c){
   const k=group(g)
   k.scale.setScalar(r)
   function stroke(a,b,w=.117){
     const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
     const w0=Math.hypot(a[1]-b[1],a[0]-b[0])
     box(k,x,y,-.011,w0+.041,w,.023,c).rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])
   }
   for(const [a,b] of [
    [[-.42,.58],[-.33,.455]],[[-.569,.337],[-.227,.344]],
    [[-.24,.307],[-.58,-.078]],[[-.40,.078],[-.379,-.561]],[[-.363,.056],[-.212,-.097]],
    [[-.154,.493],[.57,.516]],[[-.044,.313],[.47,.321]],[[-.066,.297],[-.046,.119]],
    [[.486,.314],[.461,.112]],[[-.049,.099],[.474,.102]],[[-.147,-.072],[.531,-.055]],
    [[-.157,-.079],[-.139,-.553]],[[.548,-.068],[.537,-.536]],
    [[-.15,-.309],[.535,-.283]],[[-.149,-.51],[.533,-.506]],[[.199,-.063],[.199,-.511]]]){
     stroke(a,b)
   }
 }

 function knot(){
   const g=group(home,4.125,0,.014,PI)
   const y=1.219
   const ruby=mat(0xac1524,.49),gold=mat(0xeac171,.44,.26)
   // Braided fitting, paired zodiac plaques, lacquer disc and silk tassel.
   box(g,0,1.591,0,.048,.048,.007,ruby).rotation.z=.785
   box(g,0,1.591,-.004,.032,.032,.006,gold).rotation.z=.785
   lin(g,[0,1.58,0],[0,1.387,0],.008,ruby)
   for(const s of [-1,1]){
     for(let i=0;i<2;i++)torus(g,s*.177,y,.001,.041+.01*i,.006,ruby,'z',20)
     const ornament=group(g,s*.241,1.771,0,s*.06)
     const tint=mat(s<0?0x8896a9:0xe5939f,.62)
     disc(ornament,0,0,0,.082,.007,tint,22)
     for(const a of [-1,1]){
       disc(ornament,a*.047,.056,0,.037,.008,tint,14)
       disc(ornament,a*.05,.055,-.005,.024,.004,0xcf7380,12)
       disc(ornament,a*.023,-.011,-.005,.009,.004,ink,10)
       disc(ornament,a*.039,-.106,0,.035,.012,red,12)
     }
     disc(ornament,0,-.044,-.006,.025,.004,pale,12)
     disc(ornament,0,-.036,-.009,.008,.005,red,10)
     disc(ornament,s*.078,-.053,-.008,.025,.006,gold,12)
   }
   for(let j=0;j<4;j++){
     const a=group(g,0,y,0)
     a.rotation.z=j*P
     for(let i=0;i<7;i++){
       const s=i/7
       torus(a,.163*s,.163*(1-s),0,.0146,.005,ruby,'z',10)
     }
   }
   box(g,0,y,0,.215,.215,.014,ruby,.005).rotation.z=PI/4
   disc(g,0,y,-.007,.119,.009,red,32)
   for(const r of [.09,.104])torus(g,0,y,-.012,r,.004,gold,'z',32)
   seal(group(g,0,y,-.015),.114,gold)
   bead(g,0,1.019,0,.054,.075,.016,gold)
   torus(g,.001,1.012,-.003,.056,.008,ruby,'z',20)
   for(let j=0;j<9;j++)lin(g,[.005,1,0],[.0045*(j-3),.635+.005*cos(j),0],.003,ruby,5)
   photo(g,'studyKnot',0,1.293,-.023,.759,1.291)
   const f=group(home,2.79,1.765,1.144,P)
   box(f,0,0,0,.339,.339,.003,red,.001).rotation.z=PI/4
   seal(group(f,0,0,-.002),.181,ink)
   photo(f,'studyFu',0,0,-.012,.482,.482)
 }

 function fittings(){
   const wall=group(home)
   wall.name='bedroomObjects'
   function plate(x,y,d,angle,socket=false){
     const p=group(wall,x,y,d,angle)
     box(p,0,0,0,.087,.087,.011,mat(0xe3dace,.41),.004)
     if(socket){
       for(const i of [-1,1])box(p,i*.013,-.005,-.006,.005,.014,.002,0x443832).rotation.z=i*.47
       box(p,0,.014,-.006,.004,.013,.002,ink)
     }else box(p,0,0,-.007,.061,.066,.008,pale,.003).rotation.x=-.037
   }
   plate(4.031,1.325,2.788,0)
   plate(3.873,1.318,4.581,-P)
   plate(5.809,.316,5.487,-P,true)
   plate(2.788,.254,6.421,P,true)

   // The small green plug and bottle can be seen just above the skirting.
   const plug=group(wall,2.824,.256,6.427,P)
   box(plug,0,.008,0,.069,.04,.09,0x73ad48,.013)
   pin(plug,0,-.033,-.012,.023,.044,mat(0xdad4bc,.27))
   pin(plug,0,-.044,-.012,.024,.014,pale)
   // Low, black four-pane bathroom scale, and the upright blue exercise ring.
   const scale=group(wall,3.025,.009,7.45,.071)
   box(scale,0,0,0,.278,.017,.265,charcoal,.008)
   box(scale,0,.009,0,.271,.004,.258,steel)
   for(const i of [-1,1])for(const j of [-1,1]){
     box(scale,i*.069,.012,j*.067,.12,.004,.112,mat(0x161617,.16),.002)
   }
   box(scale,0,.014,.074,.021,.003,.063,black)
   const ring=group(wall,5.759,.196,5.657,P)
   ring.rotation.x=-.052
   torus(ring,0,0,0,.181,.009,mat(0x356391,.4),'z',40)
   for(const s of [-1,1]){
     box(ring,0,.176*s,0,.144,.019,.036,black,.008)
     box(ring,0,.187*s,0,.142,.012,.044,0x216497,.005)
   }
   solid(5.753,5.656,.072,.374)

   const sill=group(wall,6.28,.64,2.03,-P)
   for(let j=0;j<4;j++)box(sill,0,.009+j*.016,0,.231,.016,.112,j===2?red:0xd89f28,.004)
   for(const s of [-1,1])box(sill,s*.046,.106,0,.15,.011,.102,0xf4c137,.003).rotation.z=-s*.77
   bead(wall,5.958,.664,2.082,.049,.024,.071,fabric(0xbe8796))
   flacon(wall,3.485,.642,8.065,.025,.126,0xce1f24)
 }
 bed(true)
 bed(false)
 cabinet()
 nightstand()
 desk()
 chair()
 rack()
 fan()
 knot()
 fittings()
}
