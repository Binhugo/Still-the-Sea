const {chromium}=require('playwright'),assert=require('node:assert/strict')
const file='精卫填海-丹羽.html'
const path=require('url').pathToFileURL(require('path').resolve(file)).href
const html=require('fs').readFileSync(file,'utf8')
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 console.log(b.version())
 for (const embed of [true,false]){
  const p=await b.newPage({viewport:{width:1050,height:720}})
  p.setDefaultTimeout(6000)
  p.on('pageerror',e=>console.log(e.message))
  p.on('console',m=>{if(/lock|sandbox/i.test(m.text()))console.log(m.text().slice(0,350))})
  if(embed){
   await p.goto(path);await p.setContent('<iframe width="990" height="680" sandbox="allow-scripts"></iframe>')
   await p.locator('iframe').evaluate((e,url)=>{e.src=url},path)
  }else await p.goto(path)
  const game=embed?p.frameLocator('iframe'):p
  await game.locator('#start').click()
  const target=embed?p.frames()[1]:p.mainFrame()
  await target.waitForFunction(()=>locked||paused)
  const read=()=>target.evaluate(()=>({locked:document.pointerLockElement===canvas,paused,pending,msg:msg.textContent,button:start.textContent}))
  let seen=await read()
  console.log(embed?'sandbox':'top',seen)
  assert.equal(seen.locked,!embed)
  if(embed){
   assert(seen.msg.includes('预览限制'))
   assert(await game.locator('#start').isHidden())
   await game.locator('#fallback').click()
   await target.waitForFunction(()=>manual&&!paused)
   await p.keyboard.press('Space')
   await target.waitForFunction(()=>!pebble.visible&&!paused)
   await p.mouse.click(310,270,{button:'right'})
   await target.waitForFunction(()=>paused)
   await p.mouse.click(310,270,{button:'right'})
   await target.waitForFunction(()=>!paused&&manual)
   console.log('preview fallback pass')
  }
  if(!embed){
   await p.keyboard.press('Space')
   await target.waitForFunction(()=>locked&&!paused&&!pebble.visible)
   console.log('space drop pass')
   await p.mouse.down({button:'right'});await p.mouse.up({button:'right'})
   await target.waitForFunction(()=>!locked&&paused)
   const time=await target.evaluate(()=>t)
   await p.keyboard.press('Space')
   await p.waitForTimeout(180)
   assert(await target.evaluate(ts=>paused&&t===ts,time))
   await p.mouse.down({button:'right'});await p.mouse.up({button:'right'})
   await target.waitForFunction(()=>locked&&!paused)
   await p.mouse.move(710,210)
   await target.waitForFunction(()=>Math.abs(yaw)>.01)
   console.log('resume & mouse motion pass')
  }
  await p.close()
 }
 }finally{await b.close()}
})()


