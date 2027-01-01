const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1200,height:720}}),m=p.mouse
p.on('pageerror',console.log);p.setDefaultTimeout(4000);p.setDefaultNavigationTimeout(30000)
await p.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>Promise.reject(new DOMException('test','NotAllowedError'))})
await p.goto(require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href)
await p.click('#start');await p.click('#fallback')
await m.move(400,300);await m.move(520,300,{steps:4})
await m.down();await m.move(680,300,{steps:4})
assert(await p.evaluate(()=>lens.held&&az<-.5))
await m.up()
assert(await p.evaluate(()=>manual&&!paused&&Math.abs(yaw+.222)<1e-6))
console.log(await p.evaluate(()=>[30,60,120].map(fps=>{
 bank=rollVelocity=rollInput=yaw=0
 for(let i=0;i<fps*.4;i++){turn(620/fps,0);fly(1/fps)}
 let a=bank,h=yaw
 for(let i=0;i<fps*.2;i++)fly(1/fps)
 let mid=bank
 for(let i=0;i<fps;i++)fly(1/fps)
 if(!(a>.6&&mid<a&&mid>.1&&Math.abs(bank)<.005&&yaw===h))throw Error([a,mid,bank,h,yaw])
 return [fps,a,mid,bank]
})))
await p.mouse.down({button:'right'});await p.mouse.up({button:'right'});await p.click('#fallback')
assert(await p.evaluate(()=>!paused&&manual));console.log('OK')
}finally{await b.close()}
})()
