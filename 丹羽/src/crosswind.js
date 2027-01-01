// The longer edge of a diagonal wave is an actual direction of travel.
// A small, stable field shared by the water, the leading wing and the slipstream.
const reedWind={heading:.56,gain:0,lead:0,side:1,run:0,cool:0,flow:0}
const windHintPaper=new T.MeshBasicMaterial({color:0xe2f7ff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide})
const windHintMesh=new T.Mesh(new T.BufferGeometry(),windHintPaper)
const windBand=new T.BufferAttribute(new Float32Array(6*5*6*3),3)
windBand.setUsage(T.DynamicDrawUsage)
windHintMesh.geometry.setAttribute('position',windBand)
windHintMesh.frustumCulled=false;windHintMesh.visible=false
scene.add(windHintMesh)
function crossHeading(x,z){
 return .49+.38*sin(.00136*x-.00064*z)+.28*sin(.00056*x+.00124*z)
}
function readWind(dt){
 const r=reedWind,datum=shelf.root.position
 r.heading=crossHeading(pos.x-datum.x,pos.z-datum.z)
 const a=wrapAngle(yaw-r.heading),d=Math.abs(a),familiar=ease01(ocean.flights[0]/5)
 const ready=!boundToCoast()&&!shelf.mode&&!seaMoment.move&&!throttle.braking&&!keys.KeyS&&!aero.roll
 const match=ready?bell(d-.19,.52)*bell(Math.abs(tilt)-.12,.31)*bell(pos.y-21,22):0
 const active=match*aero.glide
 r.gain+=(active-r.gain)*(1-exp(-dt*2.2))
 r.flow+=(Number(ready)-r.flow)*(1-exp(-dt*3.1))
 const read=ready?bell(d-.21-familiar*.28,.45)*bell(pos.y-20,26):0
 // Lift the windward tip a little earlier after a few deliberate glides.
 r.lead+=((.33+.67*aero.glide)*read-r.lead)*(1-exp(-dt*3.6))
 r.side+=((a<-.08?-1:1)-r.side)*(1-exp(-dt*2.5))
 if(active>.67&&speed>8){
  r.run+=dt
  if(r.run>1.52&&r.cool<=0){
   ocean.flights[0]=min(1e9,ocean.flights[0]+1)
   r.cool=9;r.run=0
  }
 }else r.run=max(0,r.run-dt*2)
 r.cool=max(0,r.cool-dt)
 return 2.85*r.gain
}
function drawCrossWind(dt){
 const s=reedWind,wind=uniforms.sidewind.value
 if(boundToCoast()){
  s.gain*=exp(-dt*4);s.lead*=exp(-dt*5);s.flow*=exp(-dt*4);s.run=0
 }
 // Using projected phase instead of absolute positions avoids loss of precision
 // at long distances and keeps the wave crests fixed under a moving origin.
 const dx=sin(s.heading),dz=cos(s.heading),datum=shelf.root.position
 wind.set(dx,dz,(-dz*datum.x+dx*datum.z)%31,(-dx*datum.x-dz*datum.z)%47)
 uniforms.windRead.value=s.flow*bell(pos.y-34,27)*(.22+.22*s.lead)
 const alpha=(.075+.17*s.gain)*s.lead*(first?1.42:1)
 windHintMesh.visible=alpha>.008
 if(!windHintMesh.visible)return
 windHintPaper.opacity=alpha
 windHintMesh.position.copy(pos)
 windHintMesh.rotation.y=s.heading
 let k=0
 for(let i=0;i<6;i++){
  const a=(t*.81+i*.287)%1,span=1.1+(i%3)*.7,side=i%2?1:-1
  const x=side*(3.7+2.55*(i%3)),y=-.55-.4*(i%3)
  const z=1.6-21*a,opacity=sin(PI*a)
  const emit=(u,across)=>{
   const wide=.052*opacity*sin(u*PI)*across
   windBand.setXYZ(k++,x+side*.82*u+wide,y+.34*sin(u*2.56+i)+wide,z-span*2.76*u)
  }
  for(let j=0;j<5;j++){
   const a=j*.2,b=a+.2
   emit(a,-1);emit(a,1);emit(b,1)
   emit(b,1);emit(b,-1);emit(a,-1)
  }
 }
 windBand.needsUpdate=true
}
// A visiting bird alights on a real fill, then takes the prevailing wind.
// The resident flock and hired companions own separate places and poses.
const coastGull={actor:null,home:null,next:7,age:0,lift:0}
function paperVisitor(dt){
 const a=coastGull
 if(!journal.eventsOn||encounter||wonder||smallFold.visible){
  if(a.actor)a.actor.bird.visible=false
  a.home=null;a.next=t+5;return
 }
 if(!a.home&&t>a.next){
  a.next=t+8
  let best=68
  for(const m of ocean.marks){
   const p=seaPoint(m),r=isles[m[0]],d=metersTo(p,pos)
   if(!r||r.n>=12||d<13||d>=best||r===coast.reef||d>1.7&&groundSurface(p.x,p.z)<1.37)continue
   if(!safeFoot(p.x,p.z,.51)||r.lots?.some(o=>Math.hypot(r.x+o.x-p.x,r.z+o.z-p.z)<o.r+1.5))continue
   best=d;a.home=m
  }
  if(a.home){
   a.actor??=littleBird('gull',scene)
   a.age=0;a.lift=0;a.heading=reedWind.heading
  }
 }
 if(!a.home)return
 const p=seaPoint(a.home),base=groundSurface(p.x,p.z),d=metersTo(p,pos)
 const {bird,leftRight}=a.actor
 if(d>110||a.lift>7.8||!ocean.marks.includes(a.home)){bird.visible=false;a.home=null;a.next=t+22;return}
 a.age+=dt
 if(a.lift||d<10||a.age>9||base<1.21)a.lift+=dt
 const dtFly=a.lift,u=ease01(dtFly/1.13),reach=dtFly*11*u,x=p.x-sin(a.heading)*reach,z=p.z-cos(a.heading)*reach
 bird.visible=true
 bird.scale.setScalar(.43*bell(dtFly-5.6,2.2)*ease01(a.age/.7))
 const y=max(base+.126+3.54*u+dtFly*.72,u*(overflight(x,z)+2.47))
 bird.position.set(x,y,z)
 bird.rotation.set(.18*u*bell(dtFly-2,1),a.heading,.082*sin(2*t)*u)
 flapCompanion(a.actor,t*9.4,u*bell(dtFly-1.25,1.3))
 for(const {w,hand,side} of leftRight){
  w.rotation.y=-side*1.19*(1-u)
  hand.rotation.y=-side*.33*(1-u)
 }
 nearLens(a.actor,bird.position)
}
