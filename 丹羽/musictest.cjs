// Use temporary profiles. Inspect the decoded soundtrack and live audio graph
// without relying on the system speaker volume or the wall clock for game time.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../海未平.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1080,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,64))})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  p.setDefaultTimeout(10000)
  await p.goto(url)
  const wait=fn=>p.waitForFunction(fn,null,{polling:25})
  const press=key=>p.keyboard.press(key)
  const initial=()=>p.evaluate(()=>skyMode===4&&score.enabled&&liveSound&&!audioEngine&&!acoustics&&!score.node&&$('music').getAttribute('aria-pressed')==='true'&&$('sound').getAttribute('aria-pressed')==='true')
  const playing=()=>wait(()=>score.node&&score.node.source.loop&&audioEngine.state==='running'&&audioEngine.currentTime-score.node.started>.16)
  assert(await initial())
  await p.click('#start')
  await playing()
  const measured=await p.evaluate(async()=>{
   const {source,gain}=score.node,b=source.buffer,a=b.getChannelData(0)
   const peak=a.reduce((v,x)=>max(v,Math.abs(x)),0)
   const seam=Math.max(...[0,1].map(ch=>{
    const side=b.getChannelData(ch)
    return Math.abs(side[0]-side[side.length-1])
   }))
   // A detectable signal alone used to pass an almost inaudible intro.
   const intro=a.subarray(0,b.sampleRate)
   const firstSecond=Math.sqrt(intro.reduce((sum,x)=>sum+x*x,0)/intro.length)*score.volume
   const probe=audioEngine.createAnalyser()
   gain.connect(probe)
   const values=new Float32Array(probe.fftSize)
   let rms=0
   for(let i=0;i<12;i++){
    await new Promise(r=>setTimeout(r,35))
    probe.getFloatTimeDomainData(values)
    rms=max(rms,Math.sqrt(values.reduce((v,x)=>v+x*x,0)/values.length))
   }
   gain.disconnect(probe)
   return {duration:b.duration,stereo:b.numberOfChannels===2,peak,seam,rms,firstSecond}
  })
  console.log(measured)
  assert(measured.stereo&&Math.abs(measured.duration-78)<.05&&measured.peak<.96&&measured.seam<.015)
  assert(measured.firstSecond>.06&&measured.rms>.04,'intro or output too quiet')
  assert(await p.evaluate(()=>liveSound&&acoustics.ctx===audioEngine&&!!score.node))
  await press('u')
  assert(await p.evaluate(()=>!score.enabled&&!score.node&&liveSound))
  await press('u');await playing()
  await press('n')
  assert(await p.evaluate(()=>!liveSound&&!!score.node))
  await press('p')
  await wait(()=>paused&&!locked&&!score.node)
  const offset=await p.evaluate(()=>score.offset)
  assert(offset>.2)
  await p.click('#start');await playing()
  assert.equal(await p.evaluate(()=>score.offset),offset)
  assert(await p.evaluate(()=>!liveSound&&$('sound').getAttribute('aria-pressed')==='false'))
  await press('u');await press('p');await wait(()=>paused&&!locked)
  await p.click('#start')
  await wait(()=>flying&&!paused&&!pending)
  assert(await p.evaluate(()=>!score.node&&!score.enabled))
  await p.reload()
  assert(await initial())
  await p.click('#music')
  await playing()
  assert(await p.isVisible('#mix')&&await p.evaluate(()=>!flying))
  await p.locator('#musicVolume').press('ArrowLeft')
  assert(await p.evaluate(()=>score.volume===.85&&!flying&&$('mixLevel').textContent==='85%'))
  await p.evaluate(()=>window.previewSource=score.node.source)
  await p.click('#start')
  await wait(()=>locked&&!paused)
  assert(await p.evaluate(()=>score.node.source===window.previewSource&&$('center').hidden&&liveSound&&acoustics.ctx===audioEngine))
  await press('p');await wait(()=>paused&&!locked&&!score.node)
  await p.click('#music');await playing()
  assert(await p.evaluate(()=>paused&&!$('mix').hidden))
  await p.click('#music')
  await p.click('#start')
  await wait(()=>flying&&!paused&&!pending)
  assert(await p.evaluate(()=>!score.node&&!score.enabled))
  await press('u');await press('u')
  await p.evaluate(()=>score.buffer)
  assert(await p.evaluate(()=>!score.node&&!score.enabled))
  await press('u');await playing()
  await p.evaluate(()=>{
   pending=true
   window.dispatchEvent(new Event('blur'))
   pending=false
   window.dispatchEvent(new Event('focus'))
  })
  await playing()
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await wait(()=>paused&&!score.node)
  await p.reload()
  await p.evaluate(()=>{
   const resume=AudioContext.prototype.resume
   AudioContext.prototype.resume=function(){
    AudioContext.prototype.resume=resume
    return Promise.reject(new Error('blocked for test'))
   }
  })
  await p.click('#music')
  await wait(()=>score.failed&&!$('musicError').hidden)
  await p.click('#music');await playing()
  assert(await p.isHidden('#musicError'))
  assert.deepEqual(errors,[])
  console.log('Offline intro, preview, volume, loop, mute, resume, focus recovery and retry OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
