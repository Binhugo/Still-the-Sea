const {run}=require('./crossingtest.cjs')
run(async({width,p,snap,assert,open,touch})=>{
 // Float straight out from a new game. No stone, bird, route or wind input.
 const enter=await p.evaluate(()=>{
  for(let i=0;i<300&&!coastGull.flight;i++)advance(1)
  if(!coastGull.flight)return null
  advance(39)
  return [yaw,tilt,coastGull.flight.age,count,coastGull.actor.bird.visible,
   $('firstWind').hidden?'':$('windNote').textContent]
 })
 assert.ok(enter&&enter[0]===0&&enter[1]===0&&enter[2]>1&&enter[3]===0&&enter[4],'new flight')
 assert.ok(enter[5].includes(touch?'滑翔':'Shift'),enter[5])
 await snap('paper-gull')
 const wind=await p.evaluate(()=>{
  const points=[]
  for(let i=0;i<90;i++){
   const f=coastGull.flight
   if(!f)break
   if(f.age>1.86){
    const turn=wrapAngle(f.heading-yaw)
    keys.ArrowLeft=turn>.029;keys.ArrowRight=turn<-.029
    keys.ShiftLeft=true
   }
   advance(1)
   const q=coastGull.actor.bird.position
   cam.updateMatrixWorld()
   const v=q.clone().project(cam)
   points.push([Math.abs(v.x)<.92&&Math.abs(v.y)<.82&&v.z<1,
    q.y-clearance(q.x,q.z),Math.abs(wrapAngle(f.heading-crossHeading(f.x,f.z)))])
  }
  return [points.filter(v=>v[0]).length,Math.min(...points.map(v=>v[1])),
   points.slice(-30).filter(v=>v[2]<.19).length,ocean.flights[0],reedWind.gain,count]
 })
 console.log('gliding behind gull',width,wind)
 assert.ok(wind[0]>54&&wind[1]>1.3&&wind[2]>=26&&wind[3]&&wind[4]>.88&&!wind[5])
 await snap('paper-slipstream')
 const left=await p.evaluate(()=>{
  keys.ArrowLeft=keys.ArrowRight=keys.ShiftLeft=false
  const before=yaw
  advance(72)
  return [yaw===before,coastGull.flight===null,!coastGull.actor.bird.visible]
 })
 assert.deepEqual(left,[true,true,true])
 await p.evaluate(()=>localStorage.clear())
 await open()
 assert.ok(await p.evaluate(()=>{
  journal.eventsOn=false
  advance(395)
  return !coastGull.flight&&!coastGull.actor&&yaw===0&&tilt===0&&!ocean.flights[0]
 }))
}).catch(e=>{console.error(e);process.exitCode=1})
