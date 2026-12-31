const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
const out=process.argv[2]||'screens'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
const b=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']})
try{
const issues=[]
for(const [name,width,height,touch] of [['desktop',1366,768,false],['mobile',390,844,true],['landscape',844,390,true]]){
 const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1})
 p.on('pageerror',e=>issues.push(e.message))
 p.setDefaultTimeout(6000)
 await p.goto(url)
 const snap=async id=>{await p.waitForTimeout(150);await p.screenshot({path:out+'/'+name+'-'+id+'.jpg',quality:90})}
 const run=async selector=>touch?p.tap(selector):p.click(selector)
 await snap('title')
 await run('#settings')
 await snap('settings')
 await p.evaluate(()=>{const range=$('lookGain');range.value=130;range.dispatchEvent(new Event('input'))})
 await run('#done')
 await run('#start')
 await p.waitForFunction(()=>!paused&&flying&&!pending)
 assert.equal(await p.evaluate(()=>preferences.lookGain),130)
 await snap('flying')
 if(touch){
  const session=await p.context().newCDPSession(p)
  const point=await p.locator('#stickKnob').boundingBox()
  const finger={x:Math.floor(width*.69),y:Math.floor(height*.36),id:1}
  const start=[finger],pos={x:point.x+point.width/2,y:point.y+point.height/2,id:2}
  async function send(type,touchPoints){await session.send('Input.dispatchTouchEvent',{type,touchPoints})}
  await send('touchStart',start)
  await p.waitForFunction(()=>lens.held)
  await send('touchMove',[{...finger,x:finger.x-128}])
  await p.waitForFunction(()=>Math.abs(az)>.45&&lens.held&&yaw===0)
  await send('touchEnd',[])
  await p.waitForFunction(()=>!lens.held&&!lens.home&&az===0)
  await send('touchStart',[pos]);await send('touchMove',[{...pos,x:pos.x+50}])
  await p.waitForFunction(()=>yaw<-.1)
  await send('touchEnd',[])
  await run('#drop')
  await p.waitForFunction(()=>count===1,null,{timeout:12000})
  await run('#pause')
 }else{
  await p.waitForFunction(()=>locked)
  await p.mouse.down({button:'right'});await p.mouse.up({button:'right'})
 }
 await p.waitForFunction(()=>paused)
 await snap('pause')
 if(!touch){
  const downloading=p.waitForEvent('download')
  await p.click('#photo')
  const photo=await downloading
  const png=fs.readFileSync(await photo.path())
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[width,height])
  await photo.saveAs(out+'/photo.png')
 }
 await p.reload()
 assert.equal(await p.evaluate(()=>preferences.lookGain),130)
 console.log(name,'OK')
 await p.close()
}
assert.deepEqual(issues,[])
}finally{await b.close()}
})()
