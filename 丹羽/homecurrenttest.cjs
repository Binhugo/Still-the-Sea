const {run}=require('./crossingtest.cjs')
const fs=require('node:fs'),path=require('node:path')
run(async({p,width,assert,snap,open,out})=>{
 const report={}
 report.none=await p.evaluate(()=>{
  journal.eventsOn=false;windHints.on=false
  const q=seaPatch(-1,-2)
  pos.set(q.x,17,q.z+15)
  recenterSea();seaMoment.nextScan=0;advance(3)
  openMap();nearbyChart()
  const a=[$('homeMap').hidden,$('rideWind').hidden,!count,!!chartEl.querySelector('[data-sea]')]
  closePanel();play()
  return a
 })
 assert.ok(report.none.every(Boolean))
 report.stops=await p.evaluate(()=>{
  const q=seaMoment.near
  const prior=impact(V(q.x,0,q.z+1070),null,46)
  const home=impact(V(q.x,0,q.z-630),null,73)
  const inn=impact(V(q.x+433,0,q.z-682),null,30)
  prior.name='一苇';home.name='青岬';inn.name='西浦'
  routes.push([1,2,3,12480])
  hearth.home=1;hearth.former=[0]
  hearth.stations[2]={anchor:[.54,0,1],turn:2,style:2,add:3}
  hearth.lanes={'0/1':89,'1/2':5}
  journal.stay={kind:'gull',id:2,age:0};journal.bonds.gull=true
  hearth.keeps=['geese'];hearth.displays[1]='geese'
  for(const a of isles)if(a.mesh)rebuildLand(a,a.n)
  freeCoast()
  pos.set(prior.x,10,prior.z+5);speed=36;tilt=yaw=0
  recenterSea();arrangeReefs(1);advance(1)
  const actual=canRide(home)
  openMap();fitChart(true)
  const pins=chartView.visible.filter(v=>v.pin).length
  const before=prior.lots.map(m=>m.key)
  $('homeMap').click();$('rideWind').click()
  keys.ShiftLeft=true;throttle.held=true
  return {actual,pins,before,from:windTrip.from===prior,to:windTrip.to===home,valid:!!readVoyage(voyageText())}
 })
 console.log('ports',width,report.stops)
 assert.ok(report.stops.actual&&report.stops.pins===3&&report.stops.from&&report.stops.to&&report.stops.valid)
 assert.ok(report.stops.before.includes('oldKnot')&&!report.stops.before.includes('lodge'))
 report.controls=await p.evaluate(()=>{
  const next=namedHome()
  advance(100,.04);beginLook();panLook(280,-160)
  const a=yaw
  advance(44,.04)
  const held=[az,el,windTrip.bonus,travelSpeed(),yaw-a]
  endLook()
  throttle.held=false;throttle.braking=true
  advance(65,.04)
  const brake=[speed,travelSpeed(),windTrip.bonus,+$('velocity').textContent]
  throttle.braking=false;throttle.held=true
  keys.ShiftLeft=true
  advance(78,.04)
  const restored=travelSpeed()
  stick.x=1;advance(35,.04);stick.x=0;advance(28,.04)
  const turn=[yaw,windTrip.bonus]
  yaw=Math.atan2(pos.x-next.x,pos.z-next.z)
  advance(8,.04)
  return {held,brake,restored,turn}
 })
 console.log('controls',report.controls)
 const {held,brake,restored,turn}=report.controls
 assert.ok(Math.abs(held[0])>.5&&held[2]>25&&held[3]<=72&&!held[4]&&brake[1]<5.1&&brake[3]===5&&restored>62&&Math.abs(turn[0])>1&&turn[1]<1)
 report.flight=await p.evaluate(()=>{
  const home=namedHome(),stats={limit:0,wrong:0,peak:0,clear:100,touches:0,stop:0,empty:0,bonus:0,steps:0,acc:0}
  let speed0=travelSpeed()
  for(let j=0;j<3500&&metersTo(pos,home)>13;j++){
   const dist=tripDistance;advance(1,.025);stats.steps++
   const v=travelSpeed()
   stats.acc=max(stats.acc,Math.abs(v-speed0));speed0=v
   stats.limit=max(stats.limit,v)
   stats.wrong+=+(Math.abs(v-(tripDistance-dist)/.025)>.0001||Math.round(v)!==+$('velocity').textContent)
   stats.peak=max(stats.peak,windTrip.bonus)
   stats.clear=min(stats.clear,pos.y-clearance(pos.x,pos.z))
   const cape=seaMoment.near
   if(cape?.kind===2&&metersTo(cape,pos)<66){
    stats.touches++
    stats.bonus=max(stats.bonus,windTrip.bonus)
    if(!windTrip.to||boundToCoast())stats.stop++
   }
   if(metersTo(pos,home)<28)stats.empty=max(stats.empty,windTrip.bonus)
  }
  stats.gap=metersTo(pos,home)
  stats.runs=windLane(0,1);stats.unrelated=windLane(1,2)
  return stats
 })
 console.log('crossing',width,report.flight)
 const f=report.flight
 assert.ok(f.touches>10&&!f.stop&&f.bonus<6&&f.empty<3&&f.clear>=1.53&&f.limit<=72&&!f.wrong&&f.peak>28&&f.gap<14&&f.acc<3)
 assert.ok(f.runs===90&&f.unrelated===5)
 report.home=await p.evaluate(()=>{
  throttle.held=false;keys.ShiftLeft=false
  landOrFly(namedHome());advance(143)
  const tag=!windTrip.to&&settled()&&coast.reef===namedHome()
  const home=coast.reef
  const here=home.lots.map(a=>a.key)
  const starting=canRide(isles[2])&&canRide(isles[0])
  const sent=startMail(isles[2]);advance(70)
  const blocked=!canRide(home)&&!windTrip.to
  finishMail(false)
  const inn=isles[2]
  freeCoast();pos.set(inn.x,11,inn.z+12);speed=16;tilt=yaw=terrainLift=0
  arrangeReefs(1);landOrFly(inn);advance(148)
  const station=coast.reef===inn&&settled()&&inn.lots.filter(a=>a.key==='lodge').length===1
  const steer=canRide(home)&&!canRide(isles[0])
  const proof={tag,here,starting,sent,blocked,station,steer,stay:journal.stay?.id}
  saveSea();return proof
 })
 console.log('mail',width,report.home)
 const h=report.home
 assert.ok(h.tag&&h.here.includes('redKnot')&&h.starting&&h.sent&&h.blocked&&h.station&&h.steer&&h.stay===2)
 await snap('lantern-return')
 await open()
 const layout=await p.evaluate(()=>[hearth.home,hearth.former,hearth.displays[1],journal.stay?.id,houseCount(),windLane(0,1),hearth.stations[2]?.add])
 assert.deepEqual(layout,[1,[0],'geese',2,1,90,3])
 fs.writeFileSync(path.join(out,'home-voyage-'+width+'.json'),JSON.stringify(report,null,2))
})
