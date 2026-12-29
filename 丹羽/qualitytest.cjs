const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1040,height:580}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  const values=await p.evaluate(()=>{
   manual=true;play();frame(last+16)
   beginLook();mouseDelta(185,22)
   const records=[]
   function read(){records.push([canvas.width,canvas.height,yaw,tilt,az,el,cam.aspect])}
   read()
   for(let j=0;j<3;j++)for(let i=0;i<52;i++)tuneResolution(1/24,true)
   read()
   for(let i=0;i<18*120;i++)tuneResolution(1/120,true)
   read()
   setQuality('smooth');frame(last+16);read()
   return records
  })
  console.log(values)
  const [hi,small,back,smooth]=values
  assert.deepEqual(back,hi);assert(small[0]<hi[0]*.72&&smooth[0]<hi[0]*.73)
  for(const row of values)assert.deepEqual(row.slice(2),hi.slice(2))
  const download=p.waitForEvent('download')
  await p.keyboard.press('k')
  const png=fs.readFileSync(await (await download).path())
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1040,580])
  assert.equal(await p.evaluate(()=>canvas.width),smooth[0])
  await p.reload()
  assert.equal(await p.evaluate(()=>quality),'smooth')
  await p.click('#settings')
  await p.click('[data-quality=detail]')
  await p.click('#done')
  await p.reload()
  assert.equal(await p.evaluate(()=>quality),'detail')
  assert.deepEqual(errors,[])
  console.log('Adaptive resolution and native-size photos OK')
 }finally{await b.close()}
})()
