function rock(parent,size,color){let o=new T.Mesh(new T.DodecahedronGeometry(size),new T.MeshStandardMaterial({color,flatShading:true}));parent.add(o);return o}
let pebble=rock(head,.088,0x97acba);pebble.position.set(0,.027,-.757)
let flying=false,paused=false,first=false,keys={},yaw=0,tilt=0,bank=0,t=0,beat=0,speed=16,count=0,low=0,falls=[],isles=[],notice=0
rig.position.y=8
const center=$('center'),msg=$('msg'),start=$('start'),state=$('state')
const controlMedia=matchMedia('(pointer:coarse)')
const isTouch=()=>controlMedia.matches
msg.textContent=isTouch()?'左手摇杆控向　·　右侧滑动环视':'点击后锁定鼠标　·　Esc 释放'
let hintUntil=0
function pageMode(mode){
 closeSky()
 document.body.classList.remove('title','paused','flying','hide')
 document.body.classList.add(mode)
 $('aim').hidden=mode!=='flying'
 center.hidden=mode==='flying'
}
function play(){
 if(graphicsLost||!$('veil').hidden)return
 if(!flying){
  const resume=!!saved||opening.prepared
  rememberStory();restoreSea()
  windFlight.start=t
  // Attaching the flight camera to an old island is not a new visit.
  // Start autosave and exploration clocks at handoff, not at the title.
  seaMoment.chartAfter=t+(resume?1.1:0)
  seaMoment.saveAt=t+9
 }
 wakeAir();homeLook();look=null;lastPointer=null
 hintUntil=t+(flying?1.5:7)
 flying=true;paused=false
 startMusic()
 pageMode('flying')
 $('pause').textContent='暂停'
 lock()
}
function pause(){
 if(!flying||paused)return play()
 paused=true;hush();saveSea();pending=false;attempt++
 if(document.pointerLockElement===canvas)document.exitPointerLock()
 stopInput();pageMode('paused')
 msg.textContent=isTouch()?'滑动调整取景':'拖动环视　·　右键继续'
 start.textContent='继续飞行';start.hidden=false;fallback.hidden=!manual
 if(manual){start.textContent='重试锁定';fallback.textContent='继续飞行'}
 if(previewBlocked){start.hidden=true;fallback.hidden=false;fallback.textContent='继续飞行'}
 $('pause').textContent='继续'
}
function view(){
 first=!first;body.visible=!first
 $('view').textContent=first?'第三视角':'第一视角'
}
function drop(){
 if(!flying)return play()
 if(seaMoment.move)return
 if(paused||pending)return
 if(groundMode()){
  if(settled())showLine(isTouch()?'轻触起飞或绕岛，继续筑岛':'F 起飞　·　Q 环飞筑岛',1.9)
  return
 }
 if(t<cargo.cooldown)return
 if(!pebble.visible){
  if(!isTouch()&&!falls.length&&!shorelineSupply()&&!level('jade'))showLine(journal.friend==='fisher'?'按住 Shift 滑翔，翠鸟会为你补石':'贴海低飞，或靠近岛岸补石',2.2)
  return
 }
 if(seaMoment.near){
  const target=shelf.mode&&!boundToCoast()?aimShoal():shotPlan(pebble.getWorldPosition(V()),V()).point
  if(landBlocked(target)){
   if(!cargo.denied||t>cargo.denied){showLine('留一段原来的海岸　·　请向外海投石',2);cargo.denied=t+2.4}
   return
  }
 }
 storeStones(carryCount()-1)
 if(cargo.delivery){
  if(journal.friend==='swift')storeStones(carryCount()+1)
  cargo.delivery=false
 }
 // On held input, keep fractional refill progress and carry forward only
 // the timing error of the last frame. A pause must never bank throws.
 const held=keys.Space||cargo.held
 if(!held&&carryCount()===0)low=0
 const due=held&&cargo.cooldown>0&&t-cargo.cooldown<.08?cargo.cooldown:t
 nod=1;cargo.interval=level('basket')?.205:.26
 cargo.cooldown=due+cargo.interval
 const extra=coast.boost>0?1:0
 coast.boost-=extra
 releaseStone(throwPower()+extra+tideShot())
}
start.onclick=()=>{manual=false;play()}
$('pause').onclick=pause;$('view').onclick=view
$('guideBtn').onclick=()=>toggleGuide()
onkeydown=e=>{
 if(opening.active){
  if(['Space','Enter','KeyP'].includes(e.code)){
   e.preventDefault()
   if(!e.repeat){
    if(e.code==='KeyP'||(opening.paused&&e.code==='Enter'&&e.target!==$('skipStory')))toggleStory()
    else finishStory()
   }
  }
  return
 }
 if(!$('fieldBook').hidden){
  if(e.code==='Escape'||e.code==='Slash'){e.preventDefault();if(!e.repeat)leaveField()}
  if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();readField(fieldPageIndex+(e.code==='ArrowRight'?1:-1))}
  return
 }
 if(e.code==='Slash'&&!pending&&($('veil').hidden||!$('options').hidden)){
  e.preventDefault()
  if(!e.repeat)enterField()
  return
 }
 if(!flying&&$('veil').hidden&&(e.code==='Enter'||e.code==='Space')&&!e.repeat){
  if(e.target===start||e.target===$('beginStory'))return
  if(e.target===document.body||e.target===canvas){e.preventDefault();depart();return}
 }
 if((e.target===$('music')||e.target===$('quickField'))&&(!flying||paused)&&(e.code==='Enter'||e.code==='Space'))return
 if(!$('veil').hidden){
  if((e.code==='KeyE'||e.code==='KeyI')&&!$('pack').hidden&&!e.repeat){
   e.preventDefault()
   if(e.code==='KeyE'&&packState.tab==='build')openPack()
   else if(e.code==='KeyI'&&packState.tab!=='build'&&settled())openBuild()
   else if(e.code==='KeyE'||packState.tab==='build')exitPack()
   return
  }
  if(e.code==='Escape'||(e.code==='KeyM'&&!$('chart').hidden)){e.preventDefault();closePanel()}
  return
 }
 // Consume a ground press once; OS key repeat must not turn a held
 // jump into a stone throw if the player takes off before keyup.
 if(e.code==='Space'&&(e.repeat||groundMode())){
  e.preventDefault()
  if(!e.repeat)jumpFromGround()
  return
 }
 keys[e.code]=true
 if(e.code==='Space'||e.code==='Enter')e.preventDefault()
 if(e.repeat)return
 queueStep(e.code)
 if(e.code==='Enter'&&paused){play();return}
 if(e.code==='Space'){
  if(!flying||paused||pending)keys.Space=false
  drop()
 }
 if(e.code==='KeyY')liftOrPlace()
 if(e.code==='KeyO')putBack()
 if(e.code==='KeyT')toggleShaping()
 if(e.code==='KeyZ')startRoll()
 if(e.code==='KeyX')useTide()
 if(e.code==='KeyE')openPack()
 if(e.code==='KeyI'&&settled())openBuild()
 if(e.code==='KeyF')landOrFly()
 if(e.code==='KeyQ')circleIsland()
 if(e.code==='KeyG')toggleGuide()
 if(e.code==='KeyM'&&flying)openMap()
 if(e.code==='KeyK')takePhoto()
 if(e.code==='KeyN')toggleSound()
 if(e.code==='KeyU')toggleMusic()
 if(e.code==='KeyJ')changeSky(skyMode===4?fixedSky:4)
 if(e.code==='KeyL')speedTime()
 if(e.code==='KeyB')changeSky(skyMode===4?0:(skyMode+1)%($('dawn').disabled?3:4))
 if(e.code==='KeyV')view()
 if(e.code==='KeyR'){
  const held=lens.held
  orbit=0
  resetLook()
  if(held)beginLook()
 }
 if(e.code==='KeyP'||(e.code==='Escape'&&flying&&!paused))pause()
 if(e.code==='KeyH'&&flying&&!paused)document.body.classList.toggle('hide')
 if(!flying&&/^(Key[WASD]|Arrow|Enter)/.test(e.code))play()
}
onkeyup=e=>keys[e.code]=false
const preferences={steerGain:100,lookGain:100}
const prefKey='danyu.controls.1'
const stickMode=$('stickMode'),returnMode=$('returnMode')
const manualView=()=>returnMode.value==='manual'&&isTouch()
function applyReturnMode(){
 // Opening settings pauses the game. On resume, play() starts the same
 // smooth return as a gesture release if we just switched back to auto.
 lens.kept=manualView()&&Math.hypot(az,el)>.001
 $('recenterView').hidden=true
}
returnMode.onchange=applyReturnMode
function setStickMode(value){
 stickMode.value=value==='dynamic'?'dynamic':'fixed'
 document.body.classList.toggle('dynamicStick',stickMode.value==='dynamic')
}
stickMode.onchange=()=>setStickMode(stickMode.value)
try{
 const stored=JSON.parse(localStorage.getItem(prefKey))
 setStickMode(stored?.stickMode)
 returnMode.value=stored?.returnMode==='manual'?'manual':'auto'
 for(const key in preferences)if(Number.isFinite(stored?.[key]))preferences[key]=min(180,max(30,stored[key]))
}catch{}
function configure(key,value){
 const input=$(key)
 preferences[key]=Number(value)
 input.value=value
 input.nextElementSibling.textContent=value+'%'
}
for(const key in preferences){
 const input=$(key)
 configure(key,preferences[key])
 input.oninput=()=>configure(key,input.value)
}
$('defaultPrefs').onclick=()=>{
 setQuality('auto');setStickMode('fixed')
 returnMode.value='auto';applyReturnMode()
 for(const key in preferences)configure(key,100)
}
function openPanel(){
 $('pack').hidden=true
 if(flying&&!paused)pause()
 $('chart').hidden=true;$('options').hidden=false
 $('veil').hidden=false
 $('close').focus()
}
function closePanel(){
 $('fieldBook').hidden=true
 closePack()
 $('veil').hidden=true;$('chart').hidden=true
 try{localStorage.setItem(prefKey,JSON.stringify({...preferences,stickMode:stickMode.value,returnMode:returnMode.value}))}catch{}
}
$('settings').onclick=openPanel
// A fast swipe can suppress the next synthetic click. Handle a touch
// release on the settings icon once, before the dialog covers the icon.
$('settings').addEventListener('touchend',e=>{
 e.preventDefault()
 const {clientX,clientY}=e.changedTouches[0]
 if($('settings').contains(document.elementFromPoint(clientX,clientY)))openPanel()
},{passive:false})
$('veil').onclick=e=>{if(e.target===$('veil'))closePanel()}
$('close').onclick=$('done').onclick=closePanel
