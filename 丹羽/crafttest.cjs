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
 const metrics=await p.evaluate(()=>{
 gainShells(500);journal.eventsOn=false
 for(const q of Object.keys(journal.cargo))journal.cargo[q]=4
 if(!makeTool('foundation')||makeTool('foundation'))throw Error('craft duplicate')
 drop();step(136)
 const foundation=count
 if(!makeTool('splitter'))throw Error('fan')
 circleIsland();step(128);drop();step(196)
 const fan=count-foundation
 chooseFriend('gull')
 makeTool('bell');drop();step(230)
 const bell=count-fan-foundation
 landOrFly();step(360)
 if(!assignWork('gull'))throw Error('send')
 chooseFriend('swift');const start=count
 step(1060)
 const work=count-start
 if(!makeTool('vaneWing'))throw Error('wing')
 saveSea()
 return [foundation,fan,bell,work,journal.stay?.kind,journal.cargo,journal.friend]
})
console.log(metrics)
assert.deepEqual(metrics.slice(0,5),[8,3,7,3,'gull'])
await p.reload();await start()
assert(await p.evaluate(()=>journal.stay.kind==='gull'&&journal.friend==='swift'&&level('vaneWing')===1))
await p.keyboard.press('e')
await p.click('[data-tab=tools]');await p.click('[data-pick=splitter]');await shot('工坊')
await p.click('[data-tab=friends]');await p.click('[data-pick=gull]');await p.click('#applyRow .trade')
assert(await p.evaluate(()=>!journal.stay&&journal.friend==='gull'))
console.log('Craft, split, foundation, bell, garrison, simultaneous worker and companion, recall OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
