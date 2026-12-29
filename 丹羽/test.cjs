// Deterministic checks independent of GPU throughput or clock speed.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:960,height:540}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  await p.evaluate(()=>{manual=true;play();frame(last+16);yaw=.39;tilt=.08;beginLook();mouseDelta(-365,83)})
  await p.keyboard.press('r')
  assert(await p.evaluate(()=>lens.held&&az===0&&el===0))
  assert(await p.evaluate(()=>{mouseDelta(100,80);endLook();return yaw===.39&&tilt===.08&&az<-.4&&el<-.3}))
  const result=await p.evaluate(()=>{
   resetLook()
   yaw=tilt=terrainLift=0
   pos.set(0,1.55,48);speed=28
   for(let i=0;i<12;i++)impact(V(0,0,0))
   beginLook();mouseDelta(-490,53)
   let highest=0
   for(let j=0;j<220;j++){
    t+=1/60;fly(1/60)
    highest=max(highest,pos.y)
    if(pos.y+1e-6<1.55+clearance(pos.x,pos.z))throw Error('clearance')
   }
   endLook()
   const after=pos.y
   let error=0,total=0,cues=0
   const rand=seeded(37441)
   const lowFps=[15,30,60,120]
   for(let j=0;j<104;j++){
    const dt=1/lowFps[j%4]
    t+=.35 // Allow the previous throw to finish its 260 ms release animation.
    pos.set(240+j*272,1.55+rand()*60,49*rand())
    tilt=rand()*1.9-.95;speed=5+rand()*31;yaw=rand()*6.28
    rig.rotation.y=yaw
    rig.updateMatrixWorld(true)
    pebble.visible=true;guide=true
    const origin=pebble.getWorldPosition(V()),v=V()
    const eta=castStone(origin,v)
    const point=origin.clone().addScaledVector(v,eta)
    point.y-=7*eta*eta
    const gap=Math.abs(point.y-max(0,swell(point.x,point.z,t+eta)))
    if(gap>.002)throw Error('water crossing '+gap)
    const temp={x:point.x+((j%2)?23.95:24.05),z:point.z,n:1}
    goal=temp
    const cue=inRange()
    if(cue!==(!!(j%2)||metersTo(origin,temp)<reachOf(temp)))throw Error('prediction boundary '+j)
    if(cue&&j%2)cues++
    goal=isles[0];guide=false
    drop()
    if(!falls.length)throw Error('drop was not dispatched '+j)
    for(let i=0;falls.length&&i<800;i++){t+=dt;advanceStones(dt)}
    if(falls.length)throw Error('unresolved fall')
    error=max(error,metersTo(goal,point))
    total++
   }
   pause()
   frame(last+17)
   const renders=r.info.render.frame
   for(let i=0;i<40;i++)frame(last+17)
   const idle=r.info.render.frame-renders
   panLook(430,25);frame(last+17)
   return {highest,after,error,total,cues,idle,redraw:r.info.render.frame-renders}
  })
  console.log(result)
  // A central pass should clear the plateau and stay below the offset crown.
  assert(result.highest>4&&result.highest<6&&Math.abs(result.after-1.55)<1e-6)
  assert(result.error<1e-5&&result.total===104&&result.cues===52)
  assert.equal(result.idle,0);assert.equal(result.redraw,1)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
