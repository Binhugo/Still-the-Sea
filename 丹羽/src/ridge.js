// Stable sea coordinates. The same spine is read by the wind, surface, chart
// and travelling pod. Select the closest lane only where adjacent ones overlap
// in featureless open water. Keep trig arguments small on distant voyages.
const deepSpacing=2720,deepPeriod=2*PI
const roadNumber=x=>Math.round(x/deepSpacing)
const roadAngle=(z,i)=>(.00206*(z+885)+i*2.193)%deepPeriod
const bankAngle=(z,i)=>(.00463*(z+885)-i*1.217)%deepPeriod
function seaRoad(z,i=0){
 return i*deepSpacing+151*sin(roadAngle(z,i))+48*sin(bankAngle(z,i))
}
function roadHeading(z,i=0){
 return Math.atan(.31106*cos(roadAngle(z,i))+.22224*cos(bankAngle(z,i)))
}
function farWind(x,z){
 const i=roadNumber(x),anchor=-896+209*sin(i*731.9)
 const j=Math.round((z-anchor)/694),centre=anchor+694*j
 const h=roadHeading(z,i),along=z-centre
 const across=(x-seaRoad(z,i))*cos(h)-12
 const strength=bell(Math.abs(along)-27,53)*bell(Math.abs(across)-8,33)
 return {i,j,h,along,across,centre,strength}
}
// Sample the first rising edge *downwind* from a strip of sea. An island
// behind us, a treetop and the leeward drop cannot give the same lift.
// Inputs to the terrain sampler are local to the active THREE world.
function windFace(x,z,dx,dz,water,range=26){
 const dry=d=>max(0,groundSurface(x+dx*d,z+dz*d)-water)
 const shield=max(dry(-5),dry(-2),dry(0))
 if(shield>.69)return null
 let behind=shield
 for(let d=1.5;d<range;d+=1.8){
  const height=dry(d)
  if(height>.32&&height>shield+.25){
   const crest=max(height,dry(d+1.6),dry(d+3.1))
   const strength=ease01((crest-shield-.21)/1.24)*ease01((crest-behind-.11)/.79)*bell(shield,.69)
   if(strength>.08)return {d,height:crest+water,strength}
  }
  behind=height
 }
 return null
}
function nearBank(x,z){
 return nearReefs.length||shelf.chunks.size||seaMoment.near&&Math.hypot(x-seaMoment.near.x,z-seaMoment.near.z)<119
}
function slopeWind(x,z,heading){
 if(!nearBank(x,z))return 0
 const dx=-sin(heading),dz=-cos(heading)
 let full=0,best=0
 for(let j=-2;j<=2;j++){
  const px=x-dz*j*3.35,pz=z+dx*j*3.35
  const edge=windFace(px,pz,dx,dz,tideAt(px,pz))
  if(!edge)continue
  const strength=edge.strength*bell(edge.d-10,15)*bell(3-edge.d,3)
  full+=strength*(j===0?.3:Math.abs(j)===1?.24:.11)
  best=max(best,strength)
 }
 return full*(.75+.25*best)
}
const rising={value:0,shore:0,sea:0,aim:0,open:null,run:0,cool:0,scan:-1,terrain:-1,
 lastX:1e5,lastZ:1e5,whiskers:new Map(),draw:-1}
