const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(require('node:url').pathToFileURL(path.resolve('../海未平.html')).href)
  const stats=await p.evaluate(()=>{
   manual=true;play();frame(last+12)
   journal.eventsOn=false
   const a=impact(V(0,0,0),null,8)
   const from=impact(V(1600,0,300),null,19)
   pos.set(0,8,0);arrangeReefs(1)
   hearth.home=0;hearth.former=[1];hearth.lanes['0/1']=40
   hearth.life[0]={stage:3,mem:0,away:false}
   routes.push([0,1,3,12000])
   let moved=0,inspected=0
   for(let i=0;i<36;i++){
    delete hearth.stations[0]
    a.seed=8527+i*119581;a.n=8
    rebuildLand(a,8)
    const anchor=findHarbour(a)
    if(!anchor)throw Error('no plot '+i)
    hearth.stations[0]={anchor,turn:i%8,style:i%3,add:7}
    for(const n of [8,35,119,125,182,270,550,1900]){
     a.n=n;rebuildLand(a,n)
     const port=a.lots.find(l=>l.key==='lodge')
     if(metersTo(port,lotAt(a,8,hearth.stations[0]))>.01)moved++
     if(overWater(a,port.x,port.z,port.r*.54))throw Error('stream '+i+' '+n)
     if(a.lots.some(v=>v!==port&&metersTo(v,port)<v.r+port.r))throw Error('knot '+i+' '+n)
     if(a.wildNest&&metersTo(a.wildNest,port)<a.wildNest.r+port.r)throw Error('nest '+i+' '+n)
     for(const o of a.obstacles){
      if(o.rock||o.h===port.h)continue
      if(o.grove){
       for(const tree of o.grove)if(Math.hypot(port.x-tree.u,port.z-tree.v)<port.r+tree.r*1.1)throw Error('grove '+i+' '+n)
      }else if(metersTo(port,o)<port.r+o.r)throw Error('vegetation '+i+' '+n)
     }
     inspected++
    }
   }
   a.decor=['tower','nest','deck','cabinet','lamp','vane','pier','mill'].map((key,slot)=>({key,slot,turn:slot}))
   rebuildLand(a,a.n);arrangeReefs(1)
   const stats={inspected,moved,steps:0,lanes:0,clipped:0,obscured:0,peak:0,coast:0,minCamera:99,low:99,jump:0}
   const ray=V()
   for(const hz of [15,30,60])for(let n=0;n<16;n++){
    const angle=n*PI/8,dt=1/hz,rad=reefRadius(a)+176
    speed=36;yaw=angle;tilt=bank=terrainLift=0
    pos.set(a.x+sin(yaw)*rad,1.55,a.z+cos(yaw)*rad)
    arrangeReefs(0)
    Object.assign(windTrip,{to:a,from,tracked:from,departed:true,bonus:0})
    let before=pos.y
    for(let j=0;j<3*rad/(36*dt);j++){
     t+=dt;fly(dt);updateCamera(dt)
     const d=metersTo(pos,a),gap=d-reefRadius(a)
     if(gap>100)stats.peak=max(stats.peak,travelSpeed())
     if(gap<12)stats.coast=max(stats.coast,windTrip.bonus)
     const low=pos.y-clearance(pos.x,pos.z)
     stats.low=min(stats.low,low)
     if(low<1.47)stats.clipped++
     stats.jump=max(stats.jump,Math.abs(pos.y-before)*hz)
     before=pos.y
     stats.minCamera=min(stats.minCamera,cam.position.y-groundSurface(cam.position.x,cam.position.z))
     for(let k=1;k<6;k++){
      ray.copy(pos).lerp(cam.position,k/6)
      if(ray.y<groundSurface(ray.x,ray.z))stats.obscured++
     }
     stats.steps++
     if(!windTrip.to&&gap>35)break
    }
    stats.lanes++
   }
   return stats
  })
  console.log(stats)
  assert(stats.inspected===288&&stats.moved>0&&stats.clipped===0&&stats.obscured===0&&stats.low>1.46&&stats.minCamera>1.25&&stats.peak>65&&stats.coast<2)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
