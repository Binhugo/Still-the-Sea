const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage()
  await p.goto(require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href)
  await p.click('#settings')
  if(process.argv[2])await p.addStyleTag({path:process.argv[2]})
  for(let [width,height] of [[1920,1080],[1366,768],[1024,600],[783,561],[620,480],[540,401],[375,667]]){
   await p.setViewportSize({width,height})
   const a=await p.evaluate(()=>{let box=document.getElementById('options');return [box.clientWidth,box.scrollWidth,box.scrollHeight-box.clientHeight]})
   console.log(width,height,a)
   assert.equal(a[0],a[1])
   assert.equal(a[2],0)
  }
 }finally{await b.close()}
})()
