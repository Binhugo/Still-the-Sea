const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
const out=process.argv[2]||'map'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
const b=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1180,height:720}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000)
 await p.goto(url);await p.click('#start');await p.waitForFunction(()=>locked)
 await p.keyboard.press('m')
 await p.waitForFunction(()=>paused&&!locked&&!$('chart').hidden)
 assert(await p.locator('#waypoints').isHidden())
 await p.keyboard.press('m');await p.click('#start');await p.waitForFunction(()=>locked)
 await p.evaluate(()=>{
  for(const [x,z,n] of [[-46,-32,7],[26,-65,2],[105,-84,3],[191,-39,5],[182,63,2]]){
   for(let i=0;i<n;i++)impact(V(x,0,z))
  }
  for(let i=0;i<=110;i++){
   let a=PI*1.6*i/110
   pos.set(60-120*cos(a),15,-78*sin(a))
   traceFlight()
  }
  goal=isles[0];tripDistance=602;yaw=1.35
 })
 await p.keyboard.press('m')
 await p.waitForFunction(()=>paused&&!locked&&!$('chart').hidden)
 await p.screenshot({path:out+'/chart.jpg',quality:94})
 const point=await p.evaluate(()=>{const {u,v}=chartView.visible[2],box=chartEl.getBoundingClientRect();return [u+box.left,v+box.top]})
 await p.mouse.click(...point)
 assert(await p.evaluate(()=>chartView.chosen===isles[2]))
 await p.click('#nearMap');await p.click('#farMap');await p.click('#whole')
 await p.click('#previous');await p.click('#mark')
 assert(await p.evaluate(()=>goal===isles[1]&&guide&&paused))
 await p.click('#start');await p.waitForFunction(()=>locked&&guide&&!beacon.hidden)
 await p.screenshot({path:out+'/guide.jpg',quality:94})
 await p.keyboard.press('m')
 await p.waitForFunction(()=>paused&&!locked&&!$('chart').hidden)
 await p.setViewportSize({width:390,height:844})
 await p.click('#whole')
 await p.screenshot({path:out+'/phone.jpg',quality:92})
 await p.reload();await p.evaluate(()=>{manual=true;play()})
 assert(await p.evaluate(()=>goal===isles[1]&&isles.length===5&&count===19))
 await p.evaluate(()=>{
  for(let i=0;i<5000;i++)traceFlight()
  for(let i=0;i<200;i++)isles.push({x:0,z:3000+i*36,n:i%18+1,seed:i})
  for(let i=0;i<200;i++){pos.z=3000+36*i;arrangeReefs(.05)}
  pos.z=-2000;arrangeReefs(.05)
 })
 assert.equal(await p.evaluate(()=>isles.filter(v=>v.mesh).length),0)
 assert.deepEqual(errors,[])
 console.log('Chart, guide, resume, disposal OK')
}finally{await b.close()}
})()
