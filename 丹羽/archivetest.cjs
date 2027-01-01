const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const url=require('url').pathToFileURL(require('path').resolve('精卫填海-丹羽.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const ctx=await b.newContext({viewport:{width:1000,height:640}})
  const p=await ctx.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(8000)
  await p.goto(url)
  const open=()=>p.evaluate(()=>{manual=true;play();openMap()})
  const read=()=>p.evaluate(()=>[count,isles.length,goal?.n,paused])
  const upload=data=>p.locator('#fileSea').setInputFiles({name:'丹羽.json',mimeType:'application/json',buffer:Buffer.from(data)})
  await p.evaluate(()=>{manual=true;play();for(let i=0;i<6;i++)impact(V(3,0,-71));impact(V(21,0,90));openMap()})
  const downloaded=p.waitForEvent('download')
  await p.click('#exportSea')
  const raw=fs.readFileSync(await (await downloaded).path(),'utf8')
  const backup=JSON.parse(raw)
  assert.equal(backup.reefs.length,2)
  assert.equal(backup.reefs[0][2],6)
  for(const data of ['{',JSON.stringify({...backup,reefs:[[0,1,99999999999999,1]]}),JSON.stringify({...backup,reefs:[[1,2,1,3],[1,2,5,4]]})]){
   await upload(data)
   await p.waitForFunction(()=>$('archiveState').textContent.includes('无法读取'))
   assert.deepEqual(await read(),[7,2,1,true])
  }
  // An edited voyage must never retain marks for a deleted island.
  assert.equal(await p.evaluate(v=>readVoyage(JSON.stringify({...v,last:0,reefs:[[56,23,12,14]]})),backup),null)
  const changed=JSON.stringify({...backup,last:0,reefs:[[56,23,12,14]],ocean:{...backup.ocean,marks:[],spits:[]}})
  await upload(changed);await p.click('#cancelSea')
  assert.deepEqual(await read(),[7,2,1,true])
  const apply=async()=>{await Promise.all([p.waitForEvent('load'),p.click('#applySea')]);await open()}
  await upload(changed);await apply()
  assert.deepEqual(await read(),[12,1,12,true])
  await p.click('#undoSea');await apply()
  assert.deepEqual(await read(),[7,2,1,true])
  await p.evaluate(()=>{localStorage.setItem(saveKey,'newer-window');saveSea()})
  assert(await p.evaluate(()=>!maySave&&localStorage.getItem(saveKey)==='newer-window'))
  assert.deepEqual(errors,[])
  console.log('archive download, validation, cancel, import, undo and multi-window guard OK')
 }finally{await b.close()}
})()
