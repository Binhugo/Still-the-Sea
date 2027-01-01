// A second coastline, with a nest that pre-dates any stone the player drops.
function ancientRoost(q,faces,point,solid){
 if(q.kind!==1||q.key!=='0,-1'&&seeded(q.seed+376)()>.31)return
 const u=31,v=-4,top=point(u,2.24,v)
 const place={x:q.x+top[0],z:q.z+top[2]}
 if(isles.some(r=>metersTo(r,place)<reefRadius(r)+4.7)||shoalOwner(place,8))return
 const rand=seeded(q.seed+1439)
 const edges=[]
 for(let k=0;k<9;k++){
  const a=2*PI*k/9,r=2.4+rand()*.62
  edges.push([point(u+r*sin(a),-.82,v+r*cos(a)),point(u+1.72*sin(a),1.48+rand()*.72,v+1.58*cos(a)),
   point(u+1.24*sin(a),2.24,v+1.14*cos(a))])
 }
 for(let i=0;i<9;i++){
  const [a,b,c]=edges[i],[d,e,f]=edges[(i+1)%9]
  faces.push([i%2?0x3b505d:0x526771,a,b,d],[i%3?0x526670:0x355465,d,b,e],
   [0x758993,b,c,e],[0x9baca9,c,f,e],[0x79897f,c,top,f])
 }
 solid(u,v,2.49,3.68)
 q.oldNest={x:top[0],z:top[2],y:2.24}
 const root=group(q.mesh,...top)
 makeRushes(root,q.seed,2,false,true)
}
const riverBird={actor:null,next:0,home:'',age:0,route:null,pass:null}
// Enter from the edge of the player's sight, then fly a fixed course in sea
// coordinates. The pilot can follow or turn away without steering the bird.
function crossingFisher(line){
 const root=shelf.root.position,gate=sweepAt(line,0)
 const x=pos.x-root.x,z=pos.z-root.z,dx=gate.x-x,dz=gate.z-z
 const ahead=-dx*sin(yaw)-dz*cos(yaw),side=dx*cos(yaw)-dz*sin(yaw)
 if(ahead<21||ahead>122||Math.abs(side)>ahead*.79||
    (-dx*sin(gate.yaw)-dz*cos(gate.yaw))<.44*ahead)return
 const v=min(32,max(10,travelSpeed()+2.8))
 const edge=(side<0?1:-1)*min(20,ahead*.32),lead=min(14,ahead*.3)
 const from={x:x+cos(yaw)*edge-lead*sin(yaw),z:z-sin(yaw)*edge-lead*cos(yaw)}
 const time=metersTo(from,gate)/v
 const aim=Math.atan2(from.x-gate.x,from.z-gate.z)
 const approach=aim+wrapAngle(yaw-aim)*.68
 const h=max(4.3,min(16,pos.y+2.32))
 riverBird.pass={line,gate,from,time,approach,h,low:min(8.6,pos.y+.97),phase:-1,age:0,clock:0,speed:v,pace:v,stamp:estuary.changed}
 noteBird('bend')
}
function skimBend(dt){
 const s=riverBird,f=s.pass,{line,gate,from,time,approach}=f
 f.age+=dt
 const a=s.actor??=littleBird('fisher',scene),bird=a.bird
 const u=min(1,f.clock/time),v=1-u,span=line.r*line.span
 const distance=(f.clock-time)*f.speed
 const phase=f.phase=distance/span
 const after=max(0,distance-span)
 if(after>55||estuary.changed!==f.stamp&&!clearBend(line)){
  s.pass=null;return
 }
 f.stamp=estuary.changed
 const p=sweepAt(line,max(0,min(1,phase)))
 if(u<1){
  // A cubic with matching velocity at the entrance to the arc.
  const n=time*f.speed,weight=u*u*(3-2*u)
  const blend=(x,y,start,end)=>x+(y-x)*weight+n*u*v*(-v*start+u*end)
  const velocity=(x,y,start,end)=>(x-y)*6*u*v/n+v*(1-3*u)*start+u*(3*u-2)*end
  const sx=sin(approach),sz=cos(approach),ex=sin(gate.yaw),ez=cos(gate.yaw)
  p.x=blend(from.x,gate.x,sx,ex);p.z=blend(from.z,gate.z,sz,ez)
  p.yaw=Math.atan2(velocity(from.x,gate.x,sx,ex),velocity(from.z,gate.z,sz,ez))
 }else{
  p.x+=p.dx*after;p.z+=p.dz*after
 }
 const x=p.x+shelf.root.position.x,z=p.z+shelf.root.position.z
 const tuck=ease01((phase+.06)/.29)*bell(phase-.48,.34)
 const bank=line.turn*.59*ease01((phase+.1)/.32)*bell(phase-.65,.39)+
  .42*clamp(wrapAngle(approach-gate.yaw))*sin(2*PI*u)
 const rise=ease01((phase-.66)/.52)
 const gap=Math.hypot(x-pos.x,z-pos.z),lead=bell(gap-3.2,2.9)
 // If a tailwind fades as we round the headland the fisher can glide more
 // slowly. It always keeps moving, even when the player stops to look back.
 const tracking=ease01((f.age-1.1)/.9)*bell(gap-24,18)*bell(after,12)
 // Give a following bird vertical space as well. Without the stagger,
 // the whole inside wing disappears behind the player's crown at low tide.
 // Stay near the wave if the player climbs or breaks off to either side.
 const step=tracking*bell(pos.y-9,4)
 const plane=1.83+step*(min(8.6,pos.y-terrainLift+.97)-1.83)
 f.low+=clamp((plane-f.low)*.96)*dt*2.54
 const air=f.low+(f.h-f.low)*bell(u-.29,.62)+.13*sin(t*4)+rise*(1.14+.14*after)
 const target=max(9,min(34,travelSpeed()+clamp((11.5-gap)*.21)*4.7))
 f.pace+=((target-f.speed)*tracking+f.speed-f.pace)*(1-exp(-dt*4.6))
 f.clock+=dt*f.pace/f.speed
 const clear=max(overflight(x,z)+1.21,swell(x,z)+1.34,groundSurface(x,z)+1.3)
 const y=max(air,clear,(pos.y+3.1)*lead*bell(pos.y-air-1.8,2.4),
  worker.visible?(worker.position.y+2.18)*bell(Math.hypot(x-worker.position.x,z-worker.position.z)-2,2):0)
 const alpha=ease01(f.age/.49)*bell(after-19,36)*bell(gap-109,31)
 bird.position.set(x,y,z)
 bird.visible=alpha>.01
 bird.rotation.set(-.11*sin(PI*u)+.17*rise,p.yaw,bank,'YXZ')
 bird.scale.setScalar(1.16*alpha)
 flapCompanion(a,t*11,.08+.72*bell(u-.28,.36)+.57*rise)
 for(const {w,hand,side} of a.leftRight){
  const inner=side===-line.turn?tuck:0
  w.rotation.y=-side*.39*inner;hand.rotation.y=-side*1.19*inner
  w.rotation.z+=side*.18*inner
 }
 nearLens(a,bird.position)
 // A few broken ripples linger on the exact double wave that grants the turn.
 if(phase>0&&phase<1.24&&gap<81){
  for(let j=0;j<9;j++){
   const r=phase-(1.5+j*1.51)/span
   if(r<0||r>1)continue
   const p=sweepAt(line,r,(j%2?1:-1)*(.34+j*.125))
   tideDash(p.x+shelf.root.position.x,p.z+shelf.root.position.z,p.dx,p.dz,1.76,.16,.73*alpha*(1-j/9))
  }
 }
}
function showFisher(dt){
 const s=riverBird,q=seaMoment.near
 if(s.actor)s.actor.bird.visible=false
 if(!journal.eventsOn||encounter||wonder||mail||smallFold.visible||family.pod){
  s.pass=null;s.home='';s.route=null;return
 }
 if(!s.pass&&!s.home&&headland.line&&!boundToCoast()&&!shelf.mode&&!seaMoment.move&&
    pos.y<24&&Math.abs(tilt)<.42&&canShowBird('bend'))crossingFisher(headland.line)
 if(s.pass)return skimBend(dt)
 if(!q?.oldNest||metersTo(pos,q)>114){
  s.home='';s.route=null;return
 }
 const base=shelf.root.position,home=q.oldNest
 if(s.home!==q.key){
  s.home=q.key;s.age=0;s.route=null;s.next=t+1.6
 }
 const start={x:q.ax+home.x,z:q.az+home.z}
 const a=s.actor??=littleBird('fisher',scene)
 const bird=a.bird
 if(!s.route&&t>=s.next){
  const path=coastalBend()
  if(path&&clearBend(path)){s.route=path;s.age=0}
  else s.next=t+4
 }
 let x=start.x+base.x,z=start.z+base.z,y=home.y+.94,dir=-1.52,bank=0,flap=0,amount=0,alpha=1
 if(s.route){
  s.age+=dt
  const u=s.age,p=sweepAt(s.route,(u-2.4)/5.6)
  const reach=ease01(u/2.4)
  amount=ease01(u/.86)
  x+=(p.x-start.x)*reach;z+=(p.z-start.z)*reach
  y+=3.2*sin(PI*reach)-.97*reach+.08*sin(t*3.7)
  dir+=wrapAngle(p.yaw-dir)*reach
  bank=.53*s.route.turn*reach*bell(u-6.3,1.75)
  flap=amount*(.12+.83*bell(u-1.57,.82));alpha=bell(u-7.32,1.7)
  if(u>9.1){s.route=null;s.next=t+36;s.age=0}
 }else alpha=ease01((t-s.next+5)/1.62)
 const playerGap=Math.hypot(x-pos.x,z-pos.z)
 const lift=bell(playerGap-3.9,5)
 y=max(y,groundSurface(x,z)+.47,amount*(rockyHeight(x,z,.75)+.9),lift*(pos.y+3.2)*bell(pos.y-y-4,3),
  worker.visible?(worker.position.y+2.18)*bell(Math.hypot(x-worker.position.x,z-worker.position.z)-2,2):0)
 bird.visible=alpha>.01
 bird.position.set(x,y,z)
 bird.rotation.set(.13*sin(PI*min(1,s.age/2.4)),dir,bank,'YXZ')
 bird.scale.setScalar(.71*alpha)
 flapCompanion(a,t*11,flap)
 for(const {w,hand,side} of a.leftRight){
  const inner=s.route&&side===-s.route.turn?ease01((s.age-2.3)/1.42)*bell(s.age-5.1,1.86):0
  w.rotation.y=-side*(1.18*(1-amount)+.39*inner)
  hand.rotation.y=-side*(.38*(1-amount)+1.19*inner)
  w.rotation.z+=side*.18*inner
 }
 nearLens(a,bird.position)
}
// At the change of the tide a short railing lies upside down, broken by the
// moving sheet. Its appearance does not change perspective or grant a reward.
function reflectedRail(){
 const q=seaMoment.near
 if(!q?.arch||!journal.eventsOn||family.pod||wonder||encounter||mail||smallFold.visible||redFragments.visible||opening.active)return 0
 const x=q.x+q.arch.x,z=q.z+q.arch.z,d=Math.hypot(pos.x-x,pos.z-z)
 const phase=(seaTime()-137)/18
 if(phase<=0||phase>=1||d>65)return 0
 const opacity=ease01(phase/.23)*bell(phase-.59,.4)*bell(d-33,32)
 const shift=ease01((phase-.48)/.46)
 const point=(a,b)=>{
  const r=Math.floor(b*9),w=sin(t*2.14+r*1.39)
  const u=a+(.031+shift*.3)*w,v=b+.03*sin(3.66*a-t)+.1*w*shift
  const dx=x+u*q.ca-v*q.sa,dz=z+v*q.ca+u*q.sa
  return [dx,swell(dx,dz)+.047,dz]
 }
 function strip(x,z,u,v,alpha){
  const a=point(x,z),b=point(x+u,z),c=point(x+u,z+v),e=point(x,z+v)
  silver.triangle(0xf1ecd5,alpha*opacity,a,b,c)
  silver.triangle(0xb8dcdf,alpha*opacity,a,c,e)
 }
 for(let k=0;k<23;k++){
  const u=k*.235-2.62
  strip(u,-.49+.086*u,.245,.091,.81)
  strip(u,.39+.086*u,.245,.05,.5)
 }
 for(let k=0;k<5;k++)for(let j=0;j<11;j++){
  const u=-2.36+k*1.14
  strip(u+.213*j/11,-.47+.086*u+.187*j,.081,.194,.68-.032*j)
 }
 return opacity
}
