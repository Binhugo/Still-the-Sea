// The gift is the material the swift already collected. Looking at it never pays twice.
const swiftGift=group(scene)
swiftGift.visible=false
for(const tone of [0x97dcdb,0xd59c58,0xf3edcf,0xffce75]){
 const piece=group(swiftGift)
 const front=[0,.09,.22],tip=[.31,.23,-.17],edge=[-.16,.13,-.12]
 folded(piece,[[tone,front,tip,edge],[tone,front,edge,[-.08,0,-.23]],[0xe8bf75,front,tip,[.12,0,-.23]]])
}
function leaveGift(land,last,age){
 const seat=land.lots.find(v=>v.key==='lodge'||v.key==='pier')||land.lots.find(v=>v.key==='nest')||land.wildNest
 if(!seat)return
 const y=seat.key==='lodge'?.48:seat.key==='pier'?.44:1.16
 const target=seat.model.localToWorld(V(.34,y,.38))
 swiftGift.position.copy(target)
 const k=seat.scale*1.3*ease01((age-.5)/.83)
 swiftGift.visible=k>.01
 swiftGift.scale.setScalar(k)
 swiftGift.rotation.y=seat.model.rotation.y
 swiftGift.children.forEach((gift,i)=>gift.visible=i===['青鳞','松枝','风羽','星砂'].indexOf(last))
}
const fisherWake=group(scene)
fisherWake.visible=false
const schoolMotion={level:0,age:0}
for(let i=0;i<7;i++){
 const fish=group(fisherWake)
 const l=[-.127,0,.07],r=[.127,0,.07],nose=[0,.04,-.47],tip=[0,.07,.43]
 folded(fish,[[0x59b7bd,l,r,nose],[0x246375,r,l,tip],[0xdef2da,nose,l,[0,-.14,.16],r],
  [0x79c9cc,tip,[.24,.11,.61],l],[0xafe0df,tip,[-.19,.19,.55],r],
  [0xbfe5de,nose,[-.49,.29,.09],l],[0xe9e8d2,nose,[.46,.26,.13],r]])
}
function companionShoal(dt){
 const active=journal.friend==='fisher'&&!boundToCoast()&&aero.glide>.53&&pos.y<10&&!encounter&&!wonder&&journal.eventsOn
 const s=schoolMotion
 s.level+=((active?1:0)-s.level)*(1-exp(-dt*3.5))
 fisherWake.visible=s.level>.04
 if(!fisherWake.visible)return
 s.age+=dt
 const heading=follow.heading
 fisherWake.children.forEach((fish,i)=>{
  const u=(s.age*.83+.18*i)%1
  const d=6+(i%3)*1.9+7*u,side=6.44+i%4*1.31
  const x=pos.x+side*cos(heading)-d*sin(heading),z=pos.z-side*sin(heading)-d*cos(heading)
  const h=swell(x,z)-.69+s.level*4*u*(1-u)*(1.7+.48*sin(i))
  fish.visible=h>-.97&&groundSurface(x,z)<=.08&&Math.hypot(x-pos.x,z-pos.z)>5.7
  fish.position.set(x,h,z)
  fish.rotation.set(.96*(1-2*u),heading+.13*sin(i),.18*cos(u*PI),'YXZ')
 })
}
