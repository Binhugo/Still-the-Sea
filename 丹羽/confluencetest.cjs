const {run}=require('./crossingtest.cjs'),{rigBay}=require('./inlettest.cjs')
const path=require('node:path'),fs=require('node:fs')
run(async({p,assert,width,out,open})=>{
 const reset=async()=>{await p.evaluate(()=>{maySave=false;localStorage.clear()});await open()}
 async function pic(name){
  await p.waitForTimeout(140)
  await p.screenshot({path:path.join(out,name+'-'+width+'.jpg'),quality:93})
 }
 const rail=await p.evaluate(()=>{
  document.body.classList.add('hide')
  rig.visible=false
  ocean.clock=145;pos.set(-21,7,-346);seaMoment.nextScan=0;findWater()
  const q=seaMoment.near,x=q.x+q.arch.x,z=q.z+q.arch.z,base=yaw
  const alpha=reflectedRail();silver.flush()
  cam.position.set(x-2,7,z+8);cam.lookAt(x,1.54,z);realRender(scene,cam)
  ocean.clock=110;const missed=reflectedRail()
  ocean.clock=147;journal.eventsOn=false;const quiet=reflectedRail()
  journal.eventsOn=true;smallFold.visible=true;const busy=reflectedRail();smallFold.visible=false
  return [alpha,missed,quiet,busy,yaw-base,count]
 })
 console.log(width,'rail',rail)
 assert(rail[0]>.65&&rail.slice(1).every(v=>v===0))
 await pic('reflection')
 const fisher=await p.evaluate(()=>{
  const q=seaPatch(0,-1)
  pos.set(q.x,6,q.z);seaMoment.nextScan=0;findWater()
  const k=seaMoment.near,o=k.oldNest
  if(!o)return {error:'missing old nest'}
  pos.set(k.x+o.x+7,4.4,k.z+o.z+11)
  showFisher(.04)
  cam.position.copy(pos);cam.lookAt(k.x+o.x,2.4,k.z+o.z);realRender(scene,cam)
  let flew=false,clear=1e4
  for(let j=0;j<220;j++){
   t+=.04;showFisher(.04)
   if(riverBird.route&&riverBird.age>3){
    flew=true
    const p=riverBird.actor.bird.position
    clear=min(clear,p.y-max(groundSurface(p.x,p.z),swell(p.x,p.z)))
   }
  }
  journal.eventsOn=false;showFisher(.04)
  return {flew,clear,off:!riverBird.actor.bird.visible,friend:journal.friend}
 })
 console.log(width,'fisher',fisher)
 assert(fisher.flew&&fisher.clear>.24&&fisher.off&&!fisher.friend)
 await pic('old-nest')
 await reset()
 const watchers=await p.evaluate(()=>{
  const near=impact(V(-21,0,-18),null,21),far=impact(V(21,0,-18),null,22)
  for(const r of [near,far]){r.decor=[{slot:2,turn:0,key:'nest'}];rebuildLand(r,r.n);r.mesh.scale.setScalar(1)}
  journal.stay={kind:'gull',age:0,id:0};journal.bonds.gull=true
  pos.set(0,12,-3);arrangeReefs(1);keepWatch(.04);wakingShore(.04)
  const chairs=()=>residents.filter(u=>u.bird.visible).map(u=>u.seat).sort()
  const before=chairs()
  const tick=()=>{journal.stay.age=13988;keepWatch(.05);for(let j=0;j<100;j++)advanceStones(.04)}
  tick();const local=near.n
  pos.z=451;arrangeReefs(1);wakingShore(.04)
  const away=chairs()
  tick();const distant=near.n
  pos.z=-2;arrangeReefs(1);keepWatch(.04);wakingShore(.04)
  const after=chairs()
  return {before,after,away,worker:worker.visible,local,distant,other:far.n}
 })
 console.log(width,'watchers',watchers)
 assert.deepEqual(watchers.before,watchers.after)
 assert(watchers.worker&&new Set(watchers.before).size===4&&watchers.away.length===0)
 assert.deepEqual([watchers.local,watchers.distant,watchers.other],[24,27,22])
 await reset()
 await p.evaluate(rigBay,{})
 const held=await p.evaluate(()=>{
  const r=isles[0],before=count
  journal.bonds.gull=true;journal.stay={kind:'gull',age:13990,id:0}
  keepWatch(.02)
  const local=falls.length
  pos.z+=365;arrangeReefs(1);keepWatch(54)
  const far=count
  const age=journal.stay.age
  pos.z-=365;arrangeReefs(1);flowingWater(.05)
  return {before,far,age,local,marks:ocean.marks.length,pass:readBay().fish}
 })
 assert(held.far===held.before&&!held.local&&held.age<14000&&held.pass)
 console.log(width,'channel protected',held)
 await reset()
 const sighting=async(type)=>{
  const v=await p.evaluate(()=>{
   pos.set(0,7,-695);yaw=0;tilt=-.11;seaMoment.nextScan=0;findWater();updateCamera(.4)
   const a=newPassage(-7,-754,0)
   for(let j=0;j<182;j++){t+=.04;trackPassage(.04)}
   const data=voyageText()
   if(!readVoyage(data))throw Error('whale save failed')
   return JSON.parse(data)
  })
  assert(v.ocean.herd.met>0)
  fs.writeFileSync(path.join(out,type+'-'+width+'.json'),JSON.stringify(v))
  return v
 }
 const quiet=await sighting('no-stones')
 assert(!quiet.reefs.length&&!quiet.ocean.bays.length)
 const lane=await p.evaluate(()=>{
  const a=family.pod,z=a.root.position.z-69
  const blocked=impact(V(a.root.position.x,0,z),null,24)
  let maxStep=0,minGap=1e5,maxTurn=0,maxDive=0,visible=0
  const list=[]
  for(let i=0;i<530;i++){
   const p=a.root.position,prior=p.clone()
   t+=.05;trackPassage(.05)
   maxStep=max(maxStep,metersTo(prior,p));maxTurn=max(maxTurn,Math.abs(a.dir));maxDive=max(maxDive,a.dive)
   if(a.dive<.48){minGap=min(minGap,metersTo(blocked,p)-reefRadius(blocked));visible++}
   if(i%12===0)list.push([i,p.x,p.z,a.dive,a.dir])
  }
  return {maxStep,minGap,maxTurn,maxDive,visible,list,alive:a===family.pod}
 })
 fs.writeFileSync(path.join(out,'diversion-'+width+'.json'),JSON.stringify(lane))
 delete lane.list
 console.log(width,'diversion',lane)
 assert(lane.maxStep<.211&&lane.minGap>20&&lane.maxTurn>.45&&lane.alive&&lane.visible>310)
 await reset()
 await p.evaluate(rigBay,{seal:true})
 const closed=await sighting('past-cove')
 assert(closed.ocean.bays.some(b=>b.open===0)&&closed.reefs.length)
})
