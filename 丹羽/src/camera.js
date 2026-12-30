// az and el are camera offsets. The flight vector never depends on either.
const lens={held:false,kept:false,home:null,distance:1,shoreAngle:0,parallax:0,settle:0,climb:0,
 turnLag:0,flightPitch:0,panLag:0,lookLag:0,turnNext:0,panNext:0,lookNext:0}
const wrapAngle=a=>Math.atan2(sin(a),cos(a))
function shownYaw(){return yaw+az-lens.turnLag-lens.panLag}
function clearViewLag(){
 lens.flightPitch=tilt
 lens.turnLag=lens.panLag=lens.lookLag=0
 lens.turnNext=lens.panNext=lens.lookNext=0
}
// Yaw may cover more than one complete revolution between frames. Keep
// its signed displacement independent of the much smaller vertical arc.
function yawRemainder(delta,dt){
 const distance=Math.abs(delta)
 const direct=6.6*dt
 if(distance<=direct)return 0
 return Math.sign(delta)*min(3,max(distance-26*dt,(distance-direct)*exp(-36*dt)))
}
// Keep small corrections direct. A long frame must not spend the entire
// remaining vertical field of view at once, even on a very fast flick.
function pitchRemainder(delta,dt){
 const distance=Math.abs(delta),step=min(dt,.025)
 return Math.sign(delta)*max(0,distance-10.5*step,(distance-5.3*step)*exp(-25*step))
}
// When pausing mid-flick, keep the visible pose, not the unseen endpoint.
// Free look can still move while the flight heading and pitch are frozen.
function freezeView(){
 const l=lens
 az=wrapAngle(az-l.panLag-l.panNext)
 el-=l.lookLag+l.lookNext
 l.turnLag+=l.turnNext
 l.turnNext=l.panLag=l.panNext=l.lookLag=l.lookNext=0
}
function followView(dt){
 const l=lens
 if(!flying){clearViewLag();return}
 if(pending||dt<=0)return
 if(!paused){
  // Use the angle accepted by flight after water and ceiling constraints.
  // Rejected mouse motion must never rotate the camera backwards.
  l.flightPitch=tilt-pitchRemainder(tilt-l.flightPitch,dt)
  l.turnLag=yawRemainder(l.turnLag+l.turnNext,dt)
 }
 l.panLag=yawRemainder(l.panLag+l.panNext,dt)
 l.lookLag=pitchRemainder(l.lookLag+l.lookNext,dt)
 l.turnNext=l.panNext=l.lookNext=0
}
function beginLook(){
 if(paused||pending||!flying||lens.held)return
 lens.held=true
 lens.home=null
 rollInput=0
 document.body.classList.add('observing')
}
function panLook(dx,dy){
 dx*=preferences.lookGain/100;dy*=preferences.lookGain/100
 // On reversal start at the displayed angle, not at an unseen endpoint.
 if(dy*lens.lookLag>0){el-=lens.lookLag;lens.lookLag=0}
 const before=el
 az=wrapAngle(az-dx*.0045)
 if(first)el=max(-1.34-tilt,min(1.46-tilt,el-dy*.0039))
 else{
  // Do not store headroom below the waterline or under the bird's feet.
  // Otherwise dragging back from a limit can consume hundreds of dead pixels.
  const centre=.135-viewPitch(az,tilt)
  el=max(centre-1.45,min(centre-perchElevation(viewRadius()),el-dy*.0039))
 }
 if(!pending){
  if(!paused)lens.panNext-=dx*.0045
  lens.lookNext+=el-before
 }
}
function keepView(){
 lens.held=false
 lens.home=null
 lens.kept=manualView()&&Math.hypot(az,el)>.001
 if(!lens.kept)return homeLook()
 document.body.classList.remove('observing')
}
function endLook(){
 if(!lens.held)return
 lens.held=lens.kept=false
 homeLook()
}
function homeLook(){
 // In manual mode keep the chosen bearing through pause, landing and takeoff.
 if(lens.kept)return
 // Normalize before interpolating to avoid a long rewind after a full orbit.
 az=wrapAngle(az-lens.panLag)
 el-=lens.lookLag
 lens.panLag=lens.lookLag=0
 // A flick and release can both arrive between two frames. Keep the last
 // input for the normal view filter, excluding any whole revolutions.
 lens.panNext=wrapAngle(lens.panNext)
 const angle=Math.hypot(az,el)
 if(angle<.0001){resetLook(false);return}
 lens.home={a:az,b:el,elapsed:0,seconds:min(.63,.28+.115*angle)}
 document.body.classList.add('observing')
}
function resetLook(resetZoom=true){
 // Finishing a free look must not cut off a simultaneous steering motion.
 if(resetZoom)clearViewLag()
 else lens.panLag=lens.panNext=lens.lookLag=lens.lookNext=0
 az=el=0
 lens.held=lens.kept=false
 lens.home=null
 if(resetZoom)zoom=1
 document.body.classList.remove('observing')
}
function recenterTouchView(){
 if(!manualView()||!flying||paused||pending)return
 if(look?.free)releaseCanvas()
 lens.kept=false
 homeLook()
 $('recenterView').hidden=true
}
$('recenterView').onpointerdown=e=>{
 if(e.button!==0)return
 e.preventDefault()
 recenterTouchView()
}
$('recenterView').onclick=e=>{if(!e.detail)recenterTouchView()}
function advanceLens(dt){
 const move=lens.home
 if(move&&!paused&&!pending){
  move.elapsed+=dt
  const u=min(1,move.elapsed/move.seconds)
  // Smooth speed at both ends. Re-grabbing begins from the displayed angle.
  const remaining=(1-u)*(1-u)*(1+2*u)
  az=move.a*remaining;el=move.b*remaining
  if(u===1)resetLook(false)
 }
 lens.distance+=(zoom-lens.distance)*(1-exp(-12*dt))
}
const viewRadius=()=>max(9.6,6.9/cam.aspect)*(1-.29*orbit)*lens.distance*(1-.43*lens.settle)
const viewPitch=(offset,pitch)=>flying?pitch*(1-orbit)*cos(offset)-Math.abs(lens.shoreAngle)*.216-lens.settle*.158:-.212
const minElevation=radius=>Math.asin(max(-.99,min(.99,(1.5-pos.y)/radius)))
function perchElevation(radius,desired=minElevation(radius),noise=0){
 const floor=Math.asin(clamp((coast.fold*.65+noise*.91)/radius))
 return desired+max(0,floor-desired)*ease01(coast.fold/.52)
}
function updateCamera(dt){
 followView(dt)
 advanceLens(dt)
 if(!paused&&!pending)orbit+=((keys.KeyC&&!first?1:0)-orbit)*(1-exp(-5*dt))
 const wantsCircle=coast.mode==='circle'&&!first?coast.sign*(coast.lifting?ease01((coast.elapsed/coast.duration-.1)/.67):1):0
 if(!paused&&!pending)lens.shoreAngle+=(wantsCircle-lens.shoreAngle)*(1-exp(-4.35*dt))
 const noise=settled()?(stride.jump?stride.jump.air*stride.jump.height*(first?.16:.59)-.075*stride.jump.squat:stride.offset):0
 const footing=trackLand(dt)
 const heading=yaw-lens.turnLag,lookTilt=lens.flightPitch
 const angle=shownYaw()+(first?0:orbit*1.38+lens.shoreAngle*.91+footing)
 if(first){
  const eyeX=pos.x-.91*sin(heading)*cos(lookTilt),eyeZ=pos.z-.91*cos(heading)*cos(lookTilt)
  const eyeY=pos.y+.5+.91*sin(lookTilt)-noise*.75
  const eyeFloor=max(1.5,groundSurface(eyeX,eyeZ)+.28)
  lens.eyeLift=max(eyeFloor-eyeY,(lens.eyeLift||0)*exp(-8*dt))
  cam.position.set(eyeX,eyeY+lens.eyeLift,eyeZ)
  // Only the pilot's view goes with the roll. A reduced-motion preference
  // keeps the horizon steady even while the bird turns over.
  const roll=aero.roll&&!reduceRoll.matches?rollAngle():0
  cam.rotation.set(max(-1.52,min(1.52,lookTilt+el-lens.lookLag)),angle,-bank*.12-roll,'YXZ')
 }else{
  lens.eyeLift=0
  const radius=viewRadius()
  const pitch=viewPitch(az-lens.panLag,lookTilt)
  // Unfolding beside a tall roof can take longer than the takeoff itself.
  // Blend the perch limit out with the wings rather than releasing it in one frame.
  const desired=min(1.45,max(minElevation(radius),.135-pitch-el+lens.lookLag))
  const elevation=perchElevation(radius,desired,noise)
  let back=radius*cos(elevation)
  cam.position.set(pos.x+sin(angle)*back,pos.y+radius*sin(elevation)-noise*.91,pos.z+cos(angle)*back)
  back=adjustBoom(cam.position.x,cam.position.z,back,cam.position.y,dt)
  cam.rotation.set(.135-Math.atan2(cam.position.y-pos.y+noise*.91,back),angle,-bank*.075,'YXZ')
 }
}

// Capture the 3D scene alone, leaving the HUD and menus on screen.
let photoTimer
function takePhoto(){
 if(!flying||pending||graphicsLost)return
 const display=$('shutter')
 function report(text){
  clearTimeout(photoTimer)
  display.textContent=text
  display.classList.add('show')
  photoTimer=setTimeout(()=>display.classList.remove('show'),1800)
 }
 // A photo should keep the display resolution even in smooth mode.
 const current=r.getPixelRatio()
 const capture=min(devicePixelRatio||1,2,Math.sqrt(8294400/max(1,innerWidth*innerHeight)),r.capabilities.maxTextureSize/max(1,innerWidth,innerHeight))
 if(capture!==current)r.setPixelRatio(capture)
 r.render(scene,cam)
 canvas.toBlob(blob=>{
  if(!blob)return report('无法生成画面，请重试')
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  a.download='海未平-'+Date.now()+'.png'
  a.href=url
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
  report('已生成留影')
 },'image/png')
 if(capture!==current){
  r.setPixelRatio(current)
  r.render(scene,cam)
 }
}
$('photo').onclick=takePhoto
