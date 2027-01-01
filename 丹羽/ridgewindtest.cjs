const {run}=require('./crossingtest.cjs'),fs=require('node:fs'),path=require('node:path')
function bankRun({face=1,hold=true,open=false}={}){
 journal.eventsOn=false;windHints.on=false
 const x=583,z=-455,h=crossHeading(x,z)
 // The long side of the ridge is perpendicular to the prevailing current.
 const point=window.bankAt=(side,depth)=>({x:x+side*cos(h)+depth*sin(h),z:z-side*sin(h)+depth*cos(h)})
 const start=point(-32,face*11.5)
 pos.set(start.x,7,start.z);speed=15;tilt=0;yaw=h-PI/2
 ocean.clock=0;seaMoment.nextScan=0
 for(let i=-9;i<=9;i++)if(!open||i!==0)pave(point(i*5.6,0),1)
 arrangeReefs(.3);findWater()
 const prior=yaw
 keys.ShiftLeft=hold
 window.proof={high:0,along:0,clearance:99,input:0,peak:0,jump:0,steps:0,low:100}
 window.frameNote=(u,dt=.05)=>{
  const before=pos.y
  advance(1,dt)
  proof.high=max(proof.high,pos.y);proof.low=min(proof.low,pos.y)
  proof.peak=max(proof.peak,aero.thermal)
  proof.input=max(proof.input,Math.abs(yaw-prior))
  proof.along=tripDistance;proof.clearance=min(proof.clearance,pos.y-clearance(pos.x,pos.z))
  proof.jump=max(proof.jump,Math.abs(pos.y-before));proof.steps++
  proof.visits=ocean.flights[2];proof.stones=count;proof.y=pos.y
 }
}
module.exports={bankRun}
if(require.main===module)run(async({p,assert,width,snap,open,out})=>{
 const fresh=async()=>{await p.evaluate(()=>{maySave=false;localStorage.clear()});await open()}
 const sequence=async n=>p.evaluate(n=>{for(let i=0;i<n;i++)frameNote(i*.025,.025);return proof},n)
 const rows={}
 for(const [name,args] of Object.entries({face:{},lee:{face:-1},flap:{hold:false},mouth:{open:true}})){
  if(name!=='face')await fresh()
  await p.evaluate(bankRun,args)
  await sequence(46)
  if(name==='face'||name==='lee')await snap('ridge-'+name)
  rows[name]=await sequence(86)
 }
 console.log(width,rows)
 const {face,lee,flap,mouth}=rows
 for(const test of Object.values(rows)){
  assert.ok(test.clearance>=1.54&&test.input<1e-6&&test.jump<.49)
 }
 assert.ok(face.y>lee.y+6&&face.y>flap.y+6&&face.peak>.65&&face.visits===1)
 assert.deepEqual([face.stones,lee.stones,flap.stones,mouth.stones],[19,19,19,18])
 assert.ok(flap.peak===0&&lee.peak<.04&&mouth.y>lee.y+4)
 rows.shift=await p.evaluate(()=>{
  const edge=(side,depth)=>{
   const p=bankAt(side,depth)
   return slopeWind(p.x,p.z,crossHeading(p.x,p.z))
  }
  const p=bankAt(50.4,0),newPlace=bankAt(50.4,23)
  const sample=()=>[edge(51.5,10),edge(51.5,33),count]
  const before=sample(),m=ocean.marks.find(v=>metersTo(seaPoint(v),p)<.1)
  if(!m)throw Error('missing corner')
  seaMoment.move={m,since:t-1,speed}
  finishMove(newPlace)
  arrangeReefs(.5)
  const after=sample()
  return {before,after,valid:!!readVoyage(voyageText())}
 })
 console.log('moving edge',rows.shift)
 assert.ok(rows.shift.valid&&rows.shift.before[0]>rows.shift.after[0]+.1&&rows.shift.after[1]>rows.shift.before[1]+.1)
 assert.equal(rows.shift.before[2],rows.shift.after[2])
 for(const mode of ['cruise','dive','stop','roll','brake']){
  await fresh()
  rows[mode]=await p.evaluate(mode=>{
   windHints.on=journal.eventsOn=false
   const z=-857
   pos.set(seaRoad(z)+12,10,z);yaw=roadHeading(z);tilt=0;speed=18
   keys.ShiftLeft=true;advance(32,.03)
   const before=[pos.y,aero.thermal,yaw]
   if(mode==='dive')tilt=-.7
   if(mode==='stop')keys.ShiftLeft=false
   if(mode==='brake')throttle.braking=true
   if(mode==='roll')startRoll(1)
   advance(15,.03)
   return {before,height:pos.y,value:aero.thermal,yaw,speed,stones:count,
    landed:boundToCoast(),equipment:!!level('vaneWing'),visit:ocean.flights[2],rolling:!!aero.roll}
  },mode)
 }
 console.log('open',rows.cruise,rows.dive)
 for(const s of ['dive','stop','brake','roll']){
  const item=rows[s]
  assert.equal(item.yaw,item.before[2]);assert.ok(item.value<.13)
 }
 assert.ok(rows.cruise.height>14&&rows.dive.height<rows.dive.before[0]&&rows.roll.rolling&&!rows.cruise.equipment&&!rows.cruise.stones)
 await fresh()
 rows.cape=await p.evaluate(()=>{
  journal.eventsOn=false
  const q=seaPatch(-1,-2)
  pos.set(q.x,13,q.z)
  recenterSea();seaMoment.nextScan=0;findWater()
  const b=seaMoment.near
  let high=0,at
  for(let i=-72;i<=72;i+=3)for(let j=-72;j<=72;j+=3){
   const x=b.x+i,z=b.z+j,h=crossHeading(b.ax+i,b.az+j)
   const force=slopeWind(x,z,h)
   if(force>high){high=force;at=[x,z,h]}
  }
  pos.set(at[0],10,at[1]);yaw=at[2]-PI/2;speed=13;tilt=0;keys.ShiftLeft=true
  advance(40,.03)
  return {high,kind:b.kind,y:pos.y,force:aero.thermal,clear:pos.y-clearance(pos.x,pos.z),stones:count}
 })
 console.log('cape',rows.cape)
 assert.ok(rows.cape.high>.6&&rows.cape.y>11&&!rows.cape.stones&&rows.cape.kind===2&&rows.cape.clear>=1.54)
 await snap('ridge-cape')
 fs.writeFileSync(path.join(out,'ridge-'+width+'.json'),JSON.stringify(rows,null,2))
})
