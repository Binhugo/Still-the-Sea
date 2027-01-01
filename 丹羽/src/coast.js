// The landing glide, rest and takeoff are distinct from pausing. Time keeps
// moving on land, but the camera cannot move the player away from a perch.
const coast={mode:'free',reef:null,elapsed:0,duration:0,fold:0,turn:0,
 radius:0,bearing:0,cruise:16,rested:0,boost:0,entry:V(),startYaw:0,startTilt:0}
const cargo={held:false,cooldown:0,interval:.26,reserve:0,delivery:false}
const smooth=u=>u*u*(3-2*u)
const settled=()=>coast.mode==='rest'
const boundToCoast=()=>coast.mode!=='free'
const groundMode=()=>['approach','rest','leave'].includes(coast.mode)
const circleRadius=reef=>max(13,reefRadius(reef)+7.5)
function localReef(){
 if(coast.reef)return coast.reef
 if(shoalFloor(pos.x,pos.z)>1.21){const owner=shoalOwner(pos);if(owner)return owner}
 if(guide&&goal&&metersTo(pos,goal)<=approachOf(goal))return goal
 return nearestReef&&metersTo(pos,nearestReef)<=approachOf(nearestReef)?nearestReef:closePatch()
}
function shorelineSupply(){
 if(coast.reef)return coast.reef
 const bed=shoalOwner(pos,17)
 if(bed)return bed
 const target=localReef()
 return target&&metersTo(pos,target)<=reachOf(target)+3?target:null
}
function freeCoast(){
 clearTouchControls()
 coast.reef=null;coast.mode='free';seaMoment.escape=null
 coast.rested=0;coast.turn=0
 terrainLift=max(0,pos.y-64);speed=max(5,speed)
 homeLook()
}
function assignCoast(mode,reef){
 if(mode!=='leave')endBreeze()
 windTrip.bonus=0
 clearTouchControls()
 if(shelf.mode){shelf.mode=false;speed=shelf.cruise||16}
 if(settled()){yaw+=stride.facing;az=wrapAngle(az-stride.facing);fixFeet()}
 if(!boundToCoast())coast.cruise=speed
 coast.mode=mode;coast.reef=reef;coast.elapsed=0
 coast.openFold=coast.fold
 coast.entry.copy(pos)
 coast.startYaw=yaw;coast.startTilt=tilt
 coast.turn=bank
 rollInput=0;rollVelocity=0;terrainLift=0
 if(!lens.held&&!(manualView()&&lens.kept))homeLook()
}
function perchY(reef){
 const s=coast.site
 if(s&&coast.mode==='approach')return max(.54,groundSurface(s.x,s.z)+.54)
 return (reef.mesh?.scale.y||1)*reefHeight(reef.n)+.54
}
function landOrFly(selected=null){
 if(!flying||pending||paused)return
 if(settled()||coast.mode==='approach')return riseFromLand()
 if(coast.mode==='leave')return
 const reef=selected||localReef()
 if(!reef&&requestApproach('rest'))return
 if(!reef)return showLine(isles.length?'靠近岛岸后再栖息　·　G 寻礁':'先投一石，给自己一处落脚的地方',2.6)
 const site=choosePerch(reef)
 if(!site)return showLine('此处难以落脚，靠近一块空地再试',2.3)
 assignCoast('approach',reef)
 coast.site=site
 coast.roof=wingRoof(site)
 approachProfile(coast)
 const horizontal=metersTo(pos,coast.site),down=Math.abs(pos.y-perchY(reef))
 const via=coast.direct?0:max(0,coast.crown-perchY(reef))
 coast.duration=min(5.1,max(1.32+.28*Math.abs(coast.viewTurn),.59+Math.hypot(horizontal,down)/21,.89+via*.14))
 coast.startSpeed=speed
 cargo.held=false
 keys.Space=false
 coast.rested=0
 if(!guide&&!reef.wild)goal=reef
 $('line').classList.remove('show')
}
function riseFromLand(){
 seaMoment.escape=null
 const reef=coast.reef
 assignCoast('leave',reef)
 coast.roof=wingRoof(pos)
 coast.takeoffYaw=null;coast.depart=0
 coast.duration=1.52
 coast.rested=0
 keys.Space=false;cargo.held=false
}
function circleIsland(selected=null){
 if(seaMoment.move)return showLine('先放下衔着的石头',1.6)
 if(!flying||pending||paused)return
 if(coast.mode==='circle'){freeCoast();showLine('离开环飞',1.4);return}
 if(groundMode()&&!settled())return
 const reef=selected||localReef()
 if(!reef&&requestApproach('circle'))return
 if(!reef)return showLine('靠近岛岸后可环飞',2.2)
 if(reef.wild)return showLine('这里适合歇脚，绕岛需靠近自筑岛',2)
 const start=settled()
 coast.lifting=start
 assignCoast('circle',reef)
 if(start)coast.roof=wingRoof(pos)
 coast.duration=start?min(4.8,1.45+reefRadius(reef)/38):1.35
 coast.radius=metersTo(pos,reef)
 coast.bearing=coast.radius<.0001?yaw+PI:Math.atan2(pos.x-reef.x,pos.z-reef.z)
 const across=sin(coast.bearing-yaw)
 coast.sign=across<0?-1:1
 coast.targetHeight=reefHeight(reef.n)+5.8
 speed=start?min(15,coast.cruise):speed
 if(!guide&&!reef.wild)goal=reef
 showLine(isTouch()?'按住投石连续扩建，轻触「离开」结束环飞':'按住空格连续扩建　·　Q 离开环飞',3.2)
}
function guidedFlight(dt){
 const c=coast,reef=c.reef
 c.elapsed+=dt
 const u=min(1,c.elapsed/c.duration),ease=smooth(u),brake=1-(1-u)*(1-u)
 const x0=pos.x,z0=pos.z
 let targetBank=0
 if(c.mode==='circle'){
  const target=circleRadius(reef)
  const arc=c.lifting?ease01((u-.27)/.73):ease
  if(u<1)c.radius=metersTo(c.entry,reef)*(1-arc)+target*arc
  else c.radius+=(target-c.radius)*(1-exp(-2.4*dt))
  const rate=c.sign*min(1.18,speed/max(9,c.radius))
  c.bearing=wrapAngle(c.bearing+dt*rate*(c.lifting?ease01((u-.28)/.4):.4+.6*ease))
  const cx=reef.x+sin(c.bearing)*c.radius,cz=reef.z+cos(c.bearing)*c.radius
  pos.x=cx;pos.z=cz
  const gate=c.lifting?ease01(u/.39):1
  const desired=max(c.targetHeight+.44*sin(t*1.12),overflight(cx,cz)+1.55)
  if(c.elapsed<=dt)c.pathHeight=desired
  c.pathHeight+=(desired-c.pathHeight)*(1-exp(-dt*(desired>c.pathHeight?11:3)))
  const requested=c.pathHeight
  const launch=c.entry.y+(requested-c.entry.y)*(c.lifting?gate:ease)
  pos.y=max(launch,gate*(1.55+clearance(cx,cz)))
  const tangent=c.bearing-c.sign*PI*.5
  const change=wrapAngle(tangent-yaw)*(1-exp(-(3.3+6*ease)*dt))
  yaw+=min(2.65*dt,max(-2.65*dt,change))
  tilt=c.startTilt*(1-ease)
  targetBank=-rate*.51
  // A perch taken mid-brake must preserve the speed for the next takeoff.
  c.cruise=throttle.cruise??speed
 }else if(c.mode==='approach'){
  yaw=c.startYaw+wrapAngle(c.finalYaw-c.startYaw)*ease01(u/.84)
  const floor=perchY(reef)
  approachPoint(c,u)
  speed=c.startSpeed*(1-u)
  tilt=c.startTilt*(1-ease)-.19*sin(PI*2*u)
  if(u>=1){
   c.mode='rest';c.elapsed=c.rested=0;speed=0
   pos.set(c.site.x,floor,c.site.z);fixFeet()
   if(!reef.wild)touchShore(reef)
   tilt=0
   saveSea()
  }
 }else if(c.mode==='rest'){
  if(avoidTide())return
  walkMove(dt)
  speed=0;tilt=0
  if(!stride.walking)c.rested+=dt
  if(!c.reef.wild&&!stride.walking&&c.rested>=3&&c.rested-dt<3){
   c.boost=hasPlace(c.reef,'pier')||hasPlace(c.reef,'nest')?5:3
   restedAt(c.reef)
   saveSea()
  }
 }else if(c.mode==='leave'){
  if(c.takeoffYaw!=null)yaw=c.startYaw+wrapAngle(c.takeoffYaw-c.startYaw)*smooth(min(1,1.85*u))
  const d=max(9,c.cruise*.72)*ease01((u-.35)/.9)
  pos.x=c.entry.x-sin(yaw)*d;pos.z=c.entry.z-cos(yaw)*d
  if(u<.2||!c.depart)c.depart=max(c.entry.y+3.2,overflight(pos.x,pos.z)+1.55)
  pos.y=c.entry.y+(c.depart-c.entry.y)*ease01(u/.78)
  pos.y=max(pos.y,(1.55+overflight(pos.x,pos.z))*ease01(u/.78))
  speed=c.cruise*smooth(u)
  tilt=.32*sin(PI*u)
  if(u>=1)freeCoast()
 }
 bank+=(targetBank-bank)*(1-exp(-dt*6.5))
 tailBank+=(bank-tailBank)*(1-exp(-8*dt))
 posePitch+=(tilt-posePitch)*(1-exp(-13*dt))
 rollInput=0
 tripDistance+=Math.hypot(pos.x-x0,pos.z-z0)
}
// Check eaves and canopies beyond the folded footprint. A tower beside
// the landing site can be taller than the first few metres of the climb.
function wingRoof(site){
 let top=rockyHeight(site.x,site.z,2)
 for(const r of nearReefs){
  const size=max(1,r.mesh.scale.x)
  for(const o of r.obstacles){
   if((site.x-r.x-o.x*size)**2+(site.z-r.z-o.z*size)**2<(o.r*size+4.35)**2)
    top=max(top,o.h*max(1,r.mesh.scale.y))
  }
 }
 return top
}
function updatePerch(dt){
 const u=coast.elapsed/max(.01,coast.duration)
 const closeRoof=coast.roof>coast.site?.y
 const approaching=coast.mode==='approach'?(closeRoof?ease01((u-(coast.direct?.01:.28))/.24):ease01((u-.53)/.4)):0
 const leaving=coast.mode==='leave'||(coast.mode==='circle'&&coast.lifting)
 const spread=leaving?min(ease01((u-.08)/.22),ease01((pos.y-coast.roof-.25)/1.45)):0
 const target=settled()?1:leaving?(coast.openFold||0)*(1-spread):approaching
 coast.fold+=(target-coast.fold)*(1-exp(-dt*(target>coast.fold?6:10)))
 if(coast.fold<.0005&&target===0)coast.fold=0
}
function refill(dt){
 if(seaMoment.move)return
 chargeSkim(dt)
 resupply(dt,shorelineSupply(),pos.y<2.85)
 if((keys.Space||cargo.held)&&pebble.visible&&t>=cargo.cooldown&&!groundMode())drop()
}
function stoneButton(airborne){
 const button=$('drop')
 const land=settled()
 const canThrow=pebble.visible&&t>=cargo.cooldown
 const enabled=land?!stride.jump:airborne&&!seaMoment.move
 // Empty is still pressable, so holding through the last part of a charge
 // can release the stone immediately, even after a slide from boost.
 touchAction('drop',true,land?'跳跃':'投石',enabled,enabled&&(land||canThrow))
 if(!isTouch())return
 if(!airborne){
  if(button.hasAttribute('data-stone')){
   delete button.dataset.stone
   button.style.removeProperty('--stone-fill')
  }
  return
 }
 // Use simulation time for both the refill and a full basket's short
 // throwing interval. Neither advances while paused.
 const cooldown=max(0,1-(cargo.cooldown-t)/cargo.interval)
 const progress=min(1,pebble.visible?cooldown:min(low,cooldown))
 const state=canThrow?'full':cooldown<.42?'cast':'charging'
 if(button.dataset.stone!==state)button.dataset.stone=state
 const fill=Math.floor(progress*360)+'deg'
 if(button.style.getPropertyValue('--stone-fill')!==fill)button.style.setProperty('--stone-fill',fill)
}
function coastHud(){
 const reef=localReef(),active=!!reef
 const preparing=!active&&falls.some(v=>v.source==='player')
 const c=coast
 const free=c.mode==='free'
 const airborne=!groundMode(),moving=airborne||settled()
 const onLand=settled()||c.mode==='approach'
 const layout=onLand?'land':shelf.mode?'build':c.mode
 if($('touch').dataset.mode!==layout)$('touch').dataset.mode=layout
 const landing=active||preparing
 const sail=free&&!shelf.mode
 if(!sail)touchReleases.get('touchSail')()
 touchAction('touchBank',free&&!seaMoment.move,shelf.mode?'收堤':'筑堤')
 if($('touchBank').ariaPressed!==String(shelf.mode))$('touchBank').ariaPressed=String(shelf.mode)
 updateStoneHandle(moving)
 touchAction('touchRange',free&&(shelf.mode||!!seaMoment.move),Math.round(shelf.range)+'米')
 touchAction('touchSail',sail)
 // Both thumb positions stay occupied through all flight and landing phases.
 // The upper slot exits construction, cancels landing or starts takeoff.
 touchAction('touchSpeed',!onLand&&!shelf.mode,null,airborne)
 touchAction('touchBrake',airborne&&!shelf.mode)
 touchAction('recenterView',manualView()&&lens.kept&&!lens.held&&!lens.home)
 $('buildBtn').hidden=!onMadeLand()
 pad.hidden=!moving
 stoneButton(airborne)
 touchAction('landButton',landing&&c.mode!=='leave',settled()?'起飞':c.mode==='approach'?'取消':'栖息')
 touchAction('orbitButton',landing&&moving&&!reef?.wild&&!seaMoment.move,c.mode==='circle'?'离开':'绕岛')
 const shorePanel=$('closeToLand'),stoneNote=$('strand')
 shorePanel.hidden=!active
 if(!stoneNote.hidden){
  if(active&&stoneNote.parentNode!==shorePanel)shorePanel.append(stoneNote)
  if(!active&&stoneNote.parentNode===shorePanel)shorePanel.before(stoneNote)
 }
 document.body.classList.toggle('resting',settled())
 if(!active)return
 if(reef.wild&&reef.notice&&$('line').textContent===reef.notice)$('line').classList.remove('show')
 const circle=c.mode==='circle'
 const f=settled()?'起飞':c.mode==='approach'?'取消':'栖息'
 const q=circle?'离开':'绕岛'
 let line=c.mode==='approach'?'收翼':c.mode==='leave'?'展翅':circle?'环飞':''
 if(settled()){
  if(stride.jump)line='跳跃'
  else if(stride.walking)line=stride.velocity>4.4?'快走':'步行'
  else line=c.rested<3?'休憩　'+Math.floor(c.rested/3*100)+'%':'歇息中'
 }
 const label=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value}
 label('landName',siteName(reef)+'　·　'+(reef.wild?(reef.kind===2?'天然孤岛':tidalPhase()):reef.n+' 石')+(line?'　'+line:''))
 const caption=isTouch()?'':reef.wild?(settled()?'F 起飞　WASD 步行　空格 跳跃':'F 栖息'):c.mode==='leave'?'':'F '+f+(c.mode==='approach'?'':'　 Q '+q)+(settled()?'　 WASD 步行　 Shift 快走　 空格 跳跃'+(reef.n>=3?'　 I 营造':''):'')
 label('landActions',caption)
 if(free&&t<hintUntil)hintUntil=t
}
$('landButton').onclick=()=>landOrFly()
$('orbitButton').onclick=()=>circleIsland()

