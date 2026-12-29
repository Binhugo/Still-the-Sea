const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:800}}),errors=[]
 p.on('pageerror',e=>{if(!errors.length)console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(6000)
 const url=require('url').pathToFileURL(require('path').resolve('../丹羽飞行-挑战版.html')).href,ev=f=>p.evaluate(f)
 await p.goto(url)
for(let course=0;course<3;course++){
 if(course){await p.locator('#courses button').nth(course).click();await p.waitForFunction(i=>current===i,course)}
 await p.locator('#start').click();await p.waitForTimeout(900)
 if(!course)await p.screenshot({path:'丹羽试飞.jpg'})
 console.log(await p.evaluate(()=>{
 for(let i=0;i<4500&&!won;i++){
 let d=gates[goal].position.clone().sub(pos),a=Math.atan2(-d.x,-d.z)-yaw
 a=Math.atan2(sin(a),cos(a))+bank*.17
 let dy=d.y-tilt*3
 keys={KeyD:a<-.04,KeyA:a>.04,KeyW:dy>.4,KeyS:dy<-.4}
 fly(.025);challenge(.025)
 }
 if(!won)throw Error('failed '+goal);return [won,clock,goal]
 }))
 }
 assert.deepEqual(errors,[]);console.log('EXTRA OK')
 }finally{await b.close()}
})()
