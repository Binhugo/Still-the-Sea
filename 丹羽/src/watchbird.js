// Gulls reinforce high ground. Both local and distant workers leave player
// cuts alone, even while the currents are being recalculated.
function gullTerrace(r,n=3){
 if(!r||r.wild||!isles.includes(r))return false
 const reach=reefSize(tideCore(r)+n)*1.23
 const ox=r.x-shelf.root.position.x,oz=r.z-shelf.root.position.z
 if(ocean.bays.some(b=>Math.hypot(b.x-ox,b.z-oz)<reach+24))return false
 if(shelf.edits.length){
  const own=shoreIndex(r)
  let linked=0
  for(const p of shelf.edits){
   const d=Math.hypot(p.x-ox,p.z-oz)
   if(d>reach+9||d<2.6)continue
   if(p.id!==own||++linked>=2)return false
  }
 }
 return true
}
function gullSite(r,n,offset=0){
 if(!gullTerrace(r,n))return null
 if(!r.radii)shapeCoast(r)
 const steady={...r,mesh:null},plots=(r.decor||[]).map(d=>({...lotAt(steady,d.slot,d),r:structures[d.key].r}))
 const station=hearth.stations[shoreIndex(r)]
 if(station)plots.push({...lotAt(steady,8,station),r:structures.lodge.r})
 for(const f of [.34,.18,.51,0])for(let i=0;i<(f?12:1);i++){
  const a=r.seed*.07+i*2.4+offset,d=coastRadius(steady,a)*f
  const p=V(d*sin(a),0,d*cos(a))
  if(plots.some(q=>metersTo(p,q)<.57+q.r*q.scale))continue
  const x=r.x+p.x,z=r.z+p.z
  p.set(x,landY(steady,x,z),z)
  if(p.y<1.24||landBlocked(p))continue
  if((r.lots||[]).some(q=>Math.hypot(q.x+r.x-x,q.z+r.z-z)<.5+q.r))continue
  if(groundMode()&&Math.hypot(x-pos.x,z-pos.z)<1.8)continue
  return p
 }
 return null
}
function gullCarry(origin,r,amount,offset=0){
 const p=gullSite(r,amount,offset)
 if(!p)return false
 if(!origin){
  const was=r.n
  r.n+=amount;count+=amount;journal.assists+=amount
  if(r.mesh)rebuildLand(r,was)
  else shapeCoast(r)
  disturbWater(r.x,r.z,reefRadius(r)+10)
  markJournal();return true
 }
 const seconds=roofArc(origin,p,max(.62,metersTo(origin,p)/29,Math.sqrt(max(0,origin.y-p.y)/7)+.16),r)
 if(!Number.isFinite(seconds)||seconds>6)return false
 const v=p.clone().sub(origin).divideScalar(seconds)
 v.y+=seconds*7
 const o=rock(scene,.234,0xdfb45c)
 o.position.copy(origin)
 falls.push({o,v,left:seconds,reef:r,amount,source:'friend',skips:0,guard:true})
 return true
}