function restPose(){
 const q=coast.fold
 feet.visible=q>.08&&!first
 feet.scale.y=.32+.68*q
 perchShade.visible=q>.8&&settled()&&!first
 perchShade.material.opacity=.28*q
 for(const w of wings){
  const {wing,tip,s}=w
  wing.scale.set(1-.525*q,1-.51*q,1-.675*q)
  wing.rotation.order='YXZ'
  wing.rotation.y=-s*1.236*q
  if(q>0){
   wing.rotation.z=wing.rotation.z*(1-q)-s*.186*q
   tip.rotation.z=tip.rotation.z*(1-q)-s*.055*q
   tip.rotation.y=tip.rotation.y*(1-q)-s*.39*q
   tip.rotation.x*=(1-q)
   flexWings(w,beat,0,wingLoad*(1-q),beat,t)
  }
 }
 if(q<=0)return
 body.position.y=body.position.y*(1-q)+q*.009*sin(t*2.4)
 body.rotation.x=body.rotation.x*(1-q)+q*(.085+.015*sin(t*1.88))
 body.rotation.z*=1-q
 body.rotation.y*=1-q
 head.rotation.x=head.rotation.x*(1-q)+q*(-.09-.15*Math.pow(max(0,sin(t*.96)),5))
 head.rotation.y=head.rotation.y*(1-q)+q*(.27*sin(t*.74)+.15*cos(t*1.25))
 head.rotation.z*=1-q
 for(const {tail,s} of tails){
  tail.rotation.y=tail.rotation.y*(1-q)-q*.12*s
  tail.rotation.x=tail.rotation.x*(1-q)-.166*q
 }
}
