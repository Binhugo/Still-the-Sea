// Self-contained profiles. Exercise both entry files without any network, Tap or user saves.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const out=path.resolve('测试记录/v400/home')
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height,touch] of [[1280,720,false],[844,390,true],[640,320,true]]){
  const p=await b.newPage({offline:true,viewport:{width,height},hasTouch:touch,isMobile:touch}),errors=[]
  p.setDefaultTimeout(4200)
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('console',e=>{if(e.type()==='error'){console.error(e.text().slice(0,150));errors.push(e.text().slice(0,140))}})
  await p.addInitScript(()=>{
   const raf=requestAnimationFrame
   window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
  })
  const click=s=>touch?p.tap(s):p.click(s)
  const pick=s=>click('[data-port="'+s+'"]')
  const tapText=async text=>{
   const btn=p.locator('#itemInfo').getByRole('button',{name:text,exact:true})
   if(touch)await btn.tap()
   else await btn.click()
  }
  const snap=async name=>{
   await p.evaluate(()=>{drawFrame(scene,cam);if(studio&&!pack.hidden)studio.draw()})
   await p.waitForTimeout(125)
   await p.screenshot({path:path.join(out,name+'-'+width+'.jpg'),quality:90})
  }
  await p.goto(pathToFileURL(path.resolve(touch?'.taptap/h5/index.html':'../海未平.html')).href)
  await p.evaluate(()=>{
   Math.random=seeded(4321);manual=true;play();frame(last+16)
   window.drawFrame=r.render.bind(r);r.render=()=>{}
   window.sim=(n,check)=>{for(let i=0;i<n;i++){t+=.05;fly(.05);mailFrameIf();updateCamera(.05);if(check)check(i)}}
   function mailFrameIf(){if(mail)mailFrame(.05)}
   window.alight=i=>{
    if(!pack.hidden)exitPack()
    if(!$('veil').hidden)closePanel()
    if(paused)play()
    const a=isles[i]
    freeCoast()
    pos.set(a.x,11,a.z+min(26,reefRadius(a)+6));speed=16;yaw=0;tilt=0;terrainLift=0
    arrangeReefs(0);landOrFly(a);sim(130)
    if(!settled()||coast.reef!==a)throw Error('Cannot alight '+i+' '+coast.mode)
    frame(last+16)
   }
   impact(V(0,0,0),null,1)
   impact(V(400,0,-62),null,22)
   impact(V(0,0,-730),null,52)
   isles[0].name='青岬';isles[1].name='松屿';isles[2].name='松屿'
   alight(0)
   openBuild()
  })
  await pick('knot')
  await snap('tie')
  await tapText('系下红结')
  assert.deepEqual(await p.evaluate(()=>[hearth.home,isles[0].lots.some(o=>o.key==='redKnot'),!!readVoyage(voyageText()),maySave]),[0,true,true,true])
  const trip=await p.evaluate(()=>{
   exitPack()
   freeCoast();const a=namedHome()
   pos.set(a.x,6,a.z+5000);terrainLift=0;speed=18;tilt=yaw=0
   arrangeReefs(0);openMap()
   $('homeMap').click();$('rideWind').click();sim(50)
   traceBreeze(.05)
   const data=[!!windTrip.to,windTrip.bonus>15,!!windMesh.visible,yaw,paused]
   stick.x=.5;sim(1);stick.x=0;data.push(yaw<-.01)
   yaw=0;pos.x=a.x;sim(4);for(let j=0;j<12;j++)frame(last+50);traceBreeze(.05)
   return data
  })
  assert.deepEqual(trip,[true,true,true,0,false,true])
  await snap('wind')
  const approach=await p.evaluate(()=>{
   const a=namedHome()
   let minClear=100,iterations=0,boost=-1
   while(metersTo(pos,a)>9&&iterations++<4000)sim(1,()=>{
    minClear=Math.min(minClear,pos.y-clearance(pos.x,pos.z))
    if(metersTo(pos,a)<25)boost=windTrip.bonus
   })
   if(iterations>=4000)throw Error('Lost target')
   const report=[iterations,minClear,boost,ropeValue(),yaw]
   landOrFly(a);sim(140);return report.concat(settled())
  })
  console.log(width,'5 km',approach)
  assert(approach[1]>=1.54&&approach[2]<2.5&&approach[3]>4900&&approach[4]===0&&approach[5])
  const delivered=await p.evaluate(()=>{
   startMail(isles[1]);sim(65);alight(1)
   const after=wicks()
   startMail(isles[0]);sim(65);alight(0)
   const again=wicks()
   alight(1);openBuild()
   return [after,again,stationRank().limit]
  })
  assert.deepEqual(delivered,[1,1,1])
  await pick('lodge')
  await snap('site')
  await tapText('寻址');await tapText('转向')
  await click('#picks button:nth-child(2)');await click('#picks button:nth-child(3)');await click('#picks button:nth-child(4)')
  await tapText('看驿站');await snap('station')
  await tapText('建驿站')
  assert.deepEqual(await p.evaluate(()=>[houseCount(),wicks(),hearth.stations[1].add,!!isles[1].lots.find(l=>l.key==='lodge'),windLane(0,1)]),[1,0,7,true,0])
  await tapText('保存改建')
  await tapText('收回');await tapText('取消')
  assert.deepEqual(await p.evaluate(()=>[houseCount(),wicks()]),[1,0])
  await p.evaluate(()=>{exitPack();openMap()})
  await click('#homeMap');await snap('map')
  await click('#rideWind')
  const link=await p.evaluate(()=>{
   sim(56);const to=windTrip.to
   if(!to)throw Error('No active wind after takeoff')
   yaw=Math.atan2(pos.x-to.x,pos.z-to.z);tilt=0
   sim(340)
   const runs=windLane(1,0)
   alight(0);alight(0)
   return [runs,windLane(0,1),wicks()]
  })
  assert(link[0]>0);assert.equal(link[0],link[1]);assert.equal(link[2],0)
  const before=await p.evaluate(()=>{
   alight(2);openBuild();selectPort('knot')
   const short=commitHearth(h=>newResidence(h,2))
   earnThread(9000);drawPack();return [short,hearth.home,ropeValue()]
  })
  assert.deepEqual(before,['红线还未成束',0,8000])
  await tapText('迁居');await snap('move');await tapText('取消')
  assert.deepEqual(await p.evaluate(()=>[hearth.home,ropeValue()]),[0,8000])
  await tapText('迁居');await tapText('确认迁居')
  const moved=await p.evaluate(()=>[hearth.home,ropeValue(),houseCount(),hearth.former,windLane(0,2),windLane(1,0)>0,wicks(),!!readVoyage(voyageText())])
  assert.deepEqual(moved,[2,0,1,[0],0,true,0,true])
  await p.evaluate(()=>{alight(0);openBuild();selectPort('knot');saveSea()})
  await snap('faded')
  await p.reload()
  const restored=await p.evaluate(()=>{
   manual=true;play()
   const old=isles[0]
   const ok=[hearth.home,old?.name,hearth.stations[1]?.add,legacyStation(0),windLane(0,1)>0]
   const v=JSON.parse(voyageText());v.hearth.former.push(2);ok.push(!readVoyage(JSON.stringify(v)))
   return ok
  })
  assert.deepEqual(restored,[2,'青岬',7,true,true,true])
  assert.deepEqual(errors,[])
  console.log(width,'tie/route/upgrade/move/reload OK')
  await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
