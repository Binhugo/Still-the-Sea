const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
const out=process.argv[2]||'测试记录/v17/log'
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
  await p.keyboard.press('m');await p.click('#logSwitch');await shot('empty')
  assert(await p.evaluate(()=>$('dawn').disabled&&$('logTotal').textContent==='0 / 6'))
  await p.click('#foldMap')
  await p.evaluate(()=>{
   play();document.body.classList.add('locked')
   pos.set(0,9,15)
   step(1)
   impact(V(0,0,0),null,64)
   impact(V(260,0,130),null,8)
   arrangeReefs(0);landOrFly();step(270)
   if(!buildHere('lamp',1,0))throw Error('failed lamp')
   if(!buildHere('lamp',1,0,true))throw Error('refund')
   if(!journal.stamps.build)throw Error('loss of achievement')
   journal.records.wind=1
   routes=[[0,1,3,19160]];journal.deliveries=1
   markJournal()
  })
  await p.keyboard.press('m');await p.click('#logSwitch');await shot('book')
  assert(await p.evaluate(()=>!$('dawn').disabled&&$('logTotal').textContent==='6 / 6'))
  await p.setViewportSize({width:390,height:844});await shot('phone')
  await p.setViewportSize({width:1280,height:738})
  await p.click('#daybreak')
  await p.evaluate(()=>{
   for(let i=0;i<165;i++)weather(.03)
   freeCoast()
   pos.set(4,7,-420);yaw=-.18;tilt=0
   step(60);document.body.classList.add('hide')
  })
  await shot('sunrise')
  assert(await p.evaluate(()=>skyMode===3&&uniforms.dawn.value>.99))
  await p.reload()
  assert(await p.evaluate(()=>skyMode===4&&!$('dawn').disabled&&journal.stamps.build))
  await p.keyboard.press('b')
  assert.equal(await p.evaluate(()=>skyMode),0)
  console.log('Unlock, layout, saved progress, alternate palette and sky cycle OK')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
