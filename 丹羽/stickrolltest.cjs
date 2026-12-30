// node stickrolltest.cjs [msedge] [HTML path] — no network or existing saves.
const assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const url=pathToFileURL(path.resolve(process.argv[3]||'.taptap/h5/index.html')).href

;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:844,height:390}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   window.requestAnimationFrame=()=>0
   document.addEventListener('pointermove',e=>window.latestPoint=[e.clientX,e.clientY],true)
  })
  await p.goto(url)
  await p.tap('#start')
  await p.evaluate(()=>{
   journal.eventsOn=false;r.render=()=>{};frame(last+16)
   speed=16;pos.y=26;tilt=0
  })
  const cdp=await p.context().newCDPSession(p)
  const send=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]})
  const roll=()=>p.evaluate(()=>aero.roll?Math.sign(aero.rollSide):0)
  const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)frame(last+1000/60);return body.rotation.z},n)
  const b=await p.locator('#flightStick').boundingBox()
  let center={x:b.x+b.width/2,y:b.y+b.height/2}
  const down=()=>send('touchStart',center)
  async function arc(from,to,side=1){
   for(let i=from;i<=to;i++){
    const a=side*i*Math.PI/6-Math.PI/2
    const point={x:center.x+Math.cos(a)*46,y:center.y+Math.sin(a)*46}
    await send('touchMove',point)
    await p.waitForFunction(({x,y})=>window.latestPoint&&Math.hypot(latestPoint[0]-x,latestPoint[1]-y)<1,
      point,{polling:10,timeout:3000})
    await step(2)
   }
  }

  for(const [mode,side,end] of [['fixed',1,'touchEnd'],['dynamic',-1,'touchCancel']]){
   await p.evaluate(mode=>setStickMode(mode),mode)
   if(mode==='dynamic')center={x:266,y:168}
   // No accumulation across lift or cancellation.
   await down();await arc(0,6,side);await send(end)
   await down();await arc(6,12,side);await send(end)
   assert.equal(await roll(),0,mode+' two separate semicircles')
   await down();await arc(0,10,side)
   assert.equal(await roll(),0,mode+' incomplete circle')
   await arc(11,12,side);await send('touchEnd')
   assert.equal(await roll(),side,mode+' roll direction')
   const before=await p.evaluate(()=>yaw)
   assert((await step(24))*side<-2.5,mode+' bird did not invert')
   assert(await p.evaluate(()=>Math.abs(cam.rotation.z)<.15&&wings.every(w=>Math.abs(w.tip.rotation.y)>.7)),
     'chase camera must stay steady while the wrists fold')
   assert(Math.abs(await step(39))<.15,mode+' bird did not settle')
   assert.equal(await roll(),0)
   assert.equal(await p.evaluate(()=>yaw),before,mode+' roll must not steer')
  }

  // Deterministic samples also cover tiny motion, reversals, a pass through
  // the centre, fragmented input, and ineligible modes.
  await p.evaluate(()=>{
   let stamp=0
   function trace(angles,radius=1,dt=36){
    stick.arc=null
    for(const a of angles){
     const d=a===null?0:stick.radius*radius
     sampleStickArc({clientX:stick.cx+d*cos(a*PI/6),clientY:stick.cy+d*sin(a*PI/6),timeStamp:stamp+=dt})
     if(aero.roll)throw Error('unexpected roll at '+a+' in '+coast.mode)
    }
   }
   const full=Array.from({length:13},(_,i)=>i)
   trace(full,.26)
   trace([0,1,2,3,4,5,6,5,4,3,2,1,0])
   trace([0,1,2,3,4,5,6,null,7,8,9,10,11,12])
   trace([0,1,2,3,9,10,11,12,13,14])
   trace(full,1,290)
   for(const mode of ['approach','rest','leave','circle']){coast.mode=mode;trace(full)}
   coast.mode='free';shelf.mode=true;trace(full);shelf.mode=false
   pos.y=3;trace(full)
   pos.y=21;bank=-.3
  })
  await p.keyboard.press('z')
  assert.equal(await roll(),-1,'keyboard roll must still use the existing bank')
  await p.keyboard.press('v')
  await step(25)
  assert(await p.evaluate(()=>first&&Math.abs(cam.rotation.z)>2.7),'pilot view did not follow the roll')
  await p.emulateMedia({reducedMotion:'reduce'})
  await step(1)
  assert(await p.evaluate(()=>Math.abs(cam.rotation.z)<.15),'reduced motion did not keep the horizon stable')
  assert.deepEqual(errors,[])
  console.log('PASS fixed and dynamic stick, both roll directions, animation, lift, cancel, reversals, centre, timing, low altitude, coast, building and Z')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
