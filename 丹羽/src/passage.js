// A family that can be met repeatedly. No event marker, prompt or collectible.
// Location is saved in sea coordinates. Only a close sighting updates its story.
const family={pod:null,probe:0,quiet:0,odometer:0,carry:0}
function whaleWind(parent){
 const faces=[]
 for(let i=0;i<12;i++){
  const a=i*2.4,r=.32+i*.067
  const x=r*sin(a),z=r*cos(a),h=2.75+1.31*sin(i*5.4)
  const vx=cos(a),vz=-sin(a)
  faces.push([0xd8e9e6,[.13*x,0,.13*z],[x,h,z],[x+.28*vx,h-.58,z+.28*vz]])
  // Fine paper flecks condense at the top of each exhalation.
  for(let j=0;j<2;j++){
   const k=1.25+.65*j,y=h+.16+j*.52,d=.11+.08*sin(i*49+j*5)
   const u=x*k,v=z*k
   faces.push([j?0xb0d1d7:0xe5f2ed,[u-vx*d,y-.46,v-vz*d],[u*.91,y+d,v*.91],[u+vx*d,y-.15,v+vz*d]])
  }
 }
 const mat=signalStock.clone();mat.transparent=true;mat.depthWrite=false
 const mist=folded(parent,faces,mat)
 mist.visible=false
 return mist
}
function newPassage(x,z,dir,age=0,migrating=false){
 if(family.pod)return family.pod
 const stage=nextAge()
 const root=group(scene,x,0,z)
 const members=(stage===3?[0,1,2]:[0,1]).map(i=>{
  const part=blueWhale(root,i===1)
  const spray=whaleWind(root)
  const size=i===0?.94:i===1?[.49,.71,.89,.94][stage]:.385
  part.whale.scale.setScalar(size)
  return {...part,spray,notched:i===1}
 })
 root.rotation.y=dir
 family.pod={root,members,age,stage,migrating,bearing:dir,dir,dive:1,seen:false,pause:0,probe:0,
  width:26,lastTurn:0,exposure:0,turn:0,shy:0,rate:1,chart:estuary.changed,anchor:[x-shelf.root.position.x,z-shelf.root.position.z]}
 return family.pod
}
function endPassage(){
 const a=family.pod
 if(!a)return
 for(const u of uniforms.swims.value)u.set(0,0,0,0)
 scene.remove(a.root)
 a.root.traverse(o=>o.geometry?.dispose())
 for(const m of a.members)m.spray.material.dispose()
 family.pod=null
 family.probe=t+5
}
function whaleBodySpace(x,z){
 const a=family.pod
 if(!a||a.dive>.94)return 0
 const b=a.root.position,p=x-b.x,q=z-b.z
 if(Math.abs(p)>64||Math.abs(q)>64)return 0
 const s=sin(a.dir),c=cos(a.dir)
 let y=0
 for(const {whale} of a.members){
  const gap=Math.hypot((p*c-q*s-whale.position.x)*1.1,(p*s+q*c-whale.position.z)*.61)
  y=max(y,max(0,4.55*whale.scale.x+whale.position.y)*bell(gap-11*whale.scale.x,14))
 }
 return y
}
function familyLane(x,z,a,pad=19,length=86){
 if((family.pod?.stage??nextAge())===3)pad=max(pad,31)
 const dx=-length*sin(a),dz=-length*cos(a)
 if(!clearSeaLane(x,z,pad,dx,dz))return false
 // A safe line also needs a turning pocket for the calf and a deep exit.
 const ox=shelf.root.position.x,oz=shelf.root.position.z
 for(const c of estuary.rings){
  if(c.d>124)continue
  for(let j=0;j<=8;j++){
   const xx=x+dx*j/8-ox,zz=z+dz*j/8-oz
   if(Math.hypot(xx-c.bay.x,zz-c.bay.z)>c.size+pad)continue
   const g=c.grid,k=inletIndex(g,xx,zz)
   if(k>=0&&(g.rank[k]<4||g.width[k]*g.step<150))return false
  }
 }
 const q=seaMoment.near
 if(q)for(let i=0;i<=6;i++)if(Math.hypot(x+dx*i/6-q.x,z+dz*i/6-q.z)<62+pad)return false
 return true
}
function pickPassage(){
 if(wonder||encounter||mail||groundMode()||shelf.mode||seaMoment.move||smallFold.visible)return
 const h=ocean.herd,datum=shelf.root.position
 const x=pos.x-datum.x,z=pos.z-datum.z
 const log=h.place
 if(log&&!h.away){
  if(Math.hypot(log[0]-x,log[1]-z)<214){
   // Reopening a save after the player closed the channel must not trap
   // the family inside a new bank. Look for a safe exit further outside it.
   const px=log[0]+datum.x,pz=log[1]+datum.z
   for(const r of [0,62,102,146])for(const d of (r?[0,1.34,-1.34,2.87]:[0])){
    const dir=log[2]+d,xx=px-r*sin(dir),zz=pz-r*cos(dir)
    if(metersTo(pos,{x:xx,z:zz})>235||!familyLane(xx,zz,dir,27,54))continue
    const a=newPassage(xx,zz,dir,log[3],true)
    a.seen=true;a.dive=r?1:.67;a.lastTurn=r?1:0
    return
   }
   return
  }
  return
 }
 if((h.away||Math.abs(x)>248||z< -1300)&&alongFault(x,z))return
 // A first open-water lane beyond the shoal. Other sections are very quiet.
 const i=Math.round(x/seaSpan),j=Math.round((z+744)/seaSpan)
 const first=!i&&!j,random=seeded(i*8311^j*29821^578933)
 if(!first&&random()>.27)return
 const cx=i*seaSpan+(first?0:(random()-.5)*920),cz=j*seaSpan-794
 if(Math.hypot(x-cx,z-cz)>269)return
 const dir=first?-.84:(random()-.5)*PI
 const px=pos.x-157*sin(yaw)-22*cos(yaw),pz=pos.z-157*cos(yaw)+22*sin(yaw)
 if(!familyLane(px,pz,dir,32,175))return
 newPassage(px,pz,dir,0,true)
}
function trackPassage(dt){
 apartAtSea()
 if(paused||pending)return
 if(!journal.eventsOn||!flying||opening.active){endPassage();return}
 let a=family.pod
 if(!a){
  if(family.probe>t)return
  family.probe=t+1.1
  pickPassage()
  a=family.pod
  if(!a)return
 }
 const p=a.root.position,dist=metersTo(pos,p)
 if(dist>290){endPassage();return}
 a.age+=dt
 if(t>=a.probe||a.chart!==estuary.changed){
  a.chart=estuary.changed
  a.probe=t+.38
  if(a.migrating&&t>a.shy){
   const goal=migrationTarget(p.x,p.z,a.dir)
   const seek=a.dir+clamp(wrapAngle(goal-a.dir))*.68
   if(familyLane(p.x,p.z,seek,29,135))a.bearing=seek
  }
  const blocked=!familyLane(p.x,p.z,a.dir,a.stage>=2?30:24,42)
  const danger=blocked||!familyLane(p.x,p.z,a.bearing,26,104)
  if(danger){
   const side=a.lastTurn||1
   let escape=false
   for(const d of [.4,-.4,.82,-.82,1.22,-1.22,1.8,-1.8,2.42,-2.42,3]){
    const off=side*d
    if(!familyLane(p.x,p.z,a.dir+off,26,108))continue
    a.bearing=a.dir+off;a.lastTurn=Math.sign(off);escape=true;break
   }
   if(!escape||blocked)a.shy=t+2.6
  }
  a.blocked=blocked||t<a.shy
 }
 a.turn+=(clamp(wrapAngle(a.bearing-a.dir)*1.3)*.32-a.turn)*(1-exp(-dt*2.4))
 a.dir+=a.turn*dt
 a.rate+=((a.blocked?.53:1)-a.rate)*(1-exp(-dt*1.65))
 const step=dt*4.14*a.rate
 a.root.rotation.y=a.dir
 const sink=a.blocked||encounter||wonder||mail||smallFold.visible
 a.dive+=((sink?1:0)-a.dive)*(1-exp(-dt*(sink?1.2:.88)))
 p.x-=step*sin(a.dir);p.z-=step*cos(a.dir)
 const dx=sin(a.dir),dz=cos(a.dir)
 uniforms.fin.value.set(dx,dz)
 let visible=false
 const looking=!a.seen&&dist<119&&!sink&&a.dive<.17
 for(const [i,unit] of a.members.entries()){
  const {whale,swim,spray}=unit
  const delay=i===0?3.02:i===1?[4.51,3.48,2.39,2.16][a.stage]:3.79
  const clock=a.age-delay
  const phase=clock*.73
  const size=whale.scale.x
  const y=(-1.29+1.87*sin(phase)-1.04*cos(phase*2+.2))*size-11*a.dive
  const side=(i===0?-8.65:i===1?(a.stage===3?5.35:9.62):19.35)+1.36*sin(.42*clock+.35*i)
  const front=(i===0?-3:i===1?[10,-7,-12,-12][a.stage]:2.8)+1.92*sin(.33*clock)
  whale.position.set(side,y,front)
  uniforms.swims.value[i].set(p.x+dz*side+dx*front,p.z-dx*side+dz*front,size,ease01((y/size+5.7)/4.1))
  whale.rotation.set(.14*cos(phase),.072*sin(.27*clock),.11*sin(phase))
  swim(clock*.75)
  const puff=((phase-.82+2*PI)%(2*PI))/1.62
  spray.visible=puff<1&&a.dive<.14
  if(spray.visible){
   spray.position.set(side+1.42*puff,y+2.86*size+1.35*puff,front-5.4*size)
   spray.rotation.z=-.16-.23*puff
   const mist=Math.sqrt(size)
   spray.scale.set((.17+1.82*puff)*mist,(.19+1.4*ease01(puff*2.4))*mist,mist*(.14+puff))
   spray.material.opacity=.88*ease01(puff/.14)*bell(puff-.39,.61)*(1-uniforms.air.value.x*.46)
  }
  const top=y+2.65*size
  if(looking&&i===a.members.length-1&&top>.05){
   visible=witnessWhale(uniforms.swims.value[i],top)
  }
 }
 if(visible){
  a.exposure+=dt
  if(a.exposure>=.28)markPassage(a)
 }else a.exposure=max(0,a.exposure-1.65*dt)
 rememberPassage(a)
}
