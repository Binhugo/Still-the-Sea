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
 await p.evaluate(()=>{
 const land=impact(V(0,0,-31),null,52)
 land.decor=[{key:'lamp',turn:0,slot:4},{key:'tower',turn:0,slot:5}]
 rebuildLand(land,52);arrangeReefs(2)
 pos.set(0,11,9);tilt=-.158;speed=6
 changeSky(4);document.body.classList.add('hide')
})
for(const [time,name] of [[164,'风雨'],[348,'晚照'],[495,'星天']]){
 const w=await p.evaluate(time=>{
  almanac=time
  for(let i=0;i<150;i++)weather(.034)
  const c=uniforms.climate.value
  return [c.x,c.y,c.z,uniforms.air.value.x,almanac,goal.mesh.userData.foam.visible]
 },time)
 console.log(name,w)
 if(time===164)assert(w[0]>.95&&w[1]>.9)
 if(time===348)assert(w[2]>.72)
 if(time===495)assert(w[3]>.92)
 assert(w[5]);await shot(name)
}
const before=await p.evaluate(()=>{pause();const now=almanac;for(let i=0;i<80;i++)weather(.05);if(almanac!==now)throw Error('clock not paused');saveSea();return almanac})
await p.reload();await start()
assert(await p.evaluate(a=>skyMode===4&&Math.abs(almanac-a)<.2,before))
console.log('Gale, evening, stars, freeze and resume OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
