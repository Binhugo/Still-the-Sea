// See it or miss it. Neither path may add a page, seize the camera, or
// change the player's destination. Use the real camera after free look.
const {run}=require('./crossingtest.cjs')
run(async({p,width,snap,assert})=>{
 const start=await p.evaluate(()=>{
  Math.random=seeded(6112);t=14;almanac=313;ocean.clock=195;changeSky(4,true);journal.eventsOn=true;windHints.on=false;document.body.classList.add('hide')
  const rock=seaPatch(0,-1);seaMoment.nextScan=0;pos.set(rock.x,7,rock.z);findWater();const q=seaMoment.near
  const {x,z}=poolCentre(q);yaw=-q.angle;tilt=bank=0;pos.set(x-8.2*q.sa,6.3,z+8.2*q.ca)
  rig.position.copy(pos);uniforms.bird.value.copy(pos);if(!first)view();clearViewLag();lens.held=true;el=-.73;weather(.02);updateCamera(.02);uniforms.t.value=t;depthOrigin();drawSounding()
  window.glassFacts=()=>JSON.stringify([ocean,journal,hearth,count,first,az,el,tilt,yaw,cam.quaternion.toArray(),lineEnd,bookPaper.hidden,paused])
  const before=glassFacts(),on=reflectedPort()
  return {on,same:before===glassFacts(),n:waterglass.obj.geometry.drawRange.count}
 })
 assert(start.on>.95&&start.n>500&&start.n<1140&&start.same)
 await snap('waterlight')
 const test=await p.evaluate(()=>{
  const muted=[]
  for(const v of [93,155,226,44]){
   ocean.clock=v;muted.push(reflectedPort())
  }
  ocean.clock=195
  for(const hour of [73,553]){almanac=hour;muted.push(reflectedPort())}
  almanac=313
  journal.eventsOn=false;muted.push(reflectedPort(),+waterglass.obj.visible);journal.eventsOn=true
  quietSince=t-5;muted.push(reflectedPort());quietSince=null
  bowEcho.visible=true;muted.push(reflectedPort());bowEcho.visible=false
  smallFold.visible=true;muted.push(reflectedPort());smallFold.visible=false
  az=1.38;updateCamera(.04);muted.push(reflectedPort())
  az=0;updateCamera(.04)
  const back=reflectedPort()
  const notes=JSON.stringify(journal)
  let third=0
  view()
  for(let i=0;i<4;i++){updateCamera(.04);third=reflectedPort()}
  view();updateCamera(.04)
  const levels=[]
  for(let j=0;j<30;j++){
   ocean.clock=185+.7*j
   const f=reflectedPort()
   levels.push(f)
  }
  ocean.clock=195
  const peak=Math.max(...levels),slope=Math.max(...levels.slice(1).map((a,i)=>Math.abs(a-levels[i])))
  const same=notes===JSON.stringify(journal)
  almanac=73;reflectedPort()
  return {muted,back,third,peak,slope,same}
 })
 assert(!test.muted.some(Boolean)&&test.back>.95&&test.third>.18&&test.same)
 assert(test.peak>.95&&test.slope<.17,JSON.stringify(test))
 await snap('waterordinary')
 const fly=await p.evaluate(()=>{
  const where=ocean.known.length
  almanac=313;ocean.clock=195;speed=5;keys.KeyS=true
  const on=[]
  for(let i=0;i<65;i++){advance(1,.04);on.push(reflectedPort())}
  keys.KeyS=false
  const continued=on.filter(v=>v>.45).length
  advance(100)
  return {continued,where,since:ocean.known.length,away:!waterglass.obj.visible,first,end:journal.ending,going:flying&&!paused}
 })
 console.log(width,start,test,fly)
 assert(fly.continued>=7&&fly.away&&fly.first&&fly.end===''&&fly.going&&fly.where===fly.since)
})
