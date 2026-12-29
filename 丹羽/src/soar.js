// Smooth overflight. The nominal flight height is unchanged by the temporary lift.
const aero={glide:0,wind:0,thermal:0,viewLift:0,roll:0,rollSide:1,lean:0}
const ease01=x=>smooth(min(1,max(0,x)))
const bell=(gap,span)=>1-ease01(gap/span)
function overflight(x,z){
 let y=signFloor(x,z)
 if(shelf.edits.length){
  for(const a of [0,1.571,3.142,4.713])for(const d of [0,4,8,12])y=max(y,(shoalFloor(x+d*sin(a),z+d*cos(a))+1.5)*bell(d-4,11))
 }
 for(const island of nearReefs){
  const s=island.mesh.scale.x,dx=x-island.x,dz=z-island.z,d=Math.hypot(dx,dz)
  const gap=d-reefRadius(island)*s
  if(gap>40)continue
  y=max(y,(reefHeight(island.n)*s+1.75)*bell(gap-3,18))
  for(const o of island.obstacles){
   const outside=Math.hypot(dx-o.x*s,dz-o.z*s)-o.r*s
   if(outside<34)y=max(y,(o.h*s+1.92)*bell(outside-4.2,13+o.h*1.16))
  }
 }
 return y
}
function avoidLand(dt,nominal,prior){
 const target=max(0,overflight(pos.x,pos.z)+1.55-nominal)
 // A broad spatial ramp starts before the wing tips arrive. Dampen retreat,
 // even after passing from one treetop to the next, without ever accumulating lift.
 const lift=prior+(target-prior)*(1-exp(-(target>prior?15:4.3)*dt))
 const hard=clearance(pos.x,pos.z)+1.55
 pos.y=max(nominal+lift,hard)
 terrainLift=pos.y-nominal
 if(terrainLift<.0001)terrainLift=0
 const slope=Math.atan2(terrainLift-prior,max(.0001,dt*speed))
 aero.lean+=((terrainLift>.004?slope:0)-aero.lean)*(1-exp(-7*dt))
}
// Upper bound for the part of a landing glide that crosses a crown or roof.
// Keep the final descent vertical on the last few metres of a crowded island.
function approachProfile(c){
 let crown=0
 const dx=c.site.x-c.entry.x,dz=c.site.z-c.entry.z
 const len=dx*dx+dz*dz
 for(const island of nearReefs){
  for(const o of island.obstacles){
   const x=island.x+o.x-c.entry.x,z=island.z+o.z-c.entry.z
   const u=min(1,max(0,(x*dx+z*dz)/max(.001,len)))
   if(Math.hypot(x-u*dx,z-u*dz)<o.r+4.1)crown=max(crown,o.h+2.55)
  }
 }
 c.crown=max(crown,perchY(c.reef)+1.04)
}
function approachPoint(c,u){
 const start=c.entry,floor=perchY(c.reef)
 const needRise=c.crown>start.y+.01
 const glide=ease01((u-(needRise?.19:0))/(needRise?.51:.7))
 const cruise=max(start.y,c.crown)
 pos.x=start.x+(c.site.x-start.x)*glide
 pos.z=start.z+(c.site.z-start.z)*glide
 const join=ease01(u/.24),land=ease01((u-.62)/.38)
 const high=start.y+(cruise-start.y)*join
 const lift=max(0,high-c.crown)*(1-ease01(u/.83))
 pos.y=(min(high,c.crown)+lift)*(1-land)+floor*land+.27*sin(PI*u)**2
}
function viewClearance(x,z,back,desired,dt){
 // Check the segment between bird and viewer, not just its far endpoint.
 let target=0,limit=0
 if(nearReefs.length){
  for(let j=1;j<=8;j++){
   const u=j/8,px=pos.x+(x-pos.x)*u,pz=pos.z+(z-pos.z)*u
   const y=pos.y+(desired-pos.y)*u
   const ground=groundSurface(px,pz)
   const needed=(ground+.34-y)/u
   limit=max(limit,needed)
   if(j>=2)target=max(target,(clearance(px,pz)+.54-y)/u)
  }
 }
 target=min(back*1.43+1.6,max(limit,target))
 aero.viewLift+=(target-aero.viewLift)*(1-exp(-(target>aero.viewLift?8:4.8)*dt))
 if(aero.viewLift<.0001)aero.viewLift=0
 return desired+max(aero.viewLift,limit)
}
const windThreads=new T.Group()
scene.add(windThreads)
const cotton=new T.LineBasicMaterial({color:0xe1f4fc,opacity:.34,transparent:true,depthWrite:false})
for(let i=0;i<6;i++){
 const points=[]
 for(let j=0;j<14;j++){
  const a=i*2.4+j*.093,r=7+1.6*sin(i*2+j*.14)
  points.push(V(r*sin(a),1.8+i*2.46+j*.24,r*cos(a)))
 }
 windThreads.add(new T.Line(new T.BufferGeometry().setFromPoints(points),cotton))
}
windThreads.visible=false
let updraft=null
function glideAir(dt){
 const sailing=keys.ShiftLeft||keys.ShiftRight
 aero.glide+=((sailing?1:0)-aero.glide)*(1-exp(-5.8*dt))
 if(!updraft||metersTo(updraft,pos)>225){
  updraft=V(pos.x-130*sin(yaw+.11),0,pos.z-130*cos(yaw+.11))
 }
 const d=metersTo(pos,updraft)
 windThreads.visible=!!sailing&&d<180
 windThreads.position.copy(updraft);windThreads.rotation.y=t*.83
 cotton.opacity=.42*aero.glide*bell(d-106,64)
 aero.thermal=bell(d-5,15)*aero.glide*bell(pos.y-20,19)
 aero.wind=(.6+.4*sin(t*.19))*cos(yaw-.62)*aero.glide*(1+uniforms.climate.value.y*.67)
 if(!keys.KeyW&&!keys.KeyS){
  speed=min(36,max(5,speed+dt*(max(0,-sin(tilt)-.12)*15-(.43+max(0,tilt)*3.8)*aero.glide)))
 }
 const climb=aero.thermal*(level('vaneWing')?11.6:7.8)-.43*aero.glide
 if(level('vaneWing'))aero.wind+=3.2*aero.glide
 return climb*dt
}
function startRoll(){
 if(!flying||paused||pending||boundToCoast()||aero.roll)return
 if(pos.y<7+clearance(pos.x,pos.z))return showLine('飞高一些再翻身',1.5)
 aero.roll=.001;aero.rollSide=bank<-.05||keys.KeyA?-1:1
}
function flightPose(dt){
 if(boundToCoast()){
  windThreads.visible=false;aero.glide*=exp(-7*dt);aero.lean*=exp(-7*dt)
 }
 if(aero.roll){
  aero.roll+=dt/.86
  body.rotation.z-=aero.rollSide*PI*2*ease01(aero.roll)
  if(aero.roll>=1)aero.roll=0
 }
 const arrival=coast.mode==='approach'?ease01((coast.elapsed/coast.duration-.57)/.25)*(1-coast.fold):0
 body.rotation.x+=aero.lean*.71+arrival*.28
 feet.rotation.x=-arrival*.64
 feet.visible=feet.visible||(!first&&arrival>.12)
 feet.scale.y=max(feet.scale.y,arrival*.99)
 for(const {tail,s} of tails)tail.rotation.y-=s*arrival*.28
}
