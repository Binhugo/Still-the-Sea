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
 const result=await p.evaluate(()=>{
 const a=impact(V(0,0,-90),null,75);a.decor=[{key:'tower',slot:4,turn:0},{key:'mill',slot:6,turn:0}];rebuildLand(a,75)
 pos.set(0,1.65,0);speed=36
 let dy=0,ddy=0,dc=0,top=0,minGap=1e3,prev=0,camY=cam.position.y
 for(let i=0;i<433;i++){
  const y=pos.y;step(1)
  const delta=pos.y-y;dy=max(dy,Math.abs(delta));ddy=max(ddy,Math.abs(delta-prev))
  prev=delta;top=max(top,pos.y);minGap=min(minGap,pos.y-clearance(pos.x,pos.z))
  if(i>1)dc=max(dc,Math.abs(cam.position.y-camY))
  camY=cam.position.y
 }
 const end=pos.y
 pos.set(0,25,-340);speed=14;tilt=-.57;step(83)
 const dive=speed
 tilt=0;keys.ShiftLeft=true;step(90);const sail=aero.glide
 startRoll();frame(last+45);const roll=aero.roll
 return {dy,ddy,dc,top,minGap,end,dive,sail,roll}
})
console.log(result)
assert(result.top>13&&result.dy<.65&&result.dc<.8&&result.end<1.7&&result.minGap>1.48&&result.dive>18&&result.sail>.95&&result.roll>0)
await shot('乘风')
console.log('Tower, camera, dive, glide and roll OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
