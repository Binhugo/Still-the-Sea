const canvas=r.domElement

let look=null,az=0,el=0,zoom=1,rollInput=0,locked=false
const mouseMode=()=>matchMedia('(any-pointer:fine)').matches
function stopInput(){clearTouchControls();freezeView();keys={};stride.press=null;cargo.held=false;look=null;rollInput=0;lastPointer=null;lens.held=false;lens.home=null;document.body.classList.remove("observing")}
const fallback=$('fallback'),normalHint=$('hint').textContent
const tapWebFlight=document.documentElement.hasAttribute('data-taptap')
let manual=false,pending=false,attempt=0,rollVelocity=0,tailBank=0,posePitch=0,wingLoad=.18
let previewBlocked=false,touchInput=false,usesPromise=false
document.addEventListener('pointerdown',e=>{touchInput=e.pointerType==='touch'},true)
document.addEventListener('keydown',()=>{touchInput=false},true)
function previewNotice(){
 start.hidden=true
 fallback.hidden=false
 fallback.textContent='在预览中飞行'
 msg.textContent='预览限制了鼠标锁定，请从文件夹用 Edge 或 Chrome 打开游戏'
}
fallback.onclick=()=>{manual=true;play()}
function lockFailed(error){
 if(!pending||document.pointerLockElement===canvas)return
 pending=false
 if(tapWebFlight){
  // A host WebView can disallow pointer lock for its entire lifetime.
  // Continue with relative cursor motion, including after a pause or film.
  manual=previewBlocked=true
  lastPointer=null
  $('hint').textContent='移动鼠标控向　'+normalHint
  if(!opening.active)restoreFlightAudio()
  return
 }
 if(opening.active){manual=true;return}
 if(paused)return
 console.warn('Pointer lock unavailable',error)
 pause()
 const detail=String(error?.message||'')
 previewBlocked=/allow-pointer-lock|sandboxed/i.test(detail)
 if(previewBlocked)return previewNotice()
 if(/immediately after|cooldown/i.test(detail))msg.textContent='刚刚解锁，请稍等两秒再点重试'
 else if(error?.name==='NotSupportedError')msg.textContent='此窗口不支持鼠标锁定，请用独立浏览器打开'
 else if(window!==window.top)msg.textContent='嵌入窗口未能锁定，请从文件夹用浏览器打开游戏'
 else if(!document.hasFocus())msg.textContent='请切回游戏窗口，点击重试锁定'
 else msg.textContent='锁定失败（'+(error?.name||'pointerlockerror')+'），请点击重试'
 msg.title=detail
 start.textContent='重试锁定'
 fallback.hidden=false
}
function lock(){
 fallback.hidden=true
 if(tapWebFlight&&previewBlocked)manual=true
 $('hint').textContent=manual?'移动鼠标控向　'+normalHint:normalHint
 if(manual||touchInput||document.pointerLockElement===canvas||pending)return
 if(previewBlocked){pause();previewNotice();return}
 usesPromise=false
 pending=true
 const id=++attempt
 if(!canvas.requestPointerLock)return lockFailed({name:'NotSupportedError'})
 try{
  const result=canvas.requestPointerLock()
  usesPromise=typeof result?.catch==='function'
  if(usesPromise)result.catch(e=>{if(id===attempt)lockFailed(e)})
  // Some embedded browsers return neither an error nor a lock event.
  if(tapWebFlight)setTimeout(()=>{if(id===attempt&&pending)lockFailed()},1200)
 }catch(e){lockFailed(e)}
}
document.addEventListener('pointerlockchange',()=>{
 let was=locked;locked=document.pointerLockElement===canvas;document.body.classList.toggle("locked",locked)
 if(opening.active){
  if(locked){pending=false;if(opening.paused||manual)document.exitPointerLock()}
  else if(was&&!(tapWebFlight&&manual))pauseStory()
  return
 }
 if(locked){
  pending=false
  if(paused||manual)document.exitPointerLock()
  else restoreFlightAudio()
 }
 if(was&&!locked&&!paused&&!manual)pause()
})
document.addEventListener('pointerlockerror',e=>{if(!usesPromise)lockFailed(e)})
const sensitivity=.00185
function turn(dx,dy){
 if(boundToCoast()){
  if(settled())panLook(dx,dy)
  return
 }
 dx*=preferences.steerGain/100;dy*=preferences.steerGain/100
 yaw-=dx*sensitivity
 tilt=max(-.97,min(.97,tilt-dy*sensitivity))
 lens.turnNext-=dx*sensitivity
 rollInput+=dx
}
// Mouse lock provides unbounded deltas. Fallback uses local coordinates and
// resets its origin when the pointer leaves the game or crosses a menu.
let lastPointer=null
function mouseDelta(dx,dy){
 if(lens.held)panLook(dx,dy)
 else turn(dx,dy)
}
document.addEventListener('mousemove',e=>{
 if(!flying||paused||pending)return
 if(document.pointerLockElement===canvas){
  mouseDelta(e.movementX,e.movementY)
 }else if(manual&&e.target===canvas&&!touchInput){
  if(lastPointer)mouseDelta(e.clientX-lastPointer.x,e.clientY-lastPointer.y)
  lastPointer={x:e.clientX,y:e.clientY}
 }else lastPointer=null
})
onblur=()=>{if(opening.active)return pauseStory();hush();stopInput();if(flying&&!paused&&!pending)pause()}
// A focus change during pointer-lock acquisition silences playback but
// does not pause flight. Resume only once the foreground flight is active.
function restoreFlightAudio(){
 if(!flying||paused||pending||document.hidden||!document.hasFocus())return
 if(!score.failed)startMusic()
 wakeAir()
}
window.addEventListener('focus',restoreFlightAudio)
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)return
 if(opening.active)return pauseStory()
 if(flying&&!paused)pause()
 else hush()
})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('mousedown',e=>{
 if(opening.active){
  if(e.button===2){e.preventDefault();toggleStory()}
  return
 }
 if(!$('veil').hidden)return
 if(e.button===2){
  e.preventDefault()
  if(flying&&!pending)pause()
 }else if(e.button===0&&e.target===canvas&&!touchInput&&(locked||manual)){
  beginLook()
  lastPointer={x:e.clientX,y:e.clientY}
 }
})
document.addEventListener('mouseup',e=>{if(e.button===0&&!touchInput)endLook()})
canvas.onwheel=e=>{
 if(opening.active)return
 if(shelf.mode&&!paused){e.preventDefault();shelf.range=max(5,min(57,shelf.range-e.deltaY*(e.deltaMode?.8:.024)));return}
 if(first)return
 e.preventDefault()
 zoom=min(2.4,max(.63,zoom*Math.exp(e.deltaY*(e.deltaMode ? .035 : .001))))
}
canvas.onpointerleave=()=>{lastPointer=null}
canvas.onpointerdown=e=>{
 if(opening.active||e.button!==0)return
 if(!flying)return
 if(!paused&&e.pointerType==='mouse'){
  if(manual)canvas.setPointerCapture(e.pointerId)
  else if(!locked&&!pending)lock()
  return
 }
 // Decide which hand owns a gesture at contact, never when crossing the middle.
 const active=!paused&&!pending&&e.pointerType!=='mouse'
 const free=active&&e.clientX>=innerWidth/2
 if(active&&!free&&stickMode.value==='dynamic'){
  if(!pad.hidden)pad.onpointerdown(e)
  return
 }
 if(look)return
 look={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,free}
 canvas.setPointerCapture(e.pointerId)
 if(free){e.preventDefault();beginLook()}
}
canvas.onpointermove=e=>{
 if(look?.id!==e.pointerId)return
 if(!look.free&&moveTouch(e))return
 const dx=e.clientX-look.x,dy=e.clientY-look.y
 if(paused||look.free||lens.held)panLook(dx,dy)
 else turn(dx*2.65,dy*2.65)
 look.x=e.clientX;look.y=e.clientY
}
function releasePointer(e){
 // A tap on the sea starts flight on pointerdown. Some touch browsers
 // grant audio activation only on pointerup, unlike the start button.
 if(e.pointerType==='touch'&&flying&&!paused&&(liveSound||score.enabled)&&audioEngine?.state==='suspended'){
  audioEngine.resume().catch(()=>{})
 }
 if(look?.id===e.pointerId)releaseCanvas()
 if(manual&&e.pointerType==='mouse')endLook()
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=releasePointer
function releaseCanvas(){
 if(!look)return
 const {free,id}=look
 clearStep();look=null
 if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
 if(free)keepView()
}
// A right-screen drag never takes steering away from the other hand.
const mouseLooking=()=>lens.held&&!look?.free

// Each control owns one pointer. A second thumb must never release the first.
const stick={x:0,y:0,arc:null,rollEnd:null},throttle={held:false,braking:false,cruise:null,throwing:false}
const touchReleases=new Map()
function touchAction(id,visible,label,enabled=true,ready=enabled){
 const el=$(id)
 if(!visible&&el.hidden)return
 if(label&&label!==el.textContent)el.textContent=label
 if(el.hidden===visible)el.hidden=!visible
 if(!enabled){
  if(el.getAttribute('aria-disabled')!=='true')el.setAttribute('aria-disabled','true')
 }else if(el.hasAttribute('aria-disabled'))el.removeAttribute('aria-disabled')
 el.classList.toggle('ready',visible&&ready)
}
function bindHold(id,press,release,move){
 const el=$(id)
 let owner=null
 function up(e){
  if(owner===null||(e&&e.pointerId!==owner))return
  const old=owner
  owner=null
  el.classList.remove('pressed')
  if(el.hasPointerCapture(old))el.releasePointerCapture(old)
  release()
 }
 touchReleases.set(id,up)
 el.onpointerdown=e=>{
  if(!flying||paused||pending||owner!==null||e.button!==0||el.getAttribute('aria-disabled')==='true')return
  e.preventDefault()
  owner=e.pointerId
  el.setPointerCapture(owner)
  el.classList.add('pressed')
  press(e)
 }
 if(move)el.onpointermove=e=>{if(e.pointerId===owner)move(e)}
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=up
}
function clearTouchControls(){
 releaseCanvas()
 for(const up of touchReleases.values())up()
 if(throttle.cruise!==null){speed=throttle.cruise;throttle.cruise=null}
}
window.addEventListener('resize',clearTouchControls)

const pad=$('flightStick'),knob=$('stickKnob')
function resetStickArc(){
 stick.arc=null
 stick.rollEnd=null
}
// Ordinary pushes drive flight immediately. Only a sustained sweep around
// the rim can take the stick away from steering.
function steeringFromStick(dt){
 if(shelf.mode)return true
 if(aero.roll||stick.rollEnd)return false
 const arc=stick.arc
 if(!arc?.circling)return true
 // Stopping part way around must become a normal held direction, even
 // when no further pointermove arrives.
 if(t-dt-arc.advanced<(arc.progress>PI*.55 ? .16 : .08))return false
 stick.arc=null
 return true
}
// Measure a winding around the actual thumb origin. Screen y points down,
// so a positive turn means a clockwise (right) roll.
function sampleStickArc(e){
 const x=e.clientX-stick.cx,y=e.clientY-stick.cy
 const length=Math.hypot(x,y)/stick.radius
 if(boundToCoast()||shelf.mode)return resetStickArc()
 // Use the last physical thumb position during the roll, even outside
 // the clamped knob. Ignore tiny jitter, but let a new slide steer now.
 if(aero.roll){
  stick.arc=null
  stick.rollEnd={x,y}
  return
 }
 if(stick.rollEnd){
  if(Math.hypot(x-stick.rollEnd.x,y-stick.rollEnd.y)<3.5)return
  resetStickArc()
 }
 if(length<.45){stick.arc=null;return}
 const now=e.timeStamp,angle=Math.atan2(y,x),arc=stick.arc
 const step=arc?wrapAngle(angle-arc.angle):0
 // A chord through the hub, a stalled thumb, or a slow steering adjustment
 // must not connect two unrelated arcs into a roll.
 if(!arc||Math.abs(step)>PI*.61){
  stick.arc=length<.6?null:{angle,start:now,last:now,began:t,advanced:t,turn:0,progress:0,steps:0}
  return
 }
 // Reversing to make a correction immediately hands control back. A single
 // jump between two directions is not evidence of a circular gesture.
 const turn=arc.turn+step
 const correction=turn*arc.turn<0||Math.abs(turn)<arc.progress-.16
 const slow=!arc.circling&&(t-arc.advanced>.18||t-arc.began>.34)
 if(slow||correction||now-arc.last>480||now-arc.start>2200){
  arc.start=now
  arc.began=arc.advanced=t
  arc.turn=arc.progress=arc.steps=0
  arc.circling=false
 }
 arc.last=now;arc.angle=angle
 arc.turn+=step
 const sweep=Math.abs(arc.turn)
 if(sweep>arc.progress+.045){
  arc.steps++
  arc.progress=sweep
  arc.advanced=t
  if(arc.steps>=2&&sweep>=PI*.24)arc.circling=true
 }
 if(sweep<PI*1.88)return
 stick.arc=null
 startRoll(Math.sign(arc.turn))
 if(aero.roll)stick.rollEnd={x,y}
}
function moveStick(e){
 // A busy WebView can merge several points of a quick circle into one move.
 const samples=e.getCoalescedEvents?.()
 if(samples?.length)for(const point of samples)sampleStickArc(point)
 else sampleStickArc(e)
 const dx=e.clientX-stick.cx,dy=e.clientY-stick.cy
 const distance=Math.hypot(dx,dy),scale=1/max(stick.radius,distance)
 const x=dx*scale,y=dy*scale
 knob.style.transform='translate('+x*stick.radius+'px,'+y*stick.radius+'px)'
 // Ignore thumb jitter near the centre, and tiny off-axis errors in a long turn.
 const length=min(1,distance/stick.radius)
 const u=max(0,(length-.12)/.88),response=u*(.45+.55*u)
 const axis=d=>Math.sign(d)*max(0,Math.abs(d)-.075)
 const a=axis(x),b=axis(y),gain=response/(Math.hypot(a,b)||1)
 stick.x=a*gain;stick.y=-b*gain
}
bindHold('flightStick',e=>{
 if(stickMode.value==='dynamic'){
  pad.style.setProperty('--origin-x',e.clientX+'px')
  pad.style.setProperty('--origin-y',e.clientY+'px')
 }
 const rect=pad.getBoundingClientRect()
 stick.cx=rect.left+rect.width/2;stick.cy=rect.top+rect.height/2
 stick.radius=rect.width*.34
 moveStick(e)
},()=>{
 stick.x=stick.y=0
 resetStickArc()
 knob.style.transform=''
 if(coast.mode==='circle'&&!lens.held)keepView()
},moveStick)
// Sliding a single thumb from boost to throw is equivalent to a separate
// finger on each. Only the last release ends a continuous throw.
function syncThrow(){
 const wasHeld=cargo.held
 cargo.held=!groundMode()&&(throttle.throwing||$('drop').classList.contains('pressed'))
 if(cargo.held&&!wasHeld)drop()
}
function slideThrow(active){
 if(throttle.throwing===active)return
 throttle.throwing=active
 $('drop').classList.toggle('sliding',active)
 syncThrow()
}
bindHold('drop',()=>settled()?jumpFromGround():syncThrow(),syncThrow)
$('drop').onclick=e=>{if(e.detail===0&&$('drop').getAttribute('aria-disabled')!=='true')settled()?jumpFromGround():drop()}
$('touchBank').onclick=()=>{toggleShaping();coastHud()}
bindHold('touchSail',()=>{keys.ShiftRight=true},()=>{keys.ShiftRight=false})
$('touchRange').onclick=()=>{
 if(!flying||paused||pending||!shelf.mode)return
 shelf.range=[6,12,17,25,37,49,57].find(r=>r>shelf.range+.4)||6
 coastHud()
}
// Keep one cruise target even when changing speed controls mid-recovery.
function startThrottle(key){
 if(groundMode()||shelf.mode)return
 throttle.cruise??=speed
 throttle[key]=true
}
bindHold('touchBrake',()=>startThrottle('braking'),()=>{throttle.braking=false})
bindHold('touchSpeed',()=>startThrottle('held'),()=>{
 throttle.held=false
 slideThrow(false)
},e=>{
 if(!throttle.held||$('drop').getAttribute('aria-disabled')==='true')return
 const r=$('drop').getBoundingClientRect()
 slideThrow(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width/2+(throttle.throwing?8:0))
})
