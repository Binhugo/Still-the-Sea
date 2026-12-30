// node joysticktest.cjs [msedge] [HTML path]. Offline, fresh context, no account.
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const url=pathToFileURL(path.resolve(process.argv[3]||path.join(__dirname,'.taptap/h5/index.html'))).href

// Use Chromium's touch pipeline, including pointer capture and compatibility clicks.
// Sending one named point on touchEnd lifts just that finger.
async function fingers(page){
 const cdp=await page.context().newCDPSession(page), active=new Map()
 const dispatch=(type,touchPoints=[...active.values()])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 return {
  down(id,point){assert(!active.has(id));active.set(id,{id,...point});return dispatch('touchStart')},
  async move(id,point){
   assert(active.has(id));active.set(id,{id,...point})
   await dispatch('touchMove')
   // Chromium can acknowledge a move before coalesced pointermove is dispatched.
   await page.waitForFunction(({x,y})=>window.lastTouchMove&&
    Math.hypot(lastTouchMove.x-x,lastTouchMove.y-y)<1,point,{polling:10})
  },
  up(id){const point=active.get(id);assert(active.delete(id));return dispatch('touchEnd',[point])},
  cancel(){active.clear();return dispatch('touchCancel')}
 }
}

async function checkLayout(page){
 for(const [width,height] of [[480,320],[568,320],[640,360],[667,375],[740,360],[812,375],[932,430],[844,390]]){
  await page.setViewportSize({width,height})
  const issues=await page.evaluate(()=>{
   const controls=[...document.querySelectorAll('nav button,#touch button,#flightStick,#currentCharge')].filter(el=>el.offsetHeight)
   const problems=[]
   for(const [i,a] of controls.entries()){
    const r=a.getBoundingClientRect()
    if(r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1)problems.push('clipped '+a.id)
    for(const b of controls.slice(i+1)){
     const q=b.getBoundingClientRect()
     if(r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top)problems.push(a.id+' / '+b.id)
    }
   }
   for(const id of ['flightStick','drop','touchSpeed']){
    const el=$(id),r=el.getBoundingClientRect()
    if(Math.min(r.width,r.height)<40)problems.push('small or hidden '+id)
    if(id==='flightStick'?r.right>innerWidth/2:r.left<innerWidth/2)problems.push('wrong side '+id)
    for(const [dx,dy] of [[0,0],[-.3,0],[.3,0],[0,-.3],[0,.3]]){
     const hit=document.elementFromPoint(r.x+(.5+dx)*r.width,r.y+(.5+dy)*r.height)
     if(!el.contains(hit))problems.push('blocked '+id+' by '+hit?.id)
    }
   }
   return problems
  })
  assert.deepEqual(issues,[],width+'×'+height)
 }
}

