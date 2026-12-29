const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
const fs=require('node:fs')
const out=process.argv[2]||'review'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1248,height:720}}),errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
await p.goto(url)
async function snap(name,setup){
 if(setup)await p.evaluate(setup)
 const stat=await p.evaluate(()=>{frame(last+16);return [r.info.render.calls,r.info.render.triangles,r.info.memory.geometries]})
 console.log(name,stat)
 await p.screenshot({path:out+'/'+name+'.jpg',quality:93})
}
await snap('start')
await snap('flight',()=>{manual=true;play();t=7;beat=2;wingLoad=effort=.13})
await snap('side',()=>{beginLook();az=1.18;el=-.20;zoom=lens.distance=.79;beat=4.1;wingLoad=effort=.49})
await snap('front',()=>{az=3.14;el=0;wingLoad=effort=.28;beat=2.5})
await snap('top',()=>{az=.73;el=-1.3})
await snap('water',()=>{resetLook();pos.y=1.55;wingLoad=effort=.05;beat=1})
await snap('first',()=>{view()})
await snap('away',()=>{view();yaw=2.85;zoom=lens.distance=1;pos.y=12})
await snap('high',()=>{yaw=0;pos.y=64;tilt=0})
await snap('up',()=>{tilt=posePitch=.88;pos.y=32})
await snap('snow',()=>{tilt=posePitch=0;pos.y=9;changeSky(1,true);document.body.classList.add('hide')})
await snap('moon',()=>{changeSky(2,true);tilt=posePitch=.135})
await snap('stars',()=>{tilt=posePitch=.73})
await snap('night',()=>{tilt=posePitch=0;pause()})
await p.setViewportSize({width:390,height:844})
await snap('mobile',()=>{resize();pageMode('title');paused=flying=false;changeSky(0,true);fallback.hidden=true;start.textContent='展翅';msg.textContent='滑动转向升降 · 贴海衔石'})
console.log('errors',errors);assert.deepEqual(errors,[])
}finally{await b.close()}
})()
