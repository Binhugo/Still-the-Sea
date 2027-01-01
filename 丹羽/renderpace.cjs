// Wall-clock frame pacing using the complete local WebGL renderer, one page
// at a time. Run without other graphics benchmarks. Never touches real profiles.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const target=path.resolve('测试记录',process.argv[3]||'v700','pacing')
fs.mkdirSync(target,{recursive:true})
const duration=Number(process.env.SEA_PACE_SECONDS||30.1)
const loops=Number(process.env.SEA_PACE_PASSES||3)
const releases=(process.env.SEA_PACE_RELEASES||'4,7').split(',').map(Number)
assert(Number.isFinite(duration)&&duration>=2&&Number.isInteger(loops)&&loops>0)
assert(releases.length&&releases.every(v=>[4,5,6,7].includes(v)))
const files={7:process.env.SEA_PC_PATH||'../海未平.html'}
for(const version of releases)if(version!==7){
 const git=(...a)=>require('node:child_process').execFileSync('git',a,{cwd:path.resolve('..'),windowsHide:true,maxBuffer:8000000})
 const refs=git('for-each-ref','--format=%(refname)','refs/heads/versions','refs/remotes/origin/versions','refs/tags').toString().trim().split(/\s+/)
 const ref=refs.find(s=>s.endsWith('/v'+version+'.0.0-test.1'))
 if(!ref)throw Error('Fetch branches for release '+version)
 fs.writeFileSync(files[version]=path.join(target,'baseline-'+version+'.html'),git('show',ref+':海未平.html'))
}
function sceneStart(name){
 keys={};freeCoast();terrainLift=0;resetLook();bank=tilt=yaw=0;speed=17
 const root=shelf.root.position
 if(typeof seaMoment==='object')seaMoment.nextScan=0
 if(typeof ocean==='object')ocean.clock=204
 if(name==='open')pos.set(root.x+697,22,root.z+205)
 else{
  const a=name==='bank'?window.benchBank:window.benchTall
  pos.set(a.x,name==='bank'?8:14,a.z+(name==='bank'?20:172))
  arrangeReefs(.08)
  circleIsland(a)
 }
}
function sample(seconds){
 return new Promise((resolve,reject)=>{
  const frames=[],cpu=[],steps=[],jank=[],draws=[]
  let start=0,prev=0,peak=0
  function tick(stamp){
   try{
    if(graphicsLost||document.hidden||paused||pending)throw Error('Interrupted test')
    const before=performance.now()
    // Discard shader warm-up, the first orbit entry and allocation at a cut.
    if(!start){start=stamp+1800;last=stamp-16.67}
    frame(stamp)
    const ms=performance.now()-before
    if(stamp>=start){
     if(prev){
      frames.push(stamp-prev);cpu.push(ms);steps.push(before)
      if(stamp-prev>100)jank.push([Math.round(stamp-start),+(stamp-prev).toFixed(2),+ms.toFixed(2)])
      if(frames.length%20===0){
       peak=Math.max(peak,performance.memory?.usedJSHeapSize||0)
       draws.push(r.info.render.calls)
      }
     }
     prev=stamp
    }
    if(stamp<start+seconds*1000||!frames.length)return requestAnimationFrame(tick)
    const elapsed=frames.reduce((n,t)=>n+t,0)
    const round=v=>+v.toFixed(2)
    const stats=a=>{
     a.sort((a,b)=>a-b)
     const percentile=q=>round(a[Math.max(0,Math.ceil(a.length*q)-1)])
     return {p50:percentile(.5),p95:percentile(.95),p99:percentile(.99),max:percentile(1)}
    }
    const intervals=steps.slice(1).map((x,i)=>x-steps[i])
    resolve({frames:frames.length,elapsed:round(elapsed),fps:round(1000*frames.length/elapsed),
     interval:stats(frames),observed:stats(intervals),work:stats(cpu),jank,peak,draws:Math.max(0,...draws),
     geometry:r.info.memory.geometries,triangles:r.info.render.triangles})
   }catch(e){reject(e)}
  }
  requestAnimationFrame(tick)
 })
}
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']})
 try{
  for(const touch of [false,true])for(const v of releases){
   const w=touch?844:1240,h=touch?390:720
   // Older H5 artifacts are intentionally not stored in Git. Give an
   // explicit path to a retained build, otherwise use its touch-enabled PC page.
   const tapFile=v===7?process.env.SEA_H5_PATH||'.taptap/h5/index.html':process.env['SEA_H5_V'+v]
   const file=touch&&tapFile?tapFile:files[v]
   const sha256=require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
   const p=await b.newPage({viewport:{width:w,height:h},offline:true,isMobile:touch,hasTouch:touch})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>{
    const raf=requestAnimationFrame
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
   })
   await p.goto(pathToFileURL(path.resolve(file)).href)
   assert.equal(await p.locator('meta[name=application-version]').getAttribute('content'),v+'.0.0-test.1')
   assert.equal(await p.evaluate(()=>matchMedia('(pointer:coarse)').matches),touch)
   const platform=await p.evaluate(()=>{
    Math.random=seeded(5417);manual=true;play();setQuality('detail',true)
    changeSky(0,true);windHints.on=false;journal.eventsOn=false
    liveSound=false;score.enabled=false;stopMusic();hush()
    const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
    window.benchBank=impact(V(0,0,-348),null,1)
    window.benchTall=impact(V(788,0,266),null,1000)
    for(let i=0;i<48;i++)frame(last+33.33)
    return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
     width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,quality}
   })
   assert.deepEqual([platform.width,platform.height],[w,h])
   const data={version:v,browser:b.version(),touch,source:touch&&tapFile?'H5':'standalone',sha256,platform,seconds:duration,passes:[]}
   console.log(v,w,platform.renderer)
   for(let pass=1;pass<=loops;pass++){
    const batch={}
    for(const name of ['open','bank','tall']){
     await p.evaluate(sceneStart,name)
     let q=await p.evaluate(sample,duration)
     // A suspended laptop can produce a single frame longer than the
     // entire trial. Preserve that trace and restart the segment once.
     if(q.interval.max>120000){
      fs.writeFileSync(path.join(target,'interrupted-'+Date.now()+'.json'),JSON.stringify(q))
      console.warn('Restarting interrupted trial',name,v,w,pass,q.interval.max)
      await p.evaluate(sceneStart,name)
      q=await p.evaluate(sample,duration)
     }
     assert(q.elapsed>=duration*1000-100&&q.frames>0&&q.interval.max<120000)
     batch[name]=q
     console.log(v,w,pass,name,q.fps,q.interval.p95,q.work.p95,q.jank.length,q.peak)
     assert.deepEqual(errors,[])
    }
    data.passes.push(batch)
    fs.writeFileSync(path.join(target,'r'+v+'-'+w+'.json'),JSON.stringify(data,null,2))
   }
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
