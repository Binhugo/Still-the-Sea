// Exercise repeated clutch, interruption, zoom and pause at a variety of angles.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:980,height:640}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  const report=await p.evaluate(()=>{
   manual=true;play();frame(last+10)
   const rng=seeded(34859)
   let maxArc=0,longest=0,lowest=100
   for(let n=0;n<1200;n++){
    if(!!(n%2)!==first)view()
    pos.set(rng()*80,19+25*rng(),rng()*80)
    yaw=2*PI*rng();tilt=rng()*.52-.26;speed=9
    zoom=.63+1.77*rng()
    const direction=yaw,climb=tilt
    const dt=1/[24,30,60,90,120,144][n%6]
    function tick(){
     t+=dt;fly(dt);updateCamera(dt)
     if(tilt!==climb||yaw!==direction)throw Error('flight changed '+n)
     const z=cam.position
     if(![...z.toArray(),...cam.quaternion.toArray()].every(Number.isFinite))throw Error('invalid pose')
     lowest=Math.min(lowest,z.y)
    }
    beginLook()
    for(let j=0;j<5;j++){
     mouseDelta((rng()-.5)*3200,(rng()-.5)*480)
     tick()
    }
    endLook()
    maxArc=max(maxArc,Math.abs(az))
    if(n%3===0){
     tick();tick()
     const a=az,e=el
     beginLook()
     if(az!==a||el!==e)throw Error('interrupt jump')
     mouseDelta(rng()*90,0);endLook()
    }
    let elapsed=0
    while(lens.home&&elapsed<1){
     const before=Math.hypot(az,el)
     tick();elapsed+=dt
     if(Math.hypot(az,el)>before+.000001)throw Error('overshoot')
    }
    longest=max(longest,elapsed)
    if(Math.abs(az)+Math.abs(el)>0||lens.home)throw Error('not centered')
   }
   return {rounds:1200,maxArc,longest,lowest}
  })
  assert(report.maxArc<=Math.PI&&report.longest<.68&&report.lowest>=1.32)
  assert.deepEqual(errors,[])
  console.log('camera stress OK',report)
 }finally{await b.close()}
})()
