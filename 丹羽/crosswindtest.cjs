const {run}=require('./crossingtest.cjs')
const path=require('node:path'),fs=require('node:fs')
run(async({p,snap,touch,width,assert,open,out})=>{
 const tests=await p.evaluate(()=>{
  journal.eventsOn=false
  window.sail=(angle)=>{
   const d=shelf.root.position
   pos.set(d.x+276,13,d.z-173);speed=18;tilt=terrainLift=aero.wind=aero.glide=reedWind.gain=0
   yaw=crossHeading(276,-173)+angle
   updraft=V(pos.x+180,0,pos.z)
   keys.ShiftLeft=true
   const before=tripDistance
   advance(91)
   return [tripDistance-before,reedWind.gain,ocean.flights[0],windHintMesh.visible,uniforms.windRead.value]
  }
  const bad=sail(Math.PI)
  const good=sail(0)
  return [bad,good]
 })
 console.log('wind',width,tests)
 assert.equal(tests[0][2],0)
 assert.ok(tests[1][0]>tests[0][0]+10&&tests[1][2]===1&&tests[1][3]&&tests[1][4]>.16)
 await snap('wind')
 await p.evaluate(()=>{if(!first)view();advance(9)})
 await snap('wind-pov')
 const firstWhale=await p.evaluate(()=>{
  keys.ShiftLeft=false
  if(first)view()
  journal.eventsOn=true;quietFor=65;wonderTime=65
  pos.set(0,15,-558);yaw=0;tilt=-.125;speed=16;family.probe=0
  advance(143)
  return [!!family.pod,ocean.herd.met,family.pod?.members.length,!!encounter,!!wonder,ocean.herd.place]
 })
 console.log('first',width,firstWhale)
 assert.deepEqual(firstWhale.slice(0,5),[true,1,2,false,false])
 await snap('family')
 await p.evaluate(()=>{
  const a=family.pod
  const x=a.root.position.x,z=a.root.position.z
  pos.set(x+24,23,z+17);yaw=.96;tilt=-.59;speed=5
  a.age=5.52;advance(4)
 })
 await snap('two-breaths')
 const before=await p.evaluate(()=>{
  saveSea()
  return [ocean.herd.met,ocean.flights[0],localStorage.getItem(saveKey)]
 })
 fs.writeFileSync(path.join(out,'wind-'+width+'.json'),before[2])
 await open()
 const after=await p.evaluate(()=>{
  advance(35)
  const state=[ocean.herd.met,ocean.flights[0],family.pod?.members.length]
  journal.eventsOn=false;advance(4);state.push(!family.pod)
  const h=JSON.stringify(ocean.herd)
  advance(138)
  state.push(h===JSON.stringify(ocean.herd))
  return state
 })
 assert.deepEqual(after,[1,1,2,true,true])
 console.log('individual retained',after)
}).catch(e=>{console.error(e);process.exitCode=1})
