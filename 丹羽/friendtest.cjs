const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(path.resolve(__dirname,'../海未平.html')).href
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  for(const mobile of [false,true]){
   const page=await b.newPage({offline:true,hasTouch:mobile,viewport:mobile?{width:844,height:390}:{width:1260,height:740}})
   const errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,150))})
   await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
   await page.goto(url)
   page.setDefaultTimeout(6500)
   const click=selector=>mobile?page.tap(selector):page.click(selector)
   const shot=async name=>{
    await page.waitForTimeout(100)
    await page.screenshot({path:'测试记录/v360/friends/'+name+(mobile?'-phone':'-pc')+'.jpg',quality:90})
   }
   await page.evaluate(()=>{gainShells(66);openPack('friends')})
   await click('[data-pick=fisher]')
   await shot('fisher')
   await click('#applyRow .trade')
   await click('[data-tab=trims]')
   for(const id of ['skiff','ribbon','foam']){
    await click('[data-pick='+id+']')
    await click('#applyRow .trade')
   }
   await click('.flipModel')
   await shot('back')
   assert(await page.evaluate(()=>!journal.shells&&journal.friend==='fisher'&&heroSuit.trims.skiff.node.visible&&studio.yaw===0))
   await page.reload()
   await page.evaluate(()=>{
    if(journal.friend!=='fisher'||journal.dress.slots.trail!=='foam'||!heroSuit.trims.skiff.node.visible)throw Error('restore')
    manual=true;play();document.body.classList.add('locked');frame(last+17)
    journal.eventsOn=false;pos.y=37;speed=36;storeStones(0);low=0
   })
   if(mobile){
    const box=await page.locator('#touchSail').boundingBox()
    const c=await page.context().newCDPSession(page)
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
   }else await page.keyboard.down('Shift')
   assert.deepEqual(await page.evaluate(()=>{
    for(let i=0;i<95;i++){t+=1/60;fly(1/60)}
    const before=carryCount()
    for(let i=0;i<2;i++){t+=1/60;fly(1/60)}
    frame(last+17)
    return [before,carryCount()]
   }),[0,1])
   await shot('flying')
   const report=await page.evaluate(()=>{
    stopInput();r.render=()=>{};Math.random=seeded(812)
    if(journal.friend!=='fisher')throw Error('partner')
    storeStones(0);low=0
    resupply(.82,{decor:[{key:'dew'}]},false)
    if(carryCount()!==1)throw Error('dew')
    const step=1/(isTouch()?30:60),sample=V(),points=[]
    let gap=Infinity,high=Infinity,range=Infinity,frames=0,angle=0
    const observe=()=>{
     points.length=0
     for(const root of [flock,heroSuit.trims[journal.dress.slots.tail].node])root.traverseVisible(o=>{
      if(!o.isMesh)return
      const p=o.geometry.attributes.position,unique=new Map()
      for(let i=0;i<p.count;i++)unique.set(sample.fromBufferAttribute(p,i).toArray().join(','),i)
      points.push({o,p,idx:[...unique.values()],mate:root===flock})
     })
    }
    const run=seconds=>{
     for(let j=0;j<seconds/step;j++){
      const prior=follow.angle
      frame(last+step*1000)
      if(!j)observe()
      else angle=max(angle,Math.abs(wrapAngle(follow.angle-prior))/step)
      frames++
      flock.updateMatrixWorld(true);rig.updateMatrixWorld(true)
      range=min(range,metersTo(flock.position,pos))
      for(const {o,p,idx,mate} of points)for(const i of idx){
       sample.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
       const {x,y,z}=sample
       gap=min(gap,y-max(swell(x,z),groundSurface(x,z)))
       if(mate)for(const reef of nearReefs)for(const o of reef.obstacles){
        if(Math.hypot(x-reef.x-o.x,z-reef.z-o.z)<o.r)high=min(high,y-o.h)
       }
      }
     }
    }
    startRoll();keys.KeyA=true;run(1.3);yaw+=PI;run(1)
    pos.y=1.55;changeSky(4,true);almanac=165;keys.KeyW=true;run(3)
    keys={};journal.shells=150;chooseFriend('gull');journal.records.sail=1;wearDress('pennant')
    const reef=impact(V(0,0,0),null,330)
    reef.decor=['tower','lamp','plum','dew','pier','nest','deck','cabinet'].map((key,slot)=>({key,slot,turn:slot}))
    rebuildLand(reef,reef.n);pos.set(0,1.55,80);yaw=tilt=bank=0;arrangeReefs(3)
    run(2.1);landOrFly(reef);run(4)
    if(!settled()||assignWork('fisher'))throw Error('landing or station')
    keys.KeyW=true;run(1);keys={};jumpFromGround();run(1)
    landOrFly();run(2)
    return {frames,gap,range,high,angle}
   })
   console.log(mobile?'phone':'desktop',report)
   assert(report.gap>0&&report.range>=6.449&&report.high>0&&report.angle<3.51)
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
