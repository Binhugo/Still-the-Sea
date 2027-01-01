// Only this family carries the cream cut on the right fluke. Event whales,
// general sighting totals and opened journal entries do not identify a family.
function unmarkedPassage(){
 return {met:0,away:false,level:0,miles:0,place:null,family:0,notch:0,seen:0,water:null,offshore:0,diverted:false}
}
function passageRecord(v,ok,nat,valid){
 const h=v.ocean.herd
 if(v.version<6){
  const out=unmarkedPassage()
  out.met=h.met;out.miles=h.miles||0
  if(h.met&&h.place){
   out.place=h.place;out.family=1;out.notch=1;out.seen=1
   out.water=waterwayOf(h.place[0],h.place[1])
  }
  return out
 }
 ok(nat(h.family,1)&&h.notch===h.family&&nat(h.seen,15)&&nat(h.offshore,2200)&&typeof h.diverted==='boolean')
 ok(h.water===null||valid(h.water,3)&&h.water.every(Number.isSafeInteger)&&nat(h.water[2],2))
 if(!h.family)ok(!h.away&&!h.level&&!h.seen&&!h.offshore&&!h.diverted&&!h.water&&!h.place)
 else{
  ok(h.place&&h.water&&h.met>h.level&&h.seen===(1<<(h.level+1))-1)
  ok(!h.away||h.offshore>=1410)
 }
 return {met:h.met,level:h.level,miles:h.miles,place:h.place,away:h.away,family:h.family,
  notch:h.notch,seen:h.seen,water:h.water,offshore:h.offshore,diverted:h.diverted}
}
function waterwayOf(x,z){
 const i=roadNumber(x),side=x-seaRoad(z,i)
 return [i,Math.round((z+790)/seaSpan),side< -32?0:side>82?2:1]
}
function nextAge(){
 const h=ocean.herd
 return h.family&&h.away&&h.offshore>=1410?min(3,h.level+1):h.level
}
// Distance while out of sight. Do not charge time, inactive/offline sessions,
// jumps to a restored island, or travel with encounters switched off.
function apartAtSea(){
 const h=ocean.herd
 const dt=family.enabled?max(0,tripDistance-family.odometer):0
 family.odometer=tripDistance;family.enabled=journal.eventsOn&&flying&&!opening.active
 if(!journal.eventsOn||!flying||opening.active||paused||pending||boundToCoast()||!h.family||h.away||!h.place||family.pod)return
 const root=shelf.root.position
 const d=Math.hypot(h.place[0]+root.x-pos.x,h.place[1]+root.z-pos.z)
 if(d<235){
  h.offshore=0;family.carry=0
  return
 }
 family.carry+=min(dt,8)
 const whole=Math.floor(family.carry)
 family.carry-=whole
 h.offshore=min(2200,h.offshore+whole)
 if(h.offshore>=1410&&d>1340){
  h.away=true
  ocean.revision++
 }
}
const visibleFin=V()
function witnessWhale(p,top){
 // Use the player's actual lens, including a held or manual look.
 cam.updateMatrixWorld()
 visibleFin.set(p.x,top,p.y).project(cam)
 if(Math.abs(visibleFin.x)>.945||Math.abs(visibleFin.y)>.92||visibleFin.z< -1||visibleFin.z>=1)return false
 const eye=cam.position
 if(!nearBank(eye.x,eye.z))return true
 for(let j=1;j<17;j++){
  const k=j/17,x=eye.x+(p.x-eye.x)*k,z=eye.z+(p.y-eye.z)*k
  if(max(groundSurface(x,z),rockyHeight(x,z,.2))>eye.y+(top-eye.y)*k)return false
 }
 return true
}
function markPassage(a){
 const h=ocean.herd
 h.met=min(1e9,h.met+1)
 h.family=h.notch=1;h.level=a.stage;h.seen|=1<<a.stage
 h.miles=Math.floor(keptDistance+tripDistance)
 h.away=false;h.offshore=0
 a.seen=true;family.carry=0
 ocean.revision++
}
function rememberPassage(a){
 if(!a.seen)return
 const h=ocean.herd,origin=shelf.root.position
 const x=a.root.position.x-origin.x,z=a.root.position.z-origin.z
 const round=n=>Math.round(n*100)/100
 h.place=[round(x),round(z),round(wrapAngle(a.dir)),round(a.age)]
 const course=waterwayOf(x,z)
 if(!h.water||course.some((n,i)=>n!==h.water[i]))h.water=course
 if(a.lastTurn&&!h.diverted){h.diverted=true;ocean.revision++}
}
function migrationTarget(x,z,dir){
 const root=shelf.root.position,px=x-root.x,pz=z-root.z,i=roadNumber(px)
 if(Math.abs(px-seaRoad(pz,i))>310)return dir
 const north=cos(dir)>=0?1:-1
 const ahead=seaRoad(pz-146*north,i)+51
 return wrapAngle(Math.atan2(px-ahead,north*146))
}
// A migrating group stays close to the deep side. Its guide point is ahead
// of the flight, so following a contour is enough to encounter it naturally.
function alongFault(x,z){
 const i=roadNumber(x),u=x-seaRoad(z,i)
 if(Math.abs(u)>206)return false
 const j=Math.round((z+817)/seaSpan)
 const windowZ=j*seaSpan-817+128*sin(i*7+j*13)
 if(Math.abs(z-windowZ)>204)return false
 const dir=roadHeading(z,i)+(cos(yaw)<0?PI:0)
 if(cos(yaw-dir)<.37)return false
 const next=z-154*cos(yaw),far=seaRoad(next,i)+48
 const px=far+shelf.root.position.x,pz=next+shelf.root.position.z
 const d=Math.hypot(px-pos.x,pz-pos.z)
 if(d<96||d>228||((px-pos.x)*sin(yaw)+(pz-pos.z)*cos(yaw))>-.65*d)return false
 if(!familyLane(px,pz,dir,34,151))return false
 newPassage(px,pz,dir,0,true)
 return true
}
