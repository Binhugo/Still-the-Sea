// A family that can be met repeatedly. No event marker, prompt or collectible.
// Location is saved in sea coordinates. Only a close sighting updates its story.
const family={pod:null,probe:0,quiet:0}
function whaleWind(parent){
 const faces=[]
 for(let i=0;i<12;i++){
  const a=i*2.4,r=.32+i*.067
  const x=r*sin(a),z=r*cos(a),h=2.75+1.31*sin(i*5.4)
  faces.push([0xd8e9e6,[.16*x,0,.16*z],[x,h,z],[x+.23*cos(a),h-.58,z-.23*sin(a)]])
 }
 const mat=paperStock.clone();mat.transparent=true;mat.depthWrite=false
 const mist=folded(parent,faces,mat)
 mist.visible=false
 return mist
}
function newPassage(x,z,dir,age=0){
 const root=group(scene,x,0,z)
 const members=[0,1].map(i=>{
  const part=blueWhale(root,i===1)
  const spray=whaleWind(root)
  part.whale.scale.setScalar(i?.49:.94)
  return {...part,spray}
 })
 root.rotation.y=dir
 family.pod={root,members,age,bearing:dir,dir,dive:1,seen:false,pause:0,probe:0,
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
   if(!familyLane(log[0]+datum.x,log[1]+datum.z,log[2],22,26))return
   const a=newPassage(log[0]+datum.x,log[1]+datum.z,log[2],log[3])
   a.seen=true;a.dive=.67
   return
  }
  if(Math.hypot(log[0]-x,log[1]-z)>1340&&keptDistance+tripDistance-h.miles>1600)h.away=true
  else return
 }
 // A first open-water lane beyond the shoal. Other sections are very quiet.
 const i=Math.round(x/seaSpan),j=Math.round((z+744)/seaSpan)
 const first=!i&&!j,random=seeded(i*8311^j*29821^578933)
 if(!first&&random()>.27)return
 const cx=i*seaSpan+(first?0:(random()-.5)*920),cz=j*seaSpan-794
 if(Math.hypot(x-cx,z-cz)>269)return
 const dir=first?-.84:(random()-.5)*PI
 const px=pos.x-157*sin(yaw)-22*cos(yaw),pz=pos.z-157*cos(yaw)+22*sin(yaw)
 if(!familyLane(px,pz,dir,32,175))return
 newPassage(px,pz,dir)
}
function trackPassage(dt){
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
  const blocked=!familyLane(p.x,p.z,a.dir,24,42)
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
 const sink=a.blocked||encounter||wonder||smallFold.visible
 a.dive+=((sink?1:0)-a.dive)*(1-exp(-dt*(sink?1.2:.88)))
 p.x-=step*sin(a.dir);p.z-=step*cos(a.dir)
 const dx=sin(a.dir),dz=cos(a.dir)
 uniforms.fin.value.set(dx,dz)
 let visible=false
 for(const [i,unit] of a.members.entries()){
  const {whale,swim,spray}=unit
  const clock=a.age-(i?4.51:3.02)
  const phase=clock*.73
  const size=whale.scale.x
  const y=(-1.29+1.87*sin(phase)-1.04*cos(phase*2+.2))*size-11*a.dive
  const side=(i?9.62:-6.23)+1.6*sin(.42*clock+.35*i)
  const front=(i?10:-3)+1.92*sin(.33*clock)
  whale.position.set(side,y,front)
  uniforms.swims.value[i].set(p.x+dz*side+dx*front,p.z-dx*side+dz*front,size,ease01((y/size+5.7)/4.1))
  whale.rotation.set(.14*cos(phase),.072*sin(.27*clock),.11*sin(phase))
  swim(clock*.75)
  const puff=((phase-.82+2*PI)%(2*PI))/1.62
  spray.visible=puff<1&&a.dive<.14
  if(spray.visible){
   spray.position.set(side+1.42*puff,y+2.86*size+1.35*puff,front-5.4*size)
   spray.rotation.z=-.16-.23*puff
   spray.scale.set((.17+1.66*puff)*size,(.19+1.32*ease01(puff*2))*size,size*(.14+puff))
   spray.material.opacity=.84*ease01(puff/.16)*bell(puff-.4,.6)
  }
  if(y+2.6*size>.1)visible=true
 }
 const h=ocean.herd
 const ahead=(p.x-pos.x)*sin(yaw+az)+(p.z-pos.z)*cos(yaw+az)
 if(visible&&!sink&&dist<108&&(ahead<-.42*dist||dist<22)){
  a.exposure+=dt
  if(!a.seen&&a.exposure>.26){
   h.met=min(1e9,h.met+1);h.away=false;a.seen=true
   h.miles=Math.floor(keptDistance+tripDistance)
   ocean.revision++
  }
 }
 if(a.seen){
  h.place=[p.x-shelf.root.position.x,p.z-shelf.root.position.z,wrapAngle(a.dir),a.age].map(x=>Math.round(x*100)/100)
 }
}
