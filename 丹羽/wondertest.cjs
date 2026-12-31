const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720},offline:true}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,180))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 p.setDefaultTimeout(7000)
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
 await p.goto(url)
 const start=async()=>p.evaluate(()=>{manual=true;play();frame(last+15);document.body.classList.add('locked')
 window.step=(n,dt=1/60)=>{for(let i=0;i<n;i++){t+=dt;fly(dt);encounterFrame(dt);animateCompanion(dt);animatePlaces(dt);updateCamera(dt);rig.rotation.y=yaw}}
 })
 const shot=async name=>{await p.evaluate(()=>frame(last+16));await p.waitForTimeout(220);fs.mkdirSync('测试记录/新版',{recursive:true});await p.screenshot({path:'测试记录/新版/'+name+'.jpg',quality:92})}
 await start()
 for(const k of ['flotilla','geese','city','relic','cyclone','drift','meteor','glass','ticket']){
 const found=await p.evaluate(id=>{
  retireEvent();eraseWonder()
  pos.set(0,7,0);yaw=0;speed=16;tilt=0;terrainLift=0
  if(!findWonder(id))throw Error('creation failure '+id)
  for(let i=0;i<120;i++)encounterFrame(1/60)
  updateCamera(1)
  document.body.classList.add('hide')
  return wonder.kind
 },k)
 assert.equal(k,found)
 if(['city','geese','flotilla','relic'].includes(k))await shot(k)
 const n=await p.evaluate(id=>{
  step(1010)
  return journal.found[id]
 },k)
 console.log(k,n)
 assert.equal(n,1)
}
await p.evaluate(()=>{openPack('records')})
await p.click('[data-pick=drift]')
assert(await p.evaluate(()=>journal.cargo['松枝']===4&&$('itemName').textContent==='流木'))
await p.reload();await start()
assert(await p.evaluate(()=>Object.values(journal.found).every(x=>x===1)))
console.log('All nine encounters, inventory and resume OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
