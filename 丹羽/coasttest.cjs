const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
const out=process.argv[2]||'测试记录/v11/coast'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1200,height:700}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  const tick=n=>p.evaluate(n=>{for(let i=0;i<n;i++){t+=1/60;fly(1/60);updateCamera(1/60)}frame(last+1)},n)
  const shot=async(name,setup)=>{
   if(setup)await p.evaluate(setup)
   await p.evaluate(()=>frame(last+16))
   await p.waitForTimeout(260);await p.screenshot({path:path.join(out,name+'.jpg'),quality:93})
  }
  await shot('cover')
  await p.evaluate(()=>{manual=true;play();frame(last+16);document.body.classList.add('locked')})
  await p.keyboard.press('Space');await tick(88)
  await shot('begin')
  assert(await p.evaluate(()=>count===1&&localReef()===goal))
  await p.keyboard.press('f')
  await tick(30);await shot('glide')
  await tick(200);await shot('one')
  await tick(85);await shot('side',()=>{az=1.16;el=-.04})
  assert(await p.evaluate(()=>settled()&&pos.x===goal.x&&pos.z===goal.z&&speed===0&&coast.boost===3&&coast.fold>.99))
  const still=await p.evaluate(()=>{pause();const a=t;frame(last+45);let frozen=a===t;play();return frozen})
  assert(still)
  await p.keyboard.press('q')
  await tick(150);await shot('circle')
  await p.keyboard.down('Space')
  await tick(15*60)
  await p.keyboard.up('Space')
  await tick(150)
  await shot('wide')
  const grown=await p.evaluate(()=>[coast.mode,count,goal.n,isles.length,reefSize(goal.n),coast.boost])
  console.log('grown',grown);assert(grown[0]==='circle'&&grown[1]>=14&&grown[1]===grown[2]&&grown[3]===1&&grown[5]===0)
  await p.keyboard.press('f');await tick(300)
  await shot('pine')
  await shot('pineSide',()=>{az=1.39;el=-.16})
  await shot('pineFront',()=>{az=2.78;el=-.27})
  await shot('pineHigh',()=>{az=.72;el=-1.05;zoom=lens.distance=2.18})
  await p.keyboard.press('f');await tick(105)
  assert(await p.evaluate(()=>coast.mode==='free'&&speed>0&&coast.fold<.01))
  const high=await p.evaluate(()=>{
   resetLook()
   const reef=goal
   for(let i=0;i<5;i++){
    pos.set(reef.x,63.8,reef.z);yaw=PI*.4*i;tilt=0;speed=5;terrainLift=0
    rig.updateMatrixWorld(true)
    if(!pebble.visible)throw Error('did not reload')
    drop()
    for(let j=0;j<220;j++){t+=1/60;fly(1/60)}
   }
   return [isles.length,count,goal.n,reefSize(goal.n),reef.rim]
  })
  console.log('high passes',high)
  assert(high[0]===1&&high[1]>=grown[1]+5&&high[2]===high[1]&&high[3]>grown[4])
  await p.reload();await p.evaluate(()=>{manual=true;play()})
  assert.deepEqual(await p.evaluate(()=>[isles.length,count,goal.n,reefSize(goal.n),goal.rim]),high)
  await shot('return')
  assert.deepEqual(errors,[])
  console.log('coast: approach, rest, orbit, launch, high deposits, persistence OK')
 }finally{await b.close()}
})()
