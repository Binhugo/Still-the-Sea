const {run}=require('./crossingtest.cjs')
run(async({p,width,snap,assert,open})=>{
 const launch=follow=>{
  // The centre of the next lift is on the other side of a world shift.
  const z=farWind(0,-2220).centre
  const x=seaRoad(z,0)+12/cos(roadHeading(z,0))
  speed=16;tilt=yaw=0
  pos.set(x+51,11,z+249)
  journal.eventsOn=true
  windHints.on=false
  retireEvent();eraseWonder()
  if(!findWonder('geese'))throw Error('no geese')
  const a=wonder
  const unit=a.model.parts[6],root=a.model.root
  window.gFlight={highest:0,peak:0,bird:0,ref:0,roll:0,last:0,shift:0,along:1e4,maxError:0,wet:0,turn:0,heading:0,wings:0}
  window.readFlight=(limit,follow)=>{
   const result=window.gFlight
   for(let i=0;i<limit;i++){
    const o=shelf.root.position,prev=o.z,px=root.position.x-o.x,pz=root.position.z-o.z
    if(follow){
     const dx=pos.x-root.position.x,dz=pos.z-root.position.z
     if(Math.hypot(dx,dz)>24&&dz>0)stick.x=-clamp(wrapAngle(Math.atan2(dx,dz)-yaw)*1.4)
     else stick.x=0
     keys.KeyW=a.age<.42;keys.ShiftLeft=true
    }
    advance(1,.04)
    if(wonder!==a)break
    const tx=root.position.x-o.x,tz=root.position.z-o.z
    result.shift+=+(prev!==o.z)
    result.heading=max(result.heading,Math.abs(a.heading))
    result.turn=max(result.turn,Math.abs(wrapAngle(a.heading-result.last)))
    result.last=a.heading
    result.wet+=+root.children.some(part=>part.position.y+root.position.y<3)
    result.maxError=max(result.maxError,Math.hypot(tx-px,tz-pz))
    result.along=min(result.along,Math.hypot(tx-x,tz-z))
    result.peak=max(result.peak,a.skein.rise)
    result.ref=max(result.ref,farWind(tx,tz).strength)
    result.roll=max(result.roll,Math.abs(unit.unit.rotation.z))
    if(a.skein.rise>.96)result.wings=max(result.wings,Math.abs(unit.wings[0].rotation.z))
    result.highest=max(result.highest,root.position.y-a.altitude)
    result.bird=max(result.bird,aero.thermal)
   }
   return {...result,aim:yaw,choice:!!a.skein.route,found:journal.found.geese}
  }
  return readFlight(135,follow)
 }
 const lead=await p.evaluate(launch,false)
 console.log('lead',width,lead)
 assert(lead.shift===1&&!lead.aim&&lead.choice&&lead.heading>.21&&lead.roll>.095)
 await snap('following-geese')
 const turn=await p.evaluate(()=>readFlight(343,false))
 assert.equal(turn.aim,0)
 assert.ok(turn.peak>.8&&turn.along<5&&turn.highest>3.8&&turn.ref>.99&&turn.maxError<.4&&turn.turn<.008&&!turn.wet&&turn.wings<.205,JSON.stringify(turn))
 await p.evaluate(()=>{journal.eventsOn=false;advance(1,.05)})
 assert(await p.evaluate(()=>!wonder&&!redFragments.visible))
 console.log('wind',width,turn)
 await p.evaluate(()=>{maySave=false;localStorage.clear()})
 await open()
 await p.evaluate(launch,true)
 await p.evaluate(()=>readFlight(59,true))
 await snap('under-geese')
 const alongside=await p.evaluate(()=>readFlight(120,true))
 const level=await p.evaluate(()=>readFlight(151,true))
 console.log('alongside',width,alongside,level)
 assert(level.found===1&&level.bird>.24&&level.aim>.1,JSON.stringify(level))
})
