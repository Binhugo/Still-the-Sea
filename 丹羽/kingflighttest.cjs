// Fresh voyage, no preset bird or wind state. Follow only the visible bird's
// bearing, never a target sampled from the bend or the encounter director.
const {run}=require('./crossingtest.cjs')
run(async({p,assert,width,open,snap})=>{
 const fresh=async()=>{await p.evaluate(()=>{maySave=false;localStorage.clear()});await open()}
 for(const route of ['pass','follow','tailwind']){
  if(route!=='pass')await fresh()
  await p.evaluate(route=>{
   const result=window.fisherRead={gull:false,watched:0,along:0,occluded:0,inner:0,outer:0,open:false,
    flew:0,closest:100,clear:100,boost:0,changed:0,hint:false}
   window.lookAtBird=()=>{
    const f=riverBird.pass
    if(route!=='pass'&&f&&f.age>3){
     const bird=riverBird.actor.bird.position
     const aim=Math.atan2(pos.x-bird.x,pos.z-bird.z)
     stick.x=-clamp(wrapAngle(aim-yaw)*4.5/1.85)
     keys.ShiftRight=true
    }else if(route==='tailwind'&&coastGull.flight?.age>1.85&&coastGull.flight.age<5.1){
     stick.x=-clamp(wrapAngle(reedWind.heading-yaw)*4.5/1.85)
     keys.ShiftRight=true
    }else stick.x=0
    const expected=yaw-stick.x*1.85*.04
    advance(1)
    result.changed=max(result.changed,Math.abs(yaw-expected))
    if(coastGull.flight)result.gull=true
    if(windFlight.word?.kind==='bend'&&!windFlight.word.felt)result.hint=true
    result.boost=max(result.boost,headland.second)
    const pass=riverBird.pass
    if(!pass)return
    result.flew+=.04
    if(birdInSight()==='bend')result.watched+=.04
    const {bird,leftRight}=riverBird.actor,point=bird.position
    result.clear=min(result.clear,point.y-max(swell(point.x,point.z),groundSurface(point.x,point.z)))
    if(pass.phase<0||pass.phase>1)return
    result.closest=min(result.closest,metersTo(point,pos))
    if(windInView(bird)){
     result.along+=.04
     const a=point.clone().project(cam),b=pos.clone().project(cam)
     if(Math.abs(a.x-b.x)<.11&&Math.abs(a.y-b.y)<.16)result.occluded+=.04
    }
    const [left,right]=leftRight.map(s=>Math.abs(s.hand.rotation.y))
    result.inner=max(result.inner,right);result.outer=max(result.outer,left)
    if(pass.phase>.83&&right<.05)result.open=true
   }
  },route)
  const advanceTo=async n=>p.evaluate(n=>{for(let i=0;i<n;i++)lookAtBird();return fisherRead},n)
  await advanceTo(16*25)
  if(route==='pass')await snap('fisher-crossing')
  await advanceTo(6*25)
  if(route==='follow')await snap('fisher-right')
  const r=await advanceTo(10*25)
  console.log(width,route,r)
  assert(r.gull&&r.flew>4&&r.watched>1.4&&r.inner>1&&r.outer<.01&&r.open)
  assert(r.changed<1e-6&&r.clear>.67)
  if(route==='pass')assert.equal(r.boost,0)
  else assert(r.hint&&r.along>2&&r.occluded<.12&&r.closest>5&&r.boost>3)
  assert(await p.evaluate(()=>!riverBird.pass&&!riverBird.actor.bird.visible))
 }
 // On a player-built cape the inner wing is the opposite one. Turning
 // encounters off should keep the arc and restore an empty sky immediately.
 await fresh()
 const built=await p.evaluate(()=>{
  const stones=[1.45,1.85,2.25].map(a=>({x:550+27*sin(a),z:-455+27*cos(a)}))
  const gate=sweepAt(arcThrough(...stones),0)
  pos.set(gate.x+115*sin(gate.yaw),7,gate.z+115*cos(gate.yaw))
  yaw=gate.yaw;tilt=0;speed=15
  seaMoment.nextScan=0;findWater()
  for(const p of stones)pave(p,1)
  arrangeReefs(.4)
  while(t<12&&!(riverBird.pass?.phase>.35))advance(1)
  const line=riverBird.pass?.line
  if(!line)throw Error('missing visitor')
  const [left,right]=riverBird.actor.leftRight.map(s=>Math.abs(s.hand.rotation.y))
  journal.eventsOn=false;advance(1)
  return {turn:line.turn,personal:line.key.startsWith('s'),left,right,count,
   quiet:!riverBird.pass&&!riverBird.actor.bird.visible,kept:headland.line?.key===line.key}
 })
 assert(built.turn===1&&built.personal&&built.left>1&&built.right<.01)
 assert(built.count===3&&built.quiet&&built.kept)
})
