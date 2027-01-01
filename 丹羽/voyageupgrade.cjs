// Real old releases in disposable offline contexts. No user's progress,
// device profile, private SDK or cloud account is required for this route.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {rigBay}=require('./inlettest.cjs'),{trueReturn}=require('./historytest.cjs')
const out=path.resolve('测试记录',process.argv[3]||'v700','upgrade')
fs.mkdirSync(out,{recursive:true})
const git=(...args)=>require('node:child_process').execFileSync('git',args,{cwd:path.resolve('..'),maxBuffer:8000000,windowsHide:true})
const refs=git('for-each-ref','--format=%(refname)','refs/heads/versions','refs/remotes/origin/versions','refs/tags').toString().trim().split(/\s+/)
const pc=process.env.SEA_PC_PATH||'../海未平.html',tap=process.env.SEA_H5_PATH||'.taptap/h5/index.html'
const files={7:pc},audit={clients:{},routes:{},transfer:[]}
const record=(name,value)=>fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(value,null,2))
const source=v=>'danyu.reef.'+(v===4?3:v)
const errors=[]
function facts(v){
 const {written,...h}=v.hearth
 const result={hearth:h}
 for(const k of ['reefs','rim','places','last','datum','visits','links','names','shoals','distance','boost','timeOfDay'])result[k]=v[k]
 for(const k of ['shells','rests','throws','charges','levels','bonds','stay','friend','dress','memories','echoes','ending'])result[k]=v.book[k]
 return result
}
async function client(b,v,from=null,progress=null,touch=false){
 const p=await b.newPage({offline:true,viewport:touch?{width:844,height:390}:{width:1240,height:720},isMobile:touch,hasTouch:touch,acceptDownloads:true})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,160))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
 p.setDefaultTimeout(17500)
 await p.addInitScript(([name,raw])=>{
  const raf=requestAnimationFrame
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
  if(raw&&!localStorage.getItem(name))localStorage.setItem(name,raw)
 },[from&&source(from),progress&&JSON.stringify(progress)])
 await p.goto(pathToFileURL(path.resolve(touch?tap:files[v])).href)
 if(progress)assert.equal(await p.evaluate(()=>!!saved&&maySave),true,'opening '+from+' in '+v)
 await start(p)
 return p
}
function start(p){
 return p.evaluate(()=>{
  Math.random=seeded(4607);manual=true;play()
  window.paint=r.render.bind(r);r.render=()=>{}
  window.advance=(n,dt=.04)=>{for(let i=0;i<n;i++)frame(last+dt*1000)}
 })
}
async function pack(p,v,name,previous){
 const result=await p.evaluate(key=>{
  saveSea()
  return {raw:localStorage.getItem(saveKey),legacy:key?localStorage.getItem(key):null,ok:maySave}
 },previous&&source(previous[0]))
 assert(result.ok&&result.raw,name+' could not save')
 if(previous)assert.equal(result.legacy,JSON.stringify(previous[1]),name+' changed previous client')
 const a=JSON.parse(result.raw)
 assert.equal(a.version,v-1)
 record(name,a)
 audit.routes[name]={version:a.version,where:a.names,stones:a.reefs.reduce((n,r)=>n+r[2],0),marks:a.ocean?.marks?.length,stations:Object.keys(a.hearth.stations).length,former:a.hearth.former,
  wings:a.book.dress.slots,friend:a.book.friend,light:a.book.ending,bays:a.ocean?.bays?.map(r=>[r.open,r.marks,r.nest])}
 console.log(name,a.version,audit.routes[name].stones,'stones')
 return a
}
function furnish(){
 // Current home, a former home and an independent station on the same map.
 const [home,old,station]=isles
 home.name='一苇';old.name='旧渡';station.name='西浦'
 hearth.home=0;hearth.former=[1]
 hearth.miles=4621;hearth.gifts=1
 hearth.stations[2]={anchor:[.54,0,1],turn:2,style:2,add:3}
 routes.push([0,2,3,8123])
 hearth.lanes={'0/1':17,'0/2':4}
 hearth.life[1]={stage:2,mem:2,away:false}
 hearth.keeps=['geese','glass'];hearth.displays[2]='geese'
 old.decor=[{slot:1,key:'lamp',turn:2,anchor:[.44,-.14,1.12]}]
 old.visited=station.visited=true
 journal.rests=7;journal.stamps.build=true
 journal.bonds.gull=journal.bonds.fisher=true
 journal.stay={kind:'gull',id:2,age:800};chooseFriend('fisher')
 journal.echoes.oldThread=journal.echoes.ribbon=true
 journal.found.glass=journal.found.geese=1
 journal.ending='fly'
 journal.shells=213
 if(!wearDress('argent')||!wearDress('pinion')||!wearDress('frost'))throw Error('outfit')
 goal=old
}
async function journey(b){
 let p=await client(b,4)
 await p.evaluate(()=>{
  impact(V(-472,0,67),null,1000);impact(V(31,0,415),null,30);impact(V(209,0,50),null,75)
  pave(V(45,0,422),2)
 })
 await p.evaluate(furnish)
 const four=await pack(p,4,'4-original')
 await p.close()
 let direct
 for(const seq of [[7],[5,6,7]]){
  let prev=4,data=four
  for(const v of seq){
   p=await client(b,v,prev,data)
   const next=await pack(p,v,'4-'+seq.slice(0,seq.indexOf(v)+1).join('-'),[prev,data])
   assert.deepEqual(facts(next),facts(four),'4 via '+seq+' -> '+v)
   await p.close()
   data=next;prev=v
  }
  if(!direct)direct=data
  else{
   assert.deepEqual(facts(data),facts(direct))
   for(const key of ['marks','spits','known','herd','bays'])assert.deepEqual(data.ocean[key],direct.ocean[key])
  }
 }
 audit.equal=true
 p=await client(b,5)
 await p.evaluate(()=>{
  pos.set(0,8,-356);seaMoment.nextScan=0;findWater()
  ocean.clock=206
  pave({x:10.8*sin(2*PI/14),z:-378+10.8*cos(2*PI/14)},1)
  isles[0].name='一苇'
 })
 const five=await pack(p,5,'5-first')
 assert.equal(five.ocean.marks.length,1)
 await p.close()
 p=await client(b,6,5,five)
 const built=await p.evaluate(rigBay,{first:2})
 assert.ok(built.rows&&built.test.high===1)
 await p.evaluate(()=>{pave(mouth,1);readBay()})
 await p.evaluate(trueReturn)
 const sea=await p.evaluate(()=>{
  const b=ocean.bays[0]
  if(b.open||!b.roots||!b.nest)throw Error('closed bay has no history')
  ocean.clock=0
  const m=ocean.marks.find(m=>Math.hypot(m[1]-mouth.x,m[2]-mouth.z)<.1)
  seaMoment.move={m};finishMove({x:mouth.x-4,z:mouth.z+11})
  ocean.clock=120;readBay();visit()
  const start=count
  impact(V(isles[0].x,0,isles[0].z+630),null,36)
  impact(V(-695,0,-596),null,30)
  const now=ocean.bays[0]
  return [start,now.open,now.marks,!!now.nest]
 })
 assert.deepEqual(sea,[14,1,7,true])
 await p.evaluate(furnish)
 const six=await pack(p,6,'6-home',[5,five])
 assert.deepEqual(six.ocean.marks[0],five.ocean.marks[0])
 await p.close()
 p=await client(b,7,6,six)
 const seven=await pack(p,7,'7-crossing',[6,six])
 assert.deepEqual(facts(seven),facts(six))
 for(const k of ['marks','spits','known','bays','flights'])assert.deepEqual(seven.ocean[k],six.ocean[k])
 assert.deepEqual(seven.ocean.marks[0],five.ocean.marks[0])
 assert.equal(seven.ocean.marks.length,16)
 const details=await p.evaluate(()=>{
  const [home,prior,other]=isles
  const see=a=>{pos.set(a.x,9,a.z+9);arrangeReefs(.04);return a.lots.map(l=>l.key)}
  const roles=[see(prior),see(other),see(home)]
  pos.set(0,8,-356);seaMoment.nextScan=0;findWater()
  for(let i=0;i<30;i++)flowingWater(.04)
  const channel=estuary.rings.find(r=>Math.abs(r.bay.x)<9)
  return {roles,channel:channel?.flow?.open,first:groundSurface(ocean.marks[0][1],ocean.marks[0][2]),dress:heroSuit.trims.pinion.node.visible,stay:journal.stay.id}
 })
 console.log('physical',details)
 assert.ok(details.channel&&details.first>1.1&&details.dress&&details.stay===2)
 const [prior,other,home]=details.roles
 assert.ok(prior.includes('lamp')&&prior.includes('oldKnot')&&other.includes('lodge')&&home.includes('redKnot'))
 audit.physical=details
 await p.evaluate(()=>{openMap();syncArchive()})
 const [download]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>$('exportSea').click())])
 const transfer=path.join(out,'portable.json')
 await download.saveAs(transfer)
 await p.close()
 return {transfer,seven:JSON.parse(fs.readFileSync(transfer,'utf8')),four}
}
async function crossBrowser(b,{transfer,seven,four}){
 for(const touch of [false,true]){
  const p=await client(b,7,4,four,touch)
  const old=await pack(p,7,'7-before-'+(touch?'touch':'pc'),[4,four])
  await p.evaluate(()=>{openMap();syncArchive()})
  await p.setInputFiles('#fileSea',transfer)
  await p.waitForFunction(()=>candidate?.ocean?.bays?.length===1)
  await Promise.all([p.waitForEvent('load'),p.evaluate(()=>$('applySea').click())])
  await start(p)
  const received=await pack(p,7,'7-portable-'+(touch?'touch':'pc'))
  const prev=await p.evaluate(()=>previousSea())
  assert.deepEqual(facts(prev),facts(old))
  assert.deepEqual(facts(received),facts(seven))
  for(const key of ['marks','spits','known','bays','herd'])assert.deepEqual(received.ocean[key],seven.ocean[key])
  await p.reload();await start(p)
  const retry=await p.evaluate(()=>JSON.parse(voyageText()))
  assert.deepEqual(facts(retry),facts(seven))
  audit.transfer.push({touch,prior:prev.reefs[0][2],imported:received.reefs[0][2],retained:true})
  await p.close()
 }
}
;(async()=>{
 for(const v of [4,5,6]){
  const ref=refs.find(s=>s.endsWith('/v'+v+'.0.0-test.1'))
  assert(ref,'Fetch all versions/* branches before running voyageupgrade')
  files[v]=path.join(out,'release-'+v+'.html')
  fs.writeFileSync(files[v],git('show',ref+':海未平.html'))
  audit.clients[v]=git('rev-parse',ref+'^{tree}').toString().trim()
 }
 const primary=process.argv[2]||'msedge',other=primary==='chrome'?'msedge':'chrome'
 const launch=channel=>chromium.launch({channel,args:['--enable-unsafe-swiftshader']})
 const origin=await launch(primary)
 let a
 try{a=await journey(origin)}finally{await origin.close()}
 const target=await launch(other)
 try{await crossBrowser(target,a)}finally{await target.close()}
 assert.deepEqual(errors,[])
 audit.clients.order=[primary,other]
 record('voyage',audit)
 console.log('direct, sequential, one stone, independent browser import and prior backup OK')
})().catch(e=>{console.error(e);process.exitCode=1})
