// Three stragglers drift across a real rising edge. They never occupy an
// encounter slot, steer the player, or grant an entry for the migrating V.
const passingV={active:false,visible:false,next:0,age:0,rise:0,view:V(),birds:[]}

function passingGoose(side){
 const body=group(scene),wings=[]
 const ink=paperStock.clone()
 ink.transparent=true
 for(const s of [-1,1]){
  const p=(x,y,z)=>[x*s,y,z]
  const brow=p(0,.31,-1.31),bill=p(0,.18,-1.65),throat=p(.106,.12,-1.18)
  const breast=p(.24,-.11,-.31),tail=p(.26,.079,1.07),back=p(0,.22,-.25)
  paper(body,[
   [0xb88950,bill,brow,throat],[0x273b52,brow,p(0,.19,-.72),throat],
   [0xd9ded6,p(0,.19,-.72),throat,breast,back],[0xf6f0d9,throat,breast,p(0,-.21,-.1)],
   [0x526575,breast,back,p(0,.08,.88)],[0xf4ead0,breast,p(0,-.21,-.1),p(0,.08,.88)],
   [0x2b425f,p(.13,.1,.42),tail,p(0,.08,1.02),p(0,.12,.38)]
  ])
  const wing=group(body,s*.1,.06,-.07)
  const a=p(0,0,-.29),b=p(1.24,.25,-.49),c=p(1.53,.07,.25),d=p(0,.02,.47)
  const e=p(.62,.27,.13),f=p(2.52,.03,.55)
  folded(wing,[
   [0xf7f2da,a,b,e],[0xb0c2c7,b,c,e],[0x94a6b3,d,e,c],[0x516277,d,a,e],
   [0x526782,b,p(1.83,.26,-.12),c],[0x1e354d,p(1.83,.26,-.12),f,c],
   [0x374d68,c,p(2.22,-.01,.73),p(1.21,.04,.42)]
  ],ink)
  wings.push(wing)
 }
 folded(body,null,ink)
 body.visible=false
 return {body,wings,ink,side}
}

// Use the existing map of wind threads, then confirm the strength on both
// sides of the intended line. A lone stone cannot masquerade as a ridge.
function geesePath(){
 const root=shelf.root.position,x=pos.x-root.x,z=pos.z-root.z
 const sx=sin(yaw),cz=cos(yaw)
 const desired=min(59,21+travelSpeed()*1.85)
 let best=Infinity,bank=null
 if(pos.y<=21&&cos(yaw-reedWind.heading)>-.22){
  for(const p of rising.whiskers.values()){
   if(p.to<.34)continue
   const dx=p.u-x,dz=p.v-z,along=-dx*sx-dz*cz,side=dx*cz-dz*sx
   if(along<28||along>72||Math.abs(side)>min(9,along*.29))continue
   const score=Math.abs(desired-along)+1.5*Math.abs(side)-p.to*3
   if(score<best){best=score;bank=p}
  }
 }
 if(bank){
  const h=Math.atan2(x-bank.u,z-bank.v)
  const force=k=>{
   const u=bank.u-k*sin(h),v=bank.v-k*cos(h)
   return slopeWind(u+root.x,v+root.z,crossHeading(u,v))
  }
  if(force(0)>.32&&force(-9)>.22&&force(9)>.22)
   return {kind:'shore',h,side:sin(reedWind.heading-h)>=0?1:-1,d:Math.hypot(bank.u-x,bank.v-z)}
 }
 const sea=farWind(x,z)
 if(Math.abs(sea.along)>170)return null
 const u=seaRoad(sea.centre,sea.i)+12/cos(roadHeading(sea.centre,sea.i))
 const h=Math.atan2(x-u,z-sea.centre),d=Math.hypot(u-x,sea.centre-z)
 if(d<51||d>min(154,43+travelSpeed()*4.6)||cos(h-yaw)<.9||Math.abs(cos(h-sea.h))<.63)return null
 return {kind:'sea',h,side:sin(h-yaw)<0?-1:1,d}
}

