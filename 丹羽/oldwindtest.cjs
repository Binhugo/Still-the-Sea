// This replay starts in the unmodified save created with the 5.0 and 6.0
// clients by voyageupgrade. Launch and approach use ordinary control paths.
const fs=require('node:fs'),path=require('node:path')
const {run}=require('./crossingtest.cjs')
async function loadShore(p,out,open){
 const file=path.join(out,'../upgrade/6-home.json')
 if(!fs.existsSync(file))throw Error('Run voyageupgrade.cjs with the same output folder first')
 await p.evaluate(data=>{
  maySave=false
  localStorage.removeItem(saveKey)
  localStorage.setItem('danyu.reef.6',data)
 },fs.readFileSync(file,'utf8'))
 await open()
}
function takeFlight(clock){
 ocean.clock=clock
 changeSky(0,true);journal.eventsOn=false;windHints.on=false
 keys.ShiftLeft=true
 const {x,z}=namedHome(),h=crossHeading(x,z)
 const s=-19,k=7
 pos.set(x+s*cos(h)+k*sin(h),6,z-s*sin(h)+k*cos(h))
 speed=14;yaw=h-PI/2;tilt=0;el=-.28
 t+=1
 seaMoment.nextScan=0;findWater();arrangeReefs(1)
 window.proof={top:0,peak:0,clearance:500,start:pos.y}
 for(let i=0;i<144;i++){
  advance(1,.025)
  proof.top=max(proof.top,pos.y)
  proof.peak=max(proof.peak,aero.thermal)
  proof.clearance=min(proof.clearance,pos.y-clearance(pos.x,pos.z))
 }
 proof.assist=rising.shore
 proof.gap=!!ocean.bays[0].open
 proof.waterNow=!!estuary.rings[0]?.flow?.open
 proof.stones=count
 return proof
}
function comingHome(){
 const [home,old]=isles
 journal.eventsOn=false;windHints.on=false
 almanac=10;changeSky(4,true)
 ocean.clock=94
 pos.set(old.x+5,10,old.z-5);speed=19;yaw=tilt=0
 arrangeReefs(1)
 landOrFly(old)
 advance(95)
 if(!settled()||coast.reef!==old||!canRide(home))throw Error('could not depart')
 az=-1.66;el=-.14;zoom=1.22;advance(12)
 document.body.classList.add('hide')
 const approach=metersTo(pos,home)
 window.proof={approach,departed:false,arrival:-1,steps:0,stop:0,min:100,peak:0,wind:0,role:old.lots.map(l=>l.key),lane:windLane(0,1)}
 window.frameNote=u=>{
  const d=metersTo(pos,home)
  if(u>=2.6&&!proof.departed){
   rideHome(home);document.body.classList.add('hide')
   proof.departed=windTrip.from===old&&windTrip.to===home
   if(!proof.departed)throw Error('no wind')
  }
  if(proof.departed&&d<25&&proof.arrival<0&&!boundToCoast()){
   keys.ShiftLeft=false;landOrFly(home);proof.arrival=u
  }
  const end=proof.arrival<0?0:u-proof.arrival
  const far=ease01((u-2.6)/2.3)
  az=-1.66*(1-far)-.34*sin(u*.51)*far*ease01((d-50)/100)-2.17*ease01((end-1.7)/5.5)
  el=-.22+.08*(1-far)-.32*ease01((117-d)/90)+.27*ease01((end-.6)/3.5)
  zoom=.94+.28*(1-far)+.29*ease01((104-d)/72)-.32*ease01((end-1.6)/5)
  keys.ShiftLeft=proof.departed&&!boundToCoast()&&d>76
  advance(1,.05)
  proof.steps++
  if(!boundToCoast())proof.min=min(proof.min,pos.y-clearance(pos.x,pos.z))
  proof.peak=max(proof.peak,travelSpeed())
  proof.wind=max(proof.wind,windTrip.bonus)
  if(proof.departed&&settled()&&coast.reef===home){
   proof.stop++
   proof.here=home.lots.map(l=>l.key)
   proof.nest=ocean.bays[0].nest
   proof.open=ocean.bays[0].open
   proof.now=windLane(0,1)
   proof.other=windLane(0,2)
   proof.location=[+pos.x.toFixed(2),+pos.z.toFixed(2)]
  }
 }
}
function verify(a){
 return a.departed&&a.stop>=65&&a.peak<=72&&a.wind>25&&a.min>=1.54&&a.open&&a.nest&&a.now===a.lane+1&&a.other===4&&
  a.role.includes('lamp')&&a.role.includes('oldKnot')&&a.here.includes('redKnot')&&!a.here.includes('oldKnot')
}
module.exports={loadShore,comingHome,verify}
if(require.main===module)run(async({p,open,width,snap,out,assert})=>{
 await loadShore(p,out,open)
 const full=await p.evaluate(takeFlight,120)
 await loadShore(p,out,open)
 const ridge=await p.evaluate(takeFlight,213)
 console.log(width,'glide',ridge,'full',full)
 await snap('past-ridge')
 await loadShore(p,out,open)
 await p.evaluate(comingHome)
 const results=await p.evaluate(()=>{
  for(let i=0;i<28*20;i++)frameNote(i/20)
  return proof
 })
 console.log(width,results)
 await snap('past-home')
 assert(verify(results),JSON.stringify(results))
 assert(full.waterNow&&!ridge.waterNow&&ridge.top>full.top+2&&ridge.peak>full.peak+.15&&ridge.top>ridge.start+2&&ridge.clearance>=1.54&&ridge.stones===80&&ridge.gap,JSON.stringify(ridge))
})
