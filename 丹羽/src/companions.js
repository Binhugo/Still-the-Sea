// A companion uses its own pose and trajectory. Turning the camera has no
// bearing on the helper's flight or where it launches a stone.
const flock=group(scene),wingmates={}
const follow={last:'',lastDrop:-20,heading:0,ready:false,anchor:V(),move:V(),phase:0}
function littleBird(kind){
 const white=kind==='gull'
 const bird=group(flock),leftRight=[],beak=white?0xd9a354:0xceb98a
 const belly=white?0xfaf6df:0xd8e4eb,back=white?0xb2c9ce:0x1e354e
 const cap=white?0xf2f5e7:0x365b6b,tip=white?0x405969:0x172841,trim=white?0x839ea9:0x7a4645
 const parts=[bird]
 for(const side of [-1,1]){
  const P=(x,y,z)=>[side*x,y,z]
  const crest=P(0,.21,-.29),neck=P(.145,.1,-.24),bill=P(0,.08,-.62)
  const nose=P(.092,.065,-.445),chest=P(0,-.095,-.22),flank=P(.17,0,.12),tail=P(0,.04,.56)
  paper(bird,[
   [beak,bill,nose,P(0,.134,-.426)],[tip,bill,P(0,.02,-.43),nose],
   [cap,crest,P(0,.134,-.426),nose,neck],[belly,nose,P(0,.02,-.43),chest,neck],
   [back,crest,neck,flank,P(0,.117,.04)],[belly,chest,flank,neck],[belly,chest,P(0,-.105,.08),flank],
   [tip,P(0,-.105,.08),tail,flank],[back,flank,tail,P(0,.117,.04)],
   [back,P(0,.04,.41),P(.12,.03,.36),P(white?.226:.366,.017,white?.84:1.2)],
   [trim,P(0,.04,.41),P(white?.226:.366,.017,white?.84:1.2),P(0,.006,.64)]
  ])
  const w=group(bird,side*.107,.051,-.095),hand=group(w,side*.702,.105,-.153)
  leftRight.push({w,hand,side});parts.push(w,hand)
  const A=P(0,0,-.089),B=P(0,0,.36),C=P(.702,.105,-.153),D=P(.702,.11,.21),E=P(.32,.146,.052)
  paper(w,[[cap,A,C,E],[back,C,D,E],[belly,D,B,E],[back,B,A,E]])
  const pivot=P(0,0,0),elbow=P(0,.005,.363),ridge=P(.477,.086,.07)
  const length=white?1.085:.866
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
function animateCompanion(dt){
 const kind=journal.friend
 if(!kind||!flying){flock.visible=false;return}
 flock.visible=true
 if(!wingmates[kind])refreshFriend()
 const {bird,leftRight}=wingmates[kind],swift=kind==='swift'
 const returning=exp(-max(0,t-follow.lastDrop)*1.88)
 const roost=settled()
 const side=swift?-1:1
 const circle=coast.mode==='circle'
 const x=side*(4.55+sin(t*.73)*.5)*(circle?.82:1)
 const ahead=4.5+1.55*sin(t*.52)+returning*3
 const air=1.36+.58*sin(t*1.83)-returning*1.5
 const target=follow.anchor.set(pos.x+x*cos(yaw)-ahead*sin(yaw),pos.y+air,pos.z-x*sin(yaw)-ahead*cos(yaw))
 if(roost){
  const angle=t*.438
  const d=max(9.4,min(16,reefSize(coast.reef.n)*.82))
  target.set(pos.x+d*sin(angle),pos.y+1.65+.28*sin(2*angle),pos.z+d*cos(angle))
 }
 target.y=max(target.y,clearance(target.x,target.z)+.86,overflight(target.x,target.z)-.64)
 const coords=flock.position
 if(!follow.ready||target.distanceToSquared(coords)>2500){
  coords.copy(target);follow.heading=yaw;follow.ready=true
 }
 follow.move.subVectors(target,coords)
 coords.lerp(target,1-exp(-dt*(roost?4.5:7.7)))
 let bearing=roost?t*.438-PI/2:yaw
 if(!roost&&follow.move.lengthSq()>.25)bearing+=wrapAngle(Math.atan2(-follow.move.x,-follow.move.z)-yaw)*.3
 follow.heading+=wrapAngle(bearing-follow.heading)*(1-exp(-dt*7))
 const roll=roost?.28:clamp(wrapAngle(bearing-follow.heading)*1.28)-bank*.34
 flock.rotation.set((roost?0:tilt)*.74-.34*returning,follow.heading,roll,'YXZ')
 follow.phase+=dt*(swift?9.8:6.94)
 const power=.15+.7*Math.pow(max(0,sin(t*1.32+.8)),2)+.13*returning
 for(const {w,hand,side} of leftRight){
  w.rotation.z=side*(.18+power*.79*sin(follow.phase))
  hand.rotation.z=side*(-.24+.41*power*sin(follow.phase-1.04))
 }
 bird.scale.setScalar(swift?.57:.81)
 // Let the camera pass behind a circling companion, even at max zoom.
 if(roost&&cam.position.distanceToSquared(coords)<5.76)flock.visible=false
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