function departGeese(a){
 a.active=a.visible=false;a.rise=0
 for(const b of a.birds)b.body.visible=false
}
function passingGeese(dt){
 const a=passingV,root=shelf.root.position
 if(!journal.eventsOn||opening.active){
  if(a.active)departGeese(a)
  return
 }
 const busy=boundToCoast()||shelf.mode||seaMoment.move||mail||encounter||wonder||smallFold.visible
 if(!a.active){
  if(t<a.next||busy)return
  a.next=t+.33
  if(pos.y>32||Math.abs(tilt)>.22||Math.abs(bank)>.34||speed<7||!canShowBird('rise'))return
  const path=geesePath()
  if(!path)return
  if(!a.birds.length)a.birds=[0,-1,1].map(passingGoose)
  const sea=path.kind==='sea'
  Object.assign(a,{active:true,age:0,fade:0,kind:path.kind,h:path.h,heading:path.h,
   x:pos.x-root.x,z:pos.z-root.z,y:max(6,pos.y+1.2),height:0,
   offset:min(path.d*.57,sea?33:28),width:path.side*(sea?20:14),
   speed:max(9,min(sea?29:25,travelSpeed()*(sea?.96:1.08))),lead:a.birds[0].body,
   span:sea?2.32:1.64,scan:-1,force:0,bank:0})
  noteBird('rise')
 }
 a.age+=dt
 if(a.fade||busy||a.age>8.7)a.fade+=dt
 if(a.fade>=1.5){departGeese(a);return}

 // Fixed ocean coordinates and an independent course. The birds close
 // diagonally, coast through the updraft, then peel away into the distance.
 const u=min(1,a.age/a.span),v=max(0,a.age-5)
 const shift=a.width*(1-ease01(u)-v*v*.083)
 const slip=-a.width*(6*u*(1-u)/a.span+.166*v)
 const along=a.offset+a.age*a.speed+v*v*1.5
 const hx=sin(a.h),hz=cos(a.h)
 const x=a.x-hx*along+hz*shift,z=a.z-hz*along-hx*shift
 const px=x+root.x,pz=z+root.z
 if(Math.hypot(px-pos.x,pz-pos.z)>230){departGeese(a);return}
 const heading=a.h-Math.atan2(slip,a.speed+3*v)
 const roll=clamp(wrapAngle(heading-a.heading)/max(.01,dt))*.34
 a.bank+=(roll-a.bank)*(1-exp(-dt*6.2))
 a.heading=heading
 const sx=sin(heading),cz=cos(heading)
 if(t>=a.scan){
  a.scan=t+.1
  a.force=a.kind==='sea'?farWind(x,z).strength:slopeWind(px,pz,crossHeading(x,z))
 }
 a.rise+=(a.force-a.rise)*(1-exp(-dt*3.1))
 // A low pass hugs the ridge before lifting over it. This keeps the
 // silhouette in view while a first-time pilot is still flying level.
 const climb=a.kind==='shore'?2.65+2.2*ease01((a.age-3.9)/1.5):4.5
 a.height+=dt*(a.rise*climb+ease01(v)*1.7)
 const alpha=ease01(a.age/.83)*(1-ease01(a.fade/1.5))
 const close=nearBank(px,pz)
 for(const b of a.birds){
  const i=b.side,f=b.body,wing=b.wings
  const side=i*(6.7+.34*sin(a.age*1.75+i)),rear=i?5.5+.82*i:0
  const bx=px+side*cz+rear*sx,bz=pz-side*sx+rear*cz
  const lift=ease01((a.rise-Math.abs(i)*.17)/.67)
  const flap=.58*sin(a.age*5.2+i*1.64)*(1-.96*lift)
  const free=bell(Math.hypot(pos.x-bx,pos.z-bz)-6,14)
  const safe=close?max(clearance(bx,bz),clearance(bx+2*cz,bz-2*sx),clearance(bx-2*cz,bz+2*sx))+2.52:3
  const high=a.y+a.height+sin(2*i+a.age)*.32-lift*rear*.22
  const y=max(high,safe,high+free*max(0,pos.y+4.6-high))
  f.position.set(bx,y,bz)
  f.visible=true
  f.rotation.set(.21*lift,heading,a.bank,'YXZ')
  wing[0].rotation.z=-flap-.13*lift
  wing[1].rotation.z=flap+.13*lift
  b.ink.opacity=alpha*ease01((cam.position.distanceTo(f.position)-2)/3)
 }
 cam.updateMatrixWorld()
 const p=a.view.copy(a.lead.position).project(cam)
 a.visible=!a.fade&&alpha>.62&&Math.abs(p.x)<.83&&Math.abs(p.y)<.72&&p.z>=-1&&p.z<1
 if(close&&a.visible){
  const eye=cam.position,at=a.lead.position
  for(let i=1;i<8;i++){
   const k=i/8
   if(clearance(eye.x+(at.x-eye.x)*k,eye.z+(at.z-eye.z)*k)>eye.y+(at.y-eye.y)*k){a.visible=false;break}
  }
 }
}
