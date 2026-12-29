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
 const values=await p.evaluate(()=>{
 const draw=r.render;r.render=()=>{}
 const result={},pt=V()
 const meshes=[]
 const watch=(part,key)=>part.traverse(o=>{
   if(!o.isMesh||!o.geometry||o===pebble)return
   const rows=new Set()
   const a=o.geometry.attributes.position
   const idx=[]
   for(let i=0;i<a.count;i++){
    const key=[a.getX(i),a.getY(i),a.getZ(i)].join()
    if(rows.has(key))continue
    rows.add(key);idx.push(i)
   }
   meshes.push({o,key,idx})
 })
 for(const w of wings)watch(w.wing,'wing')
 for(const w of tails)watch(w.tail,'tail')
 watch(feet,'feet')
 const sample=(mode,n,sea=false)=>{
  const res=result[mode]||={wing:10,tail:10,feet:10,hits:0,frames:0,build:0}
  for(let j=0;j<n;j++){
   frame(last+1000/60)
   rig.updateMatrixWorld(true)
   let hit=false,prop=false
   res.frames++
   for(const {o,key,idx} of meshes){
    if(key==='feet'&&!feet.visible)continue
    const a=o.geometry.attributes.position
    for(const i of idx){
     pt.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
     const base=sea?swell(pt.x,pt.z):groundSurface(pt.x,pt.z)
     const gap=pt.y-base
     if(gap<res[key]){res[key]=+gap.toFixed(4);res[key+'At']=[j,coast.mode,coast.fold.toFixed(2),pos.y.toFixed(2),bank.toFixed(2)]}
     if(gap<-.002)hit=true
     if(!sea&&key!=='feet'&&pt.y<19){
      for(const o of nearReefs[0].obstacles){
       if(o.grove||o.rock||pt.y>o.h)continue
       if((pt.x-o.x)**2+(pt.z-o.z)**2<o.r*o.r*.61){prop=true;break}
      }
     }
    }
   }
   if(hit)res.hits++
   if(prop)res.build++
  }
 }
 journal.eventsOn=false
 pos.y=1.55;speed=30;keys.KeyW=true
 sample('glide',302,true)
 keys.KeyA=true
 sample('bank',424,true)
 keys.KeyA=keys.KeyW=false
 changeSky(4,true);almanac=165;speed=36;pos.y=1.55
 keys.KeyD=true;keys.KeyW=true
 sample('storm',1194,true)
 keys.KeyW=false;keys.KeyD=false;changeSky(0,true)
 const a=impact(V(0,0,0),null,460)
 a.decor=['tower','mill','plum','pier','nest','vane','cabinet','deck'].map((key,slot)=>({key,slot,turn:slot}))
 rebuildLand(a,a.n);arrangeReefs(3)
 for(const pt of [a.lots[0],a.ridges[0],{x:0,z:0},a.lots[2]]){
  coast.mode='free';coast.reef=null;coast.fold=0
  pos.set(pt.x,23,pt.z)
  freeCoast();speed=24;terrainLift=0;tilt=0;yaw=.74;bank=0
  az=el=0;resetLook();arrangeReefs(0)
  landOrFly()
  sample('land',204)
  keys.KeyW=true
  sample('walk',167)
  keys.KeyW=false;sample('sit',40)
  landOrFly()
  sample('rise',124)
 }
 r.render=draw
 return result
})
console.log(JSON.stringify(values))
for(const value of Object.values(values)){
 assert(value.wing>0&&value.tail>0&&value.feet>=-.002&&value.hits===0&&value.build===0)
}
console.log('Low banking, splayed toes, wing and tail clearance on slopes OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
