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
const riverBird={actor:null,next:0,home:'',age:0,route:null}
function showFisher(dt){
 const s=riverBird,q=seaMoment.near
 if(s.actor)s.actor.bird.visible=false
 if(!journal.eventsOn||!q?.oldNest||encounter||wonder||mail||smallFold.visible||metersTo(pos,q)>114){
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
  bank=.53*s.route.turn*reach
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
  w.rotation.y=-side*1.18*(1-amount)
  hand.rotation.y=-side*.38*(1-amount)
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
