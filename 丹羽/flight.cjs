const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1200,height:720}}),m=p.mouse,k=p.keyboard,errors=[]
p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6500)
await p.goto(require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href)
const right=async()=>{await m.down({button:'right'});await m.up({button:'right'})}
await p.click('#start');await p.waitForFunction(()=>locked)
await m.move(800,158);await p.waitForFunction(()=>yaw<0&&pos.y>8)
await k.down('w');await p.waitForFunction(()=>speed>18);await k.up('w')
await k.down('s');await p.waitForFunction(()=>speed<15);await k.up('s')
await right();await p.waitForFunction(()=>paused&&!locked)
const sample=()=>p.evaluate(()=>[paused,t,beat,pos.y,pos.z,speed,count,pebble.visible])
let snap=await sample();assert(snap[0]&&snap[7]);await m.move(220,528);await p.waitForTimeout(400);assert.deepEqual(await sample(),snap)
await right();await p.waitForFunction(()=>!paused&&locked)
await k.press('Space');await p.waitForFunction(()=>count===1);assert.deepEqual(errors,[]);console.log('flight controls OK')
}finally{await b.close()}
})()
