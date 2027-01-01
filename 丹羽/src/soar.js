// Smooth overflight. The nominal flight height is unchanged by the temporary lift.
const aero={glide:0,wind:0,thermal:0,roll:0,rollSide:1,lean:0,left:0,right:0}
const ease01=x=>smooth(min(1,max(0,x)))
const bell=(gap,span)=>1-ease01(gap/span)
function overflight(x,z,line=false){
 let y=max(whaleBodySpace(x,z),signFloor(x,z),tideAt(x,z),tidelandY(x,z),rockyHeight(x,z,2)),left=0,right=0
 const sx=sin(yaw),sz=cos(yaw)
 if(shelf.edits.length){
  for(const a of [0,1.571,3.142,4.713])for(const d of [0,4,8,12])y=max(y,(shoalFloor(x+d*sin(a),z+d*cos(a))+1.5)*bell(d-4,11))
 }
 for(const island of nearReefs){
  const s=island.mesh.scale.x,dx=x-island.x,dz=z-island.z,d=Math.hypot(dx,dz)
  const gap=d-island.extent*s
  if(gap>40)continue
  y=max(y,(reefHeight(island.n)*island.mesh.scale.y+(line?1.09:1.75))*bell(gap-3,18))
  for(const o of island.obstacles){
   const ax=dx-o.x*s,az=dz-o.z*s
   const outside=Math.hypot(ax,az)-o.r*s
   if(outside>42)continue
   const top=o.h*island.mesh.scale.y
   const rise=(top+1.92)*bell(outside-4.2,13+o.h*1.16)
   if(!line||o.rock){y=max(y,rise);continue}
   // Test the flight corridor, not a disc around every crown. Leave a soft
   // radial envelope for sudden changes of heading near a tree.
   const side=az*sx-ax*sz,lateral=Math.abs(side)-o.r*s
   const along=ax*sx+az*sz
   const lane=bell(lateral-1.42,2.03)
   const cushion=top*bell(outside-.18,4.84+o.r*s)
   y=max(y,rise*lane*bell(-along-o.r*s-1.9,12),cushion)
   const brush=bell(outside-4.75,8.5)*bell(lateral-3,1.55)*bell(pos.y-top-1.6,2)
   if(side<0)left=max(left,brush)
   else right=max(right,brush)
  }
 }
 if(line){aero.requestL=left;aero.requestR=right}
 return y
}
function avoidLand(dt,nominal,prior){
 // A roll can start high enough yet be nearly inverted at the end of a dive.
 // Reserve room for the down-going wing before the quarter-turn. This lift
 // is temporary and never feeds the stick, heading or nominal altitude.
 const phase=aero.roll?min(1,aero.roll+dt/.86):0
 const guard=ease01(phase/.18)*bell(phase-.81,.19)
 let route=overflight(pos.x,pos.z,true)
 if(seaMoment.near&&metersTo(seaMoment.near,pos)<117)for(const d of [3,7,13,19]){
  const x=pos.x-sin(yaw)*d,z=pos.z-cos(yaw)*d
  route=max(route,(max(tidelandY(x,z),tideAt(x,z),rockyHeight(x,z,2))+.3*tideFactor(x,z))*bell(d-4,20))
 }
 const surface=clearance(pos.x,pos.z)
 const hard=surface+1.55+guard*2.86
 const target=max(0,max(route+1.55,hard+.27*guard)-nominal)
 // A broad spatial ramp starts before the wing tips arrive. Dampen retreat,
 // even after passing from one treetop to the next, without ever accumulating lift.
 const gain=(a,b)=>a+(b-a)*(1-exp(-dt*(b>a?15:4.8)))
 aero.left=gain(aero.left,aero.requestL);aero.right=gain(aero.right,aero.requestR)
 let lift=gain(prior,target)
 // Smoothly exhaust the last centimetres instead of leaving a residual bias.
 if(target===0&&prior<.53)lift=max(0,Math.sqrt(prior)-1.75*dt)**2
 // A sudden mouse turn changes the look-ahead cone in one frame. Limit the
 // response to that change while retaining a strict physical clearance.
 const response=dt*max(9,travelSpeed()*.94)
 lift=max(prior-response,min(prior+response,lift))
 pos.y=max(nominal+lift,hard)
 terrainLift=pos.y-nominal
 if(terrainLift<.0001&&nominal>=hard){terrainLift=0;pos.y=nominal}
 const slope=Math.atan2(terrainLift-prior,max(.0001,dt*travelSpeed()))
 aero.lean+=((terrainLift>.004?slope:0)-aero.lean)*(1-exp(-7*dt))
}
// Upper bound for the part of a landing glide that crosses a crown or roof.
// Keep the final descent vertical on the last few metres of a crowded island.
function approachProfile(c){
 let crown=0
 const dx=c.site.x-c.entry.x,dz=c.site.z-c.entry.z
 const len=dx*dx+dz*dz
 if(seaMoment.near)for(let i=0;i<=16;i++)crown=max(crown,rockyHeight(c.entry.x+dx*i/16,c.entry.z+dz*i/16,2)+2.15)
 for(const island of nearReefs){
  for(const o of island.obstacles){
   const x=island.x+o.x-c.entry.x,z=island.z+o.z-c.entry.z
   const u=min(1,max(0,(x*dx+z*dz)/max(.001,len)))
   if(Math.hypot(x-u*dx,z-u*dz)<o.r+4.1)crown=max(crown,o.h+2.55)
  }
 }
 c.direct=len<7
 c.crown=c.direct?perchY(c.reef)+.72:max(crown,perchY(c.reef)+1.04)
 c.finalYaw=len>19?Math.atan2(-dx,-dz):c.startYaw
 surveyView(c)
}
function approachPoint(c,u){
 const start=c.entry,floor=perchY(c.reef)
 if(c.direct){
  const v=ease01(u/.59)
  pos.x=start.x+(c.site.x-start.x)*v;pos.z=start.z+(c.site.z-start.z)*v
  pos.y=start.y+(floor-start.y)*ease01((u-.173)/.827)+.23*sin(PI*u)**2
  return
 }
 const needRise=c.crown>start.y+.01
 const glide=ease01((u-(needRise?.19:0))/(needRise?.42:.6))
 const cruise=max(start.y,c.crown)
 pos.x=start.x+(c.site.x-start.x)*glide
 pos.z=start.z+(c.site.z-start.z)*glide
 const join=ease01(u/.24),land=ease01((u-.55)/.45)
 const high=start.y+(cruise-start.y)*join
 const lift=max(0,high-c.crown)*(1-ease01(u/.83))
 pos.y=(min(high,c.crown)+lift)*(1-land)+floor*land+.27*sin(PI*u)**2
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
 aero.wind=airBend(dt)+readWind(dt)+(.6+.4*sin(t*.19))*cos(yaw-.62)*aero.glide*(1+uniforms.climate.value.y*.67)
 if(!keys.KeyW&&!keys.KeyS&&throttle.cruise===null){
  speed=min(36,max(5,speed+dt*(max(0,-sin(tilt)-.12)*15-(.43+max(0,tilt)*3.8)*aero.glide)))
 }
 const climb=aero.thermal*(level('vaneWing')?11.6:7.8)-.43*aero.glide
 if(level('vaneWing'))aero.wind+=3.2*aero.glide
 return climb*dt
}
function startRoll(side=bank<-.05||keys.KeyA?-1:1){
 if(!flying||paused||pending||boundToCoast()||aero.roll)return
 if(pos.y<7+clearance(pos.x,pos.z))return showLine('飞高一些再翻身',1.5)
 aero.roll=.001;aero.rollSide=side
}
const rollAngle=()=>aero.rollSide*PI*2*ease01(aero.roll)
const reduceRoll=matchMedia('(prefers-reduced-motion:reduce)')
function flightPose(dt){
 if(boundToCoast()){
  aero.left*=exp(-dt*6);aero.right*=exp(-dt*6)
  windThreads.visible=false;aero.glide*=exp(-7*dt);aero.lean*=exp(-7*dt)
 }
 if(aero.roll){
  aero.roll+=dt/.86
  body.rotation.z-=rollAngle()
  if(aero.roll>=1)aero.roll=0
 }
 const arrival=coast.mode==='approach'?ease01((coast.elapsed/coast.duration-.57)/.25)*(1-coast.fold):0
 body.rotation.x+=aero.lean*.71+arrival*.28
 feet.rotation.x=-arrival*.64
 feet.visible=feet.visible||(!first&&arrival>.12)
 feet.scale.y=max(feet.scale.y,arrival*.99)
 for(const {tail,s} of tails)tail.rotation.y-=s*arrival*.28
}
