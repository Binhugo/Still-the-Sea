// Encounters use simulation time. None can take control of the flight.
const encounters={
 wind:{name:'穿云',task:'接连穿过三道风门',tip:'穿过风门，顺着前方新出现的风门转向。错过后还可以回头再穿。',reward:9,cost:1},
 sail:{name:'一叶舟',task:'贴海掠过金旗旁',tip:'认准金色小旗，离海 7 米以内，从船旁掠过。经过桅杆时会托起双翼。',reward:12,cost:1},
 whale:{name:'鲸息',task:'降到 16 米内伴鲸而飞',tip:'鲸换气时跃出水面，留下长长的水痕。在 16 米以下靠近它，精卫会自动抬高让过鲸背。',reward:16,cost:2},
 tide:{name:'金潮',task:'沿岸追上两次金潮',tip:'在环飞时经过金色浪尖，等小菱形落进金线再投石。两次命中即可，多投无妨。',reward:10,cost:1}
}
const encounterLayer=group(scene),eventModels={}
let encounter=null,quietFor=16+Math.random()*9,lastEvent='',weatherDeck=[]
const farEvent=V(),windVector=V(),eventBearing=V(),eventPrev=V()
const maxCharges=6
const eventPanel=$('encounter'),eventPointer=$('eventPointer')
function nextCourse(){
 if(!weatherDeck.length){
  weatherDeck=['sail','whale','wind']
  for(let i=weatherDeck.length-1;i>=1;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[weatherDeck[i],weatherDeck[j]]=[weatherDeck[j],weatherDeck[i]]
  }
  if(weatherDeck[2]===lastEvent)weatherDeck.reverse()
 }
 return weatherDeck.pop()
}
function encounterModel(key){
 if(!eventModels[key]){
  const root=group(encounterLayer)
  const actor={root}
  if(key==='wind')actor.gate=windGate(root)
  else if(key==='sail')Object.assign(actor,paperBoat(root))
  else if(key==='whale')Object.assign(actor,blueWhale(root))
  else actor.crest=tideStars(root)
  eventModels[key]=actor
 }
 return eventModels[key]
}
function nextGate(e){
 const d=max(42,min(108,speed*3.95)),side=e.step===0?0:e.side*(e.step===1?1:-1)
 const aim=Math.atan2(side*(6+Math.random()*6),d)
 const height=min(59,max(10,pos.y+side*(3+Math.random()*3)))
 for(const delta of [0,.29,-.29,.55,-.55,.83,-.83]){
  const turn=yaw-aim+delta
  const x=pos.x-d*sin(turn),z=pos.z-d*cos(turn)
  if(!clearSeaLane(x,z,11))continue
  e.mark.set(x,height,z);e.root.rotation.y=turn
  e.root.position.copy(e.mark)
  e.normal.set(sin(turn),0,cos(turn))
  e.gateStart=e.age;e.actor.gate.scale.setScalar(.14)
  eventPrev.copy(pos)
  return true
 }
 return false
}
function eventWater(e){
 const p=e.root.position
 if(e.kind==='whale'){
  // Check the whole swim, including the dive after the last possible pass.
  const dx=-e.side*3.12*29,dz=-1.48*29,h=e.root.rotation.y
  return clearSeaLane(p.x,p.z,24,dx*cos(h)+dz*sin(h),dz*cos(h)-dx*sin(h))
 }
 return clearSeaLane(p.x,p.z,e.kind==='wind'?11:7)
}
function nextTide(e){
 // A predictable approach window within a random stretch of shore.
 const rate=min(1.18,speed/max(9,coast.radius))
 const span=min(PI*.86,max(.35,rate*(3.85+Math.random()*1.6)))
 e.angle=wrapAngle(coast.bearing+coast.sign*span)
 e.tolerance=min(.48,max(.058,rate*.45))
 e.width=span
}
function tideGap(e){return wrapAngle(e.angle-coast.bearing)*coast.sign}
function startEncounter(kind){
 if(encounter||wonder||mail||shelf.mode||!Object.hasOwn(encounters,kind)||!journal.eventsOn||groundMode())return false
 if((kind==='tide')!==(coast.mode==='circle'))return false
 const actor=encounterModel(kind)
 const side=Math.random()<.5?-1:1
 const e={kind,actor,root:actor.root,age:0,step:0,side,mark:V(),normal:V(),rewarded:false,coastCount:count,
  time:kind==='wind'?42:kind==='tide'?29:kind==='sail'?30:24}
 e.root.visible=false
 e.root.rotation.set(0,yaw,0)
 if(kind==='wind'){if(!nextGate(e))return false}
 else if(kind==='tide')nextTide(e)
 else{
  const whale=kind==='whale'
  const dist=max(60,min(154,speed*5.1))
  e.apex=min(8,max(2.85,dist/max(3.52,speed-1.48)-.85))
  const offset=whale?min(36,max(14,3.12*e.apex+6)):7+Math.random()*4.5
  for(const direction of [side,-side]){
   e.side=direction
   const x=pos.x-sin(yaw)*dist+cos(yaw)*direction*offset,z=pos.z-cos(yaw)*dist-sin(yaw)*direction*offset
   e.root.position.set(x,0,z)
   if(!eventWater(e))continue
   e.mark.set(x,1,z)
   break
  }
  if(!e.mark.y)return false
 }
 e.root.visible=true
 encounter=e
 lastEvent=kind
 eventPanel.dataset.kind=kind
 $('eventName').textContent=encounters[kind].name
 $('eventTask').textContent=encounters[kind].task
 return true
}
function retireEvent(){
 if(!encounter)return
 uniforms.guest.value.w=0
 encounter.root.visible=false
 encounter=null
 eventPanel.hidden=eventPointer.hidden=true
 quietFor=33+Math.random()*34
}
function winEvent(e){
 if(encounter!==e||e.rewarded)return
 e.rewarded=true
 const data=encounters[e.kind],money=data.reward+(journal.friend==='swift'?4:0)
 const extra=min(maxCharges-journal.charges,data.cost)
 journal.charges+=extra
 journal.records[e.kind]++
 gainShells(money)
 storeStones(capacity())
 markJournal()
 showLine(data.name+'　·　拾得 '+money+' 贝'+(extra?'　潮石 +'+extra:'　已补满石子'),4.2)
 const p=e.mark
 for(let i=0;i<44;i++){
  const a=i*PI/22
  sprayBit(p.x+2*sin(a),p.y+.46,p.z+2*cos(a),5*sin(a),5+Math.random()*6,5*cos(a),.19,.8+Math.random()*.72)
 }
 if(e.kind==='whale'){e.fade=4.5;eventPointer.hidden=eventPanel.hidden=true}
 else retireEvent()
}
function tideShot(){
 const e=encounter
 if(!e||e.kind!=='tide'||coast.mode!=='circle'||Math.abs(tideGap(e))>e.tolerance)return 0
 e.step++;journal.hits++
 if(e.step===2)winEvent(e)
 else{nextTide(e);showLine('击中金潮　·　此投多三石',1.85)}
 return 3
}
function useTide(){
 if(!flying||paused||pending||seaMoment.move)return
 if(!journal.charges)return showLine('完成奇遇可拾得潮石',2)
 if(groundMode())return showLine('起飞后，可在岛岸上方使用潮石',2.5)
 const land=shorelineSupply()
 if(!land||land.wild)return showLine('再靠近自筑岛岸一些，便可使用潮石',2.2)
 if(cargo.tideUntil>t)return
 cargo.tideUntil=t+1.25
 journal.charges--
 nod=.93
 const origin=pebble.getWorldPosition(V())
 for(let i=-2;i<=2;i++){
  const p=origin.clone()
  p.y+=.09*i*i;p.x+=i*.22*cos(yaw);p.z-=i*.22*sin(yaw)
  tossFrom(p,2,land,'tide',i*.39)
 }
 markJournal()
 showLine('潮石散落　·　十石归岸',2)
}
$('chargeBtn').onclick=useTide
function shiftEncounter(shift){
 if(wonder){shift(wonder.model.root.position);const g=uniforms.glass.value;g.x=wonder.model.root.position.x;g.y=wonder.model.root.position.z}
 if(!encounter)return
 shift(encounter.root.position);shift(encounter.mark);shift(eventPrev)
}
function encounterFrame(dt){
 if(family.pod&&!wonder&&!encounter&&!mail)return
 if(wonderPass(dt))return
 if(mail)return mailFrame(dt)
 if(!journal.eventsOn||shelf.mode||guide){if(encounter)retireEvent();return}
 const circle=coast.mode==='circle'
 if(!encounter){
  if(!dt||groundMode())return
  quietFor-=dt
  if(quietFor<=0){
   let kind=circle?'tide':nextCourse()
   if(pos.y>38&&kind!=='wind'&&!circle){
    weatherDeck.unshift(kind)
    const index=weatherDeck.indexOf('wind')
    if(index!==-1)weatherDeck.splice(index,1)
    kind='wind'
   }
   if(!startEncounter(kind))quietFor=5
  }
  return
 }
 const e=encounter,a=e.actor
 if(e.kind!=='tide'&&e.coastCount!==count){
  e.coastCount=count
  if(!eventWater(e)){
   if(e.kind!=='wind'||!nextGate(e)){retireEvent();quietFor=9;return}
  }
 }
 if(groundMode()||circle!==(e.kind==='tide')){retireEvent();quietFor=12+Math.random()*13;return}
 e.age+=dt
 e.time-=dt
 if(e.time<=0&&!e.rewarded){retireEvent();return}
 const age=e.age
 if(e.kind==='wind'){
  a.gate.rotation.z=(e.step%2?-1:1)*age*.37
  a.gate.scale.setScalar(.14+.86*ease01((age-e.gateStart)/.48))
  // Test the moving flight segment against the gate plane at high speed.
  const before=windVector.subVectors(eventPrev,e.mark).dot(e.normal)
  const after=windVector.subVectors(pos,e.mark).dot(e.normal)
  if(before*after<=0&&before!==after){
   const q=before/(before-after)
   windVector.copy(eventPrev).lerp(pos,q)
   if(windVector.distanceTo(e.mark)<=7.36){
    if(++e.step===3)winEvent(e)
    else if(!nextGate(e)){retireEvent();quietFor=8}
   }
  }
  eventPrev.copy(pos)
 }else if(e.kind==='tide'){
  const reef=coast.reef
  const r=coastRadius(reef,e.angle)*1.04
  e.mark.set(reef.x+r*sin(e.angle),.47,reef.z+r*cos(e.angle))
  e.mark.y=max(e.mark.y,clearance(e.mark.x,e.mark.z)+.4)
  e.root.position.copy(e.mark)
  e.root.rotation.y=e.angle
  a.crest.position.y=.4+.35*sin(age*4.2)+.42*swell(e.mark.x,e.mark.z)
  if(tideGap(e)<-e.tolerance&&tideGap(e)>-PI*.85)nextTide(e)
 }else if(e.kind==='sail'){
  const {x,z}=e.root.position
  e.mark.y=.77+.81*swell(x,z)
  uniforms.guest.value.set(x,z,0,.8)
  const along=e.root.rotation.y+1.19
  uniforms.guestDrift.value.set(sin(along),cos(along),3.35,1.28)
  const vessel=a.vessel
  vessel.position.y=e.mark.y-.79
  const slope=.68*(swell(x+.82,z)-swell(x-.82,z))
  vessel.rotation.set(.08*sin(age*1.9),-.36+.14*sin(age),.39*slope,'YXZ')
  a.pennant.rotation.y=.35*sin(age*4.96)
  if(metersTo(pos,e.mark)<=12&&pos.y-terrainLift<=7)winEvent(e)
 }else{
  const {whale,swim}=a
  const enter=smooth(min(1,age/2.3))
  const crest=(age-e.apex)*1.09
  let lift=.28+3.23*cos(crest)-4.21*(1-enter)
  if(e.rewarded){
   e.fade-=dt
   if(e.fade<=0)return retireEvent()
   lift-=10*(1-e.fade/4.5)**2
  }
  whale.position.set(-e.side*age*3.12,lift,-1.48*age)
  const pitch=-.31*sin(crest)
  whale.rotation.set(pitch,e.side*1.18,e.side*(.16+.29*cos(crest)),'YXZ')
  swim(age)
  e.mark.copy(whale.position).applyQuaternion(e.root.quaternion).add(e.root.position)
  const along=e.root.rotation.y+whale.rotation.y
  const wash=min(1,max(0,(lift+3.88)*.41))
  uniforms.guest.value.set(e.mark.x,e.mark.z,lift,wash)
  uniforms.guestDrift.value.set(sin(along),cos(along),14.36,4.52)
  e.mark.y=max(1,e.mark.y+2.62)
  if(crest>-.77&&!e.surfaced){
   e.surfaced=true
   if(liveSound&&acoustics)acoustics.splash(pos.distanceTo(e.mark),e.side*.56)
  }
  if(Math.abs(lift)<3.08&&Math.random()<dt*24){
   const wave=whale.localToWorld(farEvent.set((Math.random()-.5)*7.24,0,-8.2+Math.random()*16))
   const dir=Math.random()>.5?-1:1
   sprayBit(wave.x,swell(wave.x,wave.z)+.1,wave.z,dir*3*cos(along),4+Math.random()*4,-dir*3*sin(along),.16,.82)
  }
  if(lift>-.82&&Math.random()<dt*9){
   const mouth=whale.localToWorld(farEvent.set((Math.random()-.5)*4,3,-5))
   const fountain=cos(crest)>.55
   for(let i=0;i<(fountain?5:2);i++){
    sprayBit(mouth.x,mouth.y,mouth.z,(Math.random()-.5)*4,(fountain?9:2)+Math.random()*5,(Math.random()-.5)*4,.12+Math.random()*.105,1.27)
   }
  }
  if(!e.rewarded&&pos.y<=16&&metersTo(pos,e.mark)<22)winEvent(e)
 }
}
function encounterHud(){
 const charges=journal.charges
 const touch=isTouch()
 const shore=!!charges&&!groundMode()&&!seaMoment.move&&!!shorelineSupply()&&!shorelineSupply().wild
 const canScatter=shore&&!(cargo.tideUntil>t)
 $('currentCharge').hidden=touch?!canScatter:!charges||groundMode()
 touchAction('chargeBtn',touch&&canScatter)
 if(charges){
  const caption=(touch?'':'X　')+'潮石 × '+charges
  if($('chargeCount').textContent!==caption)$('chargeCount').textContent=caption
  $('currentCharge').classList.toggle('charged',shore)
  if(touch&&$('chargeBtn').dataset.count!==String(charges)){
   $('chargeBtn').dataset.count=charges
   $('chargeBtn').setAttribute('aria-label','散投，剩余潮石 '+charges)
  }
 }
 const e=encounter
 eventPointer.hidden=eventPanel.hidden=!e||e.rewarded
 if(!e||e.rewarded)return
 const tide=e.kind==='tide',wind=e.kind==='wind'
 let info=(tide?e.step+' / 2　':wind?e.step+' / 3　':'')+Math.ceil(e.time)+' s'
 if($('eventMeter').textContent!==info)$('eventMeter').textContent=info
 if(tide){
  const gap=tideGap(e)
  const ready=Math.abs(gap)<=e.tolerance
  const r=min(1,max(0,.762-.176*gap/e.tolerance))
  $('tideMeter').lastElementChild.style.left=(100*r)+'%'
  eventPanel.classList.toggle('catch',ready)
  const message=ready?(isTouch()?'现在投石':'按空格投石'):'菱形进入金线时投石'
  if($('eventTask').textContent!==message)$('eventTask').textContent=message
  eventPointer.hidden=true
  return
 }
 eventPanel.classList.remove('catch')
 const d=pos.distanceTo(e.mark)
 pointEvent(e.mark,d,wind,wind?0:e.kind==='whale'?6.8:5.5)
}
function pointEvent(target,d,wind,lift){
 cam.updateMatrixWorld()
 const v=eventBearing.copy(target)
 v.y+=lift
 v.applyMatrix4(cam.matrixWorldInverse)
 const x=v.x*cam.projectionMatrix.elements[0],y=-v.y*cam.projectionMatrix.elements[5]
 const sign=v.z>0
 const bx=max(.52,1-114/innerWidth),by=.58
 const px=sign?(x<0?-1:1):x,py=sign?0:y
 const edge=max(Math.abs(px)/bx,Math.abs(py)/by)
 const scale=max(edge,-v.z,.0001)
 const outside=sign||edge>-v.z
 eventPointer.hidden=!outside&&(d<28||wind)
 eventPointer.style.left=(50+50*px/scale)+'%'
 eventPointer.style.top=(50+50*py/scale)+'%'
 eventPointer.classList.toggle('outside',outside)
 eventPointer.style.setProperty('--a',Math.atan2(py,px*cam.aspect)+'rad')
 const caption=Math.round(d)+' m'
 if(eventPointer.lastElementChild.textContent!==caption)eventPointer.lastElementChild.textContent=caption
}
Object.assign(patterns,{
 wind:Array.from({length:12},(_,i)=>{
  const dot=(r,d)=>[64+r*cos(.5236*i+d),58+r*sin(.5236*i+d)].join(',')
  return [i%3===0?'#edc781':i%2===0?'#96b1b6':'#e4efe7',dot(33,-.19)+' '+dot(i%3===0?56:47,-.25)+' '+dot(34,.27)]
 }),
 whale:[['#537984','7,57 18,44 54,39 86,50 97,63 108,24 113,60 100,79 55,89 20,81'],
  ['#82a6ab','7,57 18,44 55,39 40,57'],['#43687a','40,57 54,39 84,50 100,74'],
  ['#abd0ca','7,57 50,74 96,77 60,91 17,78'],['#f2ecd8','7,57 50,74 17,78'],['#21425b','44,64 76,70 84,102 55,85'],
  ['#315366','108,52 79,26 103,31 124,18 117,43'],['#87b4b8','79,26 103,31 108,52'],['#c1e1df','27,29 18,14 26,15'],['#9cb5bd','32,28 36,8 40,15']],
 sail:[['#fff0bf','19,73 63,15 57,66'],['#cfb389','63,15 48,52 59,68'],['#d19349','68,25 68,67 96,64'],['#f8e2bc','67,27 96,64 77,57'],
  ['#ffd389','65,7 96,9 68,19'],['#825d40','63,5 67,5 67,78 63,78'],['#f5e9d0','3,61 65,75 109,61 82,96 37,96'],
  ['#a7bcc2','3,61 37,96 65,75'],['#b7a376','65,75 82,96 109,61'],['#678a96','17,102 120,97 73,106']],
 tide:[['#537581','5,89 45,55 67,22 98,33 113,65 91,48 86,76 113,93'],['#7199a8','5,89 45,55 64,80'],
  ['#a5c4ca','45,55 67,22 64,80'],['#d7e9e4','67,22 98,33 91,48'],['#e9b96e','67,22 64,80 91,48'],
  ['#ffdc9a','13,93 67,79 121,93 67,98'],['#f0dca9','32,46 28,17 20,35'],['#d2a35c','43,33 46,7 53,19']]
})
function drawRecords(key){
 const data=encounters[key]
 for(const [id,item] of Object.entries(encounters)){
  const n=journal.records[id]
  packRow(id,item.name,n?'完成 '+n+' 次':'未完成',!!n)
 }
 if(!signArchive(key)){
 $('art').innerHTML='<i></i>'+paperMark(key)
 $('itemName').textContent=data.name
 $('rank').textContent=key==='tide'?'环飞时遇见':'自由飞行时遇见'
 $('itemText').textContent=data.tip+(key==='wind'?(isTouch()?'按住减速更好转向。':'按住 S 减速更好转向。'):'')
 $('benefit').textContent='拾得 '+(data.reward+(journal.friend==='swift'?4:0))+' 海贝　·　潮石 × '+data.cost
 $('packNote').textContent=(isTouch()?'近岸轻触「散投」':'在岛岸上方按 X')+'，消耗一枚潮石，投下十石。可存六枚。'
 }
 smallButton('潮石 '+journal.charges+' / 6　·　奇遇'+(journal.eventsOn?'已开启':'已关闭'),()=>{
  journal.eventsOn=!journal.eventsOn
  if(!journal.eventsOn){retireEvent();eraseWonder()}
  markJournal()
  drawPack()
 },$('applyRow'),'wear').setAttribute('aria-pressed',journal.eventsOn)
}
