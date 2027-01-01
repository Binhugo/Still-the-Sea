const {run}=require('./crossingtest.cjs'),{rigBay}=require('./inlettest.cjs')
const fs=require('node:fs'),path=require('node:path')
async function photograph(p,out,width,file){
 await p.evaluate(()=>{
  for(let i=0;i<80;i++){t+=.026;arrangeReefs(.026);flowingWater(.026);drawInlets(.026);animateRushes(.026)}
  uniforms.t.value=t;uniforms.tide.value.z=tidalLevel()
  document.body.classList.add('hide');rig.visible=false
  cam.position.set(bayRig.bx+9,24,bayRig.bz+23)
  cam.lookAt(bayRig.bx,.75,bayRig.bz)
  realRender(scene,cam)
 })
 await p.waitForTimeout(130)
 await p.screenshot({path:path.join(out,file+'-'+width+'.jpg'),quality:93})
}
function trueReturn(){
 window.visit=()=>{
  const {bx,bz}=window.bayRig
  const go=x=>{pos.x=bx+x;estuary.scan=0;flowingWater(.06)}
  for(const x of [144,260,353,394,170,91,57,0]){
   tripDistance+=Math.abs(pos.x-bx-x);go(x)
  }
  return readBay()
 }
 return visit()
}
module.exports={photograph,trueReturn}
if(require.main===module)run(async({p,width,out,assert,open})=>{
 const clean=async()=>{await p.evaluate(()=>{maySave=false;localStorage.clear()});await open()}
 const record=async name=>{
  const data=await p.evaluate(()=>{const raw=voyageText();if(!readVoyage(raw))throw Error('bad voyage');return raw})
  fs.writeFileSync(path.join(out,name+'-'+width+'.json'),data)
  return JSON.parse(data)
 }
 const tide=await p.evaluate(rigBay,{})
 assert(tide.rows)
 const base=await p.evaluate(()=>{
  window.spare={x:mouth.x-4,z:mouth.z+11}
  pave(spare,1);readBay()
  return {m:JSON.stringify(ocean.bays),n:count}
 })
 await p.evaluate(trueReturn)
 await photograph(p,out,width,'always-open')
 const a=await record('unbroken')
 assert.equal(a.ocean.bays[0].returns,1);assert.equal(a.ocean.bays[0].roots,0)
 await clean()
 await p.evaluate(rigBay,{})
 const stayed=await p.evaluate(()=>{
  const b=ocean.bays[0]
  const original=JSON.stringify(b)
  for(const clk of [190,0,23,36,77,104,120]){ocean.clock=clk;readBay()}
  if(original!==JSON.stringify(b))throw Error('ordinary tide rewrote the bay')
  pave(mouth,1)
  readBay()
  for(let i=0;i<12;i++){pos.x=i%2?106:94;estuary.scan=0;flowingWater(.04)}
  pos.x=0
  return [b.open,b.roots,b.returns]
 })
 assert.deepEqual(stayed,[0,0,0])
 await p.evaluate(trueReturn)
 await photograph(p,out,width,'quiet-inlet')
 const closed=await record('closed')
 const bank=closed.ocean.bays[0]
 assert.equal(bank.roots,1);assert(bank.nest)
 const invalid=await p.evaluate(()=>{
  const copy=JSON.parse(voyageText())
  copy.ocean.bays.push({...copy.ocean.bays[0]})
  const dup=!readVoyage(JSON.stringify(copy))
  copy.ocean.bays.pop();copy.ocean.bays[0].nest=[9e8,9e8]
  return dup&&!readVoyage(JSON.stringify(copy))
 })
 assert(invalid)
 const b=await p.evaluate(()=>{
  ocean.clock=0
  const m=ocean.marks.find(m=>Math.hypot(m[1]-mouth.x,m[2]-mouth.z)<.1)
  seaMoment.move={m};finishMove({x:mouth.x-4,z:mouth.z+11})
  ocean.clock=120;readBay()
  return {bay:ocean.bays[0],count}
 })
 assert.equal(b.count,base.n);assert.equal(b.bay.open,1)
 assert.equal(b.bay.marks,3);assert.equal(b.bay.shoal,0)
 await p.evaluate(()=>visit())
 await photograph(p,out,width,'reopened')
 const data=await record('reopened')
 const life=data.ocean.bays[0]
 assert.equal(life.marks,7);assert.equal(life.shoal,1);assert.deepEqual(life.nest,bank.nest)
 assert.equal(a.reefs[0][2],data.reefs[0][2])
 assert.deepEqual(a.shoals,data.shoals)
 const diff=await p.evaluate(()=>{
  const b=JSON.stringify(ocean.bays[0])
  const a=estuary.rings[0]
  const nesting=sedges.size
  const fish=[...bayActors.values()].reduce((s,b)=>s+b.list.filter(f=>f.amount>.2).length,0)
  for(let i=0;i<10;i++){touchShore(isles[0]);readBay()}
  saveSea()
  return {nesting,fish,open:a.flow.fish,stationary:b===JSON.stringify(ocean.bays[0])}
 })
 assert(diff.nesting&&diff.fish&&diff.open&&diff.stationary)
 await open()
 const restored=await p.evaluate(()=>{
  for(let i=0;i<20;i++)flowingWater(.04)
  return ocean.bays[0]
 })
 assert.deepEqual(restored,life)
 const pair=await p.evaluate(rigBay,{bx:47,bz:-351})
 assert(pair.rows)
 const unchanged=await p.evaluate(()=>{
  const before=JSON.stringify(ocean.bays[0]),second=ocean.bays.find(b=>Math.abs(b.x-47)<11)
  if(!second)return {before,missing:true,rows:ocean.bays}
  pave(mouth,1);readBay()
  return {same:before===JSON.stringify(ocean.bays[0]),different:second.open===0}
 })
 assert(unchanged.same&&unchanged.different,JSON.stringify(unchanged))
 console.log(width,{a:a.ocean.bays[0],b:life,diff,unchanged})
})
