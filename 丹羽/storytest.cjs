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
 const open=async()=>{await p.keyboard.press('m');await p.click('#logSwitch');await p.click('#leafSwitch')}
await open()
await p.locator('#leafList button').last().click()
assert(await p.locator('#lastChoice').isHidden())
await p.click('#foldMap')
await p.evaluate(()=>{
 manual=true;play()
 const land=impact(V(0,0,-14),null,80)
 land.name='栖汀';land.decor=[{slot:1,turn:0,key:'lamp'},{slot:2,turn:0,key:'nest'}]
 journal.found.city=1
 rebuildLand(land,land.n);arrangeReefs(2)
 landOrFly();step(400);saveSea()
})
await open()
await p.locator('#leafList button').nth(1).click();await shot('小履');assert((await p.locator('#leafArt svg').boundingBox()).height>170)
await p.locator('#leafList button').last().click()
await p.click('#endingFly');await p.click('#endingStay');await shot('灯下')
assert(await p.evaluate(()=>journal.ending==='stay'&&Object.values(journal.memories).every(Boolean)))
for(const [width,height] of [[375,667],[844,390],[620,480]]){
 await p.setViewportSize({width,height})
 assert(await p.evaluate(()=>{const a=$('leaves');return a.scrollWidth<=a.clientWidth+2&&$('chart').scrollWidth<=$('chart').clientWidth+2}))
 if(width===375)await shot('小屏尾声')
}
await p.reload();await start()
assert(await p.evaluate(()=>journal.ending==='stay'&&count===80&&goal.name==='栖汀'))
await open();await p.locator('#leafList button').last().click();await p.click('#endingFly')
await p.reload();await start()
assert(await p.evaluate(()=>journal.ending==='fly'&&count===80&&goal.decor.length===2))
console.log('Locked pages, six finds, both choices, mobile and replay OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
