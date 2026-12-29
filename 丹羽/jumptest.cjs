// Exercise the actual keyboard handlers and simulation, without using a player profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const file=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../海未平.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const fps of [30,60,120]){
   const page=await browser.newPage({offline:true}),k=page.keyboard,errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
   await page.goto(file)
   await page.evaluate(fps=>{
    manual=true;play();journal.eventsOn=false;r.render=()=>{}
    const tick=()=>frame(last+1000/fps)
    tick()
    impact(V(0,0,0),null,114)
    const inlet=impact(V(120,0,0),null,27)
    inlet.decor=[{slot:0,key:'tower',turn:0}]
    rebuildLand(inlet,inlet.n)
    impact(V(240,0,0),null,3)
    const stones=count
    window.advance=seconds=>{for(let j=0;j<Math.round(seconds*fps);j++)tick()}
    window.atIsland=x=>{
     pos.set(x,16,0);yaw=tilt=0;resetLook();arrangeReefs(3)
    }
    window.faceForward=()=>{
     if(!settled())throw Error('landing failed')
     az-=cam.rotation.y;tick()
    }
    // Inspect every frame of the path, including the approach to the tower.
    window.probe=seconds=>{
     const start=pos.clone(),lot=coast.reef.lots[0]
     let peak=0,jumps=0,air=false,touch=null,clearance=Infinity
     for(let j=0;j<Math.round(seconds*fps);j++){
      tick()
      const gap=pos.y-groundSurface(pos.x,pos.z)
      if(!Number.isFinite(gap)||gap<.12)throw Error('bird inside terrain')
      if(count!==stones||falls.length)throw Error('ground Space threw a stone')
      if(lot)clearance=min(clearance,Math.hypot(pos.x-coast.reef.x-lot.x,pos.z-coast.reef.z-lot.z)-lot.r)
      if(stride.jump&&!air)jumps++
      if(!stride.jump&&air)touch=pos.clone()
      air=!!stride.jump
      peak=max(peak,gap)
     }
     return {jumps,peak,clearance,air,land:settled()&&groundSurface(pos.x,pos.z)>1,
      distance:metersTo(pos,start),after:touch?metersTo(pos,touch):0,position:pos.toArray(),paused}
    }
   },fps)
   const advance=s=>page.evaluate(s=>advance(s),s)
   const sample=s=>page.evaluate(s=>probe(s),s)
   const land=async x=>{
    await page.evaluate(x=>atIsland(x),x)
    await k.press('f');await advance(5)
    await page.evaluate(()=>faceForward())
   }
   const leave=async()=>{await k.press('f');await advance(2);assert(await page.evaluate(()=>!settled()&&!stride.jump))}
   await land(0)
   const rest=await sample(.1)
   await k.down('Space')
   const held=await sample(1.8)
   assert(held.jumps===1&&held.peak>rest.peak+.3&&held.distance<.05&&held.land&&!held.air,'standing jump')
   await k.down('Space') // auto-repeat after the first landing
   assert.equal((await sample(.15)).jumps,0)
   await k.up('Space')
   await k.press('Space')
   const mid=await sample(.2)
   assert(mid.air)
   await k.press('p')
   const frozen=await sample(.8)
   assert(frozen.paused&&frozen.air)
   assert.deepEqual(frozen.position,mid.position)
   await k.press('p')
   const resume=await sample(1.3)
   assert(resume.land&&!resume.air&&!resume.paused)
   await k.down('w');await advance(.3)
   const walk=await sample(.45)
   await k.press('Space')
   const moving=await sample(1.35)
   assert(moving.jumps===1&&moving.land&&!moving.air&&moving.after>.35&&moving.distance>moving.after+.7,'running landing')
   await k.down('Shift');await advance(.22)
   const fast=await sample(.45)
   assert(walk.distance>1.1&&fast.distance>walk.distance*1.12,'walk and sprint')
   await k.press('Space')
   const sprint=await sample(.95)
   assert(sprint.jumps===1&&sprint.land&&!sprint.air&&sprint.distance-sprint.after>moving.distance-moving.after+.4,'sprint jump')
   await k.up('Shift');await k.up('w');await advance(.6)
   await leave()
   for(const x of [120,240]){
    await land(x)
    // Jump towards a tall solid object and towards water on a tiny island.
    await k.down('Shift');await k.down('w')
    const approach=await sample(x===120?.77:.38)
    await k.press('Space')
    const arc=await sample(1.2)
    await k.up('w');await k.up('Shift')
    const stop=await sample(.7)
    assert(approach.distance>.1&&arc.jumps===1&&arc.peak>approach.peak+.3&&arc.land&&stop.land&&!stop.air,'unsafe landing')
    if(x===120)assert(Math.min(approach.clearance,arc.clearance,stop.clearance)>0,'inside tower')
    await leave()
   }
   await k.press('Space')
   assert(await page.evaluate(()=>falls.length>0),'flight Space no longer throws')
   assert.deepEqual(errors,[])
   console.log(fps+' Hz: single Space, pause, moving jump, sprint, tower, shore, flight throw OK')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
