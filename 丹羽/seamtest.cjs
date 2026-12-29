// Two connected 27-stone islands and a low causeway used to stop the
// walker at a shallow crease. Check the actual control path in both directions.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(path.resolve(process.argv[3]||path.join(__dirname,'../海未平.html'))).href
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const route of ['islands','causeway']){
   const page=await b.newPage({offline:true}),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
   await page.goto(url)
   await page.evaluate(route=>{
    manual=true;play();frame(last+16);journal.eventsOn=false;Math.random=seeded(33938)
    r.render=()=>{}
    // Include the long silk ribbons, silver head feathers and jade clasp.
    Object.assign(journal.dress.slots,{tail:'ribbon',crown:'plume',back:'jadePin'})
    setPlumage()
    const land=impact(V(0,0,0),null,27)
    if(route==='islands'){
     const other={x:26,z:0,n:27,seed:4321}
     isles.push(other);rebuildLand(other,0)
    }else loadShoals({datum:[0,0],shoals:[[0,19,0,1],[0,23,0,1],[0,27,0,1]]})
    arrangeReefs(3);arrangeReefs(1)
    const startZ=route==='islands'?-1.25:0
    pos.set(5,19,startZ);speed=12;yaw=-PI/2;tilt=bank=0
    resetLook();landOrFly(land)
    for(let i=0;i<240;i++)frame(last+1000/30)
    if(!settled()||metersTo(pos,{x:5,z:startZ})>.05)throw Error('Unexpected landing site')
    az=-.94*lens.settle-lens.parallax;frame(last+1000/30)
    // groundSurface is the upper envelope of both folded terrains. Testing
    // the transformed model, not just its centre, catches tail penetration.
    const vertices=[],v=V()
    rig.traverseVisible(o=>{
     if(!o.isMesh||o===perchShade)return
     const points=o.geometry.attributes.position
     const foot=o.parent===feet
     const type=foot?'feet':tails.some(w=>w.tail===o.parent)?'tail':'body'
     // Paper triangles often repeat the same corner in adjacent faces.
     const unique=new Map()
     for(let j=0;j<points.count;j++)unique.set(v.fromBufferAttribute(points,j).toArray().join(','),j)
     vertices.push({o,points,type,indices:[...unique.values()]})
    })
    if(!['body','feet','tail'].every(type=>vertices.some(v=>v.type===type)))throw Error('Model missing')
    const stats=window.surfaceStats={route,frames:0,body:100,tail:100,feet:100,maxDrift:0,unsupported:0}
    window.tickRoute=(frames,direction=0,target=0)=>{
     for(let i=0;i<frames;i++){
      frame(last+1000/30);rig.updateMatrixWorld(true)
      if(!settled())throw Error('Walk interrupted')
      stats.frames++
      stats.maxDrift=max(stats.maxDrift,Math.abs(pos.z-startZ))
      let contact=100
      for(const {o,points,type,indices} of vertices){
       for(const j of indices){
        v.fromBufferAttribute(points,j).applyMatrix4(o.matrixWorld)
        const gap=v.y-groundSurface(v.x,v.z)
        stats[type]=min(stats[type],gap)
        if(type==='feet')contact=min(contact,gap)
       }
      }
      if(contact>.02)stats.unsupported++
      if(direction&&direction*(pos.x-target)>=0)break
     }
     return pos.x
    }
   },route)
   const run=(n,dir=0,x=0)=>page.evaluate(([n,dir,x])=>tickRoute(n,dir,x),[n,dir,x])
   await page.keyboard.down('w')
   const far=await run(150,1,20)
   await page.keyboard.up('w');await run(24)
   await page.keyboard.down('Shift');await page.keyboard.down('s')
   const near=await run(109,-1,6)
   await page.keyboard.up('s');await page.keyboard.up('Shift');await run(24)
   const stats=await page.evaluate(()=>surfaceStats)
   console.log({...stats,far,near})
   assert(far>=20&&near<=6&&stats.maxDrift<.3,'Walker blocked at '+route)
   assert(stats.tail>0&&stats.body>0&&stats.feet>=-.002&&stats.unsupported===0,'Contact failure at '+route)
   assert.deepEqual(errors,[])
   await page.close()
  }
  console.log('Shallow creases between islands and across a causeway traversable in both directions')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
