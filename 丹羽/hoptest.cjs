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
 await p.evaluate(()=>{
 const a=impact(V(0,0,0),null,180)
 gainShells(300)
 pos.set(6,14,1);arrangeReefs(2);landOrFly();step(336);frame(last+15)
})
assert(await p.evaluate(()=>settled()&&Math.abs(pos.x-6)<.05))
// In the walking gait the toes on the supporting side have zero
// horizontal velocity. Measure mesh points after the full animation pass.
const walk=await p.evaluate(()=>{
 const a=pos.clone(),render=r.render;r.render=()=>{}
 keys.KeyW=true
 const points=[-1,1].map(side=>plantPoints.find(p=>p.side===side&&p.z<-.21).vertices[0])
 let lo=10,hi=0,slip=0,missed=0,turns=0,previous=0,hold=null
 for(let i=0;i<150;i++){
  frame(last+1000/60);feet.updateWorldMatrix(true,false)
  const lift=pos.y-groundSurface(pos.x,pos.z)
  lo=min(lo,lift);hi=max(hi,lift)
  const leg=stride.side
  const toe=V().fromBufferAttribute(sole,points[leg===1?0:1]).applyMatrix4(feet.matrixWorld)
  const gap=toe.y-groundSurface(toe.x,toe.z)
  if(gap<0||gap>.009)missed++
  if(leg===previous)slip=max(slip,metersTo(hold,toe))
  else turns++
  previous=leg;hold=toe
 }
 keys.KeyW=false;step(50);r.render=render
 return {lo,hi,slip,missed,turns,steps:stride.count,d:metersTo(a,pos),idle:settled()&&!stride.walking}
})
console.log('walk',walk)
assert(walk.lo>=.539&&walk.hi<.56&&walk.hi>.55&&walk.steps>=12&&walk.d>4.9&&walk.idle)
assert(walk.slip<1e-5&&walk.missed===0&&walk.turns>=12)
await shot('栖行')
// A quick press may finish between two animation frames. It should still move once.
const before=await p.evaluate(()=>stride.count)
await p.keyboard.press('ArrowDown')
await p.evaluate(()=>step(50))
assert.equal(await p.evaluate(()=>stride.count),before+1)
await p.keyboard.press('i')
await p.click('[data-pick=nest]')
await p.click('.lotScale')
// A slope, lake or inlet can occupy the default sector. Validate the refusal and ask for a clear site.
if(!await p.locator('#applyRow .trade').count()){
 const blocked=await p.evaluate(()=>checkSite(coast.reef,yard.slot,'nest').block)
 assert(blocked&&await p.locator('#applyRow button:disabled').textContent()===blocked)
 console.log('using alternate nest site',blocked)
 await p.click('.suggestLot')
}
await p.click('#applyRow .trade')
assert(await p.evaluate(()=>hasPlace(coast.reef,'nest')&&coast.reef.decor[0].anchor[2]===1.2))
await p.click('[data-slot="1"]');await p.click('[data-pick=lamp]')
const hit=await p.evaluate(()=>{
 const r=studio.surface.getBoundingClientRect()
 const v=V(9,landY(yard.display===null?coast.reef:coast.reef,9,-7),-7).project(studio.camera)
 return [r.x+r.width*(1+v.x)*.5,r.y+r.height*(1-v.y)*.5]
})
await p.mouse.click(...hit)
console.log(await p.evaluate(()=>[yard.anchor,$('packNote').textContent]))
assert(await p.evaluate(()=>yard.anchor&&yard.anchor[0]>.1))
await p.click('#applyRow .trade')
await shot('巢')
await p.click('#packReturn')
const data=await p.evaluate(()=>{step(240);saveSea();return [coast.boost,packPlaces(isles),coast.reef.decor.length]})
assert(data[0]===5&&data[2]===2)
await p.reload();await start()
assert.deepEqual(await p.evaluate(()=>packPlaces(isles)),data[1])
console.log('Touchdown at point, walking, nest, custom anchor, reading back OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
