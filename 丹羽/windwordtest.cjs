// No teleport, setup save or timed event in the first pass. This is how
// the player sees each silhouette from the flight camera after pressing Play.
const {run}=require('./crossingtest.cjs')
run(async({p,touch,width,snap,assert,open})=>{
 await p.evaluate(()=>{
  window.signs=[]
  window.windLog=[]
  window.untilWind=(s)=>{
   while(t<s){
    advance(1)
    const w=windFlight.word
    const key=w?w.kind+(w.felt?'+':''):''
    if(key&&windLog.at(-1)?.[0]!==key)windLog.push([key,+t.toFixed(2),$('windNote').textContent])
    if(family.pod?.seen&&!signs.includes('calf'))signs.push('calf')
    if(w&&w.bird&&!w.felt&&!signs.includes(w.kind))signs.push(w.kind)
   }
   return [yaw,tilt,signs,windLog]
  }
 })
 const css=async(k)=>{
  await p.waitForTimeout(540)
  const box=await p.evaluate(()=>{
   const n=$('firstWind'),r=n.getBoundingClientRect()
   return {clip:r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight||n.scrollWidth>n.clientWidth+1,
    note:$('windNote').textContent,halo:$('touchSail').classList.contains('windReady'),visible:windFlight.glance}
  })
  assert(!box.clip&&box.visible===k&&box.halo&&box.note.includes(touch?'滑翔':'Shift'),JSON.stringify(box))
  await snap('sight-'+k)
 }
 for(const [s,k] of [[10.8,'slip'],[17,'bend'],[51.6,'rise']]){
  const [yaw,tilt]=await p.evaluate(u=>untilWind(u),s)
  assert.equal(yaw,0);assert.equal(tilt,0)
  await css(k)
 }
 console.log(width,await p.evaluate(()=>[signs,windLog]))
 assert.deepEqual(await p.evaluate(()=>signs),['slip','bend','calf','rise'])
 const button=await p.locator('#touchSail').boundingBox()
 let cdp
 if(touch)cdp=await p.context().newCDPSession(p)
 const sail=async on=>{
  if(touch)await cdp.send('Input.dispatchTouchEvent',{type:on?'touchStart':'touchEnd',touchPoints:on?[{x:button.x+button.width/2,y:button.y+button.height/2,id:1}]:[]})
  else if(on)await p.keyboard.down('Shift')
  else await p.keyboard.up('Shift')
 }
 await sail(true)
 const rise=await p.evaluate(()=>{
   const y=pos.y
   const log=untilWind(56)
   return {gain:pos.y-y,remember:windHints.seen.has('felt-rise'),log,halo:$('touchSail').classList.contains('windReady')}
 })
 assert(rise.gain>2&&rise.remember&&!rise.halo,JSON.stringify(rise))
 await snap('felt-rise')
 await sail(false)
 await p.evaluate(()=>{maySave=false;localStorage.clear()})
 await open()
 await p.evaluate(()=>advance(255))
 await sail(true)
 // Copy the small left turn. Simply holding glide without steering
 // should give less lift from this slanted wind.
 if(touch){
  const pad=await p.locator('#flightStick').boundingBox()
  const sailFinger={x:button.x+button.width/2,y:button.y+button.height/2,id:1}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[sailFinger,{x:pad.x+.12*pad.width,y:pad.y+pad.height/2,id:2}]})
  await p.evaluate(()=>advance(4))
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[sailFinger,{x:pad.x+pad.width/2,y:pad.y+pad.height/2,id:2}]})
 }else{
  await p.keyboard.down('ArrowLeft')
  await p.evaluate(()=>advance(6))
  await p.keyboard.up('ArrowLeft')
 }
 const effect=await p.evaluate(()=>{
  advance(51)
  return [windHints.seen.has('felt-slip'),reedWind.gain,travelSpeed(),windHints.seen.has('felt-bend'),yaw]
 })
 console.log(width,'gain',effect)
 assert(effect[0]&&effect[1]>.5&&effect[2]>17&&!effect[3])
 await sail(false)
 await p.evaluate(()=>{maySave=false;localStorage.clear()})
 await open()
 assert(await p.evaluate(()=>{
  advance(244)
  const seen=windFlight.word?.kind==='slip'
  yaw=Math.PI
  advance(22)
  return seen&&!windFlight.word&&!$('touchSail').classList.contains('windReady')&&!windHints.seen.has('felt-slip')
 }))
 await p.evaluate(()=>{chooseWind(false);maySave=false;localStorage.removeItem(saveKey)})
 await open()
 const quiet=await p.evaluate(()=>{
  let gull=false
  for(let i=0;i<440;i++){
    advance(1)
    gull||=!!coastGull.flight
    if(!$('firstWind').hidden||$('touchSail').classList.contains('windReady'))return false
  }
  return gull&&yaw===0&&tilt===0
 })
 assert(quiet,'dismissal should persist without suppressing wildlife')
 await p.evaluate(()=>{maySave=false;localStorage.clear()})
 await open()
 const lone=await p.evaluate(()=>{
  journal.eventsOn=false;chooseWind(false);keys.ShiftLeft=true
  yaw=.28;const startHeading=yaw
  let wind=0
  for(let i=0;i<1500;i++){
   advance(1)
   wind=max(wind,reedWind.gain)
   if(coastGull.flight||riverBird.pass||passingV.active||!$('firstWind').hidden)return false
  }
  return wind>.75&&yaw===startHeading
 })
 assert(lone,'solo wind')
}).catch(e=>{console.error(e);process.exitCode=1})
