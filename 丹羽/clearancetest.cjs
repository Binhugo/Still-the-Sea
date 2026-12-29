const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720},offline:true}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,180))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 p.setDefaultTimeout(7000)
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
 await p.goto(url)
 const start=async()=>p.evaluate(()=>{manual=true;play();frame(last+15);document.body.classList.add('locked')
 window.step=(n,dt=1/60)=>{for(let i=0;i<n;i++){t+=dt;fly(dt);encounterFrame(dt);animateCompanion(dt);animatePlaces(dt);updateCamera(dt);rig.rotation.y=yaw}}
 })
 const shot=async name=>{await p.evaluate(()=>frame(last+16));await p.waitForTimeout(220);fs.mkdirSync('测试记录/新版',{recursive:true});await p.screenshot({path:'测试记录/新版/'+name+'.jpg',quality:92})}
 await start()
 const out=await p.evaluate(()=>{
 journal.eventsOn=false
 const land=impact(V(0,0,0),null,1880)
 land.decor=['tower','nest','deck','cabinet','lamp','vane','pier','mill'].map((key,slot)=>({key,slot,turn:slot}))
 rebuildLand(land,land.n)
 arrangeReefs(3)
 const stats={minClear:100,minCamera:100,clipped:0,occluded:0,steps:0,maxDelta:0,maxCam:0,maxChange:0,lowAir:0}
 const near=V(),rads=reefRadius(land)+37
 const samples=[]
 const now=performance.now()
 for(let route=0;route<16;route++){
  const a=route*PI/8
  speed=36;yaw=a;tilt=0;bank=0;terrainLift=0;posePitch=0
  pos.set(rads*sin(a),1.55,rads*cos(a))
  lens.climb=0
  arrangeReefs(0)
  const dt=1/60
  let lastdelta=0
  for(let j=0;j<2*rads/(speed*dt);j++){
   const y=pos.y,camY=cam.position.y
   t+=dt;fly(dt);updateCamera(dt)
   stats.steps++
   let dy=pos.y-y
   if(j>3){
    const rise=Math.abs(dy-lastdelta)
    if(rise>stats.maxChange){stats.maxChange=rise;stats.jolt=[route,j,y,pos.y]}
    if(Math.abs(camY-cam.position.y)>stats.maxCam){stats.maxCam=Math.abs(camY-cam.position.y);stats.lens=[route,j,y,camY,cam.position.y]}
    stats.maxDelta=max(stats.maxDelta,Math.abs(dy))
   }
   lastdelta=dy
   const gap=pos.y-clearance(pos.x,pos.z)
   stats.minClear=min(stats.minClear,gap)
   if(gap<1.47)stats.clipped++
   const camGap=cam.position.y-groundSurface(cam.position.x,cam.position.z)
   stats.minCamera=min(camGap,stats.minCamera)
   for(let k=1;k<6;k++){
    near.copy(pos).lerp(cam.position,k/6)
    if(near.y<groundSurface(near.x,near.z))stats.occluded++
   }
   if(!Number.isFinite(pos.y+cam.position.y+cam.rotation.x))throw Error('non-finite camera')
  }
  samples.push(pos.y)
 }
 stats.ms=performance.now()-now
 stats.returned=Math.max(...samples)
 const times=[],original=land.mesh
 for(let i=0;i<18;i++){
  const start=performance.now()
  impact(V(0,1,1),land,3)
  times.push(performance.now()-start)
 }
 stats.reused=original===land.mesh&&land.mesh.scale.x>1&&land.mesh.scale.y===1&&land.n===1934
 const next=land.mesh
 impact(V(0,1,1),land,210)
 stats.rebuilt=land.mesh!==next&&land.mesh.scale.x<1&&land.n===2144
 stats.msRebuild=times.sort((a,b)=>a-b).filter((_,i)=>[0,9,16,17].includes(i));stats.vertices=original.geometry.attributes.position.count
 return stats
})
console.log(JSON.stringify(out))
assert(out.clipped===0&&out.occluded===0&&out.minCamera>1.3&&out.returned<2.1)
assert(out.maxDelta<.55&&out.maxCam<.64&&out.maxChange<.135)
assert(out.reused&&out.rebuilt)
await p.evaluate(()=>{maySave=false; localStorage.removeItem(saveKey)}); await p.reload(); await start()
const data=await p.evaluate(()=>{
 const a=impact(V(0,0,0),null,460)
 a.decor=['tower','mill','plum','pier','nest','vane','cabinet','deck'].map((key,slot)=>({key,slot,turn:slot}))
 rebuildLand(a,a.n);arrangeReefs(4)
 const stats={},goalRadius=reefRadius(a)
 const points=[...a.lots,...a.ridges,{x:0,z:0},{x:goalRadius*.91,z:0}]
 const test=(role,index,k)=>{
  const tag=role+index
  let s=stats[role]||(stats[role]={d:0,y:0,camera:0,angle:0,floor:99,cross:0,blocked:0})
  for(let j=0;j<k;j++){
   const old=pos.clone(),cp=cam.position.clone(),rotation=cam.rotation.x
   step(1)
   const d=old.distanceTo(pos),y=Math.abs(old.y-pos.y)
   if(d>s.d){s.d=d;s.dPoint=[tag,j,pos.y]}
   if(y>s.y){s.y=y;s.yPoint=[tag,j,pos.y]}
   if(cp.distanceTo(cam.position)>s.camera){s.camera=cp.distanceTo(cam.position);s.cPos=[tag,j,cp.y,cam.position.y]}
   s.angle=max(s.angle,Math.abs(cam.rotation.x-rotation))
   s.floor=min(s.floor,pos.y-groundSurface(pos.x,pos.z))
   for(const o of a.obstacles){
    if(o.rock||o.grove)continue
    const dx=pos.x-o.x,dz=pos.z-o.z
    if(pos.y<o.h&&Math.hypot(dx,dz)<o.r*.95+.28)s.cross++
    const u=cam.position.x-pos.x,v=cam.position.z-pos.z
    const r=-(dx*u+dz*v)/(u*u+v*v)
    if(r>0&&r<1&&pos.y+(cam.position.y-pos.y)*r<o.h&&Math.hypot(dx+u*r,dz+v*r)<o.r*.77)s.blocked++
   }
  }
 }
 for(let i=0;i<points.length;i++)for(let n=0;n<3;n++){
  const p=points[i]
  coast.mode='free';coast.reef=null;coast.fold=0
  pos.set(p.x+(n?2.3:0),20,p.z)
  freeCoast();speed=24;terrainLift=0;tilt=0
  yaw=Math.atan2(-p.x,-p.z)+n*PI/2;az=0;lens.home=null;el=0;resetLook();arrangeReefs(0)
  for(let j=0;j<60;j++)updateCamera(1/30)
  landOrFly()
  test('landing',i,315)
  if(!settled())throw Error('landing not finished '+coast.duration+' '+coast.mode)
  if(n===1)circleIsland()
  else landOrFly()
  test(n===1?'circle':'rise',i,275)
 }
 return stats
})
console.log(JSON.stringify(data))
for(const group of Object.values(data)){
 assert(group.floor>.4&&group.cross===0&&group.blocked===0)
 assert(group.angle<.055&&group.camera<1.03&&group.y<.49)
}
console.log('16 fast passes, mature mesh growth and 39 approaches / departures OK')
await p.evaluate(()=>{maySave=false; localStorage.removeItem(saveKey)})
await p.reload(); await start()
const summary=await p.evaluate(()=>{
 journal.eventsOn=false
 const island=impact(V(0,0,0),null,1356)
 island.decor=['tower','mill','plum','pier','nest','vane','cabinet','deck'].map((key,slot)=>({key,slot,turn:slot}))
 rebuildLand(island,island.n);arrangeReefs(2)
 const results=[]
 const rand=seeded(19243)
 for(const fps of [15,24,30,60,120]){
  let maxRise=0,maxFall=0,maxCamera=0,jumps=0,inside=0,minCamera=Infinity,peak
  for(let lane=0;lane<12;lane++){
   const a=lane*PI/6
   const destination=island.lots[lane%8]
   const vx=destination.x,vz=destination.z
   pos.set(vx+50*sin(a),1.55,vz+50*cos(a));yaw=a;tilt=0;speed=36;terrainLift=0
   lens.climb=0;az=el=0
   for(let j=0;j<fps*6;j++){
    if(j>fps/2&&j%Math.ceil(fps/2)===0)yaw+=(rand()-.5)*2.6
    const y=pos.y,camY=cam.position.y
    t+=1/fps;fly(1/fps);updateCamera(1/fps)
    if(j<fps*.67)continue
    const dy=(pos.y-y)*fps
    if(dy>maxRise){maxRise=dy;peak=[lane,j,y,pos.y]}
    if(dy<maxFall)maxFall=dy
    maxCamera=max(Math.abs(cam.position.y-camY)*fps,maxCamera)
    if(Math.abs(dy)>40)jumps++
    const cg=cam.position.y-groundSurface(cam.position.x,cam.position.z)
    minCamera=min(cg,minCamera)
    if(pos.y-clearance(pos.x,pos.z)<1.54||cg<.15)inside++
   }
  }
  results.push({fps,jumps,inside,up:+maxRise.toFixed(1),down:+maxFall.toFixed(1),cam:+maxCamera.toFixed(1),minCamera:+minCamera.toFixed(2),peak})
 }
 return results
})
console.log(JSON.stringify(summary))
for(const pass of summary){
 assert(pass.inside===0&&pass.jumps===0&&pass.cam<40&&pass.minCamera>1.25)
}
console.log('60 more routes with abrupt turns at 15/24/30/60/120 Hz OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
