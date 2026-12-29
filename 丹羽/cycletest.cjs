// Use an offline, isolated browser. Check old preferences, time persistence,
// both entry points, a locked mouse and the full navigation bar on phones.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../海未平.html')).href
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const touch of [false,true]){
   const p=await b.newPage({offline:true,isMobile:touch,hasTouch:touch,viewport:{width:touch?390:1280,height:touch?844:720}})
   const errors=[],click=selector=>touch?p.tap(selector):p.click(selector)
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(8000)
   await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
   await p.goto(url)
   const mode=()=>p.evaluate(()=>skyMode)
   assert.equal(await mode(),4)
   await p.evaluate(()=>{
    const prev=JSON.parse(voyageText())
    prev.timeOfDay=540
    localStorage.setItem(saveKey,JSON.stringify(prev))
    localStorage.setItem('danyu.sky.1','1')
   })
   await p.reload()
   assert(await p.evaluate(()=>skyMode===4&&almanac===540&&uniforms.air.value.x>.99&&$('skyPeriod').textContent==='深夜'))
   await click('#skyDial')
   assert(await p.isDisabled('#dawn'))
   assert.equal(await p.locator('#season [aria-pressed=true]').getAttribute('data-sky'),'4')
   await click('[data-sky="1"]')
   assert.equal(await mode(),1)
   await click('#settings')
   await click('#skyOptions')
   assert(await p.isVisible('#season'))
   await p.keyboard.press('Escape')
   assert(await p.isHidden('#season')&&await p.isVisible('#options'))
   await click('#skyOptions');await click('[data-sky="4"]');await click('#done')
   await click('#start')
   await p.waitForFunction(()=>flying&&!paused&&!pending,null,{polling:16})
   assert.equal(await p.evaluate(()=>locked),!touch)
   assert(await p.isVisible('#skyDial'))
   await p.evaluate(()=>{frame(last+60);impact(V(0,0,-20),null,27);arrangeReefs(3);frame(last+60)})
   assert(await p.evaluate(()=>almanac>540&&$('season').hidden))
   await p.keyboard.press('j')
   assert.equal(await mode(),1)
   await p.keyboard.press('b')
   assert.equal(await mode(),2)
   const frozen=await p.evaluate(()=>{const old=almanac;climateStep(.07);return old===almanac})
   assert(frozen)
   if(touch){
    for(const [width,height] of [[320,568],[360,640],[390,844],[667,375],[844,390]]){
     await p.setViewportSize({width,height})
     await click('#skyDial')
     const conflicts=await p.evaluate(()=>Array.from(document.querySelectorAll('nav button,#season button')).filter(v=>{
      const r=v.getBoundingClientRect()
      return r.width>0&&(r.left<0||r.right>innerWidth+1||r.bottom>innerHeight+1||!v.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))
     }).map(b=>b.id||b.textContent))
     assert.deepEqual(conflicts,[],width+'px')
     await click('[data-sky="2"]')
    }
   }
   await p.keyboard.press('p')
   await p.waitForFunction(()=>paused&&!locked,null,{polling:16})
   await click('#skyDial');await click('[data-sky="4"]')
   assert(await p.evaluate(()=>{const old=almanac;climateStep(.08);return skyMode===4&&paused&&almanac===old}))
   await click('#skyDial');await click('[data-sky="0"]')
   await click('#start');await p.waitForFunction(()=>!paused&&!pending,null,{polling:16})
   assert.equal(await mode(),0)
   await p.reload()
   assert.equal(await mode(),4)
   assert.deepEqual(errors,[])
   console.log(touch?'Touch':'Mouse','sky picker, time, pause and reload OK')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
