function renderFrame(t){
 tr(0,0,0,canvas.width/1600)
 if(t<5.75)sail(t)
 else if(t<11)fold(t)
 else if(t<16.46)portrait(t)
 else if(t<22)sail(t,true)
 else if(t<47.625)submerged(t)
 else flight(t)
 flash(t,16.45,.68)

 pageTurn(t,5.75,.49,0)
 pageTurn(t,11,.47,1)
 finish(t)
 end()
}

function title(t){
 const k=S(59.65,61.48,t)
 if(!k)return
 tr(307,190-22*k)
 op(k)
 for(let i=0;i<3;i++){
  const f=S(59.73+.38*i,60.91+i*.45,t)
  op(f)
  label('海未平'[i],1.6,74+i*134+15*(1-f),133,'STXingkai','#0a203557')
  label('海未平'[i],0,71+i*134+15*(1-f),133,'STXingkai','#fff8de')
  end()
 }
 op(S(61,61.95,t))
 tr(76,380,-.036)
 poly('#ab302a',-17,-26,17,-25,16,25,-18,24)
 line('#edd6ae',1.1,-14,-22,14,-22,13,21,-14,21,-14,-22)
 line('#edd6ae',2.4,-9,-13,4,-13,1,-17,9,-12,0,-5,-4,2,-4,10,-9,12)
 line('#edd6ae',2,-9,-4,-5,-6,2,-2,9,-3,3,1,4,9,10,14)
 end()
 label('STILL THE SEA',1,464,21,'Georgia','#f7f2dd',5.5)
 end();end();end()
}

