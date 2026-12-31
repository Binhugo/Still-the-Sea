// A companion uses its own pose and trajectory. Turning the camera has no
// bearing on the helper's flight or where it launches a stone.
const flock=group(scene),wingmates={}
const follow={lastDrop:-20,heading:0,ready:false,anchor:V(),phase:0,angle:0,radius:0,roll:0,pitch:0}
function littleBird(kind,parent=flock){
 const white=kind==='gull',fisher=kind==='fisher'
 const bird=group(parent),leftRight=[],beak=white?0xd9a354:fisher?0x233b4d:0xceb98a
 const belly=white?0xfaf6df:fisher?0xeea744:0xd8e4eb,back=white?0xb2c9ce:fisher?0x218794:0x1e354e
 const cap=white?0xf2f5e7:fisher?0x66d6cc:0x365b6b,tip=white?0x405969:fisher?0x184969:0x172841,trim=white?0x839ea9:fisher?0xf6dfb1:0x7a4645
 const parts=[bird]
 for(const side of [-1,1]){
  const P=(x,y,z)=>[side*x,y,z]
  const crest=P(0,fisher?.27:.21,-.29),neck=P(.145,.1,-.24),bill=P(0,.08,fisher?-.88:-.62)
  const fork=P(fisher?.15:white?.226:.366,.017,fisher?.69:white?.84:1.2)
  const nose=P(.092,.065,-.445),chest=P(0,-.095,-.22),flank=P(.17,0,.12),tail=P(0,.04,.56)
  paper(bird,[
   [beak,bill,nose,P(0,.134,-.426)],[tip,bill,P(0,.02,-.43),nose],
   [cap,crest,P(0,.134,-.426),nose,neck],[belly,nose,P(0,.02,-.43),chest,neck],
   [back,crest,neck,flank,P(0,.117,.04)],[belly,chest,flank,neck],[belly,chest,P(0,-.105,.08),flank],
   [tip,P(0,-.105,.08),tail,flank],[back,flank,tail,P(0,.117,.04)],
   [back,P(0,.04,.41),P(.12,.03,.36),fork],
   [trim,P(0,.04,.41),fork,P(0,.006,.64)]
  ])
  if(fisher)paper(bird,[[trim,nose,P(.15,.09,-.235),P(.15,.015,-.183)],
    [cap,crest,neck,P(.124,.19,-.049)],[tip,neck,P(.124,.19,-.049),P(.163,.083,-.081)]])
  const w=group(bird,side*.107,.051,-.095),hand=group(w,side*.702,.105,-.153)
  leftRight.push({w,hand,side});parts.push(w,hand)
  const A=P(0,0,-.089),B=P(0,0,.36),C=P(.702,.105,-.153),D=P(.702,.11,.21),E=P(.32,.146,.052)
  paper(w,[[cap,A,C,E],[back,C,D,E],[belly,D,B,E],[back,B,A,E]])
  const pivot=P(0,0,0),elbow=P(0,.005,.363),ridge=P(.477,.086,.07)
  const length=white?1.085:fisher?.722:.866
  paper(hand,[
   [back,pivot,ridge,elbow],[cap,ridge,P(length,.175,.25),pivot],
   [tip,ridge,P(length,.175,.25),P(.665,.081,.31)],
   [trim,ridge,P(.665,.081,.31),elbow],[tip,P(.665,.081,.31),elbow,P(.82,.105,.462)],
   [back,elbow,P(.59,.039,.424),P(.665,.081,.31)]
  ])
 }
 for(const part of parts){crease(part);sheets.delete(part)}
 bird.visible=false
 return {bird,leftRight}
}
function refreshFriend(){
 const kind=journal.friend
 if(kind&&!wingmates[kind])wingmates[kind]=littleBird(kind)
 for(const [key,actor] of Object.entries(wingmates))actor.bird.visible=key===kind
 flock.visible=!!kind
 follow.ready=false
 follow.lastDrop=-20
}
function flapCompanion(actor,phase,power){
 for(const {w,hand,side} of actor.leftRight){
  w.rotation.z=side*(.18+power*.79*sin(phase))
  hand.rotation.z=side*(-.24+.41*power*sin(phase-1.04))
 }
}
// Only a camera passing right through a bird needs a translucent material.
// Never fade the shared paper on Jingwei, the other birds or the landscape.
function nearLens(actor,coords){
 const opacity=ease01((cam.position.distanceTo(coords)-1.45)/2.15)
 if(opacity===1&&!actor.dim)return
 if(!actor.fade){
  actor.fade=paperStock.clone()
  actor.fade.transparent=true;actor.fade.depthWrite=false
 }
 actor.fade.opacity=opacity
 if(actor.dim!==(opacity<1)){
  actor.dim=opacity<1
  actor.bird.traverse(o=>{if(o.isMesh)o.material=actor.dim?actor.fade:paperStock})
 }
}
function animateCompanion(dt){
 const kind=journal.friend
 if(!kind||!flying){flock.visible=false;return}
 flock.visible=true
 if(!wingmates[kind])refreshFriend()
 const actor=wingmates[kind],swift=kind==='swift',fisher=kind==='fisher'
 const age=max(0,t-follow.lastDrop)
 const returning=(1-exp(-age*12))*exp(-age*1.88)
 const roost=settled(),side=swift?-1:1
 const rollTuck=aero.roll?sin(PI*aero.roll)**2:0
 const x=side*(4.55+sin(t*.73)*.5+rollTuck*.85)
 const skim=fisher&&!boundToCoast()?aero.glide*bell(pos.y-4,10):0
 const ahead=4.5+1.55*sin(t*.52)+returning*3+skim*3.2
 const demand=yaw+Math.atan2(x,-ahead)
 const radius=roost?max(9.4,min(16,reefSize(coast.reef.n)*.82)):max(6.45,Math.hypot(x,ahead))
 const air=roost?1.95+.28*sin(2*follow.angle):1.36+.58*sin(t*1.83)-returning*1.5+rollTuck*.56
 const coords=flock.position
 // A chase in world coordinates loses several metres at full speed. Approach
 // the slot on an arc so an about-face or take-off never cuts across the tail.
 const reset=!follow.ready||coords.distanceToSquared(pos)>2500
 if(reset){
  follow.angle=demand;follow.radius=radius;follow.ready=true
  follow.heading=yaw;follow.roll=follow.pitch=0
 }
 const weight=1-exp(-dt*6.7)
 const turn=wrapAngle(demand-follow.angle)*weight
 follow.angle=wrapAngle(follow.angle+(roost?dt*.438:max(-dt*3.5,min(dt*3.5,turn))))
 follow.radius+=(radius-follow.radius)*(1-exp(-dt*3.2))
 const target=follow.anchor.set(pos.x+follow.radius*sin(follow.angle),pos.y+air,pos.z+follow.radius*cos(follow.angle))
 const safe=max(1.85+swell(target.x,target.z),overflight(target.x,target.z)+.16)
 const high=max(target.y*(1-skim)+skim*(1.33+swell(target.x,target.z)),safe+.91-.8*skim)
 const rise=high>coords.y?12:5.8
 target.y=reset?high:max(safe,coords.y+(high-coords.y)*(1-exp(-dt*rise)))
 const bearing=roost?follow.angle-PI/2:yaw
 follow.heading+=wrapAngle(bearing-follow.heading)*(1-exp(-dt*7))
 const roll=roost?.28:clamp(wrapAngle(bearing-follow.heading)*1.28-bank*.34)*.78
 const pitch=reset?0:Math.atan2(target.y-coords.y,max(.01,metersTo(coords,target)))
 follow.roll+=(roll-follow.roll)*weight
 follow.pitch+=(pitch*.65-.27*returning-follow.pitch)*weight
 coords.copy(target)
 flock.rotation.set(follow.pitch,follow.heading,follow.roll,'YXZ')
 follow.phase+=dt*(swift?9.8:fisher?12.2:6.94)
 const power=.15+.7*Math.pow(max(0,sin(t*1.32+.8)),2)+.13*returning
 flapCompanion(actor,follow.phase,power)
 actor.bird.scale.setScalar(swift?.57:fisher?.61:.81)
 nearLens(actor,coords)
}
function assistPlayer(reef){
 const kind=journal.friend
 if(kind==='gull'){
  journal.gullBeat=(journal.gullBeat+1)%3
  if(journal.gullBeat===0){
   const origin=follow.ready?flock.localToWorld(V(0,.056,-.48)):pos.clone().add(V(2,1.1,-2))
   tossFrom(origin,3,reef,'friend',.35)
   follow.lastDrop=t
  }
 }else if(kind==='swift'){
  journal.swiftBeat=(journal.swiftBeat+1)%2
  if(!journal.swiftBeat){
   if(carryCount()<capacity())storeStones(carryCount()+1)
   else cargo.delivery=true
   gainShells(1)
   follow.lastDrop=t
  }
 }
}
