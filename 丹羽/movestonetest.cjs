const {run}=require('./crossingtest.cjs')
const fs=require('node:fs'),path=require('node:path')
run(async({p,snap,assert,width,open,touch,out})=>{
 const setup=()=>p.evaluate(()=>{
  journal.eventsOn=false
  window.atBar=(x=0,z=9)=>{
   freeCoast()
   pos.set(x,8,z-348);yaw=0;tilt=-.30;terrainLift=0
   ocean.clock=0;seaMoment.nextScan=0;advance(5)
  }
  window.audit=()=>{
   const v=readVoyage(localStorage.getItem(saveKey))
   return {count,reefs:v.reefs.map(r=>r[2]),marks:v.ocean.marks.map(a=>a[3]),shelf:v.shoals.map(a=>a[3]),
    throws:journal.throws,homes:hearth.home,goal:shoreIndex(goal),shells:journal.shells}
  }
  atBar()
 })
 const hold=()=>touch?p.locator('#liftStone').tap():p.keyboard.press('y')
 const back=()=>touch?p.locator('#returnStone').tap():p.keyboard.press('o')
 await setup()
 const a=await p.evaluate(()=>{
  for(let i=0;i<3;i++)pave(V(0,0,-348),1)
  advance(5)
  return audit()
 })
 console.log('before',width,a)
 assert.deepEqual(a.reefs,[3])
 assert.deepEqual(a.shelf,[3])
 assert.deepEqual(a.marks,[3])
 await snap('lift')
 await hold()
 assert.ok(await p.evaluate(()=>!!seaMoment.move))
 await p.evaluate(()=>{advance(15);saveSea();window.dispatchEvent(new Event('pagehide'))})
 await back()
 assert.deepEqual(await p.evaluate(()=>audit()),a)
 await p.evaluate(()=>advance(10))
 await hold()
 await p.evaluate(()=>{saveSea()})
 await open();await setup()
 assert.deepEqual(await p.evaluate(()=>audit()),a)
 await p.evaluate(()=>advance(10))
 await hold()
 await p.evaluate(()=>{
  advance(12);ocean.clock=120;pos.set(14,9,-331);tilt=yaw=0;shelf.range=17
  coastHud();drawSounding()
 })
 await snap('place')
 await hold()
 const b=await p.evaluate(()=>{advance(3);return audit()})
 console.log('moved',width,b)
 assert.deepEqual(b,{...a,shelf:[2,1],marks:[2,1]})
 assert.ok(await p.evaluate(()=>!seaMoment.move&&shoalFloor(14,-348)>1.4&&shoalFloor(7,-348)<.1))
 await p.evaluate(()=>{pos.set(0,12,-320);yaw=0;tilt=-.38;advance(10)})
 await snap('split')
 await open();await setup()
 assert.deepEqual(await p.evaluate(()=>audit()),b)
 const c=await p.evaluate(()=>{
  const origin=V(0,0,-348)
  const m=ocean.marks[0]
  hearth.home=0
  const homeGuard=stoneGuard(m)
  hearth.home=-1
  liftOrPlace();advance(9)
  finishMove(V(52,0,-348))
  return [homeGuard,audit()]
 })
 console.log('apart',width,c)
 assert.ok(c[0])
 assert.deepEqual(c[1].reefs,[2,1])
 const d=await p.evaluate(()=>{
  const detached=isles[1]
  const other=impact(V(112,0,-348),null,9)
  other.name='迟归';hearth.home=2
  saveSea();atBar(52)
  advance(10);liftOrPlace();advance(9)
  finishMove(V(0,0,-348))
  const ag=audit()
  return [ag,shoreIndex(namedHome()),namedHome()?.name,isles.includes(detached),ocean.marks]
 })
 console.log('merged',width,d)
 assert.deepEqual(d[0].reefs,[3,9])
 assert.deepEqual(d.slice(1,4),[1,'迟归',false])
 const failed=await p.evaluate(()=>{
  atBar();advance(10);liftOrPlace();advance(10)
  const s=localStorage.getItem(saveKey)
  const old=Storage.prototype.setItem
  try{
   Storage.prototype.setItem=()=>{throw new Error('storage failure')}
   finishMove(V(-12,0,-348))
  }finally{Storage.prototype.setItem=old}
  return [s===localStorage.getItem(saveKey),!!seaMoment.move,maySave,count,ocean.marks.length]
 })
 assert.deepEqual(failed.slice(0,4),[true,false,false,12])
 const raw=await p.evaluate(()=>localStorage.getItem(saveKey))
 fs.writeFileSync(path.join(out,'moved-'+width+'.json'),raw)
 await open()
 const clean=await p.evaluate(()=>[count,isles.length,hearth.home,namedHome().name])
 assert.deepEqual(clean,[12,2,1,'迟归'])
 console.log(width,'ok',clean)
}).catch(e=>{console.error(e);process.exitCode=1})
