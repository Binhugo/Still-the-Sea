const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
const out=process.argv[2]||'测试记录/v16/route'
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
  await p.evaluate(()=>{
   pos.set(0,9,28);yaw=0;speed=19
   impact(V(0,0,0),null,22)
   impact(V(312,0,-156),null,34)
   arrangeReefs(0)
   landOrFly();step(310)
  })
  const map=async()=>p.keyboard.press('m')
  const rename=async name=>{
   await p.click('#editSite')
   await p.fill('#islandName',name)
   await p.press('#islandName','Enter')
  }
  await map()
  await rename('潮生')
  await p.click('#next');await rename('听云')
  await shot('route')
  assert(await p.evaluate(()=>isles[0].name==='潮生'&&isles[1].name==='听云'))
  await p.click('#startMail')
  const start=await p.evaluate(()=>{
   document.body.classList.add('locked')
   step(110)
   flyAt(mail.goals[0].p)
   step(31)
   return [mail.goals.length,coast.mode,paused]
  })
  assert.deepEqual(start,[5,'free',false])
  await shot('lights')
  const scores=await p.evaluate(()=>{
   const before=journal.shells
   for(const g of mail.goals){
    for(let i=0;i<500&&!g.lit;i++){flyAt(g.p,26);step(1)}
   }
   const score=mail.score
   const frozen=t
   pause();for(let i=0;i<4;i++)frame(last+550)
   if(frozen!==t)throw Error('pause')
   play();document.body.classList.add('locked')
   const finish=V(mail.to.x,12,mail.to.z)
   for(let i=0;i<290&&localReef()!==mail.to;i++){flyAt(finish);step(1)}
   landOrFly();step(207)
   return [score,journal.shells-before,journal.charges,routes.length,journal.deliveries,mail===null,coast.mode]
  })
  console.log('end',scores)
  assert.deepEqual(scores,[5,22,1,1,1,true,'rest'])
  await shot('lightsHome')
  await map()
  await p.click('#previous')
  await shot('complete')
  await p.setViewportSize({width:390,height:844})
  await shot('phone')
  await p.setViewportSize({width:1280,height:738})
  await p.click('#startMail')
  await p.evaluate(()=>{step(120);toggleGuide()})
  assert(await p.evaluate(()=>mail.direct&&mail.goals.length===5&&!encounter))
  await map()
  await p.click('#startMail')
  assert(await p.evaluate(()=>!mail&&routes.length===1&&journal.charges===1))
  await rename('<i>M</i>')
  assert(await p.evaluate(()=>!$('siteTitle').querySelector('i')&&chartEl.textContent.includes('<i>M</i>')))
  await rename('潮生')
  await p.reload()
  const state=await p.evaluate(()=>{
   manual=true;play()
   const bad=JSON.parse(voyageText())
   bad.links=[[0,99,1,100]]
   return [isles[0].name,isles[1].name,routes[0][2],journal.deliveries,!readVoyage(JSON.stringify(bad))]
  })
  assert.deepEqual(state,['潮生','听云',5,1,true])
  console.log('Route, titles, pause, cancellation, reverse course, persistence OK')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
