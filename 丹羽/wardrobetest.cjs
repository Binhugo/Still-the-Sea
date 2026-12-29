const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
const out=process.argv[2]||'测试记录/v14/atelier'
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
  const openPick=async id=>p.click('[data-pick="'+id+'"]')
  const tab=async id=>p.click('[data-tab="'+id+'"]')
  const wear=async()=>p.click('#applyRow .trade')
  await p.evaluate(()=>{
   step(105);gainShells(145)
   window.dyeFree=()=>heroSuit.surfaces.map(o=>Array.from(o.attr.array)).flat().join(',')
   window.undyed=dyeFree()
   window.initialPos=pos.clone()
   window.flightClock=t
  })
  await p.keyboard.press('e')
  await tab('colors');await shot('colors')
  assert(await p.evaluate(()=>!!studio&&studio.kind==='bird'&&paused))
  await openPick('frost')
  assert(await p.evaluate(()=>dyeFree()===undyed&&journal.dress.color==='cinnabar'))
  const area=await p.locator('#modelView').boundingBox()
  await p.mouse.move(area.x+22,area.y+42);await p.mouse.down();await p.mouse.move(area.x+140,area.y+87,{steps:4});await p.mouse.up()
  assert(await p.evaluate(()=>Math.abs(studio.yaw-2.32)>.75))
  await shot('turned')
  await wear()
  assert(await p.evaluate(()=>journal.shells===145&&journal.dress.color==='frost'&&dyeFree()!==undyed))
  await openPick('cinnabar');await wear()
  assert(await p.evaluate(()=>dyeFree()===undyed))
  await openPick('deep')
  assert(await p.evaluate(()=>!wearDress('deep')&&!hasDress('deep')&&journal.shells===145))
  await p.click('#applyRow .wear')
  assert.equal(await p.evaluate(()=>packState.key),'whale')
  await tab('colors');await openPick('celadon');await wear()
  await tab('trims');await openPick('branch');await wear()
  await openPick('ribbon');await wear()
  await openPick('jadePin');await wear()
  await p.evaluate(()=>{journal.records.tide=1;markJournal()})
  await openPick('star');await wear()
  await p.locator('#modelView').dblclick({position:{x:161,y:76}})
  await shot('mixed')
  assert(await p.evaluate(()=>journal.shells===87&&journal.dress.slots.back==='jadePin'&&heroSuit.trims.ribbon.node.visible&&journal.dress.slots.trail==='star'))
  await p.setViewportSize({width:390,height:844});await openPick('branch');await shot('phone')
  await p.setViewportSize({width:844,height:390});await openPick('ribbon');await shot('short')
  assert(await p.evaluate(()=>paused&&t===flightClock&&pos.distanceTo(initialPos)<.00001))
  await p.setViewportSize({width:1280,height:738})
  await p.keyboard.press('e')
  assert(await p.evaluate(()=>!paused&&pack.hidden))
  await p.evaluate(()=>{speed=29;document.body.classList.add('locked');for(let i=0;i<23;i++)frame(last+30);az=.69;el=-.24})
  await shot('flight')
  await p.evaluate(()=>document.body.classList.toggle('hide'))
  await shot('celadon')
  await p.reload()
  assert(await p.evaluate(()=>journal.dress.color==='celadon'&&journal.dress.slots.tail==='ribbon'&&journal.shells===87&&heroSuit.trims.branch.node.visible))
  await p.click('#packBtn');await tab('trims')
  await openPick('ribbon');await wear();await wear()
  assert(await p.evaluate(()=>journal.dress.slots.tail==='ribbon'&&journal.shells===87))
  await p.click('#packClose')
  await p.evaluate(()=>{manual=true;play();document.body.classList.add('locked');impact(V(0,0,-10),null,28);arrangeReefs(0);landOrFly();for(let i=0;i<300;i++){t+=1/60;fly(1/60);updateCamera(1/60)}az=.73;el=-.2})
  await shot('rest')
  console.log('Six palettes, unlocks, live models, drag, dyes, position and saved outfit OK')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
