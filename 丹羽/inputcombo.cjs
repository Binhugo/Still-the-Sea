const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'chrome'})
 try{
  const p=await b.newPage({viewport:{width:783,height:561}}),m=p.mouse,k=p.keyboard,errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(6500)
  await p.goto(url);await p.click('#start');await p.waitForFunction(()=>locked)
  await m.down();await m.move(564,492)
  await p.waitForFunction(()=>lens.held&&Math.abs(az)>.2)
  await k.down('w');await p.waitForFunction(()=>speed>19);await k.up('w')
  await k.press('Space')
  await m.wheel(0,-200)
  await p.waitForFunction(()=>zoom<1&&count===1)
  await k.down('s');await p.waitForFunction(()=>speed<13);await k.up('s')
  await k.press('r');await m.move(401,355)
  await p.waitForFunction(()=>lens.held&&zoom===1&&Math.abs(az)>.2)
  await m.up();await p.waitForFunction(()=>!lens.held&&az===0&&el===0)
  const result=await p.evaluate(()=>({yaw,tilt,speed,count,locked,visible:body.visible,home:lens.home}))
  assert(result.locked&&result.yaw===0&&result.tilt===0&&!result.home&&result.count===1)
  assert.deepEqual(errors,[]);console.log('Actual mouse lock + W, S, Space, wheel and reset while holding',result)
 }finally{await b.close()}
})()
