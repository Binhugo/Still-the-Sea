// node mobileviewtest.cjs [msedge] [HTML path] — isolated touch profile, no network.
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const url=pathToFileURL(path.resolve(process.argv[3]||path.join(__dirname,'.taptap/h5/index.html'))).href

// As in joysticktest.cjs, send actual touch contacts so pointer capture,
// multi-touch, compatibility clicks and touch cancellation are exercised.
async function fingers(page){
 const cdp=await page.context().newCDPSession(page),points=new Map()
 const send=(type,touchPoints=[...points.values()])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 return {
  down(id,x,y){assert(!points.has(id));points.set(id,{id,x,y});return send('touchStart')},
  async move(id,x,y){
   assert(points.has(id));points.set(id,{id,x,y})
   await send('touchMove')
   // Chromium can acknowledge the move before dispatching its pointer event.
   await page.waitForFunction(({x,y})=>window.lastTouchMove&&
    Math.hypot(lastTouchMove.x-x,lastTouchMove.y-y)<1,{x,y},{polling:10})
  },
  up(id){const pt=points.get(id);assert(points.delete(id));return send('touchEnd',[pt])},
  cancel(){points.clear();return send('touchCancel')}
 }
}

;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:844,height:390}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(8000)
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0
   document.addEventListener('pointerdown',()=>window.lastTouchMove=null,true)
   document.addEventListener('pointermove',e=>window.lastTouchMove={x:e.clientX,y:e.clientY},true)
  })
  const touch=await fingers(page)
  const tap=id=>page.tap('#'+id)
  const mode=page.locator('#stickMode')
  const pad=page.locator('#flightStick')
  const start=async()=>{
   await tap('start')
   assert(await page.evaluate(()=>isTouch()&&flying&&!paused&&!pending))
   await page.evaluate(()=>{
    r.render=()=>{}
    journal.eventsOn=false
    pos.y=30
    frame(last+16)
   })
  }
  const tick=(count=0)=>page.evaluate(count=>{
   for(let i=0;i<count;i++)frame(last+1000/60)
   return {yaw,tilt,paused,offset:wrapAngle(shownYaw()-yaw),pitch:el-lens.lookLag}
  },count)
  const centered=async(x,y)=>{
   for(const id of ['flightStick','stickKnob']){
    const r=await page.locator('#'+id).boundingBox()
    assert(r&&Math.hypot(r.x+r.width/2-x,r.y+r.height/2-y)<2,
      id+' must appear at the touch origin '+x+','+y)
   }
  }
  const home=s=>assert(Math.hypot(s.offset,s.pitch)<.001,'camera did not return to the flight axis')
  const unchanged=(before,after)=>{
   assert.equal(after.yaw,before.yaw,'unexpected heading change')
   assert.equal(after.tilt,before.tilt,'unexpected pitch change')
  }
  async function freeLook(){
   const initial=await tick()
   home(initial)
   // Moving across the midline must not transfer ownership to the left stick.
   await touch.down(2,578,138)
   await touch.move(2,356,183)
   const held=await tick(18)
   unchanged(initial,held)
   const angle=Math.hypot(held.offset,held.pitch)
   assert(Math.abs(held.offset)>.25&&Math.abs(held.pitch)>.04,'right drag must pan both axes')
   await touch.up(2)
   const first=await tick(1),mid=await tick(8),end=await tick(54)
   assert(Math.hypot(first.offset,first.pitch)>.8*angle,'camera snapped on release')
   const partial=Math.hypot(mid.offset,mid.pitch)
   assert(partial>.01&&partial<angle-.01,'camera transition did not progress smoothly')
   home(end)
   unchanged(initial,end)
  }

  await page.goto(url)
  await start()
  assert(await pad.isVisible(),'fixed stick should be visible before any input')
  await freeLook()
  await tap('settings')
  assert(await mode.isVisible())
  assert.equal(await mode.inputValue(),'fixed')
  await mode.selectOption('dynamic')
  await tap('done')
  await page.reload()
  await tap('settings')
  assert.equal(await mode.inputValue(),'dynamic','selection must survive reload')
  await tap('done')
  await start()
  assert(await pad.isHidden(),'dynamic stick must be hidden while idle')
  await freeLook()
  assert(await pad.isHidden(),'dragging from the right must not summon a stick')

  const initial=await tick()
  await touch.down(1,329,138)
  await centered(329,138)
  unchanged(initial,await tick(20))
  await touch.move(1,495,138)
  const turn=await tick(20),continued=await tick(20)
  assert(turn.yaw<initial.yaw-.2&&continued.yaw<turn.yaw-.2,'left contact must keep steering beyond midline')
  home(continued)
  await touch.up(1)
  assert(await pad.isHidden())
  unchanged(continued,await tick(25))

  // Repeated gestures use a new origin. Test both release orders.
  for(const releaseLeft of [false,true]){
   const before=await tick()
   await touch.down(1,183,251)
   await centered(183,251)
   await touch.move(1,111,251)
   await touch.down(2,566,142)
   await touch.move(2,690,101)
   const both=await tick(24)
   assert(both.yaw>before.yaw+.25&&Math.abs(both.offset)>.2,'look and steering must work simultaneously')
   await touch.up(releaseLeft?1:2)
   const one=await tick(48)
   if(releaseLeft){
    unchanged(both,one)
    assert(await pad.isHidden())
    assert(Math.abs(one.offset)>.2,'releasing stick also released the view')
   }else{
    home(one)
    assert(await pad.isVisible())
    assert(one.yaw>both.yaw+.6,'releasing view also released the stick')
   }
   await touch.up(releaseLeft?2:1)
   const end=await tick(54)
   home(end);unchanged(one,end)
   assert(await pad.isHidden())
  }

  for(const interrupt of ['cancel','pause']){
   await touch.down(2,565,138)
   await touch.move(2,685,100)
   await touch.down(1,250,170)
   await touch.move(1,325,170)
   const before=await tick(24)
   assert(Math.abs(before.offset)>.2)
   if(interrupt==='pause'){
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
    assert((await tick()).paused)
    assert(await pad.isHidden())
   }
   await touch.cancel()
   if(interrupt==='pause')await tap('start')
   const end=await tick(60)
   assert(!end.paused)
   assert(await pad.isHidden())
   home(end);unchanged(before,end)
  }
  await tap('settings')
  await tap('defaultPrefs')
  assert.equal(await mode.inputValue(),'fixed')
  await tap('done')
  await tap('start')
  await tick(3)
  assert(await pad.isVisible(),'restoring defaults must restore the fixed stick')
  assert.deepEqual(errors,[])
  console.log('PASS fixed/dynamic setting, reload, origin, cross-screen capture, smooth free look, simultaneous steering, cancel and pause')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
