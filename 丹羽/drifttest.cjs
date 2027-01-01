// CPU frame-cost comparison. Offline browser, no accelerated real-phone FPS claims.
// Run with SEA_BASELINE=1 to measure the unmodified 4.0 standalone in the same profiles.
const {run}=require('./crossingtest.cjs'),fs=require('node:fs'),path=require('node:path')
const baseline=!!process.env.SEA_BASELINE
if(baseline){
 const f=path.resolve('测试记录/baseline-4.0.html')
 fs.mkdirSync(path.dirname(f),{recursive:true})
 fs.writeFileSync(f,require('node:child_process').execFileSync('git',['show','10f7910bf4110970e58213a90aba053ed38d2df5:海未平.html'],{maxBuffer:8000000,windowsHide:true}))
 process.env.SEA_PC_PATH=process.env.SEA_H5_PATH=f
}
run(async({p,touch,width,height,assert,out})=>{
 const info=await p.evaluate(base=>{
  journal.eventsOn=false;windHints.on=false
  const dt=1/60,all=[]
  const sample=()=>({draws:r.info.render.calls,geometries:r.info.memory.geometries,triangles:r.info.render.triangles,
   active:nearReefs.length,chunks:shelf.chunks.size,heap:performance.memory?.usedJSHeapSize})
  const burn=steps=>{for(let i=0;i<steps;i++)frame(last+dt*1000)}
  const run=(name,prep)=>{
   const tests=[]
   prep();burn(96)
   for(let pass=0;pass<3;pass++){
    prep()
    const ms=[],grouped=[]
    let unexpected=0,peak=0
    for(let k=0;k<540;k++){
     const start=performance.now()
     for(let j=0;j<10;j++){
      const t0=performance.now();burn(1)
      const cost=performance.now()-t0
      if(cost>=100)unexpected++
      ms.push(cost)
     }
     grouped.push((performance.now()-start)/10)
     if(k%90===0)peak=Math.max(peak,performance.memory?.usedJSHeapSize||0)
    }
    ms.sort((a,b)=>a-b);grouped.sort((a,b)=>a-b)
    tests.push({p95:ms[5129],p95Batch:grouped[512],peak:ms.at(-1),unexpected,peakHeap:peak})
   }
   realRender(scene,cam)
   all.push({name,tests,stats:sample()})
  }
  const fixed=(x,z,y,a)=>{
   freeCoast();terrainLift=0;yaw=a;tilt=0;speed=17
   pos.set(shelf.root.position.x+x,y,shelf.root.position.z+z)
   if(!base)seaMoment.nextScan=0
  }
  run('open',()=>fixed(697,205,22,0))
  fixed(0,-330,9,0)
  const island=impact(V(shelf.root.position.x,0,shelf.root.position.z-348))
  advance(65)
  run('coast',()=>{
   fixed(0,-328,8,0);circleIsland(island)
  })
  freeCoast()
  const old=impact(V(shelf.root.position.x+788,0,shelf.root.position.z+266),null,1000)
  advance(43)
  run('1000',()=>{
   fixed(788,438,14,0);circleIsland(old)
  })
  const legs=[]
  fixed(0,145,17,0);speed=36
  for(let i=0;i<20;i++){
   if(i%2===1)yaw=Math.PI
   else yaw=0
   advance(1200,.05);realRender(scene,cam)
   legs.push({...sample(),distance:Math.floor(tripDistance)})
  }
  return {edition:document.querySelector('[name=application-version]')?.content,all,legs}
 },baseline)
 const record=path.join(out,'profile-'+width+'.json')
 fs.writeFileSync(record,JSON.stringify({width,height,touch,...info},null,2))
 console.log(info.edition,width,'3 x 90 s simulation, p95 ms',info.all.map(a=>[a.name,a.tests.map(r=>Math.round(r.p95Batch*100)/100),a.tests.map(r=>r.unexpected)]),'20 min',info.legs.map(r=>r.geometries))
 assert.ok(info.legs.at(-1).geometries<=info.legs[1].geometries+8)
 assert.ok(info.legs.every(v=>v.chunks<32))
}).catch(e=>{console.error(e);process.exitCode=1})
