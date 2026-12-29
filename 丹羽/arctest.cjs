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
 const study=await p.evaluate(()=>{
 const island=impact(V(0,0,0),null,144)
 const keysOnIsland=['tower','mill','plum','pier','nest','vane','cabinet','deck']
 island.decor=keysOnIsland.map((key,slot)=>({key,slot,turn:slot}))
 rebuildLand(island,island.n);arrangeReefs(5)
 const results={count:0,steps:0,breaches:0,longest:0,changes:0,arrival:0}
 for(const y of [7,12,34,64])for(let j=0;j<24;j++){
  const origin=V(0,y,0),v=V()
  yaw=-j*PI/12
  const {seconds,reef,point}=shotPlan(origin,v)
  if(reef!==island)throw Error('wrong coast')
  results.longest=max(results.longest,seconds)
  results.count++
  if(Math.abs(wrapAngle(Math.atan2(point.x,point.z)-yaw-PI))>.001)results.changes++
  for(let k=0;k<=100;k++){
   const time=seconds*k/100,p=origin.clone().addScaledVector(v,time)
   p.y-=7*time*time
   for(const lot of island.lots){
    if(Math.hypot(p.x-lot.x,p.z-lot.z)<lot.r&&p.y<lot.h)results.breaches++
   }
   results.steps++
   if(k===100)results.arrival=max(results.arrival,p.distanceTo(point))
  }
 }
 pos.set(0,62,0);yaw=0
 for(let i=0;i<8;i++){
  yaw=i*PI/4
  tossFrom(pos,1,island,'player')
 }
 for(let i=0;i<400&&falls.length;i++){t+=1/60;advanceStones(1/60)}
 results.stones=island.n
 results.sites=isles.length
 return results
})
console.log(JSON.stringify(study))
assert.equal(study.breaches,0)
assert(study.longest<5&&study.count===96&&study.arrival<.001&&study.changes>0)
assert(study.sites===1&&study.stones===152)
console.log('96 roof-safe arcs, 8 high-altitude hits on the same island OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
