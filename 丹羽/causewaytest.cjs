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
 const info=await p.evaluate(()=>{
 const a=impact(V(0,0,0),null,8),b=impact(V(0,0,-120),null,8)
 a.name='西滩';b.name='远山'
 pos.set(0,10,7);arrangeReefs(0);speed=3.55
 toggleShaping()
 keys.Space=true;step(29*60);keys.Space=false;step(180)
 const low=min(...Array.from({length:121},(_,i)=>Math.max(shoalFloor(0,-i),...isles.map(r=>landY(r,0,-i)))))
 const packed=readVoyage(voyageText())
 if(!packed)throw Error('could not round trip')
 if(readVoyage(JSON.stringify({...packed,shoals:[[9999,0,0,1]]})))throw Error('accepted invalid land')
 saveSea()
 return [shelf.edits.length,count,isles.length,shelf.chunks.size,low,packed.names]
})
console.log(info)
assert(info[0]>20&&info[1]>35&&info[2]===2&&info[3]>=8&&info[4]>.7)
await p.evaluate(()=>{keys.Space=false;toggleShaping();pos.set(32,36,-26);yaw=.69;tilt=-.56;document.body.classList.add('hide')})
await shot('双岛')
await p.reload();await start()
const after=await p.evaluate(()=>[shelf.edits.length,count,isles.length,min(...Array.from({length:121},(_,i)=>Math.max(shoalFloor(0,-i),...isles.map(r=>landY(r,0,-i))))),chartNames()])
console.log(after)
assert.deepEqual(after.slice(0,3),info.slice(0,3))
assert(after[3]>.7)
assert.deepEqual(after[4],info[5])
await p.evaluate(()=>{openMap();fitChart(true)})
await shot('堤岸海图')
console.log('Direct throws, joined islands, height field, names, save restore OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
