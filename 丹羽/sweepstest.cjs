// Exercise a single coalesced mouse burst, the +/-pi seam and headroom
// when reversing a look gesture at the water or ground limit.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('精卫填海-丹羽.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  const out=await p.evaluate(()=>{
   manual=true;play();frame(last+16);journal.eventsOn=false
   const report=[]
   // Integrate an actual frame too. The bird should never flip around to
   // face the camera during a fast turn or after a same-frame look release.
   const draw=r.render;r.render=()=>{}
   resetLook();yaw=tilt=bank=0;pos.set(0,16,0);frame(last+1000/60)
   mouseDelta(2.49/sensitivity,0)
   const exact=yaw
   for(let i=0;i<18;i++){
    frame(last+1000/60)
    if(yaw!==exact||Math.abs(wrapAngle(rig.rotation.y-cam.rotation.y))>1e-6)throw Error('visual heading diverged')
   }
   beginLook();panLook(550,0);endLook();frame(last+1000/60)
   const flick=Math.abs(wrapAngle(rig.rotation.y-cam.rotation.y))
   if(flick<.01||flick>26/60)throw Error('same frame look release '+flick)
   for(let j=0;j<50;j++)frame(last+1000/60)
   if(lens.home||az||el||lens.panLag||lens.lookLag)throw Error('unfinished flick')
   r.render=draw
   for(const fps of [30,60,120]){
    const dt=1/fps
    for(const mode of ['turn','orbit','first']){
     if((mode==='first')!==first)view()
     resetLook();yaw=tilt=bank=0;pos.set(0,16,0);updateCamera(dt)
     const amount=2.49,origin=cam.rotation.y,orbiting=mode==='orbit'
     if(orbiting)beginLook()
     let prev=origin,largest=0,total=0,lag=0,reverse=0,missing=0
     // Split the same large physical motion over several mouse events in one frame.
     for(let j=0;j<30;j++)mouseDelta(amount/(orbiting?.0045:sensitivity)/30,0)
     const heading=yaw
     for(let j=0;j<fps;j++){
      updateCamera(dt)
      const delta=wrapAngle(cam.rotation.y-prev)
      largest=max(largest,Math.abs(delta));reverse=max(reverse,delta)
      total+=delta;prev=cam.rotation.y
      if(Math.abs(total+amount)>1e-6)lag=(j+1)*dt
      if(yaw!==heading)throw Error('flight drift')
     }
     missing=Math.abs(total+amount)
     if(orbiting){
      endLook();for(let j=0;j<fps;j++)updateCamera(dt)
      if(az!==0||el!==0||lens.home||Math.abs(cam.rotation.y)>1e-6)throw Error('incomplete return')
     }
     report.push({fps,mode,largest:+largest.toFixed(4),reverse,lag,missing,heading})
    }
   }
   view();resetLook();yaw=tilt=bank=0;pos.set(0,1.55,0)
   const reverseDrag=()=>{
    beginLook();panLook(0,-1600)
    for(let j=0;j<20;j++)updateCamera(1/60)
    const old=cam.rotation.x
    panLook(0,24);updateCamera(1/60)
    const change=old-cam.rotation.x
    endLook();for(let j=0;j<60;j++)updateCamera(1/60)
    return change
   }
   const sea=reverseDrag()
   impact(V(0,0,0),null,1850)
   arrangeReefs(3);pos.set(0,10,0);landOrFly()
   for(let j=0;j<300;j++){t+=1/60;fly(1/60);updateCamera(1/60)}
   const land=reverseDrag()
   if(!settled())throw Error('landing')
   // Many little steps across pi should keep the same direction.
   beginLook()
   let largest=0,prev=cam.rotation.y,arc=0
   for(let i=0;i<155;i++){
    panLook(-23,0);updateCamera(1/60)
    const d=wrapAngle(cam.rotation.y-prev)
    largest=max(largest,Math.abs(d));prev=cam.rotation.y;arc+=d
   }
   for(let j=0;j<24;j++){updateCamera(1/60);arc+=wrapAngle(cam.rotation.y-prev);prev=cam.rotation.y}
   // Maintain signed, continuous movement under a sustained fast drag.
   let backward=0,sweep=0
   for(let i=0;i<48;i++){
    if(i<12)panLook(-190,0)
    updateCamera(1/60)
    const d=wrapAngle(cam.rotation.y-prev)
    backward=min(backward,d);prev=cam.rotation.y;sweep+=d
   }
   return {report,sea,land,largest,arc,backward,sweep}
  })
  console.log(JSON.stringify(out))
  for(const a of out.report){
   assert(a.largest<29/a.fps&&a.reverse<1e-6&&a.lag<.2&&a.missing<1e-6)
   assert(Math.abs(a.heading+(a.mode==='orbit'?0:2.49))<1e-6)
  }
  assert(out.sea>.055&&out.land>.055&&out.largest<.17&&Math.abs(out.arc-155*23*.0045)<1e-6)
  assert(out.backward>-.00001&&Math.abs(out.sweep-12*190*.0045)<1e-6)
  assert.deepEqual(errors,[])
  console.log('Burst steering, orbit, first person and immediate reversal at pitch limits OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

