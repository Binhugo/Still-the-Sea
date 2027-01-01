// Sea coordinates follow the original shoal datum across world-origin shifts.
// Persist facts only. Meshes, moving water, local hints and held input are transient.
const voyageFormat=6, seaEdition='7.0.0-test.1', tidePeriod=240,seaSpan=1840
function quietOcean(){
 return {clock:218,known:[],last:null,bays:[],spits:[],marks:[],flights:[0,0,0],herd:unmarkedPassage(),trace:0,revision:0}
}
let ocean=quietOcean()
const seaMoment={nextScan:0,saveAt:9,chartAfter:0,near:null,cell:'',points:[],visit:null,move:null,trail:null,forecast:null,escape:null,
 steer:0,gust:0,practice:0,breakTime:0,showWind:0,shoreCode:'',lastFeet:0,correction:0}
function oceanRecord(v){
 if(v.version<4){
  const result=quietOcean()
  // Only old causeways have explicit ownership and coordinates.
  if(Array.isArray(v.shoals)&&v.shoals.length<=21000)result.marks=v.shoals.map(r=>[...r,1,2])
  return result
 }
 const a=v.ocean,ok=(q)=>{if(!q)throw Error('海域记录不完整')}
 const nat=(n,lim=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=lim
 const valid=(p,n)=>Array.isArray(p)&&p.length===n&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<2.1e9)
 ok(a&&Number.isFinite(a.clock)&&a.clock>=0&&a.clock<tidePeriod&&nat(a.revision,Number.MAX_SAFE_INTEGER))
 ok(a.last===null||valid(a.last,3))
 ok(Array.isArray(a.known)&&a.known.length<=11000)
 const ids=new Set()
 for(const s of a.known){
  ok(valid(s,3)&&s.every(Number.isSafeInteger)&&Math.abs(s[0])<=1e6&&Math.abs(s[1])<=1e6&&nat(s[2],255))
  const k=s[0]+','+s[1];ok(!ids.has(k));ids.add(k)
 }
 ok(Array.isArray(a.spits)&&a.spits.length<=v.reefs.length&&a.spits.every(i=>nat(i)&&v.reefs[i]))
 const precise=new Map()
 for(const [id,x,z,n] of v.shoals||[]){
  const k=[id,x,z].join()
  precise.set(k,(precise.get(k)||0)+n)
 }
 ok(Array.isArray(a.marks)&&a.marks.length<=30000)
 const sum=new Map()
 for(const row of a.marks){
  ok(valid(row,6)&&nat(row[5],2))
  const [id,x,z,n,kind]=row
  ok(nat(id)&&v.reefs[id]&&nat(n)&&n>0&&nat(kind,1))
  if(kind){
   const k=[id,x,z].join()
   ok(precise.get(k)>=n)
   precise.set(k,precise.get(k)-n)
  }
  sum.set(id,(sum.get(id)||0)+n)
  ok(sum.get(id)<=v.reefs[id][2])
 }
 ok(valid(a.flights,3)&&a.flights.every(x=>nat(x)))
 ok(a.herd&&nat(a.herd.met)&&typeof a.herd.away==='boolean'&&nat(a.herd.level,3)&&nat(a.trace,255))
 ok(a.herd.place==null||valid(a.herd.place,4)&&a.herd.place[3]>=0)
 ok(a.herd.miles==null||nat(a.herd.miles,Number.MAX_SAFE_INTEGER))
 return {clock:a.clock,known:a.known,last:a.last,bays:readBayRecord(v,ok,nat,valid),spits:a.spits,marks:a.marks,flights:a.flights,
  herd:passageRecord(v,ok,nat,valid),trace:a.trace,revision:a.revision}
}
function oceanData(){
 const last=[pos.x-shelf.root.position.x,pos.z-shelf.root.position.z,wrapAngle(yaw)].map(x=>Math.round(x*1000)/1000)
 return {...ocean,last,spits:isles.flatMap((r,i)=>r.tidal?[i]:[])}
}
function oceanPlayed(){return !!(ocean.known.length||ocean.herd.met||ocean.flights.some(Boolean)||ocean.revision||tripDistance>45)}
function wakeOcean(record){
 ocean=record.ocean||quietOcean()
 resetInlets()
 endPassage();family.odometer=tripDistance;family.probe=family.carry=0
 restRidge();rising.whiskers.clear()
 seaMoment.cell=''
 seaMoment.nextScan=0
}
function lostAtSea(){
 if(!ocean.last)return
 const [x,z,angle]=ocean.last
 pos.set(x+shelf.root.position.x,11,z+shelf.root.position.z)
 yaw=angle;tilt=0
}
function seaLabel(record){
 const a=record?.ocean
 if(!a)return ''
 const p=a.last||[0,0],m=a.marks?.at(-1)
 const where=m?' · 落石 '+Math.round(m[1])+','+Math.round(m[2]):''
 return ' · '+a.known.length+' 片海 · '+Math.round(p[0])+','+Math.round(p[1])+where+' · '+a.revision+' 次变动'
}
function seaTime(seconds=0){
 return (ocean.clock+seconds)%tidePeriod
}
function tidalLevel(seconds=0){
 return .53-.55*cos(seaTime(seconds)*2*PI/tidePeriod)
}
function tidalPhase(){
 const p=seaTime()
 return p<23||p>217?'低潮':p<98?'涨潮':p<142?'满潮':'退潮'
}
function atEbb(){return seaTime()>=142||seaTime()<=23}
function tickSea(dt){
 if(!flying||opening.active||paused||pending)return
 ocean.clock=seaTime(dt)
 if(t>=seaMoment.saveAt){
  seaMoment.saveAt=t+18
  if(oceanPlayed()&&!seaMoment.move)saveSea()
 }
}
