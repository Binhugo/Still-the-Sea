const {run}=require('./crossingtest.cjs')
function rigBay({seal=false,bx=0,bz=-378,angle=0,radius=10.8,number=14,first=1}={}){
 window.bayRig={bx,bz,angle,number,radius}
 ocean.clock=120;pos.set(bx,10,bz+22);yaw=0;tilt=-.28
 seaMoment.nextScan=0;findWater()
 const at=i=>({x:bx+radius*sin(angle+2*Math.PI*i/number),z:bz+radius*cos(angle+2*Math.PI*i/number)})
 const rows=[]
 for(let i=first;i<number;i++)rows.push(!!pave(at(i),1))
 if(seal)rows.push(!!pave(at(0),1))
 arrangeReefs(0)
 window.mouth=at(0)
 window.readBay=(x=bx,z=bz)=>{
  for(let i=0;i<12;i++)flowingWater(.025)
  const g=estuary.tiles.get(localTideCell(x)+','+localTideCell(z))
  if(!g)throw Error('Missing water map')
  if(!g.coves.length)floodInlet(g,tidalLevel())
  const center=soundPassage(g,inletIndex(g,x,z),true)
  const c=estuary.rings.find(c=>Math.hypot(c.bay.x-x,c.bay.z-z)<9)
  return {count:g.coves.length,rank:center.rank,width:center.width,path:center.route.length,fish:center.fish,
   sky:g.height,high:c?.bay.open,now:c?.flow?.open,spots:ocean.bays.map(b=>[b.x,b.z,b.open]),stamp:g.stamp}
 }
 return {rows:rows.every(Boolean),test:readBay()}
}
module.exports={rigBay}
if(require.main===module)run(async({p,assert,width})=>{
 const cases=await p.evaluate(()=>{
  const trial=(body,r=8)=>{
   const g=inletGrid(65,65,-32,-32,1)
   for(let j=0;j<65;j++)for(let i=0;i<65;i++){
    const k=j*65+i
    g.bed[k]=body(i-32,j-32)
   }
   floodInlet(g,0)
   const c=soundPassage(g,inletIndex(g,0,0),true)
   const safe=c.route.every(pt=>g.depth[inletIndex(g,pt.x,pt.z)]>0)
   return [c.open,c.fish,c.whale,safe,c.width,c.depth]
  }
  return {
   straight:trial((x,z)=>z===10?1:-8),
   curve:trial((x,z)=>Math.abs(Math.hypot(x,z)-14)<.72&&z<12?1:-8),
   slit:trial((x,z)=>Math.max(Math.abs(x),Math.abs(z))===11&&(z!==11||x!==1)?1:-8),
   diagonal:trial((x,z)=>Math.abs(x)+Math.abs(z)===17?1:-8),
   seep:trial((x,z)=>Math.max(Math.abs(x),Math.abs(z))===11?-.11:-8),
   border:trial((x,z)=>Math.max(Math.abs(x),Math.abs(z))===18?1:-8),
   bypass:trial((x,z)=>Math.abs(z)===14&&Math.abs(x)<9||z===0&&Math.abs(x)===9?1:-8),
   open:trial(()=>-8)
  }
 })
 console.log(width,cases)
 assert.equal(cases.straight[0],2)
 assert.equal(cases.curve[0],2)
 assert.deepEqual(cases.slit.slice(0,3),[1,true,false])
 assert.deepEqual(cases.diagonal.slice(0,3),[0,false,false])
 assert.deepEqual(cases.seep.slice(0,3),[1,false,false])
 assert.equal(cases.border[0],0)
 assert.equal(cases.bypass[0],2);assert.equal(cases.open[2],true)
 assert(Object.values(cases).every(a=>a[3]))
 for(const bx of [0,24]){
  if(bx)await openBay()
  const v=await p.evaluate(rigBay,{bx})
  const result=await p.evaluate(()=>{
   const first=readBay()
   const copy=JSON.parse(voyageText())
   const extra=pave(mouth,1)
   const high=readBay()
   ocean.clock=0
   const ebb=readBay()
   const mark=ocean.marks.find(m=>Math.hypot(m[1]-mouth.x,m[2]-mouth.z)<.1)
   const source=mark&&{m:mark}
   if(mark){seaMoment.move=source;finishMove({x:mouth.x-4,z:mouth.z+11})}
   const moved=count
   ocean.clock=120
   const after=readBay()
   return {first,high,ebb,after,stone:copy.reefs.reduce((a,r)=>a+r[2],0)+1,extra:!!extra,moved,valid:!!readVoyage(voyageText())}
  })
  console.log(width,bx,JSON.stringify(result))
  assert(v.rows&&result.extra)
  assert(result.first.fish)
  assert.equal(result.high.rank,0)
  assert.equal(result.high.high,0)
  assert.equal(result.ebb.rank,0)
  assert(result.after.fish)
  assert.equal(result.after.high,1)
  assert(result.after.stamp>result.high.stamp)
  assert.equal(result.stone,result.moved)
  assert(result.valid)
 }
 await openBay()
 const outside=await p.evaluate(rigBay,{bx:0,bz:-62,radius:16})
 const sealed=await p.evaluate(()=>{pave(mouth,1);return {test:readBay(),core:tideCore(isles[0]),all:count}})
 console.log('open sea',width,JSON.stringify([outside,sealed]))
 assert(outside.rows&&outside.test.fish&&sealed.test.rank===0&&sealed.core===1&&sealed.all===14)
 async function openBay(){
  await p.evaluate(()=>{maySave=false;localStorage.clear()})
  await p.reload()
  await p.evaluate(()=>{manual=true;play();r.render=()=>{};frame(last+40)})
 }
})
