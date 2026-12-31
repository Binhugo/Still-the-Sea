// Offline, isolated profiles. Exercise ambient encounters, island exclusion and old books.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve('../海未平.html')).href
const out='测试记录/v360/echo'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  for(const touch of [false,true]){
   const p=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1280,height:720},offline:true,hasTouch:touch})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
   await p.goto(url)
   const shot=async name=>{
    await p.evaluate(()=>frame(last+15))
    await p.screenshot({path:path.join(out,name+(touch?'-touch':'')+'.jpg'),quality:94})
   }
   const start=await p.evaluate(()=>{
    manual=true;play();frame(last+16)
    const old=cleanBook({memories:{shoe:true},ending:'stay',echoes:{liner:1}})
    if(!old.memories.shoe||old.ending!=='stay'||Object.values(old.echoes).some(Boolean))return false
    window.resetSign=()=>{
     retireEvent();eraseWonder();freeCoast()
     pos.set(0,8,0);yaw=tilt=terrainLift=0;speed=16;guide=false
    }
    resetSign()
    if(!findWonder('liner'))return false
    for(let i=0;i<125;i++)encounterFrame(1/60)
    pos.z=wonder.model.root.position.z+120
    updateCamera(1)
    return !journal.echoes.liner
   })
   assert(start)
   await shot('liner')
   assert(await p.evaluate(()=>{
    pos.z=wonder.model.root.position.z+100;encounterFrame(.03)
    if(!journal.echoes.liner||!eventPanel.hidden)return false
    resetSign()
    if(!findWonder('shoalFish'))return false
    pos.z=wonder.model.root.position.z+19
    for(let i=0;i<120;i++){aero.glide=.7;encounterFrame(1/60)}
    updateCamera(1)
    return journal.echoes.shoalFish&&journal.cargo['青鳞']===2
   }))
   await shot('fish')
   assert(await p.evaluate(()=>{
    resetSign()
    const land=impact(V(0,0,-119),null,32)
    arrangeReefs(1)
    if(findWonder('drift'))throw Error('placed inside island')
    shelf.edits.push({x:0,z:-167,n:1,id:0})
    if(clearSeaLane(0,-142,4,0,-31))throw Error('placed over shoal')
    shelf.edits.pop()
    pos.set(0,10,-119);arrangeReefs(1);landOrFly(land)
    for(let i=0;i<350&&!settled();i++){t+=1/60;fly(1/60);afterword()}
    if(!settled()||bowEcho.visible)throw Error('not on quiet perch')
    for(let i=0;i<490;i++){t+=1/60;fly(1/60);afterword()}
    updateCamera(1)
    if(!bowEcho.visible||!journal.echoes.ribbon)throw Error(JSON.stringify([pos,coast.mode,quietSince,t,clearance(pos.x,pos.z)]))
    return true
   }))
   await shot('ribbon')
   assert(await p.evaluate(()=>{
    journal.eventsOn=false;afterword()
    const old=readVoyage(voyageText())
    return !bowEcho.visible&&['liner','shoalFish','ribbon'].every(key=>old.book.echoes[key])&&!findWonder('liner')
   }))
   await p.keyboard.press('m')
   await p.click('#logSwitch');await p.click('#leafSwitch')
   await p.getByRole('button',{name:'红蝴蝶结'}).click()
   await shot('journal')
   assert(await p.evaluate(()=>$('leafTitle').textContent==='红蝴蝶结'&&!$('logTotal').textContent&&!$('leafList').textContent.includes('未拾')&&$('leaves').scrollWidth<=$('leaves').clientWidth+1))
   await p.reload()
   assert(await p.evaluate(()=>['liner','shoalFish','ribbon'].every(key=>journal.echoes[key])))
   assert.deepEqual(errors,[])
   console.log(touch?'Touch OK':'Desktop OK')
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
