const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
const out=process.argv[2]||'review'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
const b=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1200,height:680}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
 await p.goto(url)
 const results=await p.evaluate(()=>{
  manual=true;play();frame(last+16)
  let distanceError=0,waveError=0
  impact(V(0,0,0))
  yaw=1.101;speed=36;pos.set(0,12,0)
  const n=48000,dt=1/16
  for(let i=1;i<=n;i++){
   // Predict the advancing tide at the same time as the wave before crossing the origin.
   let before=swell(pos.x-sin(yaw)*speed*dt,pos.z-cos(yaw)*speed*dt,t+dt)
   t+=dt
   fly(dt)
   sampleWake()
   waveError=Math.max(waveError,Math.abs(swell(pos.x,pos.z)-before))
   distanceError=Math.max(distanceError,Math.abs(metersTo(pos,goal)-i*dt*speed))
  }
  const traveled=metersTo(pos,goal)
  yaw+=Math.PI
  for(let i=1;i<=n;i++){t+=dt;fly(dt)}
  const dist=metersTo(pos,goal)
  return {traveled,dist,waveError,distanceError,path:logPath.length}
 })
 console.log(results)
 assert(results.waveError<1e-6&&results.distanceError<1e-4&&results.dist<1e-4&&results.path<=1000)
 await p.evaluate(()=>{pos.set(0,1.55,-136);yaw=0;speed=33;skyMode=0;document.body.classList.add('hide')})
 for(const mode of ['skim','turn','dive']){
  const stats=await p.evaluate(m=>{
   if(m==='dive'){pos.y=19;tilt=-.625;keys={}}
   if(m==='turn')keys.KeyD=true
   for(let i=0;i<18;i++)frame(last+1000/40)
   return [pos.y,bank,r.info.render.calls,plumes[0].stamps.length]
  },mode)
  console.log(mode,stats)
  await p.screenshot({path:out+'/'+mode+'.jpg',quality:94})
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
})()
