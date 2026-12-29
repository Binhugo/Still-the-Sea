// az and el are camera offsets. The flight vector never depends on either.
const lens={held:false,home:null,distance:1,shoreAngle:0,parallax:0,settle:0,climb:0,
 turnLag:0,pitchLag:0,panLag:0,lookLag:0,turnNext:0,pitchNext:0,panNext:0,lookNext:0}
const wrapAngle=a=>Math.atan2(sin(a),cos(a))
// Keep mouse steering exact. Only the displayed view softens large bursts
// that arrive together between animation frames. Never queue old steering.
function shownYaw(){return yaw+az-lens.turnLag-lens.panLag}
function clearViewLag(){
 lens.turnLag=lens.pitchLag=lens.panLag=lens.lookLag=0
 lens.turnNext=lens.pitchNext=lens.panNext=lens.lookNext=0
}
function followView(dt){
 const l=lens
 if(paused||pending||!flying||dt<=0){clearViewLag();return}
 const residual=(horizontal,vertical)=>{
  const distance=Math.hypot(horizontal,vertical)
  // Slow, precise movements display immediately. A sudden large motion is
  // absorbed over a few frames, decelerating smoothly into the final angle.
  const direct=6.6*dt
  // Preserve the sign even across repeated full rotations. Bound the delay
  // under sustained fast input so no old turn can build up behind the view.
  return distance<=direct?0:min(3/distance,max(1-26*dt/distance,(1-direct/distance)*exp(-36*dt)))
 }
 if(l.turnNext||l.pitchNext||l.turnLag||l.pitchLag){
  const a=l.turnLag+l.turnNext,p=l.pitchLag+l.pitchNext
  const scale=residual(a,p)
  l.turnLag=a*scale;l.pitchLag=p*scale
  l.turnNext=l.pitchNext=0
 }
 if(l.panNext||l.lookNext||l.panLag||l.lookLag){
  const a=l.panLag+l.panNext,p=l.lookLag+l.lookNext
  const scale=residual(a,p)
  l.panLag=a*scale;l.lookLag=p*scale
  l.panNext=l.lookNext=0
 }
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
 const before=el
 az=wrapAngle(az-dx*.0045)
 if(first)el=max(-1.34-tilt,min(1.46-tilt,el-dy*.0039))
 else{
  // Do not store headroom below the waterline or under the bird's feet.
  // Otherwise dragging back from a limit can consume hundreds of dead pixels.
  const centre=.135-viewPitch(az,tilt)
  el=max(centre-1.45,min(centre-minElevation(viewRadius()),el-dy*.0039))
 }
 if(!paused&&!pending){
  lens.panNext-=dx*.0045
  lens.lookNext+=el-before
 }
}
function endLook(){
 if(!lens.held)return
 lens.held=false
 homeLook()
}
function homeLook(){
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
 clearViewLag()
 az=el=0
 lens.held=false
 lens.home=null
 if(resetZoom)zoom=1
 document.body.classList.remove('observing')
}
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
const minElevation=radius=>Math.asin(max(-.99,min(.99,max(1.38-pos.y,coast.fold>.1?coast.fold*.65:-Infinity)/radius)))
function updateCamera(dt){
 followView(dt)
 advanceLens(dt)
 if(!paused&&!pending)orbit+=((keys.KeyC&&!first?1:0)-orbit)*(1-exp(-5*dt))
 const wantsCircle=coast.mode==='circle'&&!first?coast.sign*(coast.lifting?ease01((coast.elapsed/coast.duration-.1)/.67):1):0
 if(!paused&&!pending)lens.shoreAngle+=(wantsCircle-lens.shoreAngle)*(1-exp(-4.35*dt))
 const noise=settled()?(stride.jump?stride.jump.air*stride.jump.height*(first?.16:.59)-.075*stride.jump.squat:stride.offset):0
 const footing=trackLand(dt)
 const heading=yaw-lens.turnLag,lookTilt=tilt-lens.pitchLag
 const angle=shownYaw()+(first?0:orbit*1.38+lens.shoreAngle*.91+footing)
 if(first){
  cam.position.set(pos.x-.91*sin(heading)*cos(lookTilt),max(1.32,pos.y+.5+.91*sin(lookTilt)-noise*.75),pos.z-.91*cos(heading)*cos(lookTilt))
  cam.rotation.set(max(-1.52,min(1.52,lookTilt+el-lens.lookLag)),angle,-bank*.12,'YXZ')
 }else{
  const radius=viewRadius()
  const pitch=viewPitch(az-lens.panLag,lookTilt)
  const elevation=min(1.45,max(minElevation(radius),.135-pitch-el+lens.lookLag))
  let back=radius*cos(elevation)
  cam.position.set(pos.x+sin(angle)*back,pos.y+radius*sin(elevation)-noise*.91,pos.z+cos(angle)*back)
  back=adjustBoom(cam.position.x,cam.position.z,back,cam.position.y,dt)
  if(coast.fold>.1)cam.position.y=max(cam.position.y,pos.y+coast.fold*.65)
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
