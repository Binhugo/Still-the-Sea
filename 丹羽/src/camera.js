// az and el are camera offsets. The flight vector never depends on either.
const lens={held:false,home:null,distance:1,shoreAngle:0,parallax:0,settle:0,climb:0}
const wrapAngle=a=>Math.atan2(sin(a),cos(a))
function beginLook(){
 if(paused||pending||!flying||lens.held)return
 lens.held=true
 lens.home=null
 rollInput=0
 document.body.classList.add('observing')
}
function panLook(dx,dy){
 dx*=preferences.lookGain/100;dy*=preferences.lookGain/100
 az=wrapAngle(az-dx*.0045)
 const pitch=first?tilt:tilt*cos(az)*(1-orbit)
 el=max(-1.34-pitch,min(1.46-pitch,el-dy*.0039))
}
function endLook(){
 if(!lens.held)return
 lens.held=false
 homeLook()
}
function homeLook(){
 // Normalize before interpolating to avoid a long rewind after a full orbit.
 az=wrapAngle(az)
 const angle=Math.hypot(az,el)
 if(angle<.0001){resetLook(false);return}
 lens.home={a:az,b:el,elapsed:0,seconds:min(.63,.28+.115*angle)}
 document.body.classList.add('observing')
}
function resetLook(resetZoom=true){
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
function updateCamera(dt){
 advanceLens(dt)
 if(!paused&&!pending)orbit+=((keys.KeyC&&!first?1:0)-orbit)*(1-exp(-5*dt))
 const wantsCircle=coast.mode==='circle'&&!first?coast.sign*(coast.lifting?ease01((coast.elapsed/coast.duration-.1)/.67):1):0
 if(!paused&&!pending)lens.shoreAngle+=(wantsCircle-lens.shoreAngle)*(1-exp(-4.35*dt))
 const noise=settled()?stride.offset:0
 const footing=trackLand(dt)
 const angle=yaw+az+(first?0:orbit*1.38+lens.shoreAngle*.91+footing)
 if(first){
  cam.position.set(pos.x-.91*sin(yaw)*cos(tilt),max(1.32,pos.y+.5+.91*sin(tilt)-noise*.75),pos.z-.91*cos(yaw)*cos(tilt))
  cam.rotation.set(max(-1.52,min(1.52,tilt+el)),angle,-bank*.12,'YXZ')
 }else{
  const radius=max(9.6,6.9/cam.aspect)*(1-.29*orbit)*lens.distance*(1-.43*lens.settle)
  const pitch=flying?tilt*(1-orbit)*cos(az)-Math.abs(lens.shoreAngle)*.216-lens.settle*.158:-.212
  const elevation=min(1.45,max(Math.asin(max(-.99,(1.38-pos.y)/radius)),.135-pitch-el))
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
