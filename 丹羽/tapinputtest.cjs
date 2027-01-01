// Exercise the same build with and without the H5 host flag. No account or network.
// node tapinputtest.cjs msedge [path to standalone HTML]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const html=fs.readFileSync(process.argv[3]||path.resolve(__dirname,'../海未平.html'),'utf8')
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 const errors=[]
 async function load(mode,h5=true,touch=false){
  const p=await browser.newPage({offline:true,viewport:{width:812,height:375},hasTouch:touch,isMobile:touch})
  p.on('pageerror',err=>errors.push(err.message))
  p.setDefaultTimeout(6500)
  await p.addInitScript(({mode,touch})=>{
   if(touch)window.requestAnimationFrame=()=>0
   HTMLCanvasElement.prototype.requestPointerLock={
    denied(){return Promise.reject(new Error('sandboxed iframe'))},
    silent(){},
    legacy(){setTimeout(()=>document.dispatchEvent(new Event('pointerlockerror')),20)}
   }[mode]
  },{mode,touch})
  await p.route('https://game.invalid/',route=>route.fulfill({contentType:'text/html',body:h5?html.replace('<html ','<html data-taptap '):html}))
  await p.goto('https://game.invalid/')
  return p
 }
 try{
  const offline=await load('denied',false)
  await offline.click('#start')
  await offline.waitForFunction(()=>paused&&previewBlocked&&!manual&&!fallback.hidden)
  await offline.close()
  const p=await load('denied')
  await p.click('#start')
  await p.waitForFunction(()=>flying&&!pending&&manual&&!paused)
  await p.mouse.move(125,165)
  await p.mouse.move(213,145)
  await p.waitForFunction(()=>yaw<-.1&&tilt>.02)
  const course=await p.evaluate(()=>yaw)
  await p.mouse.down()
  await p.mouse.move(270,170)
  await p.waitForFunction(()=>lens.held&&Math.abs(az)>.15)
  await p.mouse.up()
  assert.equal(await p.evaluate(()=>yaw),course)
  await p.mouse.click(180,180,{button:'right'})
  await p.waitForFunction(()=>paused&&!fallback.hidden&&start.hidden)
  await p.click('#fallback')
  await p.keyboard.press('Space')
  assert(await p.evaluate(()=>!paused&&!pending&&manual&&(falls.length||count)))
  await p.close()
  for(const mode of ['missing','silent','legacy']){
   const q=await load(mode)
   if(mode==='legacy'){
    await q.click('#beginStory')
    await q.waitForFunction(()=>opening.active&&manual&&!opening.paused)
    await q.click('#skipStory')
   }else await q.click('#start')
   await q.waitForFunction(()=>flying&&manual&&!pending&&!paused)
   await q.close()
  }
  const phone=await load('denied',true,true)
  await phone.tap('#start')
  await phone.evaluate(()=>{
   journal.charges=5
   drop();frame(last+16)
   $('guideBtn').hidden=false
  })
  for(const [width,height] of [[480,320],[568,320],[600,340],[601,350],[640,360],[740,360],[812,375],[844,490],[932,430]]){
   await phone.setViewportSize({width,height})
   const result=await phone.evaluate(()=>{
    const controls=[...document.querySelectorAll('nav button,#flightStick,#touch button,#currentCharge')].filter(el=>el.offsetHeight)
    const overlaps=[]
    for(const [i,a] of controls.entries()){
     const x=a.getBoundingClientRect()
     if(x.left<0||x.top<0||x.bottom>innerHeight||x.right>innerWidth)overlaps.push(a.id)
     for(const b of controls.slice(i+1)){
      const y=b.getBoundingClientRect()
      if(x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top)overlaps.push([a.id,b.id])
     }
    }
    return {touch:controls.filter(b=>b.parentElement===$('touch')).map(b=>b.id).sort(),overlaps,charging:$('chargeBtn').offsetHeight>=40}
   })
   // The cast is still airborne. Preselect landing or orbit, but no shore
   // exists yet for a scatter, and empty hands cannot make another cast.
   // The gliding finger keeps its own target when the shore actions appear.
   const touch=['drop','touchBank','touchSpeed','touchBrake','touchSail','landButton','orbitButton'].sort()
   assert.deepEqual(result,{touch,overlaps:[],charging:false},width+'×'+height)
  }
  await phone.close()
  assert.deepEqual(errors,[])
  console.log('PASS H5 lock fallback, cursor steering, look, pause, throw, film skip, landscape controls and offline behavior')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
