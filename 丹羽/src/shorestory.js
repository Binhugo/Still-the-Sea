// A few quiet seconds after a landing. No prompt, control lock, camera cut or objective.
const smallFold=group(scene)
smallFold.visible=false
for(let j=0;j<8;j++){
 const tip=(k,r,y)=>[r*sin(k*PI*.25),y+.06*sin(k*PI*.5),r*cos(k*PI*.25)]
 const a=tip(j,.49,.42),b=tip(j+1,.49,.42),c=tip(j,.24,.02),d=tip(j+1,.24,.02)
 const mid=tip(j+.52,.54,.56)
 paper(smallFold,[[j%2?0xffefc6:0xd7bb95,a,c,b],[0xad8062,c,d,b],[0xf5e4c9,a,b,mid],
  [0xc6936d,a,b,[0,.15,0]],[0xe7d2a9,[0,.15,0],mid,b]])
}
folded(smallFold)
function shoreStory(age){
 if(coast.reef?.wild)return
 const land=coast.reef,visit=reunions.get(land)
 if(!visit)return false
 const i=shoreIndex(land),cell=hearth.life[i]
 if(!cell)return false
 const knot=land.lots.find(l=>l.key==='oldKnot')
 const lamp=land.lots.find(l=>['lodge','lamp','pier','redKnot','oldKnot'].includes(l.key))
 if(!visit.story){
  if(knot&&!(cell.mem&2))visit.story='oldThread'
  else if(lamp&&!(cell.mem&1)&&(land.wildNest||hasPlace(land,'nest')||cell.stage>=2))visit.story='secondNest'
  else visit.story='bow'
 }
 const which=visit.story
 if(which==='bow')return false
 if(which==='oldThread'&&knot){
  const f=ease01(age/1.24)*bell(age-3.12,1.67)
  const tie=knot.joints.find(o=>o.userData.knot)
  if(tie){tie.rotation.x=-f*(.82+.14*sin(4*age));tie.rotation.z+=f*.35}
  head.rotation.y+=1.34*f
  head.rotation.z-=.34*f
  head.rotation.x-=f*(.49+.085*cos(6*age))
  if(age>1.76&&!(cell.mem&2)){cell.mem|=2;keepScrap(which)}
 }else if(which==='secondNest'&&lamp){
  const roof=lamp.key==='lodge'||lamp.key==='pier'
  const site=lamp.model.localToWorld(roof?V(-.64,lamp.key==='lodge'?.48:.32,.39):V(.45,.21,.26))
  if(!roof)site.y=groundSurface(site.x,site.z)+.028
  smallFold.position.copy(site)
  smallFold.rotation.set(.08,.29,-.14)
  smallFold.scale.setScalar(ease01(age/1.13)*lamp.scale*(roof?.73:.53))
  smallFold.visible=true
  if(age>1.36&&!(cell.mem&1)){cell.mem|=1;keepScrap(which)}
 }
 return true
}
// A short loose thread crosses the wing during a goose encounter.
const redFragments=group(rig)
redFragments.visible=false
for(let j=0;j<11;j++){
 const fleck=group(redFragments)
 folded(fleck,[[0xff7146,[-.087,0,0],[0,.026,.036],[.13,0,0]],
 [0xc52922,[-.087,0,0],[0,-.048,-.026],[.13,0,0]]],signalStock)
}
function brushWing(){
 const a=wonder
 redFragments.visible=!!(a&&a.kind==='geese'&&a.seen&&journal.eventsOn&&!first&&!boundToCoast())
 if(!redFragments.visible)return
 a.brushed??=t
 const age=t-a.brushed
 if(age>3.45){redFragments.visible=false;return}
 for(const [j,o] of redFragments.children.entries()){
  const u=(age-j*.093)/2.31,reach=ease01(u)
  o.visible=u>0&&u<1
  if(!o.visible)continue
  o.position.set(-5.9+5.6*reach,1.12+.31*sin(u*7.1)+.038*j,-1.6+2.62*reach)
  o.rotation.set(1.24*u,.38*cos(7*u),.21*j+.4*sin(age*3.2))
  o.scale.setScalar(.94*sin(PI*u))
 }
}
