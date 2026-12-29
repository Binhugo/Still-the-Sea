const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
const url=require('url').pathToFileURL(path.resolve('精卫填海-丹羽.html')).href
const folder=path.resolve('实机画面')
fs.mkdirSync(folder,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1664,height:936}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url)
  async function image(name,prepare){
   await p.evaluate(prepare)
   await p.evaluate(()=>frame(last+16))
   await p.screenshot({path:path.join(folder,name+'.jpg'),quality:96})
  }
  await image('展翅',()=>{t=1;beat=1.25})
  await p.evaluate(()=>{manual=true;play();setQuality('detail');beginLook();document.body.classList.add('hide')})
  await image('月夜',()=>{
   changeSky(2,true);yaw=.05;tilt=posePitch=.143;pos.set(0,10,0);beat=1.13;wingLoad=effort=.23;zoom=lens.distance=1.12
  })
  await image('侧望',()=>{
   yaw=-1.52;tilt=posePitch=0;az=1.48;el=.00;pos.y=5.4;zoom=lens.distance=.68;beat=1.26;wingLoad=effort=.66;t=8.53
  })
  await image('环视',()=>{
   changeSky(0,true);yaw=1.08;az=-1.54;el=-.073;zoom=lens.distance=.69;pos.y=4.8;beat=1.16;wingLoad=effort=.68;t=2.5
  })
  await image('飞雪',()=>{
   changeSky(1,true);az=-.86;el=-.022;pos.y=8;beat=4.3;zoom=lens.distance=.78;wingLoad=effort=.53;t=6.28
  })
  await image('掠海',()=>{
   changeSky(0,true);resetLook();pos.set(0,1.55,0);yaw=.385;speed=32;keys.KeyD=true;zoom=lens.distance=.95
   for(let i=0;i<35;i++){t+=1/60;fly(1/60);sampleWake()}
   wingLoad=effort=.32;beat=2.6
  })
  await image('松屿',()=>{
   changeSky(0,true);keys={};bank=tailBank=rollVelocity=0
   pos.set(0,10.4,27);speed=14;yaw=0;tilt=posePitch=0;beginLook();az=.16;el=-.29
   for(let i=0;i<12;i++)impact(V(7,0,-5))
   t+=8;arrangeReefs(8);wingLoad=effort=.125;beat=1.64
  })
  assert.deepEqual(errors,[])
  console.log('Gallery verified')
 }finally{await b.close()}
})()
