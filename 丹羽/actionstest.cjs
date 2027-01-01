// node actionstest.cjs [msedge] [path to HTML]. Isolated, offline touch profile.
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const url=pathToFileURL(path.resolve(process.argv[3]||path.join(__dirname,'.taptap/h5/index.html'))).href
const sizes=[[480,320],[568,320],[667,375],[844,390],[932,430],[1180,820],[320,568],[390,844]]
const actions=['drop','touchBank','touchRange','chargeBtn','touchSpeed','touchBrake','touchSail','landButton','orbitButton']

function inspect({actions,show,inactive,primary,slotLabel,reference,stick,panned}){
 const errors=[]
 const rect=el=>el.getBoundingClientRect()
 const visible=el=>el&&el.offsetHeight>0&&getComputedStyle(el).visibility!=='hidden'
 const buttons=actions.map(id=>$(id)).filter(visible)
 if($('peek'))errors.push('obsolete peek button')
 if(visible($('flightStick'))!==stick)errors.push('wrong stick state')
 for(const id of actions)if(show.includes(id)!==visible($(id)))errors.push((show.includes(id)?'missing ':'unexpected ')+id)
 if($(primary)?.textContent!==slotLabel)errors.push('expected '+slotLabel+' in speed slot')
 for(const el of buttons){
  const r=rect(el)
  if(innerWidth>innerHeight?r.left<innerWidth/2-.1:
    ['drop',primary].includes(el.id)&&r.x+r.width/2<innerWidth/2)errors.push('wrong side '+el.id)
  const off=inactive.includes(el.id)
  if((el.getAttribute('aria-disabled')==='true')!==off)errors.push('wrong availability '+el.id)
  if(off&&Number(getComputedStyle(el).opacity)>=1)errors.push('not dimmed '+el.id)
  const charging=el.id==='drop'&&!groundMode()&&(!pebble.visible||t<cargo.cooldown)
  if(el.classList.contains('ready')===(off||charging))errors.push('wrong highlight '+el.id)
 }
 // Compare physical centre spacing to the old two-arc layout, even if
 // the updated version also scales down the buttons themselves.
 const center=el=>{const r=rect(el);return [r.x+r.width/2,r.y+r.height/2]}
 const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b)
 const drop=center($('drop')),speed=center($(primary))
 const oldUnit=innerWidth<=355?41:Math.max(42,Math.min(innerWidth*.07,innerHeight*.122,56))
 if(distance(drop,speed)<=oldUnit*Math.hypot(.93,1.65))errors.push('primary controls too close')
 if(reference){
  if(distance(reference.drop,drop)>1)errors.push('drop moved')
  if(distance(reference.speed,speed)>1)errors.push('speed slot moved')
 }
 for(const el of buttons){
  const stone=el.id!==primary&&['drop','touchBank','touchRange','chargeBtn'].includes(el.id)
  if((distance(center(el),drop)<distance(center(el),speed))!==stone)errors.push('wrong group '+el.id)
 }
 const nav=[...document.querySelectorAll('nav button')].filter(visible)
 if(!nav.length||rect(nav[0]).left>Math.max(18,.04*innerWidth))errors.push('navigation not left-aligned')
 if(visible($('buildBtn'))!==settled())errors.push('wrong build button state')
 if(settled()&&!visible($('packBtn')))errors.push('pack must remain accessible on land')
 const back=$('recenterView')
 if(visible(back)!==panned)errors.push('wrong recenter state')
 if(visible(back)&&center(back)[0]<innerWidth/2)errors.push('recenter on wrong side')
 const targets=[...new Set([...buttons,$('flightStick'),$('buildBtn'),back,...nav])].filter(visible)
 for(const [i,a] of targets.entries()){
  const r=rect(a)
  if(r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1)errors.push('clipped '+a.id)
  const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
  if(!inactive.includes(a.id)&&(a.disabled||!a.contains(hit)))errors.push('blocked '+a.id+' by '+(hit?.id||hit?.tagName))
  for(const b of targets.slice(i+1)){
   const q=rect(b)
   if(r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top)errors.push('overlap '+a.id+'/'+b.id)
  }
 }
 return {errors,drop,speed}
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
  await page.tap('#settings')
  assert.equal(await page.locator('#returnMode').inputValue(),'auto')
  await page.selectOption('#returnMode','manual')
  await page.tap('#done')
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
  const slots=new Map()
  async function check(scene,show,{inactive=[],primary='touchSpeed',slotLabel='加速',stick=true,panned=false}={}){
   await page.evaluate(()=>hud())
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    const result=await page.evaluate(inspect,{actions,show:['drop',primary,...show],inactive,primary,slotLabel,stick,panned,reference:slots.get(width)})
    if(!slots.has(width))slots.set(width,result)
    const {errors}=result
    if(errors.length)failures.push(scene+' '+width+'x'+height+' '+errors.join(', '))
   }
   await page.setViewportSize({width:844,height:390})
  }
  const near=['landButton','orbitButton']
  const shore=['touchBank','touchBrake','touchSail',...near]
  const empty={inactive:['drop']}
  await check('open sea',['touchBank','touchSail','touchBrake'])
  const cdp=await page.context().newCDPSession(page)
  async function checkPanned(scene,show,options={}){
   // Check a real camera gesture with the other controls present, including
   // the additional building and inventory targets on land.
   const send=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,
    touchPoints:x?[{x,y:131,id:2}]:[]})
   await send('touchStart',546)
   await send('touchMove',620)
   await page.waitForFunction(()=>Math.abs(az)>.08,null,{polling:10})
   await tick(4)
   await send('touchEnd')
   await tick(2)
   await check(scene+' panned',show,{...options,panned:true})
   await tap('recenterView')
   await tick(50)
   assert(await page.evaluate(()=>Math.abs(az)<.001&&!$('recenterView').offsetHeight),'manual camera return failed')
  }
  await checkPanned('open sea',['touchBank','touchSail','touchBrake'])
  // Keep the pressed target in place as the last stone leaves the beak.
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
  await check('falling',shore)
  // Advance to the first reef, inside its approach radius but beyond resupply.
  await page.evaluate(()=>{
   for(let i=0;i<240&&!isles.length;i++)frame(last+1000/60)
   const reef=isles[0]
   pos.set(reef.x,8,reef.z+reachOf(reef)+12)
   frame(last+1000/60)
  })
  assert(await page.evaluate(()=>localReef()&&!shorelineSupply()))
  await check('approach',shore)
  await tick(120)
  assert(await page.evaluate(()=>shorelineSupply()&&pebble.visible))
  await check('shore',[...shore,'chargeBtn'])
  await checkPanned('shore',[...shore,'chargeBtn'])
  await page.evaluate(()=>cargo.cooldown=t+.1)
  await check('throw cooldown',[...shore,'chargeBtn'])
  await tick(7)
  await tap('touchBank')
  await check('building',['touchRange','chargeBtn',...near],{primary:'touchBank',slotLabel:'收堤'})
  const oldRange=await page.evaluate(()=>shelf.range)
  await tap('touchRange')
  assert(await page.evaluate(previous=>shelf.mode&&shelf.range!==previous,oldRange))
  await tap('touchBank')
  await tap('chargeBtn')
  await tick(1)
  assert(await page.evaluate(()=>journal.charges===1&&cargo.tideUntil>t&&!!shorelineSupply()))
  await check('scatter cooldown',shore)
  await tap('orbitButton')
  await tick(150)
  assert(await page.evaluate(()=>coast.mode==='circle'&&cargo.tideUntil<=t))
  await check('orbit',[...near,'touchBrake','chargeBtn'])
  await tap('chargeBtn')
  await tick(100)
  assert(await page.evaluate(()=>!journal.charges&&count===21))
  await check('spent',[...near,'touchBrake'])
  // Landing during speed recovery should not save a temporary orbit speed.
  const cruise=await page.evaluate(()=>speed)
  const brake=await page.locator('#touchBrake').boundingBox()
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{
   x:brake.x+brake.width/2,y:brake.y+brake.height/2,id:1
  }]})
  await tick(20)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await tick(4)
  assert(await page.evaluate(()=>speed)<cruise-1)
  await tap('landButton')
  await tick(2)
  await check('landing',[],{primary:'landButton',slotLabel:'取消',stick:false,...empty})
  await tick(350)
  assert(await page.evaluate(()=>settled()&&$('drop').textContent==='跳跃'))
  const ground={primary:'landButton',slotLabel:'起飞'}
  await check('rest',['orbitButton'],ground)
  await checkPanned('rest',['orbitButton'],ground)
  await tap('drop')
  await tick(12)
  assert(await page.evaluate(()=>!!stride.jump&&$('drop').textContent==='跳跃'))
  await check('jump',['orbitButton'],{...ground,...empty})
  await tick(40)
  assert(await page.evaluate(()=>!stride.jump&&!$('drop').hidden&&$('drop').classList.contains('ready')))
  await tap('landButton')
  await tick(2)
  await check('takeoff',[],{inactive:['touchSpeed','drop'],stick:false})
  await tick(120)
  assert(await page.evaluate(()=>coast.mode==='free'&&$('drop').textContent==='投石'))
  assert(Math.abs(await page.evaluate(()=>speed)-cruise)<.05,'takeoff must restore pre-braking cruise')
  await check('airborne again',shore)
  assert.deepEqual(failures,[])
  console.log('PASS touch layout, building, recenter, hit targets and contextual actions in '+sizes.length+' viewports')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
