// Drive the actual mouse, flight and camera functions on a fixed clock.
// Rendering cost cannot change these angular measurements.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../海未平.html')).href
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  const data=await p.evaluate(()=>{
   manual=true;play();journal.eventsOn=false
   r.render=()=>{}
   const result=[]
   for(const fps of [30,60,120])for(const pov of [false,true]){
    first=pov
    const step=(dy=0,ms=1000/fps)=>{
     if(dy)mouseDelta(0,dy)
     frame(last+ms)
     if(cam.position.y<1.30||!Number.isFinite(cam.rotation.x))throw Error('camera height')
     return cam.rotation.x
    }
    const reset=y=>{
     yaw=tilt=terrainLift=posePitch=0;speed=16
     pos.set(0,y,0);resetLook()
     for(let i=0;i<fps*.4;i++)step()
    }
    let wall=0,wrong=0,largest=0,delay=0,slowFrame=0,reverse=Infinity,precision=0
    for(const sign of [-1,1]){
     reset(sign<0?1.55:64)
     const level=cam.rotation.x
     for(let i=0;i<12;i++)wall=max(wall,Math.abs(step(i<6?-sign*560:0)-level))
     reset(sign<0?2:63.55)
     for(let i=0;i<6;i++)wrong=max(wrong,-sign*step(-sign*300))
     reset(30)
     precision=max(precision,Math.abs(step(-sign*6)-sign*6*sensitivity))
     reset(30)
     let lastPitch=cam.rotation.x
     for(let i=0;i<fps*.33;i++){
      const pitch=step(i?0:-sign*900)
      largest=max(largest,Math.abs(pitch-lastPitch))
      if(Math.abs(pitch-sign*.97)>.00001)delay=max(delay,(i+1)/fps)
      lastPitch=pitch
     }
     reset(30);beginLook()
     const a=step(-sign*800),b=step(sign*24)
     reverse=min(reverse,(a-b)*sign)
     endLook()
     for(let i=0;i<fps*.8;i++)step()
     if(lens.home||Math.abs(cam.rotation.x)>1e-5||tilt||yaw)throw Error('look release')
     reset(30);beginLook()
     let prev=cam.rotation.x
     for(const ms of [16,57,12,33,42,16,9,15,70,11,14,34,15,16]){
      const pitch=step(-sign*350,ms)
      slowFrame=max(slowFrame,Math.abs(pitch-prev));prev=pitch
     }
     endLook()
    }
    // Pause before a large motion has settled, then drag while paused.
    reset(30);beginLook()
    const held=step(-840)
    pause()
    if(Math.abs(step()-held)>1e-5)throw Error('pause changed the displayed angle')
    panLook(0,840)
    const down=step()
    if(down>=held||held-down>.27)throw Error('paused pitch step')
    panLook(0,-24)
    if(step()<=down)throw Error('paused reversal')
    play()
    reset(30)
    const flight=step(-720)
    pause()
    if(Math.abs(step()-flight)>1e-5)throw Error('pause snapped to flight pitch')
    play()
    if(Math.abs(step()-flight)>.27)throw Error('resume snapped to flight pitch')
    result.push({fps,pov,wall,wrong,largest,delay,slowFrame,reverse,precision})
   }
   return result
  })
  console.table(data.map(o=>Object.fromEntries(Object.entries(o).map(([k,v])=>
   [k,['fps','pov','delay'].includes(k)?v:+(v*180/Math.PI).toFixed(2)]))))
  for(const v of data){
   assert(v.wall<1e-5&&v.wrong<1e-5,'rejected pitch changed camera')
   assert(v.largest<=11/v.fps&&v.delay<.23&&v.slowFrame<.30,'large pitch step or long tail')
   assert(v.precision<1e-5&&v.reverse>.049,'small input or reversal delayed')
  }
  assert.deepEqual(errors,[])
  console.log('Vertical flicks, short reversals, frame gaps, sea and ceiling OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
