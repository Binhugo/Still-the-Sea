// Exercise live, deformed vertex buffers. No renderer time is included in these measurements.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.argv[3]||'../海未平.html')).href
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:940,height:420}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  const stats=await p.evaluate(()=>{
   manual=true;play();journal.eventsOn=false
   r.render=()=>{}
   const pt=V(),out=[]
   for(const dt of [1/60,1/25,.075]){
    t=0;pos.set(0,1.55,0);speed=36;yaw=tilt=bank=posePitch=terrainLift=0
    const data={dt,frames:0,wet:0,gap:50,lowest:50,camGap:50,peakStep:0}
    const then=performance.now()
    for(let i=0;i<25/dt;i++){
     const h=(i*dt)%6
     if(h<dt){pos.y=10;tilt=-.8;terrainLift=0;startRoll(i%2?1:-1)}
     stick.x=h<3?1:-1;stick.y=-.9
     keys.KeyW=true
     const prev=body.position.y
     frame(last+dt*1000)
     data.frames++
     data.peakStep=max(data.peakStep,Math.abs(prev-body.position.y))
     rig.updateMatrixWorld(true)
     data.camGap=min(data.camGap,cam.position.y-swell(cam.position.x,cam.position.z))
     let low=50
     body.traverseVisible(o=>{
      if(!o.isMesh)return
      const a=o.geometry.getAttribute('position')
      for(let j=0;j<a.count;j++){
       pt.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld)
       data.lowest=min(data.lowest,pt.y)
       if(pt.y>1.8)continue
       const g=pt.y-swell(pt.x,pt.z)
       if(g<data.gap){
        data.gap=g;data.hit=[t,pos.y,aero.roll,bank,pt.x-pos.x,pt.z-pos.z]
       }
       low=min(low,g)
      }
     })
     if(low<0)data.wet++
    }
    data.ms=(performance.now()-then)/data.frames
    out.push(data)
   }
   return out
  })
  console.log(JSON.stringify(stats,(_,v)=>typeof v==='number'?+v.toFixed(4):v))
  assert.deepEqual(errors,[])
  for(const s of stats)assert(s.gap>0&&s.wet===0&&s.camGap>0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
