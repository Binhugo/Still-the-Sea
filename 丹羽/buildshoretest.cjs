// node buildshoretest.cjs msedge — one isolated profile per input type.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const file=require('node:url').pathToFileURL(path.resolve(__dirname,'../海未平.html')).href
const out=path.join(__dirname,'测试记录/v360/build')
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const [name,width,height,touch] of [['desktop',1280,740,false],['touch',844,390,true],['small',640,360,true]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(6000)
   await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
   await page.goto(file)
   const use=s=>touch?page.tap(s):page.click(s)
   const shot=id=>page.screenshot({path:path.join(out,name+'-'+id+'.jpg'),quality:90})
   const before=await page.evaluate(()=>{
    manual=true;play();frame(last+15);journal.eventsOn=false;Math.random=seeded(8731)
    if(!isTouch())document.body.classList.add('locked')
    const reef=impact(V(0,0,0),null,75)
    pos.set(0,16,0);arrangeReefs(6);landOrFly(reef)
    for(let i=0;i<280;i++){t+=1/60;fly(1/60);updateCamera(1/60)}
    gainShells(300);frame(last+16)
    if(!settled())throw Error('failed to settle')
    return journal.shells
   })
   if(touch)await use('#buildBtn')
   else await page.keyboard.press('i')
   await use('[data-pick=mill]');await use('#applyRow .trade')
   await use('[data-slot="4"]');await use('[data-pick=dew]')
   await use('.suggestLot')
   assert(await page.evaluate(()=>!!yard.anchor&&document.querySelector('.wheelGap')?.textContent.includes('每六秒')))
   await shot('site')
   await use('#applyRow .trade')
   assert.equal(await page.evaluate(()=>journal.shells),before-54)
   await use('.showPiece');await shot('piece')
   await use('#packReturn')
   const data=await page.evaluate(()=>{
    const land=coast.reef
    const state=voyageText(),lots=land.lots
    if(!readVoyage(state)||!readVoyage(JSON.stringify({...JSON.parse(state),places:{0:[0,65,130,195,260,325,518,583]}})))throw Error('invalid save')
    const dewdrop=lots.find(l=>l.key==='dew')
    if(!dewdrop||dewdrop.joints.length!==1)throw Error('dew')
    if(safeFoot(dewdrop.x,dewdrop.z)||!canPlace(land,2,'lamp',dewdrop.anchor))throw Error('occupied')
    const rate=ground=>{storeStones(0);low=0;resupply(.1,ground,false);return low}
    const ratio=rate(land)/rate({})
    const prior=journal.mills
    for(let i=0;i<420;i++){
     t+=1/60;fly(1/60);animatePlaces(1/60)
     if(i===340&&journal.mills!==prior)throw Error('mill early')
    }
    const gain=journal.mills-prior
    const saved=packPlaces(isles)
    saveSea()
    return {ratio,gain,saved,span:metersTo(...lots),interval:wheelSeconds(lots)}
   })
   console.log(name,data)
   assert(Math.abs(data.ratio-1.5)<1e-6&&data.gain===2&&data.span<=8&&data.interval===6)
   await page.reload()
   assert.deepEqual(await page.evaluate(()=>{manual=true;play();return packPlaces(isles)}),data.saved)
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
