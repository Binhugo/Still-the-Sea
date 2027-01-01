// Passing birds share the real wind and leave on their own. Only the time
// between sightings is shared. Seeing one is never a prerequisite for another.
const windFlight={
 start:Infinity,last:-Infinity,kind:'',next:{slip:0,bend:0,rise:0},
 glance:'',watched:0,word:null,rest:0,point:V(),foam:0,plume:0
}
function canShowBird(kind){
 const f=windFlight
 if(!journal.eventsOn||!flying||paused||pending||opening.active||boundToCoast()||mail||
   guide||shelf.mode||seaMoment.move||windTrip.to||aero.roll||lens.held||lens.kept||
   wonder||encounter||smallFold.visible||t<f.next[kind]||t-f.start<(kind==='slip'?7.7:3.2))return false
 if(family.pod){
  const p=family.pod.root.position
  if(kind!=='rise'||(p.x-pos.x)*sin(yaw)+(p.z-pos.z)*cos(yaw)<38)return false
 }
 // A gull can lead into the mouth of the first bend. Elsewhere leave open sea
 // between passes, and favour a short-lived coastal opportunity over a gull.
 const nearMouth=kind==='bend'&&f.kind==='slip'&&!f.next.bend
 if(t-f.last<(nearMouth?6.45:22)||passingV.active||riverBird.pass)return false
 if(kind==='slip'&&(headland.line||rising.aim>.16||rising.open?.strength>.12))return false
 return true
}
function noteBird(kind){
 const f=windFlight
 f.last=t;f.kind=kind
 const familiar=windHints.seen.has('felt-'+kind)||ocean.flights[kind==='slip'?0:kind==='bend'?1:2]>2
 f.next[kind]=t+(familiar?214:kind==='slip'?103:67)
 // A visitor should not immediately turn into a gate or a timed encounter.
 // Beyond the first shoal there is room to see the calf before an
 // unrelated marked encounter. The family still needs a safe waterway.
 const firstBend=kind==='bend'&&seaMoment.near?.key==='0,0'&&!ocean.herd.family
 // Brief island colour changes must not outlast a passing lift.
 if(kind==='rise'&&windHints.on&&!windHints.seen.has('felt-rise')&&
   ['松立潮间','海上，第一抹青','积石成滩　·　择一处栖息'].includes($('line').textContent))
  lineEnd=min(lineEnd,t+.76)
 const pause=firstBend?26:kind==='bend'?15:12
 quietFor=max(quietFor,pause);wonderTime=max(wonderTime,pause)
}
function windInView(bird){
 if(!bird?.visible||bird.scale.x<.24||cam.position.distanceToSquared(bird.position)>96**2)return false
 cam.updateMatrixWorld()
 const p=windFlight.point.copy(bird.position).project(cam)
 return p.z>=-1&&p.z<1&&Math.abs(p.x)<.88&&Math.abs(p.y)<.74
}
function birdInSight(){
 if(!journal.eventsOn)return ''
 const b=riverBird.pass
 if((b?b.phase<.74:riverBird.route&&riverBird.age<6.9)&&windInView(riverBird.actor?.bird))return 'bend'
 if(passingV.active&&passingV.visible&&passingV.age<7.1)return 'rise'
 if(wonder?.kind==='geese'&&wonder.skein?.rise>.14&&windInView(wonder.model.root))return 'rise'
 const g=coastGull.flight
 if((g?g.age>.78&&g.age<5.45:coastGull.home&&coastGull.lift>.8)&&windInView(coastGull.actor?.bird))return 'slip'
 return ''
}
// A visible cue can outlast the bird, but only while the same wind can
// still be used. Turning away, stowing the interface or landing ends it.
function windAvailable(kind){
 if(kind==='bend'){
  if(!headland.line||pos.y>18)return false
  if(headland.started)return true
  const p=sweepAt(headland.line,0),o=shelf.root.position
  const dx=p.x+o.x-pos.x,dz=p.z+o.z-pos.z
  const along=-dx*sin(yaw)-dz*cos(yaw)
  return along>0&&along<76&&Math.abs(dx*cos(yaw)-dz*sin(yaw))<along*.48+4
 }
 if(kind==='rise')return pos.y<34&&(rising.aim>.27||rising.open?.strength>.23)
 return pos.y<26&&Math.abs(wrapAngle(yaw-reedWind.heading))<.54
}
function clearWindWord(replay=false){
 const f=windFlight
 f.glance='';f.watched=0;f.word=null
 if(replay){f.rest=t+5;f.next={slip:t+7.7,bend:0,rise:0}}
 delete $('firstWind').dataset.wind
 $('touchSail').classList.remove('windReady')
 $('firstWind').hidden=true
}
function windPhrase(k,bird,felt){
 if(felt)return k==='rise'?'风托住了双翼，俯冲就能离开':k==='bend'?'双翼展开了，出弯还有一阵风':'翼尖微抬，风正送你往前飞'
 if(k==='slip')return bird?'跟纸鸥转向，顺着斜浪飞':'顺着斜浪飞，风会推你一程'
 if(k==='rise')return bird?'跟着雁阵平飞，等风托起你':'白色风丝上扬，平飞就能升高'
 const dir=(riverBird.pass?.line||riverBird.route||headland.line)?.turn<0?'右':'左'
 if(bird&&(!riverBird.pass||riverBird.pass.phase<-.18))return '跟翠鸟贴低飞，沿两道白浪转弯'
 return '沿双浪向'+dir+'转，内翼会收起'
}
function startWindWord(k,bird,felt){
 const f=windFlight,h=windHints,strip=$('firstWind')
 if(h.active==='cast'&&h.seconds>1.7){h.seen.add('cast');writeWind()}
 h.active='';h.seconds=0
 const words=windPhrase(k,bird,felt)
 const life=felt?2.45:k==='bend'?4.7:3.8
 f.word={kind:k,bird,felt,at:t,life,missing:0}
 strip.dataset.wind=felt?'felt':'watch'
 const note=$('windNote')
 note.textContent=words
 if(!felt){
  const control=document.createElement('b')
  control.textContent=keys.ShiftLeft||keys.ShiftRight?'保持滑翔':isTouch()?'按住滑翔':'按住 Shift'
  note.append(control)
 }
 strip.hidden=false
}
function windWord(dt){
 const f=windFlight,h=windHints
 const feather=birdInSight()
 f.foam+=((riverBird.pass||headland.started?1:0)-f.foam)*(1-exp(-dt*2.6))
 f.plume+=((passingV.active||aero.thermal>.19?1:0)-f.plume)*(1-exp(-dt*2.6))
 const blocked=!h.on||boundToCoast()||shelf.mode||seaMoment.move||mail||windTrip.to||pending||
  lens.held||lens.kept||opening.active||guide||aero.roll||throttle.braking||keys.KeyS||encounter||
  (wonder&&wonder.kind!=='geese')||t<lineEnd+.35||document.body.classList.contains('hide')
 if(blocked){
  if(f.word||f.glance)clearWindWord()
  return false
 }
 if(feather!==f.glance){f.glance=feather;f.watched=0}
 if(feather)f.watched+=dt
 const held=!!(keys.ShiftLeft||keys.ShiftRight),w=f.word
 const felt=held&&(headland.second>2.85?'bend':aero.thermal>.34&&rising.run>.49?'rise':
   reedWind.gain>.69&&(reedWind.run>.83||reedWind.cool>8.55)&&!headland.started?'slip':'')
 if(felt&&!h.seen.has('felt-'+felt)&&(!w||!w.felt&&w.kind===felt&&t-w.at>.78)&&
    (w||felt==='bend'||t-f.start>5&&!family.pod&&(!feather||feather===felt))){
  h.seen.add('felt-'+felt);writeWind()
  startWindWord(felt,feather===felt,true)
 }else if(w){
  const age=t-w.at
  if(!w.felt){
   const control=$('windNote').lastElementChild
   const label=held?'保持滑翔':isTouch()?'按住滑翔':'按住 Shift'
   if(control&&control.textContent!==label)control.textContent=label
   if(w.bird?(!journal.eventsOn||feather!==w.kind):!windAvailable(w.kind))w.missing+=dt
   else w.missing=0
   if(age>1.65&&!w.read){
    w.read=true
    h.seen.add((h.seen.has('seen-'+w.kind)?'again-':'seen-')+w.kind);writeWind()
   }
  }
  if(age>w.life||w.missing>.64){
   clearWindWord();f.rest=t+2.25;h.quiet=2.1
   return true
  }
 }else{
  if(t<f.rest||t-f.start<4.2)return false
  const early=feather&&f.watched>.46
  let k=early?feather:''
  if(!feather&&!wonder&&!family.pod&&t-f.start>12&&Math.abs(tilt)<.26){
   if(windAvailable('bend'))k='bend'
   else if(windAvailable('rise'))k='rise'
   else if(t-f.start>27&&reedWind.lead>.23&&windAvailable('slip'))k='slip'
  }
  const known=k&&h.seen.has('felt-'+k)
  const repeat=k&&h.seen.has('seen-'+k)
  if(!k||known||repeat&&(!early||h.seen.has('again-'+k))||!early&&h.active)return false
  startWindWord(k,!!early,false)
 }
 $('touchSail').classList.toggle('windReady',!held&&!f.word.felt)
 return true
}
