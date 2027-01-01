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
const coastGull={actor:null,home:null,next:7,age:0,lift:0,flight:null}
// A passing gull can cross empty water before the first stone. Only its
// entry point is relative to Jingwei. It keeps its course if we turn away.
function passingGull(a){
 const root=shelf.root.position,delta=wrapAngle(reedWind.heading-yaw)
 if(Math.abs(delta)>.82||pos.y>26||Math.abs(tilt)>.21||Math.abs(bank)>.33||
    speed<8||speed>30||boundToCoast()||throttle.braking||keys.KeyS||
    shelf.mode||seaMoment.move||aero.roll||family.pod||!canShowBird('slip'))return
 const side=delta<0?-1:1,dx=sin(yaw),dz=cos(yaw)
 const x=pos.x+side*10.5*dz+5*dx,z=pos.z-side*10.5*dx+5*dz
 if(overflight(x,z)>pos.y)return
 a.actor??=littleBird('gull',scene)
 a.flight={age:0,x:x-root.x,z:z-root.z,y:pos.y+2.3,base:pos.y,
  side,heading:yaw+side*.08,entry:yaw,pace:travelSpeed(),bank:0,pitch:0}
 noteBird('slip')
}
function rideSlant(a,dt){
 const f=a.flight,{bird,leftRight}=a.actor
 f.age+=dt
 const age=f.age
 if(age>6.65){
  a.flight=null;a.next=t+22;bird.visible=false
  return
 }
 const root=shelf.root.position,wind=crossHeading(f.x,f.z)
 const glide=ease01((age-.58)/1.39),depart=ease01((age-5.13)/1.15)
 // Take the near edge of the slipstream, leaving room on the inside to
 // copy the turn. This is the same high-gain range readWind samples.
 const diff=wrapAngle(wind-f.entry),line=wind-clamp(diff/.32)*.155
 const enter=f.entry+f.side*(.08+.19*bell(Math.abs(diff)-.06,.3))
 const change=wrapAngle(enter+wrapAngle(line-enter)*glide+f.side*.69*depart-f.heading)
 f.heading+=change*(1-exp(-5.8*dt))
 f.bank+=(clamp(3.6*change)*.64-f.bank)*(1-exp(-5*dt))
 const pace=f.pace+8.4-2.85*glide+depart*5
 const sx=sin(f.heading),sz=cos(f.heading)
 f.x-=sx*pace*dt;f.z-=sz*pace*dt
 const x=f.x+root.x,z=f.z+root.z
 const above=max(2.85,f.base+2.3-4.3*ease01((age-1.69)/3.51)+11.3*depart)
 const gap=Math.hypot(x-pos.x,z-pos.z)
 const floor=overflight(x,z)+2.33
 const target=max(above,overflight(x-sx*7,z-sz*7)+2.33,(pos.y+3.45)*bell(gap-6.3,5))
 const old=f.y
 f.y=max(floor,f.y+(target-f.y)*(1-exp(-dt*(target>f.y?7:4))))
 f.pitch+=(Math.atan2(f.y-old,max(.001,pace*dt))-f.pitch)*(1-exp(-7*dt))
 bird.visible=true
 bird.position.set(x,f.y,z)
 bird.scale.setScalar(1.12*ease01(age/.43)*bell(age-5.66,.99))
 bird.rotation.set(f.pitch,f.heading,f.bank,'YXZ')
 flapCompanion(a.actor,age*8.1,.76*(1-glide)+.72*depart)
 for(const {w,hand,side} of leftRight){
  w.rotation.y=hand.rotation.y=0
  if(side===f.side)hand.rotation.z+=side*.23*glide*(1-depart)
 }
 nearLens(a.actor,bird.position)
 // Broken crests under the glide follow the water's wind, not the camera.
 const shine=glide*(1-depart)*bell(gap-44,21)
 if(shine>.02){
  const dx=sin(wind),dz=cos(wind)
  for(let i=0;i<7;i++){
   const u=(i*.382+age*.72)%1,back=u*18-3,side=2.28*sin(i*11)
   tideDash(x+dx*back+dz*side,z+dz*back-dx*side,-dx,-dz,2.8,.16,.51*shine*sin(u*PI))
  }
 }
}
function paperVisitor(dt){
 const a=coastGull
 if(!journal.eventsOn||encounter||wonder||smallFold.visible){
  if(a.actor)a.actor.bird.visible=false
  a.home=a.flight=null;a.next=t+5;return
 }
 if(!a.home&&!a.flight)passingGull(a)
 if(a.flight)return rideSlant(a,dt)
 if(!a.home&&!riverBird.pass&&!passingV.active&&t>a.next){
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
