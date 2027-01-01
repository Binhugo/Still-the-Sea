const {run}=require('./crossingtest.cjs'),fs=require('node:fs'),path=require('node:path')
function soloRun(){
 journal.eventsOn=false;liveSound=false;score.enabled=false;stopMusic();hush()
 windHints.on=false
 changeSky(0,true)
 const x=deepSpacing+10,z=-816
 pos.set(x,28,z);yaw=0;tilt=0;el=-.19;speed=27
 recenterSea();seaMoment.nextScan=0
 for(let i=0;i<12;i++)advance(1,.04)
 window.proof={nearest:1e9,seams:0,sky:0,count,visits:ocean.known.length,events:0,dy:0,steps:0,discrepancy:0,
  min:1e6,max:0,bank:0,roll:0,shifts:[],start:tripDistance}
 window.frameNote=(u,dt=.05,dynamic=false)=>{
  const a=shelf.root.position
  const px=pos.x-a.x,pz=pos.z-a.z,x=a.x,z=a.z,y=pos.y
  const ease=(c,w)=>Math.exp(-(((u-c)/w)**2))
  // Gentle free look and small turns with long stretches of level flight.
  az=.28*ease(14,5)-.48*ease(67,8)
  el=-.16-.37*ease(6,3)-.19*ease(47,8)+.062*ease(78,5)
  stick.x=.021*ease(7,3)-.044*ease(14,3)+.021*ease(21,3)
  if(dynamic){
   if(u>6.2&&u<8.8)az=PI*ease(7.5,.6)
   if(u>=10&&u<10+dt)startRoll(1)
   stick.y=u>13&&u<13.52?1:u>=13.52&&u<14.6?-1:u>=14.6&&u<15.15?1:0
   if(u>23&&u<25)stick.y=-.26
   if(u>25&&u<32)stick.y=0
   if(u>=32&&u<32.8)stick.y=.43
   keys.ShiftLeft=u>=35&&u<47
   if(u>35&&u<36)stick.y=-.36
   if(u>49&&u<51)keys.KeyW=true
   if(u>51)keys.KeyW=false
  }
  const distance=tripDistance
  advance(1,dt)
  const gap=metersTo(pos,seaMoment.near||localPatch(pos,1500)||{x:2e9,z:2e9})
  const height=pos.y
  const speedNow=tripDistance-distance
  const across=Math.hypot(pos.x-a.x-px,pos.z-a.z-pz)
  proof.steps++
  proof.nearest=min(proof.nearest,gap)
  proof.min=min(proof.min,height);proof.max=max(proof.max,height)
  proof.events+=Number(!!(encounter||wonder||family.pod||mail||smallFold.visible||uniforms.guest.value.w))
  proof.dy=max(proof.dy,Math.abs(height-y))
  proof.bank=max(proof.bank,Math.abs(tilt))
  proof.roll=max(proof.roll,aero.roll)
  proof.discrepancy=max(proof.discrepancy,Math.abs(across-speedNow*cos(tilt)))
  proof.seams+=Number(!Number.isFinite(cam.position.y)||cam.position.y<-.05)
  proof.sky=skyMode;proof.distance=tripDistance-proof.start;proof.landed=boundToCoast()
  const d=uniforms.trench.value
  const estimate=d.x+151*sin(pos.z*.00206+d.y)+48*sin(pos.z*.00463+d.z)-a.x
  const correct=seaRoad(pos.z-a.z,roadNumber(pos.x-a.x))
  const error=Math.abs(estimate-correct)
  if(error>.0001||!Number.isFinite(estimate))throw Error('lane went astray '+error)
  if(x!==a.x||z!==a.z)proof.shifts.push({z:pos.z-a.z,error,y:pos.y})
  proof.visits=ocean.known.length;proof.count=count
 }
}
module.exports={soloRun}
if(require.main===module)run(async({p,width,assert,out,snap,open})=>{
 await p.evaluate(soloRun)
 const run=await p.evaluate(()=>{
  for(let j=0;j<2700;j++)frameNote(j/30,1/30)
  return proof
 })
 console.log('solo',width,run)
 assert.ok(!run.seams&&run.nearest>240&&!run.events&&!run.visits&&run.count===0&&run.shifts.length>0)
 assert.ok(run.discrepancy<.0001&&run.distance>2000)
 await snap('unbroken-horizon')
 await p.evaluate(()=>{maySave=false;localStorage.clear()})
 await open()
 await p.evaluate(soloRun)
 const stress=await p.evaluate(()=>{
  for(let j=0;j<60*156;j++)frameNote(j/60,1/60,true)
  return proof
 })
 console.log('pressure',width,stress)
 assert.ok(stress.roll>.94&&stress.bank>.39&&stress.min<=1.56&&stress.max>=25&&stress.shifts.length>=2&&!stress.events&&!stress.seams)
 assert.ok(stress.dy<.85&&!stress.landed&&stress.discrepancy<.17)
 for(const [kind,id] of Object.entries({day:0,night:2,voyage:4})){
  await p.evaluate(id=>{
   const o=shelf.root.position,z=-865
   pos.set(seaRoad(z)+o.x+5,34,z+o.z);yaw=roadHeading(z);tilt=0;speed=15;stick.x=stick.y=0
   az=-.03;el=-.38;changeSky(id,true)
   recenterSea();advance(4,.025)
  },id)
  await snap('deep-'+kind)
 }
 await p.evaluate(()=>{openMap();nearbyChart()})
 await snap('deep-chart')
 const chart=await p.evaluate(()=>({bands:chartEl.querySelectorAll('[data-depth]').length,
  scale:chartView.scale,events:journal.eventsOn,logical:travelSpeed(),fps:$('velocity').textContent}))
 assert.ok(chart.bands===1&&!chart.events&&chart.scale>.3)
 fs.writeFileSync(path.join(out,'depth-'+width+'.json'),JSON.stringify({run,stress,chart},null,2))
})
