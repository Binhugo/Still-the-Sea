// Record a continuous in-engine replay. No input or player data leaves this browser.
// For tide studies only the tide clock is accelerated during the long waits.
// Render each frame again immediately before reading the WebGL canvas.
const {run}=require('./crossingtest.cjs')
const fs=require('node:fs'),path=require('node:path'),{spawn,spawnSync}=require('node:child_process')
const {once}=require('node:events')
const ffmpeg=process.env.FFMPEG_PATH||'ffmpeg'
const sceneName=process.argv[4]||'two-tides'
const rate=20
const shots={
 'old-wind':{
  duration:28,
  setup:require('./oldwindtest.cjs').comingHome
 },
 'silent-blue':{
  duration:90,
  setup:require('./deepwatertest.cjs').soloRun
 },
 'shore-turn':{
  duration:7.8,
  setup:require('./bendtest.cjs').followArc
 },
 'two-tides':{
  duration:24,
  setup(){
   journal.eventsOn=false;windHints.on=false
   changeSky(0);pos.set(0,12,-334);yaw=0;tilt=-.22
   ocean.clock=0;advance(5)
   const q=seaMoment.near
   window.stage=q
   pave(V(q.x+7,0,q.z+1.5),1)
   advance(45)
   freeCoast();pos.set(q.x,10,q.z+1.5);landOrFly(q);advance(110)
   document.body.classList.add('hide')
   window.proof={dry:0,damp:0,leave:0,returned:0}
   const limit=groundSurface(pos.x,pos.z)-.17
   const warning=Math.acos((.53-limit)/.55)*tidePeriod/(2*PI)-10
   window.frameNote=(u)=>{
    // Allow the natural pathfinder and gait to cross at ordinary speed.
    const lerpClock=(a,b,x,y)=>x+(y-x)*ease01((u-a)/(b-a))
    ocean.clock=u<2?lerpClock(0,2,0,warning-1):u<7.1?warning-1+u-2:
     u<9.75?lerpClock(7.1,9.75,warning+4.1,120):u<13?lerpClock(9.75,13,120,224):
     u<14?lerpClock(13,14,224,239):u<19?lerpClock(14,19,0,120):lerpClock(19,24,120,239)
    advance(1,.05)
    if(settled()&&coast.reef===isles[0]&&tidalLevel()>1)proof.dry++
    if(settled()&&pos.y<.54+tideAt(pos.x,pos.z)-.02)proof.damp++
    if(!settled())proof.leave++
    if(u>21&&tidalLevel()<.31)proof.returned++
    const theta=.75+.36*sin(.26*u),angle=.37+.23*ease01((u-5)/4),d=19+18*ease01((u-6)/7)
    cam.position.set(q.x+3+d*sin(theta),d*sin(angle)+1.32,q.z+d*cos(theta))
    cam.lookAt(q.x+3,1.49,q.z+1.4)
   }
  }
 }
}
if(!shots[sceneName])throw Error('Unknown replay')
const take=shots[sceneName]
run(async({p,width,height,out,assert,open})=>{
 const file=path.join(out,sceneName+'-'+width+'.mp4')
 if(sceneName==='old-wind')await require('./oldwindtest.cjs').loadShore(p,out,open)
 await p.evaluate(take.setup)
 await p.evaluate(()=>{quality='detail';r.setPixelRatio(1);r.setSize(innerWidth,innerHeight,false)})
 const codec=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(rate),'-vcodec','mjpeg','-i','pipe:0','-an','-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(codec,'close')
 let written=0
 try{
  for(let n=0;n<rate*take.duration;n++){
   const encoded=await p.evaluate(u=>{
    frameNote(u);realRender(scene,cam)
    return r.domElement.toDataURL('image/jpeg',.94).slice(23)
   },n/rate)
   if(!codec.stdin.write(Buffer.from(encoded,'base64')))await once(codec.stdin,'drain')
   written++
  }
 }finally{codec.stdin.end()}
 const [code]=await done
 assert.equal(code,0)
 const verify=spawnSync(ffmpeg,['-v','error','-i',file,'-f','null','-'],{windowsHide:true})
 assert.equal(verify.status,0);assert.equal(verify.stderr.length,0)
 const proof=await p.evaluate(()=>window.proof)
 const audit={sceneName,width,height,written,proof,size:fs.statSync(file).size}
 console.log(audit)
 fs.writeFileSync(file+'.json',JSON.stringify(audit))
 if(sceneName==='old-wind')assert.ok(require('./oldwindtest.cjs').verify(proof))
 if(sceneName==='silent-blue')assert.ok(!proof.count&&!proof.visits&&!proof.events&&!proof.seams&&proof.nearest>240&&proof.distance>2300&&proof.shifts.length&&written===1800)
 if(sceneName==='shore-turn')assert.ok(proof.exit>2.8&&proof.finished===1&&proof.diff<.0001)
 if(sceneName==='two-tides')assert.ok(proof.dry>24&&!proof.damp&&!proof.leave&&proof.returned)
},process.env.SEA_FILM_TOUCH?[[844,390,true]]:[[960,540,false]]).catch(e=>{console.error(e);process.exitCode=1})
