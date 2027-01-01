// A short, readable outside line. The route can reward the player's own
// change of heading, but it can never write to yaw, the camera or the stick.
const headland={line:null,scan:-1,stamp:-1,started:false,entry:0,last:0,angle:0,hold:0,
 left:0,right:0,gain:0,second:0,latest:-15,progress:0,fit:0,broken:false}
function tideBend(x,z,r,head,turn,span,key){
 return {x,z,r,head,turn,span,key}
}
function sweepAt(b,u,dr=0){
 const a=b.head+u*b.turn*b.span,r=b.r+dr
 return {x:b.x+r*sin(a),z:b.z+r*cos(a),yaw:wrapAngle(a-b.turn*PI/2),dx:b.turn*cos(a),dz:-b.turn*sin(a)}
}
function arcThrough(a,b,c){
 // The unique circle through three different stones. Reverse the order if
 // its tangent points into the prevailing wind.
 const x=b.x-a.x,z=b.z-a.z,u=c.x-a.x,v=c.z-a.z,k=2*(x*v-u*z)
 if(Math.abs(k)<5||x*x+z*z<9||u*u+v*v<36)return null
 const px=((x*x+z*z)*v-(u*u+v*v)*z)/k,pz=((u*u+v*v)*x-(x*x+z*z)*u)/k
 const cx=a.x+px,cz=a.z+pz,r=Math.hypot(px,pz)
 if(r<5.4||r>97)return null
 let head=Math.atan2(-px,-pz),delta=wrapAngle(Math.atan2(u-px,v-pz)-head)
 const halfway=wrapAngle(Math.atan2(x-px,z-pz)-head)
 if(Math.sign(halfway)!==Math.sign(delta)||Math.abs(delta)<.35||Math.abs(halfway)>Math.abs(delta))return null
 if(cos(head+delta/2-Math.sign(delta)*PI/2-crossHeading(cx,cz))<0){head+=delta;delta*=-1}
 const span=min(2.06,Math.abs(delta)+.61),sign=Math.sign(delta)
 const key='s'+[Math.round(cx),Math.round(cz),Math.round(r),Math.round(head*10)].join()
 return tideBend(cx,cz,r+10,head+(delta-sign*span)/2,sign,span,key)
}
function clearBend(b){
 const root=shelf.root.position
 for(let i=0;i<=16;i++){
  const p=sweepAt(b,i/16)
  const x=p.x+root.x,z=p.z+root.z
  if(groundSurface(x,z)>tideAt(x,z)+.09||rockyHeight(x,z,2.4)>1.27)return false
 }
 return true
}
function coastalBend(){
 const q=seaMoment.near
 if(!q||q.kind===2||metersTo(pos,q)>200)return null
 const sign=q.kind?1:-1,r=q.kind?39:38
 // On a natural shoal the wind turns around the windward tip.
 return tideBend(q.ax+sign*19*q.ca,q.az+sign*19*q.sa,r,sign*1.11-q.angle,sign,1.6,'w'+q.key)
}
function seekBend(x,z){
 const a=headland,q=coastalBend()
 let rank=Infinity,line=null
 const test=(b,bonus)=>{
  if(!b)return
  const u=clamp(wrapAngle(Math.atan2(x-b.x,z-b.z)-b.head)*b.turn/b.span)
  const d=metersTo({x,z},sweepAt(b,max(0,u)))+bonus-(a.line?.key===b.key?13:0)
  if(d<rank&&d<160&&clearBend(b)){line=b;rank=d}
 }
 // Cull far shores before looking at curvature. Multiple strokes can coexist.
 const dots=[]
 for(const p of shelf.edits)if((p.x-x)**2+(p.z-z)**2<139*139)dots.push(p)
 const step=dots.length>100?Math.ceil(dots.length/84):1
 for(let i=0;i+2<dots.length;i+=step){
  const first=dots[i]
  for(const span of [3,2,1]){
   const m=dots[i+span],end=dots[i+span*2]
   if(!end||metersTo(first,m)>span*12||metersTo(m,end)>span*12)continue
   const b=arcThrough(first,m,end)
   if(!b)continue
   test(b,-span*1.9)
   break
  }
 }
 test(q,16)
 return line
}
function leaveBend(){
 const a=headland
 a.started=false;a.hold=a.angle=a.fit=a.progress=0
}
function airBend(dt){
 const a=headland,root=shelf.root.position
 const x=pos.x-root.x,z=pos.z-root.z
 if(t>a.scan||a.stamp!==estuary.changed){
  const old=a.line
  if(!a.started||!old||a.stamp!==estuary.changed||Math.hypot(x-old.x,z-old.z)>old.r+86){
   a.line=seekBend(x,z)
   if(a.line?.key!==old?.key)leaveBend()
  }
  a.scan=t+.48;a.stamp=estuary.changed
 }
 const b=a.line
 let tuck=0,boost=0
 const allowed=!boundToCoast()&&!throttle.braking&&!keys.KeyS&&!shelf.mode&&!seaMoment.move&&!aero.roll
 const sailing=allowed&&!!(keys.ShiftLeft||keys.ShiftRight)
 if(b&&allowed){
  const d=Math.hypot(x-b.x,z-b.z),angle=Math.atan2(x-b.x,z-b.z)
  const u=wrapAngle(angle-b.head)*b.turn/b.span
  const along=wrapAngle(angle-b.turn*PI/2-yaw)
  const free=pos.y-groundSurface(pos.x,pos.z)
  const fit=bell(Math.abs(d-b.r)-3.1,6.2)*bell(Math.abs(along)-.22,.57)*bell(free-9,8)*
   ease01((free-.84)/1.13)*ease01((speed-4)/6)*bell(Math.abs(tilt)-.19,.27)
  a.progress=u;a.fit=fit
  const inside=u>-.19&&u<1.12
  if(sailing&&inside&&fit>.23){
   if(!a.started&&u<.42&&t-a.latest>4.5){
    a.started=true;a.entry=u;a.angle=0;a.last=yaw
   }
   if(a.started){
    a.angle+=clamp(wrapAngle(yaw-a.last))*b.turn
    a.hold=.32
    if(u>.79&&u-a.entry>.48&&a.angle>b.span*.36){
     ocean.flights[1]=min(1e9,ocean.flights[1]+1)
     a.latest=t;a.second=3.68;a.started=false
    }
   }
   tuck=fit*bell(u-.32,.59)*aero.glide
   boost=fit*aero.glide*ease01((u+.17)/.3)*bell(u-.83,.28)
  }else if((a.hold-=dt)<=0)leaveBend()
 }else leaveBend()
 a.last=yaw
 a.left+=((b?.turn>0?tuck:0)-a.left)*(1-exp(-dt*7))
 a.right+=((b?.turn<0?tuck:0)-a.right)*(1-exp(-dt*7))
 a.second=max(0,a.second-dt*(sailing?1:5))
 if(!allowed)a.second=0
 const lift=boost*1.25+3.15*ease01(a.second/2.9)*aero.glide
 a.gain+=(lift-a.gain)*(1-exp(-dt*(sailing?4.8:7.6)))
 return a.gain
}
function bendFoam(dt){
 const a=headland,b=a.line
 if(boundToCoast()){
  leaveBend();a.gain=a.left=a.right=a.second=0
  return
 }
 if(!b||shelf.mode||seaMoment.move)return
 const root=shelf.root.position
 const count=18
 for(let i=0;i<count;i++){
  const u=(i*.618034+t*.061)%1,s=sin(u*PI)
  const width=sin(i*3.67+t*.54)*1.65
  const p=sweepAt(b,u,width),x=p.x+root.x,z=p.z+root.z
  const d=Math.hypot(x-pos.x,z-pos.z)
  if(d>111||groundSurface(x,z)>tideAt(x,z)+.08)continue
  const intensity=(.31+.29*aero.glide+.28*windFlight.foam)*s*bell(d-56,53)
  // Each tapered pair straddles the outside of the bend.
  const point=(v,w=0)=>{
   const q=sweepAt(b,u+v/(b.span*b.r),width+w*b.turn*(1+windFlight.foam*.65))
   const x=q.x+root.x,z=q.z+root.z
   return [x,swell(x,z)+.092,z]
  }
  const len=2.21+1.09*sin(3.17*i)
  const back=point(-len,-.1),crest=point(.13,.12),cut=point(.28,-.083),front=point(len+.76,.095)
  silver.triangle(0xe5f6ef,intensity,back,crest,cut)
  silver.triangle(0xd2edec,intensity*.82,crest,cut,front)
  silver.triangle(0xb9ddd9,intensity*.75,point(-len*.79,.61),point(-len*.32,.74),point(len*.64,.22))
 }
}
