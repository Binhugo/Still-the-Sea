const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
const out=process.argv[2]||'测试记录/v15/places'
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
  const item=id=>p.click('[data-pick="'+id+'"]')
  const plot=n=>p.click('[data-slot="'+n+'"]')
  const trade=()=>p.click('#applyRow .trade')
  await p.evaluate(()=>{
   pos.set(0,8,31)
   const land=impact(V(0,0,0),null,52)
   gainShells(200)
   arrangeReefs(0);landOrFly();step(361)
  })
  await p.keyboard.press('e')
  assert(await p.evaluate(()=>paused&&pack.dataset.page==='tools'&&!$('tabs').hidden&&!$('tabs').querySelector('[data-tab=build]')))
  await p.click('[data-tab=friends]')
  await p.keyboard.press('i')
  assert(await p.evaluate(()=>paused&&pack.dataset.page==='build'&&!$('tabs').hidden&&$('tabs').querySelectorAll('[data-port]').length===4&&!$('tabs').querySelector('[data-tab]')&&$('packHeading').textContent==='营造'))
  await p.keyboard.press('e')
  assert(await p.evaluate(()=>paused&&pack.dataset.page==='friends'&&$('packHeading').textContent==='行囊'))
  await p.keyboard.press('i')
  assert(await p.evaluate(()=>pack.dataset.page==='build'&&settled()&&!!studio&&studio.kind==='island'))
  await shot('first')
  await trade()
  assert(await p.evaluate(()=>coast.reef.decor.length===1&&hasPlace(coast.reef,'vane')))
  const before=await p.evaluate(()=>journal.shells)
  for(const [i,key] of ['lamp','mill','plum','pier','tower'].entries()){
   await plot(i+1)
   await item(key)
   await trade()
  }
  await shot('island')
  await p.click('.showPiece');await shot('tower')
  await p.click('.showPiece')
  const placed=await p.evaluate(()=>({
   data:coast.reef.decor.length,margin:reachOf(coast.reef)-reefRadius(coast.reef),
   shells:journal.shells,children:coast.reef.mesh.children.length,
   start:coast.reef.lots.map(l=>[l.x,l.z])
  }))
  console.log('placed',placed)
  assert.equal(before-placed.shells,142)
  assert(placed.data===6&&placed.children===6&&Math.abs(placed.margin-31)<.0001)
  const beforeMove=await p.evaluate(()=>journal.shells)
  await trade()
  await p.click('#applyRow button:text("移位")')
  await plot(1)
  assert(await p.evaluate(()=>coast.reef.decor[1].key==='tower'&&coast.reef.decor[1].turn===1&&coast.reef.decor[5].key==='lamp'))
  await plot(3)
  await p.click('#applyRow button:text("收回")')
  assert.equal(await p.evaluate(()=>journal.shells),beforeMove+16)
  await trade()
  await plot(6);await item('mill')
  assert(await p.evaluate(()=>!buildHere('mill',6,0)&&!buildHere('fake',6,0)&&journal.shells>0))
  await item('lamp');await trade()
  await p.setViewportSize({width:390,height:844});await shot('phone')
  await p.setViewportSize({width:844,height:390});await shot('short')
  await p.setViewportSize({width:1280,height:738})
  await p.click('#packReturn')
  const progress=await p.evaluate(()=>{
   document.body.classList.add('locked')
   let n=count
   for(let j=0;j<700;j++){step(1);animatePlaces(1/60)}
   const v=JSON.parse(voyageText())
   const a=readVoyage(JSON.stringify(v))
   const b=readVoyage(JSON.stringify({...v,places:{0:[64,64]}}))
   const c=readVoyage(JSON.stringify({...v,places:{0:[446]}}))
   return [count-n,journal.mills,journal.shells,!!a,!!b,!!c,coast.reef.decor.length,coast.reef.mesh.scale.x]
  })
  console.log('windmill',progress)
  assert.deepEqual(progress.slice(0,7),[2,2,beforeMove-8,true,false,false,7])
  await p.evaluate(()=>{az=-2.43;el=-.38;zoom=1.75;step(76)})
  await shot('rest')
  await p.evaluate(()=>{circleIsland();step(260);lens.distance=zoom=2.12;keys.Space=true;step(421);keys.Space=false;step(120);az=.36;el=-.22})
  await shot('day')
  await p.evaluate(()=>{changeSky(2);for(let j=0;j<128;j++)weather(.04);document.body.classList.add('hide')})
  await shot('night')
  const dist=await p.evaluate(()=>{
   const result=coast.reef.lots.every(l=>Math.abs(landY(coast.reef,l.x,l.z)-l.y)<.016)
   landOrFly();step(520)
   const n=count;saveSea()
   return [result,coast.boost,coast.reef.decor.length,n,coast.mode]
  })
  console.log('rest boost',dist)
  assert(dist[0]&&dist[1]===5&&dist[2]===7&&dist[3]>54&&dist[4]==='rest')
  await p.reload()
  const saved=await p.evaluate(()=>{
   manual=true;play()
   const old=goal.mesh
   pos.set(580,12,32);arrangeReefs(.01)
   const unloaded=!goal.mesh
   pos.set(goal.x,62,goal.z);arrangeReefs(.01)
   const restored=goal.mesh!==old&&goal.lots.length===7&&goal.lots.some(l=>l.key==='tower'&&l.slot===1&&l.turn===1)
   const valid=goal.lots.every(l=>Math.abs(landY(goal,goal.x+l.x,goal.z+l.z)-l.y)<.01)
   return [coast.boost,count,unloaded,restored,valid,goal.decor.length]
  })
  assert.deepEqual(saved,[5,dist[3],true,true,true,7])
  console.log('Construction, prices, swaps, growth, auto gathering, new landing, reload OK')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
