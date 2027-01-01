// In temporary, offline profiles, make one save using each old standalone
// and let the current game load, save and reopen it. No user profiles or network.
const path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const directory=path.resolve(__dirname,'测试记录','兼容')
fs.mkdirSync(directory,{recursive:true})
const git=(...args)=>require('node:child_process').execFileSync('git',args,{cwd:root,maxBuffer:6000000,windowsHide:true})
const url=file=>require('node:url').pathToFileURL(path.resolve(file)).href
const refs=git('for-each-ref','--format=%(refname)','refs/tags','refs/remotes/origin/versions','refs/heads/versions').toString().trim().split(/\s+/)
function retains(actual,expected,tag){
 if(expected&&typeof expected==='object'&&!Array.isArray(expected)){
  for(const [key,value] of Object.entries(expected))retains(actual?.[key],value,tag+'.'+key)
 }else assert.deepEqual(actual,expected,tag)
}
const versions=['1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0','1.6.0','1.7.0','1.8.0','1.8.1','1.9.0','2.0.0','2.1.0','2.2.0','2.3.0','2.4.0','2.5.0','2.6.0','3.0.0','3.0.1','3.1.0','3.2.0','3.3.0','3.3.1','3.3.2','3.3.3','3.5.0-test.6','3.6.0-test.1','4.0.0-test.1','5.0.0-test.1','6.0.0-test.1','7.0.0-test.1']
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(const version of versions){
  const tag='v'+version
  const ref=refs.find(v=>v.endsWith('/'+tag))
  assert(ref,'Missing '+tag+'. Fetch the versions/* branches in a full checkout.')
  const temp=path.join(directory,tag+'.html')
  fs.writeFileSync(temp,git('show',ref+':丹羽/精卫填海-丹羽.html'))
  const p=await b.newPage({offline:true}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(tag,e.message.slice(0,160))})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(url(temp))
  await p.evaluate(()=>{manual=true;play();frame(last+20)})
  await p.keyboard.press('Space')
  const old=await p.evaluate(()=>{
   for(let i=0;i<100;i++){t+=1/60;fly(1/60)}
   if(typeof journal==='object'){
    journal.shells=143;journal.levels.hammer=1;journal.tool='hammer'
    journal.bonds.gull=true;journal.friend='gull'
    const target=isles[0]
    impact(V(target.x+1,0,target.z+1),target,54)
    if(typeof packPlaces==='function'){
     const lamp={key:'lamp',slot:3,turn:7}
     if(typeof plantAnchor==='function')lamp.anchor=[.44,-.14,1.2]
     target.decor=[lamp]
    }
    if(typeof chartNames==='function')target.name='如初'
    if(typeof pave==='function')pave(V(target.x+11,0,target.z+10),3)
    if(typeof collectLeaves==='function')journal.memories.shoe=true
   }
   saveSea()
   return localStorage.getItem(saveKey)
  })
  const source=JSON.parse(old)
  assert(source.reefs.length>0,tag)
  await p.goto(url(path.join(root,'海未平.html')))
  const original=await p.evaluate(([raw,v])=>{
   maySave=false;localStorage.removeItem(saveKey)
   const key=v>=4?'danyu.reef.'+(v===4?3:v):legacyKey
   localStorage.setItem(key,raw)
   return key
  },[old,parseInt(version)])
  await p.reload()
  const read=()=>p.evaluate(()=>{
   if(!saved)throw Error('Could not restore old save')
   manual=true;play()
   const data=JSON.parse(voyageText())
   saveSea()
   return {data,maySave}
  })
  const first=await read()
  // 7.1 continues writing the same 7.x slot; older slots must stay byte identical.
  if(await p.evaluate(key=>key!==saveKey,original)){
   assert.equal(await p.evaluate(key=>localStorage.getItem(key),original),old,tag+' legacy original')
  }else{
   const updated=await p.evaluate(()=>JSON.parse(localStorage.getItem(saveKey)))
   assert.deepEqual(updated.reefs,source.reefs,tag+' same-slot reefs')
   assert.deepEqual(updated.ocean.flights,source.ocean.flights,tag+' same-slot flight history')
   assert.deepEqual(updated.ocean.herd,source.ocean.herd,tag+' same-slot whale history')
  }
  assert(first.maySave,tag)
  for(const field of ['reefs','last','distance','names','places','rim','links','shoals','boost','visits','timeOfDay']){
   if(field in source)assert.deepEqual(first.data[field],source[field],tag+' '+field)
  }
  for(const field of ['shells','throws','assists','friend','tool','bonds','dress','charges','rests','stay','ending']){
   if(field in (source.book||{}))retains(first.data.book[field],source.book[field],tag+' book.'+field)
  }
  for(const [key,value] of Object.entries(source.book?.levels||{}))assert.equal(first.data.book.levels[key],value,tag+' '+key)
  if(source.book?.memories)assert(first.data.book.memories.shoe)
  await p.reload()
  const again=await read()
  assert.deepEqual(again.data.reefs,first.data.reefs)
  assert.deepEqual(again.data.places,first.data.places)
  assert.deepEqual(again.data.book.tool,first.data.book.tool)
  assert.equal(again.data.version,await p.evaluate(()=>voyageFormat))
  assert.deepEqual(errors,[])
  console.log(tag,'format',source.version,'-> current x 2 OK')
  await p.close()
 }
 console.log('All '+versions.length+' previous standalone versions opened, rewritten and reopened')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
