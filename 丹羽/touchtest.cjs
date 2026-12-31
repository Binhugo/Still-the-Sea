const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url=require('url').pathToFileURL(path.resolve('../海未平.html')).href
const out=process.argv[2]||'测试记录/v18/touch'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(8000)
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url);await p.evaluate(()=>frame(last+10))
  const shot=async name=>{await p.evaluate(()=>frame(last+15));await p.waitForTimeout(200);await p.screenshot({path:path.join(out,name+'.jpg'),quality:92})}
  const tap=selector=>p.locator(selector).tap()
  await shot('title')
  await tap('#start')
  assert(await p.evaluate(()=>isTouch()&&flying&&!pending&&!paused))
  assert.equal(await p.locator('#buildBtn').isVisible(),false)
  await shot('controls')
  await tap('#touchBank');await tap('#touchRange')
  assert(await p.evaluate(()=>shelf.mode&&shelf.range===25))
  await shot('pave')
  await tap('#touchBank')
  assert(await p.evaluate(()=>!shelf.mode))
  await tap('#touchSail')
  assert(await p.evaluate(()=>!keys.ShiftRight))
  await tap('#touchSpeed')
  assert(await p.evaluate(()=>speed===16&&!throttle.held))
  await tap('#drop');await shot('flying')
  await tap('#orbitButton')
  await p.evaluate(()=>{
   window.advance=n=>{
    for(let i=0;i<n;i++){t+=1/60;fly(1/60);updateCamera(1/60)}
   }
   advance(248)
   journal.charges=2
  })
  await shot('orbit')
  await tap('#chargeBtn')
  await p.evaluate(()=>advance(133))
  assert(await p.evaluate(()=>count===11&&coast.mode==='circle'&&journal.charges===1))
  await tap('#landButton')
  await p.evaluate(()=>advance(350))
  await shot('rest')
  assert(await p.evaluate(()=>settled()&&coast.boost===3))
  assert.equal(await p.locator('#drop').textContent(),'跳跃')
  await tap('#drop');await p.evaluate(()=>advance(15))
  assert(await p.evaluate(()=>stride.jump&&pos.y-groundSurface(pos.x,pos.z)>1.3&&falls.length===0))
  await p.evaluate(()=>advance(48))
  assert(await p.evaluate(()=>settled()&&!stride.jump&&count===11))
  await tap('#buildBtn');await shot('build')
  assert(await p.evaluate(()=>pack.dataset.page==='build'&&!$('tabs').hidden&&$('tabs').querySelectorAll('[data-port]').length===4&&!$('tabs').querySelector('[data-tab]')&&$('packHeading').textContent==='营造'))
  await tap('#applyRow .trade')
  await tap('#packReturn')
  assert(await p.evaluate(()=>settled()&&!paused&&hasPlace(coast.reef,'vane')))
  await tap('#packBtn')
  assert(await p.evaluate(()=>pack.dataset.page==='tools'&&!$('tabs').hidden&&!$('tabs').querySelector('[data-tab=build]')))
  await tap('[data-tab=colors]');await tap('[data-pick=frost]');await tap('#applyRow .trade')
  await tap('#packReturn')
  await tap('#buildBtn')
  await tap('#packClose')
  assert(await p.evaluate(()=>!paused&&settled()&&pack.hidden))
  await tap('#packBtn')
  assert(await p.evaluate(()=>pack.dataset.page==='colors'&&$('packHeading').textContent==='行囊'))
  await tap('#packReturn')
  await tap('#orbitButton')
  await p.evaluate(()=>advance(132))
  for(const [w,h] of [[390,844],[844,390],[360,640],[667,375]]){
   await p.setViewportSize({width:w,height:h})
   await p.waitForTimeout(130)
   const conflicts=await p.evaluate(()=>{
    frame(last+16)
    const buttons=[...document.querySelectorAll('nav button,#touch button,#chargeBtn')].filter(b=>b.getBoundingClientRect().width)
    return buttons.filter(b=>{
     const d=b.getBoundingClientRect()
     if(d.left<-.1||d.right>innerWidth+1||d.bottom>innerHeight+.1)return true
     return !b.contains(document.elementFromPoint(d.left+d.width/2,d.top+d.height/2))
    }).map(v=>v.id)
   })
   await shot('view'+w)
   console.log(w,h,conflicts);assert.deepEqual(conflicts,[])
  }
  assert.deepEqual(errors,[])
  console.log('Touch: speed, throws, glide, land, build, appearance and four screen sizes OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
