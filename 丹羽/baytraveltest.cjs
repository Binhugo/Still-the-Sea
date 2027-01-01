const {run}=require('./crossingtest.cjs'),{rigBay}=require('./inlettest.cjs')
const path=require('node:path'),fs=require('node:fs')
run(async({p,width,assert,out,open})=>{
 const a=await p.evaluate(rigBay,{seal:true})
 assert(a.rows)
 const report=await p.evaluate(()=>{
  const base=shelf.root.position
  const b=ocean.bays[0],steps=[],durations=[]
  let prior={x:pos.x,z:pos.z}
  const cross=(x,z)=>{
   const next={x,z}
   tripDistance+=metersTo(prior,next);prior=next
   pos.set(x+base.x,11,z+base.z)
   recenterSea()
   seaMoment.nextScan=0;estuary.scan=0
   const begin=performance.now()
   t+=.12;findWater();arrangeReefs(.54)
   for(let j=0;j<15;j++)flowingWater(.02)
   drawInlets(.05);animateRushes(.05)
   durations.push(performance.now()-begin)
  }
  for(let pass=0;pass<8;pass++){
   for(let i=0;i<30;i++)cross(0,-378+(i%2?106:94))
   if(b.returns!==pass)throw Error('jitter gave a return')
   cross(420,-355);cross(1904,-690);cross(3533,-1952)
   const shift=[base.x,base.z]
   cross(2700,196);cross(200,441);cross(-64,-243);cross(0,-362)
   if(b.returns!==pass+1)throw Error('return was lost '+JSON.stringify({pass,b,watch:estuary.watch.get(b.x+','+b.z),travel:tripDistance}))
   const old=b.nest
   const loc=estuary.rings.find(c=>c.bay===b)
   realRender(scene,cam)
   steps.push({shift,back:[base.x,base.z],nest:[...old],d:Math.hypot(loc.bay.x-b.x,loc.bay.z-b.z),
    count,open:loc.flow.open,tiles:estuary.tiles.size,actors:bayActors.size,geometry:r.info.memory.geometries})
  }
  const anchor=JSON.stringify(b),frozen=seaTime()
  paused=true;advance(133,.075)
  const stationary=anchor===JSON.stringify(b)&&frozen===seaTime()
  paused=false
  const high=performance.now(),timing=[]
  for(let i=0;i<4800;i++){
   const begin=performance.now()
   t+=.05;tickSea(.05);findWater();flowingWater(.05);drawInlets(.05);animateRushes(.05)
   timing.push(performance.now()-begin)
  }
  timing.sort((a,b)=>a-b)
  saveSea()
  return {steps,stationary,returns:b.returns,peakCrossing:Math.max(...durations),count:ocean.bays.length,
   maxFrame:timing.at(-1),p95:timing[Math.floor(timing.length*.95)],stalls:timing.filter(n=>n>100).length,time:performance.now()-high,
   valid:!!readVoyage(voyageText())}
 })
 fs.writeFileSync(path.join(out,'bay-travel-'+width+'.json'),JSON.stringify(report,null,2))
 const {steps,...summary}=report
 console.log(width,summary,steps.at(-1))
 assert(report.valid&&report.stationary&&report.returns===8&&report.count===1)
 for(const s of steps){
  assert(s.shift[0]!==0&&s.shift[1]!==0);assert.equal(s.open,0);assert.equal(s.count,14)
  assert.deepEqual(s.nest,steps[0].nest)
  assert(!s.d&&s.tiles<=12&&s.actors<=4)
 }
 assert(steps.at(-1).geometry<=steps[1].geometry+4)
 await open()
 const check=await p.evaluate(()=>{
  advance(16);return {b:ocean.bays[0],total:count,cover:estuary.rings[0]?.flow.open}
 })
 assert.equal(check.total,14)
 assert.equal(check.b.returns,8);assert.equal(check.cover,0)
 assert.deepEqual(check.b.nest,steps[0].nest)
})
