// Tap SDK contract test only. Isolated file origins with an in-memory cloud and no network.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve('.taptap/h5/index.html')).href
const edition=fs.readFileSync('src/page.html','utf8').match(/application-version" content="([^"]+)"/)[1]
const out=path.resolve('测试记录','v'+edition.split('-')[0].replaceAll('.',''),'cloud')
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const a=await b.newPage({offline:true})
 await a.addInitScript(()=>window.requestAnimationFrame=()=>0)
 await a.goto(url)
 const fixture=await a.evaluate(()=>{
  manual=true;play()
  impact(V(200,0,0),null,1000);impact(V(-400,0,-150),null,20)
  journal.bonds.gull=true;journal.rests=4;journal.stamps.build=true
  isles[0].name='青岬';isles[1].name='松屿'
  hearth.home=0;hearth.miles=4420
  // Same total and same last mark. Only a comparison of the actual locations
  // distinguishes these two opposite edits.
  pave(V(211,0,-7),1);pave(V(194,0,-16),1)
  const local=voyageText()
  const herd={...ocean.herd,level:1,met:2,family:1,notch:1,water:[-1,1,0],place:[-1370,2423,.4,8],seen:3,offshore:73}
  const seen=JSON.parse(local)
  seen.ocean.herd=herd
  const herdHere=JSON.stringify(seen)
  seen.ocean.herd={...herd,level:0,met:1,seen:1,place:[-3012,345,.7,2],water:[-1,0,2],offshore:211}
  const herdThere=JSON.stringify(seen)
  const one=ocean.marks.find(m=>m[1]===211)
  one[1]=198
  shelf.edits.find(m=>m.x===211).x=198
  hearth.home=1
  return {local,remote:voyageText(),herdHere,herdThere}
 })
 await a.close()
 const errors=[]
 for(const mode of ['keep','restore','legacy','prior','v5','v4','newer','quota','offline','recover','family']){
  const p=await b.newPage({offline:true,hasTouch:true,isMobile:true,viewport:{width:740,height:332}})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  await p.addInitScript(({local,remote,mode})=>{
   const raf=requestAnimationFrame
   window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
   const key='danyu.reef.7'
   if(!localStorage.getItem(key))localStorage.setItem(key,local)
   if(mode==='legacy')localStorage.setItem('danyu.reef.1',local)
   if(mode==='quota'){
    const write=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
     if(k.endsWith('.previous'))throw Error('no room')
     write.call(this,k,v)
    }
   }
   const state=window.fake={lost:['offline','recover'].includes(mode),remote,updates:[],sent:[],calls:0,copied:false,revision:'file-b'}
   const object=()=>({uuid:'voyage',name:({legacy:'still_the_sea',prior:'still_the_sea_v6',v5:'still_the_sea_v5',v4:'still_the_sea_v4'})[mode]||'still_the_sea_v7',fileId:state.revision})
   function write(args,name){
    state.updates.push([name,args.archiveMetaData.name,args.archiveUUID])
    state.remote=state.raw
    state.revision='file-c'
    args.success(object())
   }
   window.tap={
    env:{USER_DATA_PATH:'fake://temp'},
    createAchievementManager:()=>({unlockAchievement({achievementId}){state.sent.push(achievementId)}}),
    getFileSystemManager:()=>({
     writeFile({success,data}){state.raw=data;success({})},
     readFile({success}){success({data:state.remote})}
    }),
    getCloudSaveManager:()=>({
     getArchiveList({success,fail}){state.calls++;if(state.lost)return fail(Error('offline'));success({saves:[object()]})},
     getArchiveData({success}){success({filePath:'test'})},
     updateArchive(args){write(args,'update')},
     createArchive(args){write(args,'create')}
    })
   }
  },{...fixture,...(mode==='family'?{local:fixture.herdHere,remote:fixture.herdThere}:{}),mode})
  await p.goto(url)
  const data=()=>p.evaluate(()=>({hearth:JSON.parse(localStorage.getItem(saveKey)).hearth.home,prev:previousSea()?.hearth.home,updates:fake.updates,sent:new Set(fake.sent).size,cloud:JSON.parse(fake.remote).hearth.home}))
  if(mode==='recover'){
   assert.match(await p.textContent('#seaServices'),/本机/)
   await p.evaluate(()=>{
    manual=true;play()
    journal.shells+=17;saveSea()
    fake.lost=false;window.dispatchEvent(new Event('online'))
   })
   await p.waitForFunction(()=>$('seaServices').textContent.includes('已暂停同步'))
   assert.equal((await data()).updates.length,0)
   assert.equal(await p.evaluate(()=>JSON.parse(lastWritten).book.shells),JSON.parse(fixture.local).book.shells+17)
   await p.evaluate(()=>$('seaServices').querySelector('button').click())
   await p.tap('#seaCompare button:nth-of-type(2)')
   assert.equal(await p.evaluate(()=>JSON.parse(fake.remote).book.shells),JSON.parse(fixture.local).book.shells+17)
   assert.equal((await data()).prev,1)
  }else if(mode==='family'){
   await p.waitForSelector('#titleCloud:not([hidden])')
   await p.evaluate(()=>$('titleCloud').click())
   const text=await p.textContent('#seaCompare')
   assert(text.includes('同游 -1370,2423')&&text.includes('同游 -3012,345')&&text.includes('幼鲸领游'),text)
   await p.screenshot({path:path.join(out,'waterway.jpg'),quality:93})
   await Promise.all([p.waitForEvent('load'),p.tap('#seaCompare button:first-of-type')])
   assert.deepEqual(await p.evaluate(()=>[saved.ocean.herd.seen,previousSea().ocean.herd.seen]),[1,3])
   assert.equal((await data()).updates.length,0)
  }else if(mode==='offline'){
   assert.equal((await data()).hearth,0)
   assert.equal((await data()).updates.length,0)
   assert.match(await p.textContent('#seaServices'),/本机/)
  }else{
   await p.waitForSelector('#titleCloud:not([hidden])')
   assert.equal((await data()).sent,5)
   assert.equal((await data()).updates.length,0)
   await p.evaluate(()=>$('titleCloud').click())
   const copy=await p.textContent('#seaCompare')
   assert.match(copy,/青岬/);assert.match(copy,/松屿/)
   assert(copy.includes('211,-7')&&copy.includes('198,-7'),copy)
   assert(await p.evaluate(()=>document.querySelector('#seaCompare').scrollWidth<=document.querySelector('#seaCompare').clientWidth+1))
   if(mode==='keep'){
    await p.screenshot({path:path.join(out,'compare.jpg'),quality:93})
    await p.tap('#seaCompare button:nth-of-type(3)')
    assert.deepEqual((await data()).updates,[])
    await p.evaluate(()=>$('titleCloud').click())
   }
   if(mode==='newer')await p.evaluate(()=>{fake.revision='different-file'})
   if(mode==='restore'){
    await Promise.all([p.waitForEvent('load'),p.tap('#seaCompare button:first-of-type')])
    assert.deepEqual(await data(),{hearth:1,prev:0,updates:[],sent:5,cloud:1})
   }else{
    await p.tap('#seaCompare button:nth-of-type(2)')
    const res=await data()
    assert.equal(res.hearth,0)
    if(mode==='newer'||mode==='quota'){
     assert.deepEqual(res.updates,[])
     assert.equal(res.cloud,1)
     assert(await p.isVisible(mode==='quota'?'#seaCompare':'#titleCloud'))
    }else{
     assert.equal(res.prev,1)
     assert.equal(res.cloud,0)
     assert.deepEqual(res.updates.map(row=>row.slice(0,2)),[[['legacy','prior','v5','v4'].includes(mode)?'create':'update','still_the_sea_v7']])
     if(mode==='legacy')assert.equal(await p.evaluate(()=>localStorage.getItem(legacyKey)),fixture.local)
    }
   }
  }
  console.log('Simulated cloud',mode,'OK')
  await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
