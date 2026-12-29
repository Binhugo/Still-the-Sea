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
 const a=impact(V(0,0,0),null,340)
 a.name='棠梨汀'
 a.decor=['lamp','tablet','deck','cabinet','nest'].map((key,slot)=>({key,slot,turn:1}))
 rebuildLand(a,a.n);arrangeReefs(3);animatePlaces(.033)
 const ray=new T.Raycaster(),errors=[]
 for(const m of a.ridges){
  for(let j=0;j<12;j++){
   const x=m.x+m.w*.44*sin(j),z=m.z+m.w*.44*cos(j)
   ray.set(V(x,40,z),V(0,-1,0))
   const hits=ray.intersectObject(a.mesh,false)
   if(!hits.some(hit=>Math.abs(hit.point.y-groundSurface(x,z))<.03))errors.push([x,z,groundSurface(x,z),hits[0]?.point.y])
  }
 }
 const water=!safeFoot(a.pool.x,a.pool.z)
 const tile=a.lots.find(l=>l.key==='tablet')
 const stamp=tile.script.userData.value
 a.name='飞来峰';animatePlaces(1/30)
 const changed=tile.script.userData.value
 saveSea()
 pos.set(-35,46,-67);yaw=-2.72;tilt=-.54
 document.body.classList.add('hide')
 return [errors.slice(0,3),water,stamp,changed,residents.length,a.stream.length]
})
console.log(metrics)
assert.deepEqual(metrics,[[],true,'棠梨汀','飞来峰',4,46])
await shot('飞来峰')
await p.reload();await start()
assert(await p.evaluate(()=>goal.name==='飞来峰'&&goal.ridges.length===3&&goal.decor.length===5&&goal.lots[1].script.userData.value==='飞来峰'))
console.log('Peaks matched mesh rays, lake, shore birds, stele, restoration OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
