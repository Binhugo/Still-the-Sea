// node mobilemaptest.cjs [msedge] [HTML] [screenshot directory]
// Each viewport gets a fresh, offline context. No player progress or TapTap account is used.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const url=pathToFileURL(path.resolve(process.argv[3]||'.taptap/h5/index.html')).href
const out=process.argv[4]||'测试记录/v350t5'
fs.mkdirSync(out,{recursive:true})

function init(){
 // Show the real cloud/achievement controls without any external services.
 const save=({success})=>success({uuid:'test',fileId:'one'})
 window.tap={
  env:{USER_DATA_PATH:'/memory'},
  createAchievementManager:()=>({unlockAchievement(){},showAchievements(){}}),
  getCloudSaveManager:()=>({
   getArchiveList:({success})=>success({saves:[]}),
   getArchiveData(){},createArchive:save,updateArchive:save
  }),
  getFileSystemManager:()=>({writeFile:({success})=>success({}),readFile(){}})
 }
 // Freeze only the game loop so real resize, layout and interaction handlers run.
 const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=cb=>cb.name==='frame'?0:raf(cb)
}

function voyage(){
 Math.random=seeded(604)
 journal.eventsOn=false
 pos.set(0,21,0)
 // A 63-stone island 38 m away, 18 smaller neighbours and a long trace.
 const islands=[[38,0],[-42,0],[0,-55],[0,60],[-66,-65],[83,61],[-84,57],[94,-71],
  [-155,-45],[-138,101],[145,11],[150,120],[-75,-162],[67,-135],[30,132],
  [-215,125],[242,-36],[-230,-133],[210,170]]
 islands.forEach(([x,z],i)=>impact(V(x,0,z),null,i===0?63:i<10?3:2))
 goal=isles[0]
 goal.name='云洲 04'
 isles[1].name='西渡'
 isles[2].name='北岬'
 logPath.length=0
 for(let k=290;k>=0;k--)logPath.push({x:-8*k+22*sin(k/9),z:18*k})
 frame(last+16)
 tripDistance=5800
 return [isles.length,count]
}

async function inspect(browser,width,height){
 const page=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width,height}})
 const errors=[],size=width+'x'+height
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6000)
 const tap=id=>page.tap('#'+id)
 const scale=()=>page.evaluate(()=>chartView.scale)
 const shot=part=>page.screenshot({path:path.join(out,'map-'+size+'-'+part+'.jpg'),quality:94})
 const visible=id=>page.locator('#'+id).isVisible()
 const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
 try{
  await page.addInitScript(init)
  await page.goto(url)
  await tap('start')
  assert.deepEqual(await page.evaluate(voyage),[19,108])
  await tap('mapBtn')
  await settle()
  await shot('near')
  const box=await page.locator('#track').boundingBox()
  assert(box&&box.height>=height*.55,size+' track height '+box?.height)
  assert(box.y>=0&&box.y+box.height<=height+1,size+' clipped map')
  const ids=['foldMap','logSwitch','mapMore','whole','localMap','nearMap','farMap']
  for(const id of ids){
   const b=await page.locator('#'+id).boundingBox()
   assert(b&&b.y>=0&&b.x>=0&&b.y+b.height<=height+1&&b.x+b.width<=width+1,size+' clipped '+id)
   assert(b.y>=48||b.x+b.width<=width-100,size+' TapTap menu over '+id)
   assert(await page.evaluate(id=>{
    const el=$(id),b=el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
   },id),size+' blocked '+id)
  }
  const local=await scale()
  assert(await page.evaluate(()=>chartView.visible.length>=2&&chartView.scale*metersTo(chartView.chosen,pos)>=25),
   size+' nearby markers are still clustered under the player')
  assert(!(await visible('archive')),size+' archive covers initial view')
  await tap('whole')
  const all=await scale()
  assert(local>all*5,size+' long trail still sets local scale')
  assert.equal(await page.evaluate(()=>chartView.visible.length),19)
  await tap('localMap')
  assert(Math.abs(await scale()-local)<.01,size+' local view not restored')
  await tap('farMap')
  const far=await scale()
  assert(far<local)
  await tap('nearMap')
  assert(await scale()>far)

  const cdp=await page.context().newCDPSession(page)
  const dispatch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  const x=box.x+box.width/2,y=box.y+box.height/2
  const left=dist=>({id:1,x:x-dist,y}),right=dist=>({id:2,x:x+dist,y})
  const before=await scale()
  await dispatch('touchStart',left(34))
  await dispatch('touchStart',left(34),right(34))
  await dispatch('touchMove',left(68),right(68))
  await settle()
  const zoom=await scale()
  assert(zoom>before*1.25,size+' pinch did not zoom in')
  await shot('zoom')
  await dispatch('touchMove',left(32),right(32))
  await settle()
  assert(await scale()<zoom*.85,size+' pinch did not zoom out')
  await dispatch('touchEnd')
  assert.equal(await page.evaluate(()=>chartView.chosen===isles[0]),true,'pinch inadvertently selected a marker')
  await tap('localMap')
  const origin=await page.evaluate(()=>chartView.x)
  await dispatch('touchStart',left(25))
  await dispatch('touchMove',left(65))
  await settle()
  await dispatch('touchEnd')
  assert((await page.evaluate(()=>chartView.x)-origin)*local>25,size+' single-finger pan after pinch')
  await tap('localMap')
  const target=await page.evaluate(()=>{
   const candidates=chartView.visible.filter(m=>m.island!==chartView.chosen)
   const m=candidates.find(({u,v})=>u>15&&u<chartEl.clientWidth-15&&v>15&&v<chartEl.clientHeight-15)
   if(m)return {id:isles.indexOf(m.island),u:m.u,v:m.v}
  })
  assert(target,size+' no selectable neighbour')
  await page.touchscreen.tap(box.x+target.u,box.y+target.v)
  assert.equal(await page.evaluate(()=>isles.indexOf(chartView.chosen)),target.id,size+' wrong island selected')

  await tap('mapMore')
  await settle()
  await shot('more')
  for(const id of ['archive','exportSea','importSea'])assert(await visible(id),size+' missing '+id)
  if(await page.evaluate(()=>document.documentElement.hasAttribute('data-taptap'))){
   assert(await visible('seaServices'),size+' missing cloud controls')
   assert.equal(await page.locator('#seaServices button:visible').count(),2)
  }
  await tap(await visible('mapLess')?'mapLess':'mapMore')
  assert(!(await visible('archive')))
  await tap('logSwitch')
  assert(await visible('logbook'))
  await tap('logSwitch')
  assert(await visible('track'))
  // At maximum zoom a large island can extend into the viewport while its
  // centre is off screen. Its visible coast must remain selectable.
  const coast=await page.evaluate(()=>{
   const island=isles[0]
   chartView.scale=8
   chartView.x=island.x+(chartEl.clientWidth/2+60)/8
   chartView.z=island.z
   drawChart()
   const b=chartEl.getBoundingClientRect()
   return {x:b.left+coastRadius(island,PI/2)*8-70,y:b.top+b.height/2-8}
  })
  await page.touchscreen.tap(coast.x,coast.y)
  assert(await page.evaluate(()=>chartView.chosen===isles[0]),size+' offscreen centre lost the island')
  await tap('foldMap')
  assert(!(await visible('chart')))
  assert.deepEqual(errors,[])
  console.log('PASS',size,'map height',Math.round(box.height),'px, local/global',Math.round(local/all)+'x')
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  for(const [w,h] of [[844,390],[932,420],[568,320],[390,844]])await inspect(browser,w,h)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
