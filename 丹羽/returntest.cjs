// Late-game voyage, reuse of all eight legacy plots, limited formal stations, island-specific memories.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const out=path.resolve('测试记录/v400/return')
fs.mkdirSync(out,{recursive:true})
const sample=path.resolve(process.argv[3]||'../../海未平-千石岛试玩进度.json')
const source=fs.existsSync(sample)?fs.readFileSync(sample,'utf8').replace(/^\uFEFF/,''):JSON.stringify({version:2,reefs:[[0,0,1000,53427]],distance:12090,book:{},last:0})
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height,touch] of [[1260,710,false],[812,375,true]]){
  const errors=[],p=await b.newPage({hasTouch:touch,isMobile:touch,viewport:{width,height},offline:true})
  p.setDefaultTimeout(5000);p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(0,180));console.error(errors.at(-1))}})
  await p.addInitScript(raw=>{
   const raf=requestAnimationFrame
   window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
   localStorage.setItem('danyu.reef.1',raw)
  },source)
  const snap=async name=>{
   await p.evaluate(()=>{if(!pack.hidden)studio.draw();realDraw(scene,cam)})
   await p.waitForTimeout(150)
   await p.screenshot({path:path.join(out,name+'-'+width+'.jpg'),quality:91})
  }
  await p.goto(require('node:url').pathToFileURL(path.resolve(touch?'.taptap/h5/index.html':'../海未平.html')).href)
  const setup=await p.evaluate(()=>{
   Math.random=seeded(771);manual=true;play()
   window.realDraw=r.render.bind(r);r.render=()=>{}
   window.assertOK=(b,s)=>{if(!b)throw Error(s)}
   window.spin=n=>{for(let i=0;i<n;i++)frame(last+50)}
   window.dock=(land,n=140)=>{
    if(!pack.hidden)exitPack()
    if(paused)play()
    freeCoast()
    pos.set(land.x,17,land.z+13);yaw=tilt=terrainLift=0;speed=18
    arrangeReefs(1);landOrFly(land);spin(n)
    assertOK(settled()&&coast.reef===land,'landing '+coast.mode)
   }
   window.roam=land=>{
    if(!pack.hidden)exitPack()
    if(paused)play()
    freeCoast();pos.set(land.x,14,land.z+420);speed=12;spin(2)
   }
   const a=isles[0]
   assertOK(a&&a.n>=1000,'late save missing')
   const first=a.n
   journal.stay=null;chooseFriend(null)
   journal.eventsOn=false
   dock(a)
   assertOK(!commitHearth(h=>newResidence(h,0)),'knot')
   a.decor=Array.from({length:8},(_,slot)=>({slot,key:slot===1?'cabinet':slot===2?'nest':'lamp',turn:slot}))
   rebuildLand(a,a.n)
   const b=impact(V(a.x+420,0,a.z-210),null,7)
   const c=impact(V(a.x+810,0,a.z+200),null,4)
   const d=impact(V(a.x-462,0,a.z+78),null,3)
   routes.push([0,1,3,8123],[1,2,1,12378])
   connectPorts(hearth)
   const pos1=findHarbour(a)
   assertOK(!!pos1,'old island full')
   const planned={anchor:pos1,turn:1,style:2,add:7}
   assertOK(!saveStation(a,planned),'build')
   assertOK(a.lots.length===10&&a.decor.length===8,'occupied regular plot')
   assertOK(canPlace(a,0,'lamp',pos1).length>0,'building on top of station')
   const rem=wicks()
   assertOK(!saveStation(a,{...planned,turn:7}),'free edit')
   assertOK(wicks()===rem,'double charge')
   const text=voyageText()
   assertOK(readVoyage(text)?.hearth.stations[0].turn===7,'serialization')
   openBuild();selectPort('lodge')
   return [first,stationRank().limit,wicks(),houseCount(),a.lots.length,!!hearth.stations[0]]
  })
  console.log(width,'late save',setup)
  assert.deepEqual(setup.slice(1),[1,1,1,10,true])
  await snap('late')
  const moved=await p.evaluate(()=>{
   const [a,b,c,d]=isles
   dock(b)
   earnThread(8000)
   assertOK(!commitHearth(h=>newResidence(h,1)),'full station limit prevented move')
   assertOK(houseCount()===1&&legacyStation(0)&&!ropeValue()&&windLane(0,1)===0,'moved cost')
   dock(a)
   assertOK(a.lots.some(l=>l.key==='oldKnot'),'missing old knot')
   const old=hearth.stations[0]
   assertOK(!saveStation(a,old,true)&&wicks()===2&&!houseCount()&&legacyStation(0),'not refunded')
   assertOK(!!saveStation(a,old,true)&&wicks()===2,'duplicate refund')
   routes.push([0,2,1,8300])
   impact(c,c,4)
   dock(c)
   const spec={anchor:findHarbour(c),turn:2,style:1,add:3}
   assertOK(spec.anchor&&!saveStation(c,spec),'station without home')
   assertOK(windLane(0,2)===null&&windLane(1,2)===0,'old home opened new branch')
   dock(a)
   assertOK(saveStation(a,old).includes('名额')&&legacyStation(0),'upgrade must check quota')
   impact(V(b.x,0,b.z),b,2)
   assertOK(!saveStation(a,old),'upgrade former home')
   assertOK(legacyStation(0)&&houseCount()===2&&windLane(0,2)===0,'upgrade did not preserve lanes')
   assertOK(a.lots.some(l=>l.key==='oldKnot'),'upgrade lost faded knot')
   impact(d,d,6)
   dock(d)
   const failure=saveStation(d,{...spec,anchor:findHarbour(d)})
   assertOK(failure.includes('名额')&&wicks()===1,'station quota')
   dock(b);earnThread(8000);dock(d)
   assertOK(!commitHearth(h=>newResidence(h,3)),'second move')
   return [hearth.home,hearth.former,houseCount(),wicks(),ropeValue(),windLane(1,3)]
  })
  assert.deepEqual(moved,[3,[0,1],2,1,0,0])
  const memory=await p.evaluate(()=>{
   const [a,b,c,d]=isles
   journal.eventsOn=true
   roam(a);dock(a,290)
   assertOK(journal.echoes.oldThread&&!bowEcho.visible,'old home story')
   const stage=hearth.life[0].stage
   dock(a);dock(a)
   assertOK(hearth.life[0].stage===stage,'instant hop aged shore')
   roam(a);dock(a,255)
   assertOK(journal.echoes.secondNest&&smallFold.visible&&!bowEcho.visible,'nested story')
   const local=hearth.life[0]
   assertOK(a.lee&&a.reedBed&&local.stage>=2,'no reeds in lee')
   const u=uniforms.lee.value.find(u=>u.island===a)
   assertOK(u?.w>.65&&a.lee.r>0,'calm water')
   journal.bonds.swift=journal.bonds.gull=journal.bonds.fisher=true
   assertOK(assignWork('swift'),'assign swift')
   const tally=()=>Object.values(journal.cargo).reduce((s,v)=>s+v,0)
   const old=tally()
   journal.stay.age=23995
   keepWatch(.015);keepWatch(.02)
   assertOK(tally()===old+1&&swiftGift.visible,'swift gift')
   chooseFriend('swift');keepWatch(.01)
   assertOK(!journal.stay&&!worker.visible&&!swiftGift.visible&&tally()===old+1,'double gift')
   assignWork('gull')
   chooseFriend('fisher')
   keepWatch(.02)
   assertOK(worker.visible&&journal.stay.kind==='gull'&&journal.friend==='fisher','wrong bird')
   assignWork('gull')
   journal.eventsOn=true
   freeCoast();pos.set(a.x,4,a.z+228);arrangeReefs(0)
   aero.glide=1;animateCompanion(.04)
   for(let k=0;k<15;k++)wakingShore(.05)
   assertOK(fisherWake.visible&&fisherWake.children.some(f=>f.visible),'no fish')
   journal.eventsOn=false;wakingShore(2)
   assertOK(!fisherWake.visible,'fish after disable')
   return [local.mem,journal.echoes.oldThread,journal.echoes.secondNest,local.stage]
  })
  console.log('memories',memory)
  assert.deepEqual(memory.slice(0,3),[3,true,true])
  const finds=await p.evaluate(()=>{
   const [a,b,c,d]=isles
   dock(d)
   journal.eventsOn=true;hearth.miles=hearth.gifts=0
   for(const k of ['geese','glass','ticket','shoalFish']){
    const event={kind:k}
    rememberWonder(event);rememberWonder(event)
   }
   assertOK(ropeValue()===4000&&journal.found.ticket===1&&journal.echoes.ticket&&hearth.keeps.length===4,'gift cap')
   assertOK(wearDress('argent')&&wearDress('pinion'),'unlocked pieces')
   assertOK(heroSuit.trims.pinion.node.visible,'missing pinion')
   dock(a);openBuild();selectPort('display');packState.key='ticket';drawPack()
   $('applyRow').firstChild.click()
   assertOK(hearth.displays[0]==='ticket','display a')
   dock(c);openBuild();selectPort('display');packState.key='geese';drawPack()
   $('applyRow').firstChild.click()
   return [hearth.displays[0],hearth.displays[2],!!readVoyage(voyageText()),journal.dress.slots.trail]
  })
  assert.deepEqual(finds,['ticket','geese',true,'argent'])
  await snap('display')
  await p.evaluate(()=>{selectTab('trims');packState.key='pinion';drawPack()})
  await snap('pinion')
  await p.evaluate(()=>{
   exitPack();roam(isles[2]);dock(isles[2])
   const c=isles[2]
   for(let i=0;i<3;i++){roam(c);dock(c)}
   assertOK(!!c.wildNest&&c.lots.some(l=>l.key==='lodge'),'natural nest')
   const p=c.lots.find(l=>l.key==='lodge')
   assertOK(metersTo(c.wildNest,p)>p.r+c.wildNest.r,'nest protrudes')
   const before=JSON.stringify(hearth),prior=localStorage.getItem(saveKey)
   localStorage.setItem(saveKey,prior+' ')
   const error=saveStation(c,hearth.stations[2],true)
   assertOK(error&&JSON.stringify(hearth)===before&&!maySave,'stale window changed world')
   localStorage.setItem(saveKey,prior)
  })
  await p.reload()
  const again=await p.evaluate(()=>{
   manual=true;play();frame(last+16)
   return [hearth.former,hearth.home,hearth.displays[0],hearth.displays[2],journal.dress.slots.back,journal.dress.slots.trail,hearth.life[2].stage,journal.echoes.oldThread,journal.echoes.secondNest,maySave]
  })
  assert.deepEqual(again,[[0,1],3,'ticket','geese','pinion','argent',3,true,true,true])
  assert.equal(await p.evaluate(()=>localStorage.getItem(legacyKey)),source)
  assert.deepEqual(errors,[])
  console.log(width,'upgrade, ecology, work, keepsakes, outfit, stale-window rollback OK')
  await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
