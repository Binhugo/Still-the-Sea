// node speedhudtest.cjs [msedge] [HTML] [optional screenshot folder]
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const url=pathToFileURL(path.resolve(process.argv[3]||'.taptap/h5/index.html')).href
const sizes=[[480,320],[568,320],[667,375],[795,390],[812,375],[844,390],[932,430],[951,438],[1180,820],[320,568],[390,844]]
const out=process.argv[4]
if(out)fs.mkdirSync(out,{recursive:true})

function inspectSpeed(){
 const rect=node=>node.getBoundingClientRect()
 const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
 const result=[],box=rect($('speedHUD'))
 if(!box.width||box.top<0||box.bottom>Math.max(72,innerHeight*.18)||box.right>innerWidth||box.left<0)result.push('speed off top edge')
 if(getComputedStyle($('speedHUD')).pointerEvents!=='none')result.push('intercepts free look')
 const capsule={left:innerWidth-100,right:innerWidth,top:0,bottom:52}
 if(overlap(box,capsule))result.push('speed under platform menu')
 for(const button of document.querySelectorAll('nav button')){
  if(!button.offsetHeight)continue
  if(overlap(rect(button),box)||overlap(rect(button),capsule))result.push('covered '+button.id)
 }
 const text=new Range()
 text.selectNodeContents($('line'))
 if(overlap(box,text.getBoundingClientRect()))result.push('speed overlaps hint')
 return result
}

;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({offline:true,hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(6500)
  await page.addInitScript(()=>{
   const request=window.requestAnimationFrame.bind(window)
   window.requestAnimationFrame=cb=>cb.name==='frame'?0:request(cb)
  })
  await page.goto(url)
  const indicator=page.locator('#speedHUD')
  assert(await indicator.isHidden())
  await page.tap('#start')
  await page.evaluate(()=>{
   const render=r.render.bind(r)
   window.drawSample=()=>render(scene,cam)
   r.render=()=>{}
   Math.random=seeded(679)
   journal.eventsOn=false
   frame(last+16)
  })
  const read=()=>page.evaluate(()=>Number($('velocity').textContent))
  const tick=n=>page.evaluate(n=>{for(let k=0;k<n;k++)frame(last+1000/60)},n)
  const controls=await page.context().newCDPSession(page)
  async function hold(id){
   const b=await page.locator('#'+id).boundingBox()
   await controls.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]})
  }
  const up=()=>controls.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  async function layout(state){
   await page.evaluate(()=>showLine('按住投石连续扩建，轻触「离开」结束环飞',3))
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    assert.deepEqual(await page.evaluate(inspectSpeed),[],state+' '+width+'×'+height)
    if(out&&[844,480,390].includes(width)){
     await page.evaluate(async()=>{
      $('line').classList.remove('show')
      await Promise.all(document.querySelector('nav').getAnimations().map(a=>a.finished))
      await new Promise(done=>requestAnimationFrame(()=>{resize();hud();window.drawSample();done()}))
     })
     await page.screenshot({path:path.join(out,state+width+'.jpg'),quality:94})
     await page.evaluate(()=>$('line').classList.add('show'))
    }
   }
   await page.setViewportSize({width:844,height:390})
  }
  assert.equal(await read(),16)
  await layout('cruise')
  await page.evaluate(()=>{aero.wind=1.2;hud()})
  assert.equal(await read(),19,'the speed reading should include glide wind')
  await page.evaluate(()=>{aero.wind=0;hud()})
  await hold('touchSpeed')
  await tick(75)
  assert.equal(await read(),36)
  await up()
  await tick(130)
  assert.equal(await read(),16)
  await hold('touchBrake')
  await tick(60)
  assert.equal(await read(),5)
  await up()
  await tick(130)
  assert.equal(await read(),16)
  await page.tap('#pause')
  assert(await indicator.isHidden())
  await page.tap('#start')
  await page.evaluate(()=>{
   impact(V(pos.x,0,pos.z),null,40)
   goal=isles[0];guide=true
   landOrFly(goal)
  })
  await tick(330)
  assert(await page.evaluate(()=>settled()&&$('buildBtn').offsetWidth&&$('guideBtn').offsetWidth))
  assert.equal(await read(),0)
  await layout('rest')
  await hold('flightStick')
  const stick=await page.locator('#flightStick').boundingBox()
  await controls.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:stick.x+stick.width/2,y:stick.y+3,id:1}]})
  await tick(8)
  assert(await read()>0,'walking speed')
  await up()
  await page.keyboard.press('h')
  assert(await indicator.isHidden(),'clean screen mode must hide the HUD')
  await page.keyboard.press('h')
  assert(await indicator.isVisible())
  // The pointer-locked desktop menu normally hides all its action buttons.
  // The speed reading should remain alongside the sky dial.
  await page.setViewportSize({width:1280,height:720})
  await page.evaluate(()=>document.body.classList.add('locked'))
  assert(await indicator.isVisible(),'locked pointer should keep the speed visible')
  assert.deepEqual(errors,[])
  console.log('PASS top speed, boost, braking, cruise recovery, pause, rest, walking and clean view in '+sizes.length+' viewports')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
