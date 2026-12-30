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
   document.addEventListener('pointerdown',()=>window.latestPoint=null,true)
   document.addEventListener('pointermove',e=>window.latestPoint=[e.clientX,e.clientY],true)
  })
  await p.goto(url)
  await p.tap('#start')
  await p.evaluate(()=>{
   journal.eventsOn=false;Math.random=seeded(173);r.render=()=>{};frame(last+16)
   speed=16;pos.y=26;tilt=0
  })
  const cdp=await p.context().newCDPSession(p)
  const send=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]})
  const roll=()=>p.evaluate(()=>aero.roll?Math.sign(aero.rollSide):0)
  const step=n=>p.evaluate(n=>{
   for(let i=0;i<n;i++){
    frame(last+1000/60)
    // After the first part of the circle, check every frame. Returning
    // to the final bearing cannot undo an S-shaped flight path.
    const m=window.measuredFlight
    if(!m)continue
    const distance=tripDistance-m.distance
    const expected=m.origin.clone().addScaledVector(m.forward,distance)
    const turn=Math.abs(wrapAngle(yaw-m.yaw)),pitch=Math.abs(tilt-m.tilt)
    m.peak.heading=Math.max(m.peak.heading,turn,pitch)
    m.peak.camera=Math.max(m.peak.camera,cam.quaternion.angleTo(m.camera))
    m.peak.drift=Math.max(m.peak.drift,pos.distanceTo(expected))
    m.peak.horizon=Math.max(m.peak.horizon,Math.abs(cam.rotation.z))
   }
   return body.rotation.z
  },n)
  const b=await p.locator('#flightStick').boundingBox()
  let center={x:b.x+b.width/2,y:b.y+b.height/2}
  const down=()=>send('touchStart',center)
  async function move(dx,dy,n){
   const point={x:center.x+dx,y:center.y+dy}
   await send('touchMove',point)
   await p.waitForFunction(({x,y})=>window.latestPoint&&Math.hypot(latestPoint[0]-x,latestPoint[1]-y)<1,
     point,{polling:10,timeout:3000})
   await step(n)
  }
  const direction=()=>p.evaluate(()=>[yaw,tilt])
  async function steerNow(dx,label){
   const [before]=await direction()
   await move(dx,0,1)
   const [first]=await direction()
   const sign=Math.sign(dx)
   assert((before-first)*sign>.02,label+' had a dead first frame')
   await step(14)
   const [held]=await direction()
   assert((first-held)*sign>.34,label+' stopped turning under a held thumb')
  }
  async function arc(from,to,side,irregular=false){
   // Vary radius, angular speed, starting quadrant and sample intervals so
   // ordinary stick input cannot cancel itself through perfect symmetry.
   const degrees=[0,24,53,81,117,140,169,198,229,262,289,320,360]
   const holds=[1,3,3,2,4,3,2,2,4,2,1,3,1]
   for(let i=from;i<=to;i++){
    const a=irregular?side*degrees[i]*Math.PI/180+(side===1?-1.1:2.5):side*i*Math.PI/6-Math.PI/2
    const radius=irregular?43+8*Math.sin(a+.3):46
    await move(Math.cos(a)*radius,Math.sin(a)*radius,irregular&&side>0?holds[i]:2)
   }
  }

  for(const [mode,side,end] of [['fixed',1,'touchEnd'],['dynamic',-1,'touchCancel']]){
   await p.evaluate(mode=>setStickMode(mode),mode)
   if(mode==='dynamic')center={x:266,y:168}
   // No recognition delay on ordinary straight pushes or reversals.
   await down()
   await steerNow(47,mode+' straight push')
   // Gradual diagonal corrections and a quick change of axis must never
   // get swallowed by the start of a possible circle.
   for(const deg of [16,31,48,65,90]){
    const angle=deg*Math.PI/180
    const [,before]=await direction()
    await move(47*Math.cos(angle),-47*Math.sin(angle),1)
    const [,after]=await direction()
    assert(after>before+.002,mode+' late response during course correction at '+deg)
    await step(11)
   }
   await steerNow(-47,mode+' reversal')
   await send('touchEnd')
   // No accumulation across lift or cancellation.
   await down();await arc(0,6,side);await send(end)
   await down();await arc(6,12,side);await send(end)
   assert.equal(await roll(),0,mode+' two separate semicircles')
   if(mode==='dynamic')await p.keyboard.press('v')
   await p.evaluate(side=>{
    yaw=side*.82;tilt=side*.08;speed=side>0?16:28;pos.y=30
   },side)
   await step(95) // Let the previous turn and camera spring settle.
   assert.equal(await p.evaluate(()=>first),mode==='dynamic')
   const initial=await direction()
   await down()
   const entry=side===1?-1.1:2.5
   for(const d of [10,19,29,35])await move(d*Math.cos(entry),d*Math.sin(entry),2)
   await arc(0,4,side,true)
   // The first outward push is allowed to steer immediately. Once the
   // curve becomes clear, the remaining samples must not steer the bird.
   const [bearing,pitch]=await direction()
   const onset=Math.hypot(bearing-initial[0],pitch-initial[1])
   assert(onset<.27,mode+' too much steering at the start of the circle: '+onset)
   await p.evaluate(()=>{
    window.measuredFlight={yaw,tilt,origin:pos.clone(),distance:tripDistance,camera:cam.quaternion.clone(),
     forward:V(-sin(yaw)*cos(tilt),sin(tilt),-cos(yaw)*cos(tilt)),
     peak:{heading:0,camera:0,horizon:0,drift:0}}
   })
   await arc(5,10,side,true)
   assert.equal(await roll(),0,mode+' incomplete circle')
   await arc(11,12,side,true)
   assert.equal(await roll(),side,mode+' roll direction')
   // Drift farther around the rim during the roll. The resting point
   // must be the last finger location, not the point that triggered it.
   const overshoot=entry+side*.54
   const x=46*Math.cos(overshoot),y=46*Math.sin(overshoot)
   await move(x,y,3)
   assert((await step(21))*side<-2.5,mode+' bird did not invert')
   assert(await p.evaluate(()=>Math.abs(cam.rotation.z)<.15&&wings.every(w=>Math.abs(w.tip.rotation.y)>.7)),
     'camera must stay steady while the wrists fold')
   const ending=await step(57)
   assert.equal(await roll(),0)
   await move(x+1.5,y,4)
   await move(x,y-2,5)
   await step(12)
   const result=await p.evaluate(()=>{
    const m=window.measuredFlight
    window.measuredFlight=null
    return {...m.peak,final:Math.hypot(wrapAngle(yaw-m.yaw),tilt-m.tilt),yaw}
   })
   console.log(mode,'initial movement and peak errors after recognition (rad, m)',{onset,...result})
   assert(result.heading<.012&&result.final<1e-6,mode+' steered during or after the roll')
   // Normal bank can still ease out at the beginning of the measured window.
   assert(result.camera<.15&&result.horizon<.13,mode+' camera followed the gesture or roll')
   assert(result.drift<.1,mode+' left the flight line after recognition')
   assert(Math.abs(ending)<.15,mode+' bird did not settle')
   assert.equal(await roll(),0)
   // No lift and no centre crossing. A new movement at the edge should
   // immediately resume steering in the stick's current radial direction.
   const still=await direction()
   for(const d of [1,2,3])await move(x+side*d,y,1)
   assert.deepEqual(await direction(),still,mode+' tiny movement turned before threshold')
   await move(x+side*5,y,1)
   const [sliding]=await direction()
   assert((still[0]-sliding)*side>.01,mode+' gradual slide failed to wake the stick')
   await steerNow(side*47,mode+' slide after roll')
   await send('touchEnd')
   await down()
   await steerNow(47,mode+' new contact')
   // Change course normally, then circle without lifting the thumb.
   await move(40,-15,20)
   await move(47,0,28)
   const entryDirection=await p.evaluate(()=>[yaw,tilt])
   await arc(3,15,1)
   assert.equal(await roll(),1,mode+' roll after steering')
   const rolling=await direction()
   assert(Math.hypot(rolling[0]-entryDirection[0],rolling[1]-entryDirection[1])<.27,mode+' rewound an intentional turn')
   await step(56)
   assert.deepEqual(await direction(),rolling,mode+' lost the heading during the second roll')
   await send('touchEnd')
   await down()
   await steerNow(-47,mode+' lift and push after roll')
   await send('touchEnd')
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
  assert(await p.evaluate(()=>first),'expected first-person view before keyboard roll')
  await step(25)
  assert(await p.evaluate(()=>first&&Math.abs(cam.rotation.z)<.15),'pilot view rolled with the bird')
  await p.emulateMedia({reducedMotion:'reduce'})
  await step(1)
  assert(await p.evaluate(()=>Math.abs(cam.rotation.z)<.15),'reduced motion did not keep the horizon stable')
  assert.deepEqual(errors,[])
  console.log('PASS both sticks, immediate steering, stable roll, jitter, slide without lifting, re-press, horizon, animation, cancel, reversals, timing, low altitude, coast, building and Z')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
