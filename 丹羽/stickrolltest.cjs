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
    // Check the entire gesture, not just the heading once the roll has begun.
    // Returning to the original bearing cannot undo an S-shaped flight path.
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
   await p.evaluate(()=>{
    window.measuredFlight={yaw,tilt,origin:pos.clone(),distance:tripDistance,camera:cam.quaternion.clone(),
     forward:V(-sin(yaw)*cos(tilt),sin(tilt),-cos(yaw)*cos(tilt)),
     peak:{heading:0,camera:0,horizon:0,drift:0}}
   })
   await down()
   // A real thumb slides out from the centre before its first tangent.
   // Do not count this outward motion as a climb, dive or turn.
   const entry=side===1?-1.1:2.5
   for(const d of [10,19,29,35])await move(d*Math.cos(entry),d*Math.sin(entry),2)
   await arc(0,10,side,true)
   assert.equal(await roll(),0,mode+' incomplete circle')
   await arc(11,12,side,true)
   assert.equal(await roll(),side,mode+' roll direction')
   // Keep the thumb on the rim, including a little overshoot, until the
   // entire animation has finished. It must not become a steering command.
   const overshoot=(side===1?-1.1:2.5)+side*.22
   await move(46*Math.cos(overshoot),46*Math.sin(overshoot),3)
   assert((await step(21))*side<-2.5,mode+' bird did not invert')
   assert(await p.evaluate(()=>Math.abs(cam.rotation.z)<.15&&wings.every(w=>Math.abs(w.tip.rotation.y)>.7)),
     'camera must stay steady while the wrists fold')
   const ending=await step(57)
   const result=await p.evaluate(()=>{
    const m=window.measuredFlight
    window.measuredFlight=null
    return {...m.peak,final:Math.hypot(wrapAngle(yaw-m.yaw),tilt-m.tilt),yaw}
   })
   console.log(mode,'peak errors (rad, m)',result)
   assert(result.heading<.012&&result.final<1e-6,mode+' changed the original flight direction')
   assert(result.camera<.015&&result.horizon<.005,mode+' camera followed the gesture or roll')
   assert(result.drift<.1,mode+' left the original flight line')
   assert(Math.abs(ending)<.15,mode+' bird did not settle')
   assert.equal(await roll(),0)
   if(mode==='fixed')await move(0,0,3)
   else{await send('touchEnd');await down()}
   await move(47,0,30)
   assert(await p.evaluate(y=>yaw<y-.45,result.yaw),mode+' did not rearm ordinary steering')
   // Change course normally, then circle without lifting the thumb. Keep
   // the heading reached at that instant, not the one at pointerdown.
   await move(40,-15,20)
   await move(47,0,28)
   const entryDirection=await p.evaluate(()=>[yaw,tilt])
   await arc(4,15,1)
   assert.equal(await roll(),1,mode+' roll after steering')
   await step(56)
   assert.deepEqual(await p.evaluate(()=>[yaw,tilt]),entryDirection,mode+' rewound an intentional turn')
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
  console.log('PASS both sticks, trajectory, horizon in both views, thumb release and recenter, steering, roll direction, animation, cancel, reversals, timing, low altitude, coast, building and Z')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
