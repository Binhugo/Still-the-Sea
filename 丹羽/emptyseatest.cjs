const {run}=require('./crossingtest.cjs')
const path=require('node:path'),fs=require('node:fs')
run(async({p,snap,assert,width,touch,out,open,setup})=>{
 const trip=await p.evaluate(()=>{
  journal.eventsOn=false
  window.reach=(i,j)=>{
   const q=seaPatch(i,j)
   pos.set(q.x,9,q.z+30);yaw=0;tilt=-.15;seaMoment.nextScan=0
   advance(5)
  }
  reach(0,0);reach(0,-1);reach(-1,-2)
  landOrFly();advance(146)
  const touched=[coast.mode,coast.reef?.kind,coast.reef?.wild,goal,count,journal.rests]
  landOrFly();advance(68)
  // Aim at the natural centre with the actual directed-throw controls.
  const q=seaMoment.near
  pos.set(q.x,11,q.z+17);yaw=tilt=0
  toggleShaping()
  const prev=carryCount()
  drop()
  const exempt=[carryCount(),prev,falls.length]
  toggleShaping()
  for(const src of ['player','friend','tide','shard','mill'])impact(V(q.x,0,q.z),null,1,src)
  pos.x+=4362;pos.z-=4240;recenterSea();advance(6)
  reach(0,0);saveSea()
  openMap()
  const before=ocean.clock
  advance(54)
  return [touched,exempt,count,ocean.known.length,before===ocean.clock,chartView.sand.length,chartView.mode,localStorage.getItem(saveKey)]
 })
 assert.deepEqual(trip[0],['rest',2,true,null,0,0])
 assert.deepEqual(trip[1],[trip[1][1],trip[1][1],0])
 assert.deepEqual(trip.slice(2,7),[0,3,true,1,'local'])
 await snap('watermap')
 await p.locator('#whole').click()
 assert.equal(await p.evaluate(()=>chartView.sand.length),3)
 await snap('seas')
 const pt=await p.evaluate(()=>{
  const q=chartView.sand.find(v=>v.q.kind===2),b=chartEl.getBoundingClientRect()
  return [q.x+b.x,q.y+b.y]
 })
 if(touch)await p.touchscreen.tap(...pt)
 else await p.mouse.click(...pt)
 assert.match(await p.textContent('#markTide'),/长岬/)
 await p.locator('#markTide').click()
 const marked=await p.evaluate(()=>{manual=true;play();advance(4);return [seaMoment.way?.kind,!beacon.hidden,$('range').textContent,goal]})
 assert.deepEqual(marked.slice(0,2),[2,true])
 assert.equal(marked[3],null)
 await p.evaluate(()=>{openMap();setMapMore(true)})
 const dl=p.waitForEvent('download')
 await p.evaluate(()=>$('exportSea').click())
 const f=path.join(out,'zero-'+width+'.json')
 await (await dl).saveAs(f)
 const v=JSON.parse(fs.readFileSync(f,'utf8'))
 assert.equal(v.reefs.length,0)
 assert.equal(v.ocean.known.length,3)
 await open()
 assert.ok(await p.evaluate(()=>ocean.known.length===3&&!isles.length&&ocean.clock>0))
 await p.evaluate(()=>{impact(V(225,0,8));openMap();setMapMore(true)})
 await p.locator('input[type=file]').first().setInputFiles(f)
 await p.waitForFunction(()=>!$('checkSea').hidden)
 await Promise.all([p.waitForEvent('load'),p.evaluate(()=>$('applySea').click())])
 await setup()
 const imported=await p.evaluate(()=>[count,ocean.known.length,previousSea()?.reefs.length,maySave])
 assert.deepEqual(imported,[0,3,1,true])
 console.log('empty sea',width,touch,marked,imported)
}).catch(e=>{console.error(e);process.exitCode=1})
