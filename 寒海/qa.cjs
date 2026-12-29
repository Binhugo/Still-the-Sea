const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1360,height:800}}),errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
await p.goto(require('url').pathToFileURL(require('path').resolve('精卫填海-寒海.html')).href)
async function snap(name){
 await p.evaluate(()=>frame(last+16))
 await p.screenshot({path:name+'.jpg',quality:94})
}
await snap('试飞')
await p.keyboard.press('Enter');await p.keyboard.press('h')
await p.evaluate(()=>{orbit=1;keys.KeyC=true;beat=4.68;effort=.55})
await snap('侧影')
await p.evaluate(()=>{orbit=0;keys={};bank=-.53;beat=1.62;effort=.81;pos.y=4.6})
await snap('振翅')
await p.keyboard.press('Space')
assert.deepEqual(await p.evaluate(()=>{for(let i=0;i<50;i++)fly(.04);keys.KeyS=true;for(let i=0;i<65;i++)fly(.04);return [count,pos.y,pebble.visible]}),[1,1.55,true])
await p.keyboard.press('v');await snap('掠海')
await p.keyboard.press('Escape');assert(await p.evaluate(()=>paused))
assert.deepEqual(errors,[])
console.log('ok')
}finally{await b.close()}
})()

