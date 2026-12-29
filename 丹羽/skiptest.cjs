const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
const out=process.argv[2]||'测试记录/v18/skip'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1280,height:738}}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,140))})
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,140))})
  p.setDefaultTimeout(7000)
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  const shot=async name=>{await p.evaluate(()=>frame(last+12));await p.waitForTimeout(180);await p.screenshot({path:path.join(out,name+'.jpg'),quality:94})}
  await p.evaluate(()=>{
   Math.random=seeded(8731)
   manual=true;play();document.body.classList.add('locked')
   frame(last+16)
   window.step=(frames,move=null,dt=1/60)=>{
    for(let i=0;i<frames;i++){
     if(move)move(i)
     t+=dt;fly(dt);animateCompanion(dt);encounterFrame(dt);updateCamera(dt)
     rig.rotation.y=yaw
    }
   }
   window.flyAt=(mark,s=16)=>{
    const dx=mark.x-pos.x,dz=mark.z-pos.z
    yaw=Math.atan2(-dx,-dz)
    tilt=Math.atan2(mark.y-pos.y,Math.hypot(dx,dz))
    speed=s
   }
  })
  await p.keyboard.press('Space');await p.keyboard.press('f')
  assert.equal(await p.evaluate(()=>falls[0].coastAction),'rest')
  await p.evaluate(()=>step(310))
  assert(await p.evaluate(()=>isles.length===1&&settled()&&count===1))
  await shot('first')
  await p.keyboard.press('q')
  await p.keyboard.down('Space');await p.evaluate(()=>step(460));await p.keyboard.up('Space')
  await p.evaluate(()=>step(143))
  console.log(await p.evaluate(()=>[count,journal.shells,coast.mode]))
  assert(await p.evaluate(()=>isles.length===1&&count>=5&&journal.shells>=8&&coast.mode==='circle'))
  await p.keyboard.press('q')
  await p.evaluate(()=>{
   pos.set(333,1.88,125);tilt=yaw=terrainLift=0;speed=30;storeStones(1)
   step(68)
  })
  await shot('ready')
  await p.keyboard.press('Space')
  await p.keyboard.press('q');await p.keyboard.press('q')
  assert(await p.evaluate(()=>!falls[0].coastAction&&falls[0].skips===2))
  await p.keyboard.press('q')
  await p.evaluate(()=>{for(let i=0;i<60&&falls[0]?.skips===2;i++)step(1);step(9)})
  await shot('skip')
  await p.evaluate(()=>step(245))
  assert(await p.evaluate(()=>isles.length===2&&coast.reef.n===3&&journal.skips===2&&coast.mode==='circle'))
  const reps=await p.evaluate(()=>{
   freeCoast()
   const result=[]
   for(let i=0;i<36;i++){
    pos.set(500+31*i,1.62+(i%6)*.21,165)
    yaw=tilt=terrainLift=0;speed=24+i%13;rig.rotation.y=0
    step(65)
    const old=journal.skips,was=count
    storeStones(1)
    rig.updateMatrixWorld(true)
    drop()
    if(falls[0]?.skips!==2)throw Error('not charged '+i)
    for(let k=0;falls.length&&k<480;k++){
     const dt=[.08,.033,.016,.011][i%4]
     t+=dt;advanceStones(dt)
    }
    if(falls.length)throw Error('unresolved')
    result.push([journal.skips-old,count-was])
   }
   return result
  })
  console.log('open-water 2-skip throws',reps.filter(([s,n])=>s===2&&n===3).length)
  assert(reps.every(([s,n])=>n===1+s&&s<=2))
  assert(reps.filter(([s,n])=>s===2&&n===3).length>=30)
  assert(await p.evaluate(()=>readVoyage(voyageText())?.book.skips===journal.skips))
  console.log('Buffered landing, orbit, cancel, repeated skips and variable-rate contacts OK')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
