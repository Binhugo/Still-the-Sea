// Offline, disposable profiles. Render the guide as well as the sea below it.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const out=path.resolve('测试记录/v360/guide')
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  for(const [width,height,touch] of [[844,390,true],[640,320,true],[390,844,true],[1280,720,false]]){
   const p=await browser.newPage({offline:true,hasTouch:touch,isMobile:touch,viewport:{width,height}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,100))})
   p.setDefaultTimeout(5000)
   await p.addInitScript(()=>{
    const raf=requestAnimationFrame
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
   })
   const click=id=>touch?p.tap(id):p.click(id)
   const snap=async id=>{await p.waitForTimeout(440);await p.screenshot({path:path.join(out,id+'-'+width+'.jpg'),quality:90})}
   await p.goto(pathToFileURL(path.resolve(touch?'.taptap/h5/index.html':'../海未平.html')).href)
   await p.evaluate(()=>{
    manual=true;play();frame(last+16);window.drawFrame=r.render.bind(r);r.render=()=>{}
    window.advanceBy=n=>{for(let i=0;i<n;i++)frame(last+50)}
    advanceBy(48)
    drawFrame(scene,cam)
   })
   await p.waitForSelector('#firstWind')
   assert((await p.textContent('#windNote')).includes(touch?'摇杆':'鼠标'))
   await snap('hint')
   await click('#windSkip')
   assert(await p.isHidden('#firstWind'))
   await click('#settings')
   await click('#openField')
   await snap('book')
   const sizes=[]
   const chapters=await p.evaluate(()=>fieldChapters().length)
   assert.equal(chapters,13)
   for(let i=0;i<chapters;i++){
    const data=await p.evaluate(()=>[paused,fieldPageIndex,$('fieldBook').scrollWidth-$('fieldBook').clientWidth,$('fieldPage').scrollWidth-$('fieldPage').clientWidth,$('fieldPage').scrollHeight-$('fieldPage').clientHeight])
    assert.deepEqual(data.slice(0,4),[true,i,0,0])
    if(i===4){
     assert((await p.textContent('#fieldPage')).includes(touch?'「滑翔」':'Shift'))
     await snap('far')
    }
    sizes.push(data[4])
    await click('#fieldNext')
   }
   await click('#fieldAgain')
   await click('#done')
   assert(await p.isHidden('#veil'))
   await p.evaluate(()=>{manual=true;play();advanceBy(40)})
   assert(await p.isVisible('#firstWind'))
   await p.evaluate(()=>advanceBy(125))
   assert((await p.textContent('#windNote')).includes(touch?'投石':'空格'))
   if(!touch){
    await p.keyboard.press('/')
    assert(await p.isVisible('#fieldBook'))
    await p.keyboard.press('ArrowLeft')
    assert.equal(await p.evaluate(()=>fieldPageIndex),chapters-1)
    await p.keyboard.press('Escape')
    assert(await p.isHidden('#veil'))
   }
   const tiles=await p.evaluate(()=>{
    const sampled=[]
    for(const a of [0,.58,1.56,2.4,-1.2]){
     yaw=a;el=a*.3;frame(last+16);drawFrame(scene,cam)
     const n=seaTiles.filter(o=>o.mesh.visible).length
     sampled.push(n)
    }
    return sampled
   })
   assert(tiles.every(x=>x>0&&x<16))
   assert.deepEqual(errors,[])
   console.log(width,'OK, page overflow Y',sizes.join(','),'water tiles',tiles.join(','))
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
