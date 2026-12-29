const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
const out=process.argv[2]||'测试记录/v13/encounter'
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
  assert(await p.evaluate(()=>{step(60);return startEncounter('wind')}))
  await p.evaluate(()=>{step(123);frame(last+12)})
  await shot('wind')
  const wind=await p.evaluate(()=>{
   const start=encounter.time
   pause();frame(last+6000);const still=start===encounter.time
   play();document.body.classList.add('locked')
   step(960,()=>{if(encounter)flyAt(encounter.mark,16)})
   tilt=yaw=0
   return [still,journal.records.wind,journal.shells,journal.charges]
  })
  console.log('wind',wind);assert.deepEqual(wind,[true,1,9,1])
  assert(await p.evaluate(()=>{pos.y=5;return startEncounter('sail')}))
  await p.evaluate(()=>step(208))
  await shot('sail')
  assert(await p.evaluate(()=>{
   flyAt(encounter.mark);step(110);tilt=yaw=0
   return journal.records.sail===1&&journal.charges===2
  }))
  assert(await p.evaluate(()=>{pos.y=8;return startEncounter('whale')}))
  await p.evaluate(()=>step(171))
  await shot('whale')
  await p.evaluate(()=>step(68))
  await shot('near')
  const whale=await p.evaluate(()=>{
   step(411)
   return [journal.records.whale,journal.charges,journal.shells,!!encounter]
  })
  console.log('whale',whale);assert.deepEqual(whale,[1,4,37,false])
  await p.evaluate(()=>{
   pos.set(0,8,31);speed=14;yaw=tilt=0
   const land=impact(V(0,0,0),null,36)
   step(38);circleIsland();step(153)
   startEncounter('tide');step(65)
  })
  await shot('tide')
  await p.evaluate(()=>{for(let i=0;i<500&&encounter&&Math.abs(tideGap(encounter))>encounter.tolerance*.6;i++)step(1)})
  await shot('hit')
  const hits=await p.evaluate(()=>{
   let shots=0,was=count
   for(let i=0;i<1200&&encounter;i++){
    if(pebble.visible&&Math.abs(tideGap(encounter))<encounter.tolerance){
     drop();shots++
    }
    step(1)
   }
   step(127)
   return [count-was,shots,journal.hits,journal.charges,journal.records.tide]
  })
  console.log('tide',hits);assert.deepEqual(hits,[8,2,2,5,1])
  await p.keyboard.press('x')
  await p.keyboard.press('x')
  assert(await p.evaluate(()=>readVoyage(voyageText()).reefs[0][2]===54))
  await p.evaluate(()=>step(20))
  await shot('burst')
  assert(await p.evaluate(()=>{step(190);return count===54&&journal.charges===4&&falls.length===0&&isles.length===1}))
  await p.keyboard.press('e');await p.click('[data-tab=records]');await p.click('[data-pick=whale]')
  await shot('log')
  await p.click('#applyRow button')
  await p.click('#packReturn')
  await p.evaluate(()=>{quietFor=0;step(85)})
  assert(await p.evaluate(()=>!journal.eventsOn&&!encounter))
  await p.reload()
  assert(await p.evaluate(()=>{
   manual=true;play()
   return count===54&&journal.charges===4&&!journal.eventsOn&&Object.values(journal.records).every(n=>n===1)
  }))
  assert(await p.evaluate(()=>{
   journal.eventsOn=true
   pos.set(0,7,-1887);speed=34
   yaw=tilt=0
   if(!startEncounter('wind'))return false
   for(let i=0;i<61;i++){t+=.08;fly(.08);encounterFrame(.08)}
   if(encounter.step!==1)return false
   encounter.time=.002
   encounterFrame(.05)
   return !encounter&&quietFor>30
  }))
  console.log('Pass, miss, pauses, opt-out, saved inventory, sea shift OK')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