function restRidge(){
 const a=rising
 a.value=a.shore=a.sea=a.run=a.aim=aero.thermal=0
 a.scan=-1
}
function riseOnWind(dt){
 const a=rising,origin=shelf.root.position
 const x=pos.x-origin.x,z=pos.z-origin.z
 const h=reedWind.heading
 const b=a.open=farWind(x,z)
 const ready=!throttle.braking&&!keys.KeyS&&!shelf.mode&&!seaMoment.move&&!aero.roll
 const active=ready&&(keys.ShiftLeft||keys.ShiftRight)
 const keel=pos.y-max(tideAt(pos.x,pos.z),groundSurface(pos.x,pos.z))
 const slope=bell(Math.abs(tilt)-.1,.29)
 const pace=ease01((speed-4)/8)
 const head=cos(yaw-h),along=cos(yaw-b.h)
 if(t>=a.scan||estuary.changed!==a.terrain||Math.hypot(a.lastX-x,a.lastZ-z)>2.6){
  a.scan=t+.074;a.terrain=estuary.changed;a.lastX=x;a.lastZ=z
  a.aim=slopeWind(pos.x,pos.z,h)
 }
 // Let a glider follow the face across the wind. A good exit from an
 // outside bend lengthens a current, without creating another speed bonus.
 const link=ease01(headland.second/2.8)
 const bank=a.aim*(.8+.2*ease01(head))*bell(-head-.28,.7)*bell(keel-12,14)*(1+.23*link)
 const sea=b.strength*bell(keel-23,18)*(.39+.36*Math.abs(along)+.07*along)
 const room=ease01((keel-.79)/1.05)*bell(pos.y-42,17)
 a.shore+=((active?bank:0)-a.shore)*(1-exp(-dt*(active?5.9:9)))
 a.sea+=((active?sea:0)-a.sea)*(1-exp(-dt*(active?3.6:9)))
 // Keep automatic collision clearance distinct from the permanent altitude
 // earned in a glide. Release the wind rapidly on a deliberate dive.
 const request=min(1,max(a.shore,a.sea))*aero.glide*pace*room*slope
 a.value+=(request-a.value)*(1-exp(-dt*(active?8:11)))
 a.cool=max(0,a.cool-dt)
 if(active&&request>.27){
  a.run+=dt
  if(a.run>.55&&a.cool<=0){
   ocean.flights[2]=min(1e9,ocean.flights[2]+1)
   a.cool=14
  }
 }else a.run=0
 return a.value
}
// The threads start over the water at the actual edge, then separate and
// climb. Old creases fade in place when a player lifts the corner stone.
function locateThreads(){
 const o=shelf.root.position,x=pos.x-o.x,z=pos.z-o.z,a=rising,threads=a.whiskers
 for(const p of threads.values())p.to=0
 if(nearBank(pos.x,pos.z)){
  // Sample a square grid fixed to the earth. Rotating a distant grid
  // around the origin would make the same shore flash on entering a cell.
  const ax=Math.round(x/10),az=Math.round(z/10)
  for(let i=ax-7;i<=ax+7;i++)for(let j=az-7;j<=az+7;j++){
   const px=i*10+o.x,pz=j*10+o.z
   if((px-pos.x)**2+(pz-pos.z)**2>76*76)continue
   const angle=crossHeading(i*10,j*10)
   const dx=-sin(angle),dz=-cos(angle)
   const q=windFace(px,pz,dx,dz,tideAt(px,pz),16)
   if(!q||q.d<2)continue
   const u=px-o.x+dx*(q.d-6),v=pz-o.z+dz*(q.d-6)
   const key=i+','+j
   let p=threads.get(key)
   if(p&&Math.hypot(u-p.x,v-p.z)>15){
    threads.set(key+','+t,p)
    p=null
   }
   if(!p){
    p={x:u,z:v,n:(i*3.167+j*2.374)%1,alpha:0}
    threads.set(key,p)
   }
   Object.assign(p,{u,v,dx,dz,h:q.height,to:q.strength})
  }
 }
}
function liftLines(dt){
 const a=rising,b=a.open,origin=shelf.root.position
 if(t>=a.draw||a.terrain!==estuary.changed){
  a.draw=t+.34
  if(nearBank(pos.x,pos.z)||a.whiskers.size)locateThreads()
 }
 const power=(first?.89:1)*(.43+.46*aero.glide+.28*windFlight.plume)*(1-.5*coast.fold)
 const stroke=(x,z,dx,dz,base,tall,strength,n,wide)=>{
  if(strength<.04)return
  const phase=(t*.33+n+9)%1
  const alpha=sin(phase*PI)*power*strength
  if(alpha<.024)return
  const emit=(u,v)=>{
   const s=phase*.69+.31*u
   const side=Math.sin(s*3.15+n*3.1)+v
   const f=wide*s
   return [x+dx*f-dz*side,base+s*(tall*s+.51)+.22*v,z+dz*f+dx*side]
  }
  const f=emit(0,0),m=emit(.52,.077),w=emit(.54,-.045),g=emit(1,0)
  silver.triangle(0xd0e8e9,.63*alpha,f,m,w)
  silver.triangle(0xebf9f6,.86*alpha,m,w,g)
 }
 for(const [key,p] of a.whiskers){
  const s=1-exp(-dt*4.7)
  p.alpha+=(p.to-p.alpha)*s
  if(!p.to&&p.alpha<.019){a.whiskers.delete(key);continue}
  p.x+=(p.u-p.x)*s;p.z+=(p.v-p.z)*s
  const x=p.x+origin.x,z=p.z+origin.z,d=Math.hypot(pos.x-x,pos.z-z)
  stroke(x,z,p.dx,p.dz,max(tideAt(x,z)+.57,1.1),p.h+4.4,p.alpha*bell(d-34,31),p.n,8)
 }
 if(!b||Math.abs(b.along)>189||Math.abs(b.across)>155)return
 for(let j=0;j<17;j++){
  const gz=b.centre+109*sin(j*2.4)*.59,z=gz+origin.z
  const x=seaRoad(gz,b.i)+12+25*sin(j*4.36+1.7)+origin.x
  const d=Math.hypot(pos.x-x,pos.z-z),a=roadHeading(gz,b.i)
  if(d>138)continue
  stroke(x,z,-sin(a),-cos(a),1.08,5.4+3.43*sin(j*2.4)**2,bell(d-74,65),j*.64,16)
 }
}

// A passing skein can find the same updraft as the player. Only the
// flock steers. Its aim stays in sea coordinates across origin shifts.
function flightOfGeese(a,dt){
 const p=a.model.root,origin=shelf.root.position
 const x=p.position.x-origin.x,z=p.position.z-origin.z
 const current=farWind(x,z)
 if(!a.skein){
  const f=a.skein={route:null,turn:0,rise:0}
  const centre=current.centre,angle=roadHeading(centre,current.i)
  const gx=seaRoad(centre,current.i)+12/cos(angle)
  const dx=gx-x,dz=centre-z,d=Math.hypot(dx,dz),h=Math.atan2(-dx,-dz)
  if(d>38&&d<285&&Math.abs(wrapAngle(h-a.heading))<.52&&clearSeaLane(p.position.x,p.position.z,50,dx,dz)){
   f.route={x:gx,z:centre}
  }
 }
 const f=a.skein
 let rate=0
 if(f.route){
  const dx=x-f.route.x,dz=z-f.route.z,d=Math.hypot(dx,dz)
  if(d<22||dx*sin(a.heading)+dz*cos(a.heading)<0)f.route=null
  else rate=.18*Math.tanh(wrapAngle(Math.atan2(dx,dz)-a.heading)*5)*ease01(a.age/1.4)
 }
 f.turn+=(rate-f.turn)*(1-exp(-4*dt))
 a.heading=wrapAngle(a.heading+f.turn*dt)
 p.rotation.y=a.heading
 const up=current.strength*bell(a.altitude-31,24)
 f.rise+=(up-f.rise)*(1-exp(-1.9*dt))
 // Wings unfold a moment after the leader. Keep the V level so that
 // banking on the way in never sweeps its outermost member through water.
 return f.rise
}