// From the waterline through the final title, every wave vertex stays tied
// to the same patch of sea. Project the world about the bird, not the canvas.
const seaMesh=new Map()
function creaseAt(i,j){
 const key=i+256*j
 let point=seaMesh.get(key)
 if(!point){
  const id=key*17.395+53.381
  point={x:164*(i+.64*dice(id)),z:147*(j+.65*dice(id+41)),
   y:31*(dice(id+64)-.5),phase:id*.48,
   a:dice(id+95),b:dice(id+192),spark:dice(id+58)}
  seaMesh.set(key,point)
 }
 return point
}
function movingSea(t,R,sun){
 const {d,H,track,arc}=R
 const CS=cos(track.camera),SN=-sin(track.camera)
 const radius=343+237*arc
 const eyeX=track.X+radius*SN,eyeZ=track.Z-radius*CS
 const focal=958,alt=317,far=3870
 const gradient=grad(0,H,0,970,'#a3bac1',[.18,'#618094'],[.66,'#324e67'],'#1c3450')
 box(gradient,0,H,1600,910-H)
 const project=(i,j)=>{
  const p=creaseAt(i,j),X=p.x-eyeX,Z=p.z-eyeZ
  const depth=Z*CS-X*SN
  if(depth<115)return null
  const scale=focal/depth
  const w=p.y+8*sin(t*1.19+p.phase)+7*cos(.009*p.x+.005*p.z+1.36*t)
  return {x:800+(X*CS+Z*SN)*scale,y:H+scale*(alt+w),
    depth,scale,p}
 }
 const cells=[]
 // Bounds include the four corners of the frustum with one cell of padding.
 const ix=floor(eyeX/164),iz=floor(eyeZ/147)
 const X0=ix+floor(min(0,-SN-.88*abs(CS))*far/164)-2
 const X1=ix+Math.ceil(max(0,-SN+.88*abs(CS))*far/164)+2
 const Z0=iz+floor(min(0,CS-.88*abs(SN))*far/147)-2
 const Z1=iz+Math.ceil(max(0,CS+.88*abs(SN))*far/147)+2
 let last=[]
 for(let j=Z0;j<=Z1;j++){
  const next=[]
  for(let i=X0;i<=X1;i++){
   const p=project(i,j),k=i-X0
   next.push(p)
   if(!k||!p)continue
   const a=last[k-1],b=last[k],c0=next[k-1]
   if(!a||!b||!c0)continue
   if(max(a.x,b.x,c0.x,p.x)<-6||min(a.x,b.x,c0.x,p.x)>1606||
    min(a.y,b.y,c0.y,p.y)>916)continue
   const depth=(a.depth+p.depth)/2
   if(depth<far)cells.push({a,b,p,c0,depth})
  }
  last=next
 }
 cells.sort((a,b)=>b.depth-a.depth)
 for(const {a,b,c0,p,depth} of cells){
  const A=p.p.a,B=p.p.b,s=p.p.spark
  const farFade=1-S(2280,far,depth)
  const k=.5+.5*cos(t*.81+p.p.phase)
  const shade=ink('#718da2','#172f4b',S(420,1720,depth))
  op(farFade)
  // Fill the whole facet once, then pick out a ridge with a triangle.
  op(.13+.27*A)
  poly(A>.61?'#172943':shade,a.x,a.y,b.x,b.y,p.x,p.y,c0.x,c0.y)
  end()
  op(.035+B*(.065+.14*k))
  poly(B>.45?'#b2cace':'#101f3a',a.x,a.y,p.x,p.y,c0.x,c0.y)
  end()
  if(s>.53){
   const x=(a.x+p.x)*.5,y=(a.y+p.y)*.5
   const w=p.scale*(9+51*A),light=max(0,1-abs(x-sun)/(294+178*p.scale))
   op((.17+.48*light+.18*A)*(.52+.48*sin(t*1.78+p.p.phase)))
   poly('#fffde4',x-w,y,x-w*.22,y-p.scale,x+w,y-4*p.scale,x+.12*w,y+2.4*p.scale)
   end()
  }
  end()
 }
 // Distant glints follow the sun in azimuth. Only their brightness flickers.
 for(let i=0;i<145;i++){
  const a=dice(i*3.71),q=fract(i*.1683+d*.097)
  const x=sun+(a-.5)*(361+762*q)
  const y=H+q*q*710+8*q*cos(i+t)
  const b=(10+57*dice(i+40))*(.2+q)*(.86+.36*sin(1.43*t+i))
  op((.21+.21*cos(t*1.75+i*234))*(1-.28*q))
  poly('#fffde4',x-b,y,x,y-1-3*q,x+b*.76,y-q*6,x-b*.12,y+q*1.9)
  end()
 }
 box(grad(0,H-60,0,H+155,'#dff3f000',[.27,'#e4f4f080'],'#b9d8dc00'),0,H-60,1600,220)
}
function panorama(t,R){
 const {H,d,arc,track}=R
 // The clouds and shaft of sunlight are fixed in the world. Their screen
 // position only responds when the camera follows the change of bearing.
 const turn=track.camera+sideAngle,pan=754*turn,sun=1736-660*turn
 sky(1.32+1.25*d,H,.155+.135*arc,1,pan,sun-1235)
 movingSea(t,R,sun)
 box(halo(1177-170*arc,H-128,851,'#fff6dc2c','#fff5e100'))
 for(let i=0;i<38;i++){
  const x=-840+3310*fract(dice(i+77)-(d*(31+59*dice(i+57))+pan*1.18)/3310)
  const y=H+12-325*dice(i+228)**2
  const w=100+dice(i*6.51)*532
  poly('#f8fcfc2b',x-w,y+4,x,y-4,x+w*.72,y,x-19,y+2)
 }
 box(halo(sun,H-90,634,'#fff4cd36','#f6f6ec00'))
}
// A fold wipes between shots when the broad face fills the frame.
function pageTurn(t,at,half,mode){
 if(abs(t-at)>=half)return
 const u=S(at-half,at+half,t)
 const cool=mode>0
 tr(800,450,mode?.29:-.27)
 if(mode===1)c.scale(-1,1)
 c.translate(2440-4880*u,0)
 poly(cool?'#cad9db':'#e3e4d7',-1460,478,-834,-1184,790,-1190,1421,109,778,1305,-911,1366)
 poly(cool?'#fff8e6':'#faf4e2',-1460,478,-834,-1184,236,-1035)
 poly(cool?'#e6e7d9':'#98b5bc',-1460,478,236,-1035,-111,226)
 poly(cool?'#f6f2e1':'#cdd8cc',-1460,478,-111,226,989,1099,-911,1366)
 poly(cool?'#93aebf':'#78a0ae',236,-1035,790,-1190,1421,109,517,836)
 poly(cool?'#acbac5':'#d4e3da',-111,226,236,-1035,517,836)
 line('#fffcdfac',3,-1460,478,236,-1035,-111,226,-1460,478)
 end()
}
