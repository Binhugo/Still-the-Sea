const {chromium}=require('playwright'),assert=require('node:assert/strict')
const sample={version:2,last:0,distance:0,reefs:[[0,0,1830,42]],book:{shells:670,eventsOn:false}}
const url=require('url').pathToFileURL(require('path').resolve('../海未平.html')).href
;(async()=>{
 const b=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:820,height:480},offline:true})
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 await p.goto(url)
 const baseline=new Map()
 for(const fps of [30,60])for(const [gear,lv,friend] of [[null,0,null],['basket',1,'gull'],['basket',3,'gull'],['basket',3,'swift']]){
  await p.evaluate(v=>localStorage.setItem(saveKey,JSON.stringify(v)),sample)
  await p.reload()
  const row=await p.evaluate(([tool,level,bond,fps])=>{
   manual=true;play();frame(last+15)
   if(tool)while(journal.levels[tool]<level){if(!buyGear(tool))throw Error('upgrade')}
   if(!equipGear(tool)||!chooseFriend(bond))throw Error('equip')
   const dt=1/fps
   const tick=n=>{for(let i=0;i<n;i++){t+=dt;fly(dt);animateCompanion(dt);animatePlaces(dt);encounterFrame(dt);updateCamera(dt);rig.rotation.y=yaw}}
   tick(fps*3);circleIsland();tick(fps*3)
   if(coast.mode!=='circle')throw Error('orbit')
   const a=count,b=journal.throws,c=journal.shells,d=journal.assists
   keys.Space=true;tick(fps*60);keys.Space=false;tick(fps*5)
   if(isles.length!==1||count!==goal.n)throw Error('island count')
   return [count-a,journal.throws-b,journal.shells-c,journal.assists-d]
  },[gear,lv,friend,fps])
  const key=[gear,lv,friend].join('/')
  console.log(fps,key,row)
  assert(row[0]>=48)
  if(fps===30)baseline.set(key,row)
  else assert.deepEqual(row,baseline.get(key))
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

