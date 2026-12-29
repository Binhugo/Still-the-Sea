const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
const out=process.argv[2]||'测试记录/v12/pack'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1180,height:704}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,140))})
  p.setDefaultTimeout(6000)
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  const shot=async name=>{await p.evaluate(()=>frame(last+16));await p.waitForTimeout(250);await p.screenshot({path:path.join(out,name+'.jpg'),quality:91})}
  await p.evaluate(()=>{localStorage.setItem(saveKey,JSON.stringify({version:1,reefs:[[32,4,81,173]],distance:110,last:0}))})
  await p.reload();await p.evaluate(()=>frame(last+16))
  await p.click('#packBtn')
  assert.equal(await p.evaluate(()=>journal.shells),87)
  await shot('kit')
  await p.click('#applyRow .trade')
  assert(await p.evaluate(()=>journal.tool==='basket'&&capacity()===3&&journal.shells===79))
  await p.click('[data-tab=friends]');await shot('friends')
  await p.click('#applyRow .trade')
  assert(await p.evaluate(()=>journal.friend==='gull'&&journal.shells===63))
  await p.click('#applyRow .trade')
  await p.click('#applyRow .trade')
  assert.equal(await p.evaluate(()=>journal.shells),63)
  await p.click('#packClose')
  await p.reload()
  await p.evaluate(()=>{manual=true;play();document.body.classList.add('locked');frame(last+16)})
  assert(await p.evaluate(()=>count===81&&goal.x===32&&journal.tool==='basket'&&journal.friend==='gull'&&journal.shells===63))
  const results=await p.evaluate(()=>{
   pos.set(goal.x,12,goal.z+36);yaw=0
   arrangeReefs(0);circleIsland()
   function steps(frames){
    for(let i=0;i<frames;i++){
     t+=1/60;fly(1/60);updateCamera(1/60);animateCompanion(1/60)
    }
   }
   steps(135)
   const before=count
   let ready=carryCount()
   for(let i=0;i<3;i++){rig.updateMatrixWorld(true);drop();steps(18)}
   const use=carryCount()
   steps(245)
   return {before,count,ready,use,helper:journal.assists,gullBeat:journal.gullBeat,places:isles.length}
  })
  console.log(results)
  assert(results.count===87&&results.helper===3&&results.gullBeat===0&&results.ready===3&&results.places===1)
  await shot('gull')
  await p.keyboard.press('e')
  await p.click('[data-tab=tools]');await p.click('[data-pick=hammer]')
  await p.click('#applyRow .trade')
  await shot('hammer')
  assert(await p.evaluate(()=>throwPower()===2&&journal.tool==='hammer'))
  await p.click('[data-tab=friends]');await p.click('[data-pick=swift]');await p.click('#applyRow .trade')
  await p.setViewportSize({width:390,height:844})
  await shot('phone')
  await p.setViewportSize({width:844,height:390})
  await shot('short')
  await p.click('#packReturn')
  assert(await p.evaluate(()=>!paused&&pack.hidden&&journal.friend==='swift'))
  const heavy=await p.evaluate(()=>{
   let before=count,was=journal.shells
   for(let i=0;i<2;i++){
    rig.updateMatrixWorld(true);drop()
    for(let j=0;j<141;j++){t+=1/60;fly(1/60);animateCompanion(1/60)}
   }
   return [count-before,journal.shells-was]
  })
  console.log('hammer, swift',heavy)
  assert.deepEqual(heavy,[4,3])
  const stock=await p.evaluate(()=>{
   const starting=journal.shells
   if(!buyGear('jade'))throw Error('no jade')
   freeCoast();pos.set(750,52,0);speed=16;tilt=yaw=0
   storeStones(0);low=0
   for(let i=0;i<142;i++){t+=1/60;fly(1/60)}
   const cost=starting-journal.shells
   const denied=buyGear('jade')
   return {cost,denied,carried:carryCount(),value:journal.shells}
  })
  console.log('jade',stock)
  assert(stock.carried===1&&stock.cost===14&&!stock.denied&&stock.value>=0)
  await p.reload();await p.evaluate(()=>{manual=true;play()})
  assert(await p.evaluate(()=>journal.friend==='swift'&&journal.tool==='jade'&&journal.assists===3&&count===91))
  assert.deepEqual(errors,[])
  console.log('Legacy, starter funds, purchases, tools, companions, restore OK')
 }finally{await b.close()}
})()
