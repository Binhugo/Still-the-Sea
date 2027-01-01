// The same wave field as the sea shader, sampled for stone impacts.
function swell(x,z,clock=t){
 const phase=uniforms.swellShift.value
 const g=uniforms.glass.value
 let calm=g.z*(1-ease01((Math.hypot(x-g.x,z-g.y)-29)/19))
 for(const u of uniforms.lee.value)if(u.w>.001)calm=max(calm,u.w*bell(Math.hypot(x-u.x,z-u.y)-u.z*.36,u.z*.64))
 const cove=uniforms.haven.value
 if(cove.w>.001)calm=max(calm,cove.w*bell(Math.hypot(x-cove.x,z-cove.y)-cove.z*.46,cove.z*.54))
 const shore=tideFactor(x,z)
 calm=max(calm,shore*.988)
 return (shore?shore*tidalLevel(clock-t):0)+(1-.994*calm)*(uniforms.climate.value.y*.24*sin(.126*x+.28*z+clock*.63+phase.x)+.58*sin(.126*x+.28*z+clock*1.03+phase.x)+.31*sin(.45*x-.186*z+clock*1.49+phase.y)
  +.17*sin(.18*x+.67*z-clock*1.85+phase.z)+.09*sin(-.87*x+.57*z+clock*2.1+phase.w))
}
const sprayShape=new T.OctahedronGeometry(1)
const sprayPaper=new T.MeshBasicMaterial({color:0xd8eaf0,transparent:true,opacity:.87,depthWrite:false})
const spray=new T.InstancedMesh(sprayShape,sprayPaper,144)
spray.frustumCulled=false
spray.count=0
scene.add(spray)
const bits=[],dropTransform=new T.Object3D()
let rippleTime=-10
function sprayBit(x,y,z,vx,vy,vz,size,life){
 if(bits.length>=144)bits.shift()
 bits.push({x,y,z,vx,vy,vz,size,life,start:t})
}
function splashAt(point){
 if(liveSound&&acoustics){
  const dx=point.x-pos.x,dz=point.z-pos.z,dist=Math.hypot(dx,dz,pos.y)
  acoustics.splash(dist,(dx*cos(yaw+az)-dz*sin(yaw+az))/max(1,dist))
 }
 rippleTime=t
 uniforms.ripple.value.set(point.x,point.z,0,1)
 for(let i=0;i<44;i++){
  const angle=2*PI*i/44,r=1+Math.random()*4
  sprayBit(point.x,max(.13,point.y),point.z,sin(angle)*r,3+Math.random()*6,cos(angle)*r,.04+.08*Math.random(),.56+Math.random()*.65)
 }
}
function waterEffects(dt){
 const u=uniforms.ripple.value,age=t-rippleTime
 u.z=Math.sqrt(max(0,age))*6.25
 u.w=max(0,1-age*.45)
 if(pos.y<2.8&&speed>7&&Math.random()<dt*(2.8-pos.y)*max(20,speed*2)){
  for(const s of [-1,1]){
   const spread=(.82+Math.random()*.73)*s
   const x=pos.x+spread*cos(yaw)+sin(yaw),z=pos.z-spread*sin(yaw)+cos(yaw)
   sprayBit(x,swell(x,z)+.24,z,spread*cos(yaw),1.3+Math.random()*2,-spread*sin(yaw),.018+.02*Math.random(),.45)
  }
 }
 let idx=0
 for(let i=bits.length-1;i>=0;i--){
  const b=bits[i],a=t-b.start
  if(a>b.life){bits.splice(i,1);continue}
  const scale=b.size*(1-a/b.life)
  dropTransform.position.set(b.x+b.vx*a,b.y+b.vy*a-7*a*a,b.z+b.vz*a)
  dropTransform.scale.set(scale,scale*(1.25+max(0,b.vy-14*a)*.49),scale)
  dropTransform.rotation.set(b.vz*.17,a*6,-b.vx*.17)
  dropTransform.updateMatrix()
  spray.setMatrixAt(idx++,dropTransform.matrix)
 }
 spray.count=idx
 spray.visible=idx>0
 if(idx)spray.instanceMatrix.needsUpdate=true
}
// Compute one ballistic arc for both the range cue and the actual stone.
// Search only while the arc is low enough to touch a crest. The contact
// time is independent of the rendering rate, including during a fast dive.
const launchVelocity=V()
function castStone(origin,v){
 const forward=speed*cos(tilt)+13
 v.set(-sin(yaw)*forward,.75+speed*sin(tilt)*.54,-cos(yaw)*forward)
 const eta=h=>(v.y+Math.sqrt(max(0,v.y*v.y+28*(origin.y-h))))/14
 const end=eta(0)
 const above=s=>origin.y+s*(v.y-7*s)>max(0,swell(origin.x+v.x*s,origin.z+v.z*s,t+s))
 let lo=origin.y<1.41?0:max(0,eta(1.41))
 if(!above(lo))return lo
 while(lo<end){
  let hi=min(end,lo+.01)
  if(!above(hi)){
   for(let j=0;j<9;j++){
    const mid=(lo+hi)/2
    if(above(mid))lo=mid
    else hi=mid
   }
   return hi
  }
  lo=hi
 }
 return end
}
function scatterChips(point){
 for(let i=0;i<19;i++){
  const a=2*PI*i/19,f=.72+Math.random()*2.7
  sprayBit(point.x,point.y+.19,point.z,f*sin(a),1+Math.random()*3,f*cos(a),.025+.047*Math.random(),.26+Math.random()*.34)
 }
}
function stoneTarget(from,land){
 // A player above an island can always add to its coast, even at the
 // altitude ceiling. In open water the original forward throw is unchanged.
 if(coast.mode==='circle')return coast.reef
 if(nearTidalBed(land)||isProtectedSea(land))return null
 if(guide&&goal&&metersTo(from,goal)<reachOf(goal))return goal
 const here=findReef(from,nearReefs)
 if(here)return here
 if(guide&&goal&&metersTo(land,goal)<reachOf(goal))return goal
 return findReef(land)
}
// The stone's vertical curve is a straight chord plus 7*t²*u*(1-u).
// At a roof, checking entry and exit suffices, since the arc is concave.
// Avoid landing inside a tree or house by moving along the same coast.
function roofArc(origin,end,seconds,land){
 const dx=end.x-origin.x,dz=end.z-origin.z,dd=dx*dx+dz*dz
 if(dd<.001||!land.mesh)return seconds
 const s=land.mesh.scale.x,y=land.mesh.scale.y
 let time=seconds
 function check(x,z,r,top){
  const u=land.x+x*s-origin.x,v=land.z+z*s-origin.z
  const rad=r*s+.23,dist=u*u+v*v,proj=(u*dx+v*dz)/dd
  const chord=rad*rad-dist+proj*proj*dd
  if(chord<=0)return
  const half=Math.sqrt(chord/dd),a=proj-half,b=proj+half
  if(a>=1||b<=0)return
  const height=top*y+.24
  if(b>=1&&end.y<height){time=Infinity;return}
  if(a<=0&&origin.y<height)return // e.g. the mill launches from its own wheel
  for(const w of [a,b]){
   if(w<=0||w>=1)continue
   const gap=height-origin.y-w*(end.y-origin.y)
   if(gap>0)time=max(time,Math.sqrt(gap/(7*w*(1-w))))
  }
 }
 for(const o of land.obstacles){
  if(o.rock)continue
  if(o.grove)for(const tree of o.grove)check(tree.u,tree.v,tree.r,o.h)
  else check(o.x,o.z,o.r,o.h)
 }
 return time
}
function shoreShot(origin,land,bearing,fraction,target){
 let best=Infinity,chosen=0
 const point=V()
 const unit=max(3.4,reefSize(land.n)*fraction)
 for(let i=0;i<=20;i++){
  const delta=(i%2===1?1:-1)*Math.ceil(i/2)*min(.24,2.9/unit)
  const angle=bearing+delta
  const r=coastRadius(land,angle)*fraction*max(1,land.mesh?.scale.x||1)
  point.set(land.x+r*sin(angle),0,land.z+r*cos(angle))
  point.y=max(.06,landY(land,point.x,point.z),shoalFloor(point.x,point.z))
  const base=max(.4,metersTo(origin,point)/36,(1.4+Math.sqrt(1.96+28*max(0,origin.y-point.y)))/14)
  const safe=roofArc(origin,point,base,land)
  const score=safe+Math.abs(delta)*.73
  if(score<best||i===0){target.copy(point);best=score;chosen=Number.isFinite(safe)?safe:base}
  if(score<=base+.24)break
 }
 return chosen
}
function shotPlan(origin,v,selected=null,offset=0){
 let seconds=castStone(origin,v)
 const projected=origin.clone().addScaledVector(v,seconds)
 projected.y-=7*seconds*seconds
 const reef=selected||stoneTarget(origin,projected)
 if(!reef)return {seconds,reef,point:projected}
 const dx=origin.x-reef.x,dz=origin.z-reef.z,range=Math.hypot(dx,dz)
 const above=range<reefSize(reef.n)*.73
 const a=(above?yaw+PI:Math.atan2(dx,dz))+offset
 const fraction=above?.68:.9
 const target=V()
 seconds=shoreShot(origin,reef,a,fraction,target)
 const dist=metersTo(origin,target)
 v.copy(target).sub(origin).divideScalar(seconds)
 v.y+=7*seconds
 function clear(s){
  const x=origin.x+v.x*s,z=origin.z+v.z*s
  return origin.y+s*(v.y-7*s)>max(0,landY(reef,x,z),shoalFloor(x,z),swell(x,z,t+s))
 }
 let lo=0
 const samples=max(10,Math.ceil(dist*1.4))
 for(let i=1;i<=samples;i++){
  let hi=i/samples*seconds
  if(!clear(hi)){
   for(let k=0;k<9;k++){
    const middle=(lo+hi)*.5
    if(clear(middle))lo=middle
    else hi=middle
   }
   seconds=hi
   break
  }
  lo=hi
 }
 target.copy(origin).addScaledVector(v,seconds)
 target.y-=7*seconds*seconds
 return {seconds,reef,point:target}
}
function tossFrom(origin,amount,preferred=null,source='player',offset=0){
 const o=rock(scene,.211+.039*(Math.sqrt(amount)-1),amount>1?0xdfb45c:0xaba698)
 o.position.copy(origin)
 const v=V()
 const {seconds,reef}=shotPlan(o.position,v,preferred,offset)
 const skips=source==='player'&&!reef&&skimCharge===1&&skimming()?2:0
 if(skips)skimCharge=0
 if(!reef&&offset){v.x+=cos(yaw)*offset*14;v.z-=sin(yaw)*offset*14}
 falls.push({o,v,left:seconds,reef,amount,source,skips,base:source==='player'&&!!level('foundation')})
}
function releaseStone(amount=1){
 const point=pebble.getWorldPosition(V())
 if(shelf.mode&&!boundToCoast())layShot(point,amount)
 else tossFrom(point,amount)
 if(level('splitter'))for(const k of [-1,1]){
  if(shelf.mode&&!boundToCoast())layShot(point,1,k*4.4,'shard')
  else tossFrom(point,1,null,'shard',k*.48)
 }
}
function advanceStones(dt){
 for(let i=falls.length-1;i>=0;i--){
  const f=falls[i],{o,v,reef,source}=f
  const p=o.position
  let remaining=dt
  while(remaining>0){
   const step=min(f.left,remaining)
   p.addScaledVector(v,step)
   p.y-=7*step*step
   v.y-=14*step
   o.rotation.x+=step*6
   f.left-=step
   remaining-=step
   if(f.left>1e-10)break
   if(f.skips>0&&!reef&&!findReef(p)&&!nearTidalBed(p)&&!landBlocked(p)){
    bounceAt(f,t-remaining)
    f.skipped=(f.skipped||0)+1
    continue
   }
   if(f.base&&!reef&&!findReef(p)&&!shoalOwner(p,20))f.amount+=7
   const land=f.guard&&(!gullTerrace(reef,f.amount)||landBlocked(p))?null:f.manual?pave(p,f.amount,source):impact(p,reef,f.amount,source)
   scene.remove(o);o.geometry.dispose();o.material.dispose()
   falls.splice(i,1)
   if(land)finishThrow(f,land)
   else if(source==='player'){
    storeStones(min(capacity(),carryCount()+1))
    showLine('这里留给原来的海岸，石头已放回',2)
   }
   break
  }
 }
 waterEffects(dt)
}
