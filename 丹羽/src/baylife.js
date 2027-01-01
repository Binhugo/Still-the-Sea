// A strand remembers spring high water separately from the water the player
// sees now. No wildlife, cached paths or clocks from outside the game are saved.
function readBayRecord(v,ok,nat,valid){
 if(v.version<5)return []
 const rows=v.ocean.bays,ids=new Set()
 ok(Array.isArray(rows)&&rows.length<=1700)
 return rows.map(b=>{
  ok(b&&valid([b.x,b.z],2)&&nat(b.seed,3)&&nat(b.first,2)&&nat(b.open,2)&&nat(b.marks,7))
  const key=b.x+','+b.z
  ok(!ids.has(key));ids.add(key)
  ok(nat(b.shoal,3)&&nat(b.roots,3)&&typeof b.away==='boolean'&&nat(b.returns,255))
  ok(b.nest===null||valid(b.nest,2)&&Math.hypot(b.nest[0]-b.x,b.nest[1]-b.z)<35)
  return {x:b.x,z:b.z,seed:b.seed,first:b.first,open:b.open,marks:b.marks,
   shoal:b.shoal,roots:b.roots,away:b.away,returns:b.returns,nest:b.nest}
 })
}
function localTideCell(x){return Math.floor((x+inletSpan/2)/inletSpan)*inletSpan}
function bayOrigin(x,z){
 const q=seaMoment.near
 if(q&&Math.hypot(q.ax-x,q.az-z)<89)return q.kind
 return 3
}
function rememberBay(g,spot){
 const {k}=spot,open=soundPassage(g,k).open
 const {x,z}=inletPoint(g,k)
 let b=spot.bay
 if(!b){
  if(ocean.bays.length>=1700)return
  const seed=bayOrigin(x,z)
  b={x,z,seed,first:open,open,marks:open?0:1,roots:0,shoal:!open?0:seed===0?2:seed===3?1:0,
   nest:null,away:false,returns:0}
  ocean.bays.push(b);ocean.revision++
 }else if(open!==b.open){
  if(!open)b.marks|=1
  if(open&&!b.open){b.marks|=2;b.shoal=0}
  if(!open)b.shoal=0
  b.open=open;ocean.revision++
 }
 // Find a genuinely dry foothold, not the point where the water just meets it.
 let rim=-1,best=1e4
 const i=k%g.w,j=Math.floor(k/g.w)
 for(let dz=-15;dz<=15;dz++)for(let dx=-15;dx<=15;dx++){
  const a=(j+dz)*g.w+i+dx
  if(g.depth[a]>-.34||g.bed[a]<1.21)continue
  const cost=dx*dx+dz*dz+max(0,dx+dz*1.37)*3
  if(cost<best){best=cost;rim=a}
 }
 spot.bay=b;spot.rim=rim;spot.size=min(19,max(4.6,g.width[k]*.28))
 spot.foot=rim<0?null:inletPoint(g,rim)
 return spot
}
function readReturn(b,foot,d){
 // A trip has a near gate and a distant gate. Reloading at the default
 // approach to an island, pausing or repeatedly taking off cannot form a trip.
 const a=estuary,key=b.x+','+b.z
 let record=a.watch.get(key)
 if(!record){
  record={bay:b,since:tripDistance,seen:false,remote:false}
  a.watch.set(key,record)
 }
 if(d>=101)return
 if(b.away&&(record.remote||tripDistance>72)){
  b.away=false;b.returns=min(255,b.returns+1)
  if(!b.open){
   b.roots=min(3,b.roots+1)
   if(!b.nest&&foot)b.nest=[foot.x,foot.z]
  }else{
   b.shoal=min(3,b.shoal+1)
   if(b.roots&&b.marks&2)b.marks|=4
  }
  record.since=tripDistance;record.remote=false;ocean.revision++
 }
 record.seen=true
}
function watchDepartures(x,z){
 for(const [key,w] of estuary.watch){
  const b=w.bay,d=Math.hypot(x-b.x,z-b.z)
  if(d>338&&w.seen&&!b.away&&tripDistance-w.since>225){
   b.away=true;w.remote=true;w.seen=false;ocean.revision++
  }
  if(d>880)estuary.watch.delete(key)
 }
}
function indexTidalWorks(){
 const a=estuary
 if(a.known===shelf.edits.length&&a.work===a.changed)return
 a.rows.clear()
 for(const e of shelf.edits){
  const x=localTideCell(e.x),z=localTideCell(e.z),id=x+','+z
  const row=a.rows.get(id)
  if(row)row.count++
  else a.rows.set(id,{x,z,count:1})
 }
 a.known=shelf.edits.length;a.work=a.changed
}
function scanEstuaries(x,z){
 const a=estuary,span=inletSpan,probes=new Map()
 // A halo reaches across the seam of the terrain and water tiles.
 indexTidalWorks()
 watchDepartures(x,z)
 function area(cx,cz){
  if(Math.hypot(x-cx,z-cz)>178)return
  const key=cx+','+cz
  if(!probes.has(key))probes.set(key,{cx,cz,key,old:[],d:Math.hypot(x-cx,z-cz)})
  return probes.get(key)
 }
 for(const b of ocean.bays)area(localTideCell(b.x),localTideCell(b.z))?.old.push(b)
 const cx=localTideCell(x),cz=localTideCell(z)
 if(a.rows.size)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  const u=cx+i*span,v=cz+j*span
  if(Math.hypot(u-x,v-z)>147)continue
  let nearby=0
  for(let p=-1;p<=1;p++)for(let q=-1;q<=1;q++)nearby+=a.rows.get((u+p*span)+','+(v+q*span))?.count||0
  if(nearby>=3)area(u,v)
 }
 a.near=[...probes.values()].sort((p,q)=>p.d-q.d).slice(0,12)
 a.cx=cx;a.cz=cz
 for(const [key,tile] of a.tiles)if(!probes.has(key)||Math.hypot(tile.cx-x,tile.cz-z)>180)a.tiles.delete(key)
}
function pollInlet(p,level){
 const a=estuary
 let g=a.tiles.get(p.key)
 if(!g||g.dirty){
  g=bedInlet(p.cx,p.cz)
  floodInlet(g,1.08)
  for(const pool of bankPools(g,p.old)){
   const v=rememberBay(g,pool)
   if(v)g.coves.push(v)
  }
  a.tiles.set(p.key,g)
 }
 if(!g.coves.length)return g
 if(!g.flooded||Math.abs(g.height-level)>.035||level<.001&&g.height>.001||level>1.078&&g.height<1.078){
  floodInlet(g,level);g.flooded=true
  for(const c of g.coves){
   c.flow=soundPassage(g,c.k,true)
   c.wet=g.depth[c.k]>.027
  }
 }
 return g
}
function flowingWater(dt){
 const a=estuary,base=shelf.root.position,x=pos.x-base.x,z=pos.z-base.z
 if(!ocean.bays.length&&shelf.edits.length<3&&!a.near.length)return
 if(t>=a.scan||Math.abs(a.cx-x)>57||Math.abs(a.cz-z)>57){
  scanEstuaries(x,z)
  a.scan=t+.61
 }
 let budget=1
 const level=tidalLevel(),active=[]
 for(const p of a.near){
  let g=a.tiles.get(p.key)
  const late=!g||g.dirty||g.coves.length&&Math.abs(g.height-level)>.035
  if(late&&budget<=0&&!p.old.length&&!g?.coves.length)continue
  if(late)budget--
  g=pollInlet(p,level)
  for(const c of g.coves){
   const b=c.bay
   c.d=Math.hypot(x-b.x,z-b.z)
   if(c.d>135)continue
   readReturn(b,c.foot,c.d)
   c.grid=g
   active.push(c)
  }
 }
 active.sort((a,b)=>a.d-b.d)
 a.rings=active
 a.look=active[0]||null
 const still=uniforms.haven.value
 const pool=active.find(c=>c.wet&&!c.flow.open)
 if(pool){
  still.x=pool.bay.x+base.x;still.y=pool.bay.z+base.z;still.z=pool.size
 }
 still.w+=((pool?1:0)-still.w)*(1-exp(-dt*4.7))
}
