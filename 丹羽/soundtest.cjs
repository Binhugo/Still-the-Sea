const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
;(async()=>{
const b=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({offline:true,viewport:{width:800,height:500}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url)
 assert(await p.evaluate(()=>!acoustics&&!audioEngine&&liveSound&&score.enabled))
 const results=await p.evaluate(async()=>{
  const frames=48000,ctx=new OfflineAudioContext(2,frames*10,frames),o=makeAir(ctx,ctx.destination)
  o.level(.62)
  for(let i=0;i<600;i++){
   const t=i/60
   o.motion(t,i<232?6:31,i<200?16:1.55,0,i<200?.1:.9,t*7,.7,0,t)
  }
  o.splash(9,.07,5.2)
  o.level(0,8)
  const data=await ctx.startRendering()
  const samples=data.getChannelData(0)
  const powers=[]
  for(let i=0;i<10;i++){
   const sec=samples.subarray(i*frames,(i+1)*frames)
   const peak=sec.reduce((p,v)=>Math.max(p,Math.abs(v)),0)
   const rms=Math.sqrt(sec.reduce((s,v)=>s+v*v,0)/frames)
   powers.push([peak,rms])
  }
  return powers
 })
 console.log(results.map(v=>v.map(x=>x.toFixed(5))))
 assert(results.every(([peak])=>peak<.95))
 assert(results[6][1]>results[2][1]&&results[2][1]>.003)
 assert(results[9][0]<.0001)
 // Both channels start with the same gesture, even if the title played no preview.
 await p.click('#start')
 await p.waitForFunction(()=>locked&&score.node&&liveSound&&acoustics?.ctx.state==='running')
 await p.evaluate(()=>window.initialAir=acoustics)
 await p.keyboard.press('n')
 assert(await p.evaluate(()=>!liveSound&&!!score.node))
 await p.keyboard.press('n')
 assert(await p.evaluate(()=>liveSound&&acoustics===window.initialAir))
 await p.keyboard.press('p');await p.waitForFunction(()=>paused&&!locked)
 await p.click('#start');await p.waitForFunction(()=>locked&&score.node)
 assert(await p.evaluate(()=>liveSound&&acoustics===window.initialAir))
 await p.reload()
 await p.click('#sound')
 assert(await p.evaluate(()=>!liveSound&&!acoustics&&!audioEngine))
 await p.click('#start');await p.waitForFunction(()=>locked&&score.node)
 assert(await p.evaluate(()=>!liveSound&&!acoustics))
 await p.keyboard.press('n')
 assert(await p.evaluate(()=>liveSound&&acoustics.ctx===audioEngine))
 await p.reload()
 assert(await p.evaluate(()=>liveSound&&score.enabled&&!acoustics&&!audioEngine))
 assert.deepEqual(errors,[])
 console.log('sound OK')
}finally{await b.close()}
})()
