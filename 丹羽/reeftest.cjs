const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
const out=process.argv[2]||'reef'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
const b=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1248,height:720}}),errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
await p.goto(url)
const tick=async n=>p.evaluate(n=>{for(let i=0;i<n;i++){t+=1/60;fly(1/60)}frame(last+1)},n)
async function snap(name,setup){
 if(setup)await p.evaluate(setup)
 await p.evaluate(()=>frame(last+16))
 await p.screenshot({path:out+'/'+name+'.jpg',quality:92})
}
await p.evaluate(()=>{manual=true;play();frame(last+16);frame(last+16);drop()})
await tick(39);await snap('throw')
await tick(41);await snap('first')
assert(await p.evaluate(()=>count===1&&!pebble.visible&&isles.length===1))
await p.keyboard.press('g')
await tick(72);await snap('after')
await p.evaluate(()=>{beginLook();az=3.08;el=-.25})
await tick(40);await snap('return')
await p.evaluate(()=>{resetLook();yaw=0;tilt=0;pos.set(goal.x,7,goal.z+28);forceView=false})
await snap('seed')
for(let n=2;n<=12;n++){
 const info=await p.evaluate(n=>{
  pos.set(goal.x,1.55,goal.z+69)
  tilt=0;yaw=0;speed=16
  for(let i=0;i<44;i++){t+=1/60;fly(1/60)}
  if(!pebble.visible)throw Error('pickup')
  pos.set(goal.x,8,goal.z+34)
  rig.updateMatrixWorld(true)
  drop()
  for(let i=0;i<110;i++){t+=1/60;fly(1/60)}
  pos.set(goal.x,6+n*.41,goal.z+24+n*.95)
  return [count,goal.n,isles.length]
 },n)
 assert.deepEqual(info,[n,n,1])
 if([3,5,8,12].includes(n))await snap('at'+n,()=>{guide=false;beginLook();el=-.24;az=.16})
}
await p.evaluate(()=>{resetLook();guide=false;pos.set(goal.x,1.55,goal.z+43);tilt=0;yaw=0;speed=21})
await tick(118);await snap('cross')
const before=await p.evaluate(()=>[count,goal.x,goal.z,goal.n])
await p.reload();await p.evaluate(()=>{manual=true;play()})
assert.deepEqual(await p.evaluate(()=>[count,goal.x,goal.z,goal.n]),before)
await snap('reload')
console.log('reefs',before,'restored',errors)
assert.deepEqual(errors,[])
}finally{await b.close()}
})()
