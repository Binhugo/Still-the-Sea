const {run}=require('./crossingtest.cjs')
run(async({p,snap,assert,width,open})=>{
 const routeAtStart=()=>p.evaluate(()=>{
  journal.eventsOn=false
  window.setPoint=(i,j,clock=0)=>{
   freeCoast();if(seaMoment.near)sweepSea()
   const q=seaPatch(i,j)
   pos.set(q.x,15,q.z+37);yaw=0;tilt=-.32;terrainLift=0
   seaMoment.nextScan=0;ocean.clock=clock
   advance(12)
   return [tidalPhase(),localReef()?.name,tidelandY(q.x,q.z),swell(q.x,q.z)]
  }
  return true
 })
 await routeAtStart()
 const route=await p.evaluate(()=>setPoint(0,0))
 console.log(width,route)
 assert.equal(route[1],'雾汀')
 await snap('low')
 for(const [clock,shot] of [[0,'spring-0'],[48,'spring-1'],[120,'spring-2'],[173,'spring-3']]){
  await p.evaluate(c=>{ocean.clock=c;findWater();hud()},clock)
  await snap(shot)
 }
 await p.evaluate(()=>{ocean.clock=.4;findWater();hud()})
 const landed=await p.evaluate(()=>{
  landOrFly();advance(125)
  return [coast.mode,coast.reef?.wild,isles.length,goal,journal.rests,Math.hypot(pos.x,pos.z+348)]
 })
 console.log('land',landed)
 assert.equal(landed[0],'rest')
 assert.equal(landed[1],true)
 assert.equal(landed[2],0)
 await snap('rest')
 const flood=await p.evaluate(()=>{
  let minFoot=3,leave=0,jump=0,oldY=pos.y
  for(let i=0;i<1900;i++){
   advance(1)
   if(settled())minFoot=Math.min(minFoot,pos.y-.54-tideAt(pos.x,pos.z))
   if(coast.mode==='leave')leave++
   if(coast.mode==='free')break
   jump=Math.max(jump,Math.abs(pos.y-oldY));oldY=pos.y
  }
  return {mode:coast.mode,minFoot,leave,jump,known:ocean.known}
 })
 console.log(flood)
 assert.equal(flood.mode,'free')
 assert.ok(flood.minFoot>0&&flood.leave>14&&flood.jump<.72)
 const savedClock=await p.evaluate(()=>{setPoint(0,0,120);saveSea();return ocean.clock})
 await snap('high')
 await open();await routeAtStart()
 const loaded=await p.evaluate(()=>[ocean.known.length,ocean.clock,isles.length])
 assert.ok(loaded[0]===1&&loaded[2]===0&&Math.abs(loaded[1]-savedClock)<.12)
 const wild=await p.evaluate(()=>{
  const info=setPoint(-1,-2)
  landOrFly();advance(170)
  return [info,coast.mode,coast.reef?.kind,goal,houseCount(),journal.rests]
 })
 console.log('wild',wild)
 assert.deepEqual(wild.slice(1),['rest',2,null,0,0])
 await snap('cape')
 await p.evaluate(()=>{setPoint(0,-1);advance(14)})
 await snap('rocks')
}).catch(e=>{console.error(e);process.exitCode=1})
