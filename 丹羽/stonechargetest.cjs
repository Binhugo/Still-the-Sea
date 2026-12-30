// node stonechargetest.cjs [msedge] [HTML file] [optional screenshot folder]
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const url=pathToFileURL(path.resolve(process.argv[3]||'.taptap/h5/index.html')).href
const out=process.argv[4]
if(out)fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({offline:true,hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
  p.setDefaultTimeout(5500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   const raf=requestAnimationFrame
   window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
  })
  await p.goto(url)
  await p.tap('#start')
  await p.evaluate(()=>{
   Math.random=seeded(812)
   journal.eventsOn=false
   window.drawOnce=r.render.bind(r)
   r.render=()=>{}
   window.shots=0
   const release=releaseStone
   releaseStone=(...args)=>{shots++;release(...args)}
   pos.y=24
   frame(last+16)
  })
  const tick=(n=0)=>p.evaluate(n=>{
   for(let i=0;i<n;i++)frame(last+1000/60)
   const b=$('drop')
   return {stone:carryCount(),shots,held:cargo.held,deg:parseFloat(b.style.getPropertyValue('--stone-fill')),
    ready:b.classList.contains('ready'),phase:b.dataset.stone,paused}
  },n)
  async function shot(label){
   if(!out)return
   await p.evaluate(()=>drawOnce(scene,cam))
   await p.screenshot({path:path.join(out,'stone-'+label+'.jpg'),quality:94})
  }
  const cdp=await p.context().newCDPSession(p)
  const b=await p.locator('#drop').boundingBox()
  const press=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?
   [{x:b.x+b.width/2,y:b.y+b.height/2,id:2}]:[]})
  const start=await tick()
  assert(start.ready&&start.stone===1&&start.deg===360)
  await shot('full')
  await p.tap('#drop')
  const first=await tick(1)
  assert(!first.ready&&first.shots===1&&first.stone===0&&first.deg<5)
  // Isolate the open-air refill from the newly formed island.
  await p.evaluate(()=>{pos.x+=360})
  const half=await tick(107)
  assert(!half.ready&&half.shots===1&&half.stone===0&&Math.abs(half.deg-180)<3)
  await shot('half')
  await p.tap('#pause')
  const paused=await tick(90)
  assert(paused.paused&&paused.deg===half.deg)
  await p.tap('#start')
  await press('touchStart')
  const waiting=await tick(40)
  assert(waiting.held&&!waiting.stone&&waiting.shots===1)
  await press('touchCancel')
  const filled=await tick(71)
  assert(!filled.held&&filled.ready&&filled.stone===1&&filled.shots===1&&filled.deg===360)
  await p.tap('#drop')
  await tick(2)
  await p.evaluate(()=>{pos.x+=360})
  await press('touchStart')
  assert.equal((await tick(207)).shots,2,'released before full')
  const fired=await tick(10)
  assert(fired.held&&fired.shots===3&&!fired.stone)
  await press('touchEnd')
  await p.evaluate(()=>{pos.x+=360;pos.y=2})
  const sea=await tick(40)
  assert(sea.stone===1&&sea.ready&&sea.shots===3,'low flight should fill faster')
  await p.evaluate(()=>{journal.tool='basket';journal.levels.basket=1;storeStones(3);pos.y=28})
  await p.tap('#drop')
  const cooling=await tick(6)
  assert(cooling.shots===4&&cooling.stone===2&&!cooling.ready&&cooling.deg>130&&cooling.deg<200)
  assert((await tick(8)).ready)
  await p.evaluate(()=>{
   journal.tool='jade';journal.levels.jade=1;pos.x+=360;storeStones(0);low=0
  })
  assert(!(await tick(125)).ready)
  assert((await tick(9)).ready,'jade bonus should still apply')
  assert.deepEqual(errors,[])
  console.log('PASS real stone supply, charge arc, pause, cancel, hold until full, skim, basket and jade')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