;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:844,height:390}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(8000)
  await p.addInitScript(()=>{
   window.requestAnimationFrame=()=>0
   document.addEventListener('pointerdown',()=>window.lastTouchMove=null,true)
   document.addEventListener('pointermove',e=>window.lastTouchMove={x:e.clientX,y:e.clientY},true)
  })
  await p.goto(url)
  await p.tap('#start')
  assert(await p.evaluate(()=>isTouch()&&flying&&!paused&&!pending))
  // Keep the real per-frame game logic, independent of GPU and wall-clock speed.
  await p.evaluate(()=>{
   r.render=()=>{}
   journal.eventsOn=false
   Math.random=seeded(618)
   frame(last+16)
  })
  await checkLayout(p)
  const touch=await fingers(p)
  const center=async id=>{
   const rect=await p.locator('#'+id).boundingBox()
   assert(rect,id+' must be visible')
   return {x:rect.x+rect.width/2,y:rect.y+rect.height/2}
  }
  const tick=(n=0)=>p.evaluate(n=>{
   for(let i=0;i<n;i++)frame(last+1000/60)
   // Inventory can refill over a new shore. Count airborne and landed casts.
   const casts=journal.throws+falls.filter(f=>f.source==='player').length
   return {yaw,tilt,speed,held:cargo.held,casts,paused,x:pos.x,z:pos.z}
  },n)
  const stick=await center('flightStick')
  const push=(x,y)=>touch.move(1,{x:stick.x+x,y:stick.y+y})
  const neutral=async()=>{
   // CSS recenters the knob over 110 ms, independent of the game clock.
   await p.locator('#stickKnob').evaluate(el=>Promise.all(el.getAnimations().filter(a=>a.transitionProperty==='transform').map(a=>a.finished)))
   const k=await center('stickKnob')
   assert(Math.hypot(k.x-stick.x,k.y-stick.y)<2,'stick did not return to center')
  }
  await neutral()
  const base=await tick()
  await touch.down(1,{x:stick.x+2,y:stick.y+1})
  const idle=await tick(24)
  assert.equal(idle.yaw,base.yaw)
  assert.equal(idle.tilt,base.tilt)
  await push(17,0)
  const gentle=await tick(30)
  await push(62,0)
  const turn=await tick(30),held=await tick(30)
  assert(idle.yaw>gentle.yaw&&idle.yaw-gentle.yaw<gentle.yaw-turn.yaw,'stick deflection sets turn rate')
  assert(turn.yaw<gentle.yaw-.2&&held.yaw<turn.yaw-.2,'holding right must keep turning without move events')
  assert((await center('stickKnob')).x>stick.x+10)
  await touch.down(2,await center('peek'))
  assert.equal((await tick(24)).yaw,held.yaw,'look around without changing heading')
  assert(await p.evaluate(()=>lens.held&&Math.abs(az)>.1))
  await touch.up(2)
  await push(0,-62)
  const up=await tick(15)
  assert(up.tilt>held.tilt+.08,'push up to climb')
  await push(0,62)
  assert((await tick(22)).tilt<up.tilt-.1,'pull down to dive')
  await touch.up(1)
  const released=await tick()
  assert.equal((await tick(24)).yaw,released.yaw)
  await neutral()

  await p.evaluate(()=>{
   pos.y=30;tilt=0;speed=19
   journal.tool='basket';journal.levels.basket=3;storeStones(7)
  })
  const cruise=await tick()
  // A single primary touch can also generate a compatibility click on release.
  // It must not trigger the former tap-to-cycle speed control.
  await touch.down(2,await center('touchSpeed'))
  assert((await tick(18)).speed>cruise.speed)
  // An extra contact landing on the same button must not steal its owner.
  const second=await center('touchSpeed')
  await touch.down(3,{...second,x:second.x+8})
  await touch.up(3)
  assert((await tick(100)).speed>35.9,'secondary lift must not release primary boost')
  await touch.up(2)
  assert(Math.abs((await tick(150)).speed-cruise.speed)<.05)
  await touch.down(1,stick)
  await push(-62,0)
  await touch.down(2,await center('touchSpeed'))
  const fast=await tick(150)
  assert(fast.yaw>cruise.yaw+1&&fast.speed>35.9,'hold boost while turning')
  await touch.down(3,await center('drop'))
  const triple=await tick(32)
  assert(triple.held&&triple.casts>=fast.casts+2&&triple.yaw>fast.yaw+.2&&triple.speed>35.9,'three simultaneous controls')
  await touch.up(2)
  const slowing=await tick(4)
  assert(slowing.held&&slowing.speed<fast.speed&&slowing.speed>cruise.speed,'smooth deceleration without dropping other touches')
  await touch.up(3)
  const steering=await tick(15)
  assert(!steering.held&&steering.yaw>slowing.yaw+.1)
  await touch.up(1)
  const coast=await tick(150)
  assert.equal(coast.yaw,steering.yaw)
  assert(Math.abs(coast.speed-cruise.speed)<.05,'return to previous cruise speed')

  for(const interrupt of ['cancel','pause']){
   const before=await tick()
   await touch.down(1,stick)
   await push(62,0)
   await touch.down(2,await center('touchSpeed'))
   await touch.down(3,await center('drop'))
   const active=await tick(20)
   assert(active.held&&active.speed>cruise.speed&&active.yaw<before.yaw-.1)
   if(interrupt==='pause'){
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
    const frozen=await tick()
    assert(frozen.paused&&!frozen.held,'blur must release input before pointercancel')
    await touch.cancel()
    await p.tap('#start')
   }else await touch.cancel()
   const reset=await tick()
   assert(!reset.held&&!reset.paused,interrupt)
   const steady=await tick(150)
   assert.equal(steady.yaw,reset.yaw,interrupt)
   assert(Math.abs(steady.speed-cruise.speed)<.05,interrupt+' left boost active')
   await neutral()
  }

  // Two thumbs: keep the left on the stick and slide the right between targets.
  await p.evaluate(()=>{pos.y=36;tilt=0;storeStones(7)})
  const boost=await center('touchSpeed'),drop=await center('drop')
  await touch.down(1,stick)
  await push(-62,0)
  await touch.down(2,boost)
  const boosted=await tick(90)
  assert(boosted.speed>35.9&&!boosted.held)
  await touch.move(2,drop)
  const firing=await tick(32)
  assert(firing.held&&firing.casts>=boosted.casts+2,'slide from boost to continuous throw')
  assert(firing.speed>35.9&&firing.yaw>boosted.yaw+.2,'steer and boost with two thumbs while throwing')
  await touch.move(2,boost)
  const returned=await tick(24)
  assert(!returned.held&&returned.casts===firing.casts&&returned.speed>35.9,'slide back to boost only')
  await touch.up(2)
  const leftOnly=await tick(18)
  assert(!leftOnly.held&&leftOnly.yaw>returned.yaw+.1&&leftOnly.speed<returned.speed,'right release preserves left turn')
  await touch.up(1)
  assert(Math.abs((await tick(150)).speed-cruise.speed)<.05)

  await p.evaluate(()=>{
   // Use an isolated island so none of the previous throws alter the walking path.
   Math.random=seeded(618)
   pos.set(-400,8,0);yaw=tilt=0
   landOrFly(impact(V(-400,0,-10),null,180))
  })
  const rest=await tick(340)
  assert(await p.evaluate(()=>settled()&&$('drop').textContent==='跳跃'))
  const groundStick=await center('flightStick')
  await touch.down(1,groundStick)
  await touch.move(1,{x:groundStick.x,y:groundStick.y-55})
  const walking=await tick(45)
  assert(Math.hypot(walking.x-rest.x,walking.z-rest.z)>.3,'walk with stick')
  await touch.down(2,await center('drop'))
  await tick(15)
  assert(await p.evaluate(()=>!!stride.jump&&!cargo.held),'jump while walking without throwing')
  await touch.up(2)
  await touch.up(1)
  await tick(60)
  assert(await p.evaluate(()=>settled()&&!stride.walking))
  assert.deepEqual(errors,[])
  console.log('PASS joystick layout, dead zone, sustained turn, pitch, triple touch, two-thumb slide, cruise, cancel, pause, walking and jump')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
