// node actionstest.cjs [msedge] [path to HTML]. Isolated, offline touch profile.
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const url=pathToFileURL(path.resolve(process.argv[3]||path.join(__dirname,'.taptap/h5/index.html'))).href
const sizes=[[480,320],[568,320],[667,375],[844,390],[932,430],[1180,820],[320,568],[390,844]]
const actions=['drop','touchBank','touchRange','chargeBtn','touchSpeed','touchSail','landButton','orbitButton','peek']

function inspect({actions,show,hide}){
 const errors=[]
 const rect=el=>el.getBoundingClientRect()
 const visible=el=>el&&el.offsetHeight>0&&getComputedStyle(el).visibility!=='hidden'
 const buttons=actions.map(id=>$(id)).filter(visible)
 for(const id of show)if(!visible($(id)))errors.push('missing '+id)
 for(const id of hide)if(visible($(id)))errors.push('unexpected '+id)
 for(const el of buttons){
  const r=rect(el)
  if(innerWidth>innerHeight?r.left<innerWidth/2-.1:
    ['drop','touchSpeed'].includes(el.id)&&r.x+r.width/2<innerWidth/2)errors.push('wrong side '+el.id)
  if(!el.classList.contains('ready'))errors.push('unlit '+el.id)
 }
 // A newly available action should stay closer to its own primary control.
 if(visible($('drop'))&&visible($('touchSpeed'))){
  const distance=(a,b)=>{
   const p=rect(a),q=rect(b)
   return Math.hypot(p.x+p.width/2-q.x-q.width/2,p.y+p.height/2-q.y-q.height/2)
  }
  for(const el of buttons){
   const stone=['drop','touchBank','touchRange','chargeBtn'].includes(el.id)
   if((distance(el,$('drop'))<distance(el,$('touchSpeed')))!==stone)errors.push('wrong group '+el.id)
  }
 }
 const targets=[...buttons,$('flightStick'),...document.querySelectorAll('nav button')].filter(visible)
 for(const [i,a] of targets.entries()){
  const r=rect(a)
  if(r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1)errors.push('clipped '+a.id)
  const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
  if(a.disabled||!a.contains(hit))errors.push('blocked '+a.id+' by '+(hit?.id||hit?.tagName))
  for(const b of targets.slice(i+1)){
   const q=rect(b)
   if(r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top)errors.push('overlap '+a.id+'/'+b.id)
  }
 }
 return errors
}

;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:844,height:390}})
  const failures=[]
  page.on('pageerror',e=>failures.push(e.message))
  page.setDefaultTimeout(6500)
  await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await page.goto(url)
  await page.tap('#start')
  await page.evaluate(()=>{
   r.render=()=>{}
   Math.random=seeded(851)
   journal.eventsOn=false
   journal.charges=2
   frame(last+16)
  })
  const tap=id=>page.tap('#'+id)
  const tick=n=>page.evaluate(n=>{for(let i=0;i<n;i++)frame(last+1000/60)},n)
  async function check(scene,show,hide){
   await page.evaluate(()=>hud())
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    const errors=await page.evaluate(inspect,{actions,show:['flightStick',...show],hide})
    if(errors.length)failures.push(scene+' '+width+'x'+height+' '+errors.join(', '))
   }
   await page.setViewportSize({width:844,height:390})
  }
  const near=['landButton','orbitButton']
  const flight=['touchSpeed','peek']
  const shore=['drop','touchBank',...near,...flight]
  await check('open sea',['drop','touchBank','touchSail',...flight],[...near,'touchRange','chargeBtn'])
  // Keep the pressed target in place as the last stone leaves the beak.
  const cdp=await page.context().newCDPSession(page)
  const box=await page.locator('#drop').boundingBox()
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{
   x:box.x+box.width/2,y:box.y+box.height/2,id:1
  }]})
  await tick(1)
  assert(await page.evaluate(()=>cargo.held&&!pebble.visible&&falls.some(f=>f.source==='player')&&!localReef()))
  assert.deepEqual(await page.locator('#drop').boundingBox(),box)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await tick(1)
  assert(await page.evaluate(()=>!cargo.held))
  await check('falling',[...near,...flight,'touchBank'],['drop','chargeBtn','touchRange','touchSail'])
  // Advance to the first reef, inside its approach radius but beyond resupply.
  await page.evaluate(()=>{
   for(let i=0;i<240&&!isles.length;i++)frame(last+1000/60)
   const reef=isles[0]
   pos.set(reef.x,8,reef.z+reachOf(reef)+12)
   frame(last+1000/60)
  })
  assert(await page.evaluate(()=>localReef()&&!shorelineSupply()))
  await check('approach',[...near,...flight,'touchBank'],['drop','chargeBtn','touchSail','touchRange'])
  await tick(120)
  assert(await page.evaluate(()=>shorelineSupply()&&pebble.visible))
  await check('shore',[...shore,'chargeBtn'],['touchRange','touchSail'])
  await tap('touchBank')
  await check('building',['touchBank','touchRange','drop','chargeBtn','peek',...near],['touchSpeed','touchSail'])
  const oldRange=await page.evaluate(()=>shelf.range)
  await tap('touchRange')
  assert(await page.evaluate(previous=>shelf.mode&&shelf.range!==previous,oldRange))
  await tap('touchBank')
  await tap('chargeBtn')
  await tick(1)
  assert(await page.evaluate(()=>journal.charges===1&&cargo.tideUntil>t&&!!shorelineSupply()))
  await check('cooldown',shore,['chargeBtn','touchRange','touchSail'])
  await tap('orbitButton')
  await tick(150)
  assert(await page.evaluate(()=>coast.mode==='circle'&&cargo.tideUntil<=t))
  await check('orbit',[...near,...flight,'chargeBtn','drop'],['touchBank','touchRange','touchSail'])
  await tap('chargeBtn')
  await tick(100)
  assert(await page.evaluate(()=>!journal.charges&&count===21))
  await check('spent',[...near,...flight,'drop'],['chargeBtn','touchBank','touchRange'])
  await tap('landButton')
  await tick(350)
  assert(await page.evaluate(()=>settled()&&$('drop').textContent==='跳跃'))
  await check('rest',[...near,'drop','peek'],['chargeBtn','touchBank','touchSpeed','touchRange','touchSail'])
  await tap('drop')
  await tick(12)
  assert(await page.evaluate(()=>!!stride.jump&&$('drop').hidden))
  await tick(40)
  assert(await page.evaluate(()=>!stride.jump&&!$('drop').hidden&&$('drop').classList.contains('ready')))
  assert.deepEqual(failures,[])
  console.log('PASS touch layout, hit targets and contextual actions in '+sizes.length+' viewports')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
