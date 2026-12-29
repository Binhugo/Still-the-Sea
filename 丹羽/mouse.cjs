const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
;(async()=>{
const b=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1200,height:720}}),m=p.mouse,k=p.keyboard,errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(6000)
 await p.goto(url)
 await p.click('#start')
 await p.waitForFunction(()=>locked)
 const sample=()=>p.evaluate(()=>({yaw,tilt,az,el,x:pos.x,y:pos.y,z:pos.z,time:t,held:lens.held,home:!!lens.home,paused,first,locked}))
 const same=(a,b)=>{assert.equal(a.yaw,b.yaw);assert.equal(a.tilt,b.tilt)}
 const right=async()=>{await m.down({button:'right'});await m.up({button:'right'})}
 for(const fp of [false,true]){
  if(fp)await k.press('v')
  await p.evaluate(()=>{pos.y=21;tilt=.085;yaw=.27;speed=12})
  const a=await sample()
  await m.down()
  await m.move(fp?180:905,fp?460:345)
  await p.waitForFunction(()=>lens.held&&Math.abs(az)>.4&&Math.abs(el)>.1)
  await p.waitForTimeout(170)
  let c=await sample()
  console.log('held',c)
  assert.equal(c.first,fp)
  same(a,c);assert(c.z<a.z&&c.y>a.y)
  const run=Math.hypot(a.z-c.z,a.x-c.x)
  assert(Math.abs((c.y-a.y)/run-Math.tan(a.tilt))<1e-5)
  assert(Math.abs((c.x-a.x)/(c.z-a.z)-Math.tan(a.yaw))<1e-5)
  await k.down('d');await k.down('ArrowDown');await p.waitForTimeout(80)
  await k.up('d');await k.up('ArrowDown');same(a,await sample())
  await m.up()
  await p.waitForFunction(()=>lens.home&&lens.home.elapsed>0)
  let intermediate=await sample()
  assert(Math.abs(intermediate.az)<Math.abs(c.az))
  await p.waitForFunction(()=>!lens.home&&!lens.held&&az===0&&el===0)
  same(a,await sample())
 }
 await m.down();await m.move(885,340);await m.up()
 await p.waitForFunction(()=>lens.home)
 await m.down();await p.waitForTimeout(100)
 let mid=await sample();assert(mid.held&&!mid.home);assert(Math.abs(mid.az)>.05)
 await m.move(640,320);await right();await m.up()
 await p.waitForFunction(()=>paused&&!locked&&!lens.held)
 await right()
 await p.waitForFunction(()=>locked&&!paused&&!lens.home&&az===0)
 await p.evaluate(()=>{
  for(const fps of [30,60,120]){
   beginLook();panLook(2*Math.PI/.0045*4+80,-42)
   if(Math.abs(az+.36)>.001)throw Error('long arc')
   endLook()
   let prev=Math.abs(az)
   for(let i=0;i<fps;i++){
    advanceLens(1/fps)
    if(Math.abs(az)>prev+.00001)throw Error('overshoot')
    prev=Math.abs(az)
   }
   if(az||el||lens.home)throw Error('did not center')
  }
 })
 await m.move(705,315)
 await p.waitForFunction(()=>Math.abs(yaw-.27)>.005)
 assert.deepEqual(errors,[])
 console.log('free look OK')
}finally{await b.close()}
})()
