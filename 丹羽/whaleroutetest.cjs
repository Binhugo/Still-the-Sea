const {run}=require('./crossingtest.cjs')
const fs=require('node:fs'),path=require('node:path')
function livePod(){
 journal.eventsOn=true;quietFor=wonderTime=1e5;windHints.on=false
 window.nearPod=(back=54,alt=17,side=0)=>{
  const a=family.pod,g=a.root.position
  pos.set(g.x+back*sin(a.dir)+side*cos(a.dir),alt,g.z+back*cos(a.dir)-side*sin(a.dir))
  yaw=a.dir;tilt=0;az=0;el=-Math.atan2(alt,back)
  clearViewLag();updateCamera(.15)
 }
 window.leg=(time=.05)=>{
  t+=time;trackPassage(time)
  uniforms.bird.value.copy(pos);uniforms.t.value=t
 }
}
module.exports={livePod}
if(require.main===module)run(async({p,width,open,snap,out,assert})=>{
 const record={width}
 const save=async key=>{
  const item=await p.evaluate(()=>{
   saveSea()
   const raw=localStorage.getItem(saveKey)
   if(!raw||!readVoyage(raw))throw Error('No valid migration record')
   return JSON.parse(raw)
  })
  fs.writeFileSync(path.join(out,'migration-'+key+'-'+width+'.json'),JSON.stringify(item))
  return item.ocean.herd
 }
 await p.evaluate(livePod)
 record.missed=await p.evaluate(()=>{
  pos.set(0,14,-552);speed=16;tilt=0;yaw=0;az=PI;el=0
  lens.kept=true;family.probe=0;clearViewLag()
  advance(149,.04)
  const a=family.pod
  const missed=[!!a,ocean.herd.met,ocean.herd.seen]
  lens.kept=false;az=0
  for(let j=0;j<240;j++){nearPod();leg()}
  return {missed,reading:ocean.herd,duplicates:newPassage(10,10,1)===a,notch:a.members.map(m=>m.notched)}
 })
 console.log(width,'missed',record.missed)
 assert.deepEqual(record.missed.missed,[true,0,0])
 assert.ok(record.missed.duplicates&&record.missed.reading.met===1&&record.missed.reading.level===0)
 assert.deepEqual(record.missed.notch,[false,true])
 record.before=await save('first')
 await open();await p.evaluate(livePod)
 record.pace=await p.evaluate(()=>{
  advance(5)
  const a=family.pod
  if(!a)throw Error('lost the original family')
  const start=waterwayOf(a.root.position.x-shelf.root.position.x,a.root.position.z-shelf.root.position.z)
  let crossed=0,shift=0,maxOffset=0,frames=0
  const w=uniforms.swims.value
  for(let j=0;j<6100;j++){
   nearPod()
   leg(.08);tripDistance+=.08*4.14
   const origin=shelf.root.position
   const before=origin.z,wx=w[1].x-origin.x,wz=w[1].y-origin.z
   recenterSea()
   if(origin.z!==before)shift++
   maxOffset=max(maxOffset,Math.hypot(wx-w[1].x+origin.x,wz-w[1].y+origin.z))
   if(a!==family.pod)throw Error('replaced on a continuous swim')
   if(ocean.herd.water[1]!==start[1])crossed++
   frames++
  }
  const b=JSON.stringify(ocean.herd)
  paused=true;advance(80,.05);paused=false
  const frozen=b===JSON.stringify(ocean.herd)
  return {crossed,shift,maxOffset,frames,frozen,end:ocean.herd}
 })
 console.log('crossed',record.pace)
 assert.ok(record.pace.crossed>0&&record.pace.shift>0&&record.pace.maxOffset<.0001&&record.pace.frozen)
 assert.equal(record.pace.end.met,1);assert.equal(record.pace.end.level,0)
 await save('crossed')
 await open();await p.evaluate(livePod)
 record.quiet=await p.evaluate(()=>{
  advance(4)
  const here=family.pod?.members.length
  journal.eventsOn=false
  const h=JSON.stringify(ocean.herd),old=tripDistance
  speed=36;yaw=0;tilt=0;advance(1100,.06)
  const unchanged=JSON.stringify(ocean.herd)===h
  journal.eventsOn=true
  advance(32,.04)
  return {here,unchanged,travel:tripDistance-old,h:ocean.herd,leak:!!family.pod}
 })
 console.log('off',record.quiet)
 assert.ok(record.quiet.here===2&&record.quiet.unchanged&&record.quiet.travel>2000)
 assert.ok(!record.quiet.leak&&!record.quiet.h.away&&!record.quiet.h.level)
 record.stages=[]
 for(let i=1;i<=3;i++){
  const row=await p.evaluate(i=>{
   quietFor=wonderTime=1e5
   // Fly a leg away. During separation the old family does not age.
   speed=32;tilt=0;yaw=0
   for(let j=0;j<1700&&!ocean.herd.away;j++)advance(1,.055)
   const h=ocean.herd
   if(!h.away||h.level!==i-1)throw Error('incorrect departure '+JSON.stringify(h))
   const entry=JSON.parse(JSON.stringify(h))
   const datum=shelf.root.position
   const z=-817-(i+3)*seaSpan+128*sin(7-(i+3)*13)+148
   const x=seaRoad(z,1)+36
   pos.set(x+datum.x,14,z+datum.z)
   recenterSea();seaMoment.nextScan=0;findWater()
   yaw=roadHeading(z,1);az=PI;tilt=0
   family.probe=0;speed=15;lens.kept=true
   advance(144,.04)
   const a=family.pod
   if(!a)throw Error('route not found '+JSON.stringify([x,z,yaw,h]))
   if(h.level!==i-1)throw Error('aged while behind camera')
   az=0;lens.kept=false
   let visible=0,first=-1,next=-1,last=-1
   for(let j=0;j<261;j++){
    nearPod();leg()
    const [mom,a1,b]=a.members
    if(mom.spray.visible&&first<0)first=j
    if(a1.spray.visible&&next<0)next=j
    if(b?.spray.visible){if(last<0)last=j;visible++}
   }
   const fin=a.members[1],mother=a.members[0]
   return {entry,met:h.met,level:h.level,seen:h.seen,
    members:a.members.map(v=>[v.whale.scale.x,v.notched]),leading:fin.whale.position.z<mother.whale.position.z,
    water:h.water,visible,first,next,last,foreign:!!encounter||!!wonder}
  },i)
  console.log(width,'stage',row)
  assert.ok(row.level===i&&row.seen===(1<<(i+1))-1&&!row.foreign&&row.leading)
  assert.equal(row.met,i+1)
  assert.ok(row.members[1][1]&&row.members[1][0]>[.49,.71,.89][i-1])
  if(i===3)assert.ok(row.members.length===3&&row.members[2][0]<.45&&row.visible>0&&row.last!==row.next)
  else assert.equal(row.members.length,2)
  record.stages.push(row)
  await p.evaluate(i=>{
   document.body.classList.add('hide')
   const a=family.pod
   a.age=[0,5.72,5.51,5.29][i];a.dive=0
   if(!first)view()
   changeSky(0,true)
   quality='detail';r.setPixelRatio(1);r.setSize(innerWidth,innerHeight,false)
   nearPod(30,31,1.4)
   speed=8;advance(2,.03)
  },i)
  await snap('renewal-'+i)
  const before=await save('life-'+i)
  await open();await p.evaluate(livePod)
  const onceMore=await p.evaluate(()=>{
   advance(7)
   return {met:ocean.herd.met,stage:family.pod?.stage,actors:family.pod?.members.length}
  })
  assert.deepEqual(onceMore,{met:before.met,stage:i,actors:row.members.length})
 }
 record.legacy=await p.evaluate(()=>{
  const v=JSON.parse(voyageText())
  const h=v.ocean.herd
  h.level=3;h.seen=1
  const invalid=readVoyage(JSON.stringify(v))
  v.version=4;v.ocean.herd={met:67,level:0,away:false,place:null,miles:0}
  const old=readVoyage(JSON.stringify(v)).ocean.herd
  return {invalid:!!invalid,old}
 })
 assert.ok(!record.legacy.invalid&&!record.legacy.old.seen&&!record.legacy.old.notch&&!record.legacy.old.level&&record.legacy.old.met===67)
 fs.writeFileSync(path.join(out,'journey-'+width+'.json'),JSON.stringify(record,null,2))
})
