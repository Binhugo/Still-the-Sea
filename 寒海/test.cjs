const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1200,height:720}})
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.goto(require('url').pathToFileURL(require('path').resolve('精卫填海-寒海.html')).href)
await p.waitForTimeout(700);await p.screenshot({path:'开场.jpg'})
await p.keyboard.press('Enter');await p.keyboard.press('Space')
console.log(await p.evaluate(()=>{for(let i=0;i<50;i++)fly(.04);keys.KeyS=true;for(let i=0;i<65;i++)fly(.04);return [count,pos.y,pebble.visible]}))
await p.keyboard.press('v');await p.waitForTimeout(300);await p.screenshot({path:'低飞.jpg'})
}finally{await b.close()}
})()


