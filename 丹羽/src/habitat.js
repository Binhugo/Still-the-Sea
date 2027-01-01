// Island age is its stone count. Everything here grows from the saved seed.
function biome(land){
 return land.n<3?'潮礁':land.n<8?'苇滩':land.n<38?'青松':land.n<120?'林屿':land.n<300?'山涧':'湖山'
}
function terrainFeatures(land){
 const n=tideCore(land),r=reefSize(n),h=reefHeight(n)
 const rand=seeded(land.seed^9125),theta=.6+rand()*PI*2
 const at=(dir,f)=>({x:r*f*sin(dir),z:r*f*cos(dir)})
 land.ridges=[];land.pool=null
 const stream=[]
 land.stream=stream
 if(n<120)return
 const growth=ease01((n-119)/55)
 const hill=(dir,dist,half,height,count)=>{
  const cell=at(dir,dist)
  const shape={...cell,h:h+height*growth,w:half,segments:count,angle:dir}
  // Allow for asymmetry in the folds, but keep the old landing pad clear.
  if(half<.1)return
  land.ridges.push(shape)
  land.obstacles.push({x:shape.x,z:shape.z,h:shape.h,r:shape.w*.68,rock:true})
 }
 hill(theta,.46,min(22,r*.25),min(13,4.15+.029*(n-120)),7)
 hill(theta+.54,.44,min(14,r*.156),min(7.36,2.4+.014*(n-120)),6)
 if(n>=240)hill(theta-.63,.55,min(16,r*.14),min(10,Math.log2(n-237)),8)
 const angle=theta+PI
 const s=min(1,(n-118)/150)
 land.pool={...at(angle,.186),y:h+.058,r:min(11,r*.099)*(.31+.69*s)}
 for(let i=0;i<=45;i++){
  const u=i/45,a=angle+.125*sin(u*7.1)*sin(PI*u)+.18*u
  const l=coastRadius(land,a)*(.176+.848*u)
  stream.push({x:l*sin(a),z:l*cos(a),w:(.42+.28*sin(PI*u))*(.49+.66*s),a})
 }
}
function peakSurface(base,land,x,z){
 for(const m of land.ridges||[]){
  const dx=x-m.x,dz=z-m.z
  if(Math.abs(dx)>m.w||Math.abs(dz)>m.w)continue
  const step=2*PI/m.segments
  const a=Math.atan2(dx,dz)-m.angle
  const phase=a-step*Math.floor(a/step)-step*.5
  const u=Math.hypot(dx,dz)*cos(phase)/(m.w*cos(step*.5))
  if(u>1)continue
  let k=u<.14?1-.045*u/.14:u<.56?.955-.37*(u-.14)/.42:.585*(1-u)/.44
  base=max(base,-.71+(m.h+.71)*k)
 }
 return base
}
function overWater(reef,x,z,pad=0){
 const pool=reef.pool
 if(!pool)return false
 if(Math.hypot(pool.x-x,pool.z-z)<pool.r+pad)return true
 // Large islands can have several metres between stream cross sections.
 for(let i=1;i<reef.stream.length;i++){
  const a=reef.stream[i-1],b=reef.stream[i],dx=b.x-a.x,dz=b.z-a.z
  const u=min(1,max(0,((x-a.x)*dx+(z-a.z)*dz)/max(1e-8,dx*dx+dz*dz)))
  if((x-a.x-u*dx)**2+(z-a.z-u*dz)**2<(pad+a.w+u*(b.w-a.w))**2)return true
 }
 return false
}
function landscape(land,face,shell){
 if(!land.pool)return
 const random=seeded(land.seed^1562)
 for(const m of land.ridges){
  const tints=[[0x425b62,0x506366,0x384d51,0x708182],[0x6b817d,0x4a6968,0x617a74],[0x7d9490,0x829b91,0x89a39a]]
  let last=null,j=0
  for(const [radius,cut] of [[1,0],[.56,.585],[.14,.955]]){
   const ring=[]
   for(let i=0;i<m.segments;i++){
    const a=i*2*PI/m.segments+m.angle,d=m.w*radius
    ring.push([m.x+d*sin(a),-.71+(m.h+.71)*cut,m.z+d*cos(a)])
   }
   if(last)shell(last,ring,tints[j++])
   last=ring
  }
  for(let i=0;i<last.length;i++)face(m.h>13?0xd7ded5:tints[2][i%3],last[i],last[(i+1)%last.length],[m.x,m.h,m.z])
 }
 const p=land.pool
 const pt=(angle,d=1,y=0)=>[p.x+p.r*d*sin(angle),p.y+y,p.z+p.r*d*cos(angle)]
 for(let j=0;j<26;j++){
  const a=j*PI/13,b=(j+1)*PI/13,tip=pt(a)
  face([0x486e79,0x4f777e,0x466f74][j%3],[p.x,p.y,p.z],tip,pt(b))
  face(0x8eb0ad,pt(a,.92,.011),tip,pt(b))
  if(j%3)continue
  for(let k=0;k<6;k++){
   const root=pt(a+random()*.21,.98+random()*.19,-.092)
   face(0x778865,root,[root[0]-.086,root[1],root[2]+.12],[root[0]+.12,root[1]+.36+.7*random(),root[2]+.2])
  }
 }
 let before=null
 for(const s of land.stream){
  const edge=k=>{
   const x=s.x+k*s.w*cos(s.a),z=s.z-k*s.w*sin(s.a)
   return [x,landY(land,land.x+x,land.z+z)+.097,z]
  }
  const next=[edge(-1),edge(.83),edge(1)]
  if(before)for(let i=0;i<2;i++){
   face(i?0xb8cfca:0x578592,before[i],before[i+1],next[i])
   face(i?0x92babb:0x618d95,before[i+1],next[i],next[i+1])
  }
  before=next
 }
}
function meadow(land,trees,face){
 const n=land.n,r=reefSize(n)
 const rnd=seeded(land.seed^7777)
 const count=min(42,Math.floor(n/9))
 for(let i=0;i<count;i++){
  const a=rnd()*2*PI,d=.37+.405*rnd(),k=.54+1.31*rnd()
  const f=ease01((n-9*i)/12)
  if(i>=4&&i%3===1&&k*f>.16)trees.push([a,d,k*f,0])
  const u=r*d*sin(a),v=r*d*cos(a)
  for(let j=0;j<10;j++){
   const x=u+(rnd()-.5)*3,z=v+(rnd()-.5)*3
   const y=landY(land,land.x+x,land.z+z)
   const h=(.19+.36*rnd())*f,petal=rnd()
   if(overWater(land,x,z)||y<1.3||land.lots.some(l=>Math.hypot(l.x-x,l.z-z)<l.r+.16))continue
   const p=[x,y+h,z]
   face(0x46634e,[x-.04,y-.1,z],[x+.04,y-.1,z+.02],p)
   const c=petal>.42?0xeae7cc:0xd5b278
   face(c,p,[x+.17,y+h+.09,z-.02],[x+.04,y+h+.08,z+.15])
   face(0xc5d4b5,p,[x-.16,y+h+.1,z+.05],[x-.02,y+h+.07,z-.14])
  }
 }
}
// Reuse at most eight birds. Each shore keeps its own perches and takeoff timers.
const residents=[],fishSchool=group(scene)
function rockBird(){
 const a=littleBird('gull')
 scene.add(a.bird);a.bird.scale.setScalar(.39)
 const unit={...a,alarm:0,site:null}
 residents.push(unit)
 return unit
}
for(let i=0;i<6;i++){
 const model=group(fishSchool)
 folded(model,[[0xc7d6ca,[0,.11,-.47],[.17,0,0],[0,.16,.26],[-.17,0,0]],
 [0x587e82,[0,.11,-.47],[0,-.16,0],[0,.16,.26],[.17,0,0]],
 [0x9baea8,[0,.15,.19],[.21,0,.53],[-.21,0,.53]]])
}
function wakingShore(dt){
 const i=nearestReef
 const close=i&&i.mesh&&metersTo(i,pos)<reefRadius(i)+65
 const shores=nearReefs.filter(a=>metersTo(a,pos)<reefRadius(a)+65)
 shores.sort((a,b)=>metersTo(pos,a)-reefRadius(a)-metersTo(pos,b)+reefRadius(b))
 shores.length=min(shores.length,2)
 for(const unit of residents){
  unit.bird.visible=false
  if(!shores.includes(unit.site))unit.site=null
 }
 for(const land of shores){
  const roost=land.lots.find(o=>o.key==='nest')||land.wildNest
  const perch=land.lots.find(o=>o.key==='lodge'&&o.add&2)
  const n=min(4,(land.n>=12?1+Math.floor(land.n/84):0)+(roost?1:0)+(perch?1:0))
  for(const unit of residents)if(unit.site===land&&unit.index>=n)unit.site=null
  for(let j=0;j<n;j++){
   const unit=residents.find(o=>o.site===land&&o.index===j)||residents.find(o=>!o.site)||rockBird()
   if(unit.site!==land){unit.site=land;unit.index=j;unit.alarm=0;unit.until=0}
   const {bird,leftRight}=unit
   bird.visible=true
   const a=land.seed*.013+1.67*j
   const d=coastRadius(land,a)*(.33+.061*j)
   const pole=perch&&j===n-1
   const anchor=pole?perch:j===0?roost:null
   const seat=[land.seed,shoreIndex(land),anchor?.slot??-1,j].join('/')
   if(unit.seat!==seat){unit.seat=seat;unit.alarm=0;unit.until=0}
   const yaw0=pole?perch.model.rotation.y:0
   const dx=anchor?anchor.x-(pole?1.59*sin(yaw0)*perch.scale:0):sin(a)*d
   const dz=anchor?anchor.z-(pole?1.59*cos(yaw0)*perch.scale:0):cos(a)*d
   const x=land.x+dx*land.mesh.scale.x,z=land.z+dz*land.mesh.scale.z
   const y=anchor?(anchor.y+(pole?1.56:1.22)*anchor.scale)*land.mesh.scale.y:groundSurface(x,z)
   const crowded=anchor?groundSurface(x,z)>y+.12:!safeFoot(x,z,.55)
  if((pos.x-x)**2+(pos.z-z)**2<42&&pos.y<y+6)unit.until=t+4+j*.43
  const takeoff=crowded||unit.until>t
  unit.alarm+=((takeoff?1:0)-unit.alarm)*(1-exp(-dt*(takeoff?2.73:.97)))
  const lift=unit.alarm
  const angle=t*1.15+j*1.78
  const travel=ease01((lift-.23)/.77)
  const bx=x+4.33*cos(angle)*travel,bz=z+4.33*sin(angle)*travel
  const up=y+.135+.023*sin(t*2.1+j)+(max(5,overflight(bx,bz)+.85-y)+.43*sin(angle))*lift
  const away=bell(Math.hypot(pos.x-bx,pos.z-bz)-3.7,2.6)
  const avoidBird=(o,r)=>o.visible?(o.position.y+r)*bell(Math.hypot(bx-o.position.x,bz-o.position.z)-r,r+2)*bell(o.position.y-up-1.4,4):0
  const other=max(avoidBird(flock,2.8),avoidBird(worker,2.65))
  bird.position.set(bx,max(up,other,crowded?clearance(bx,bz)+.6:0,away*(pos.y+3.36)*bell(pos.y-y-3,4)),bz)
  nearLens(unit,bird.position)
  bird.rotation.set(-.08*sin(angle),a+wrapAngle(-angle+PI-a)*lift,.22*lift,'YXZ')
  for(const {side,w,hand} of leftRight){
   w.rotation.order='YXZ'
   w.rotation.y=-side*1.23*(1-lift)
   w.rotation.z=side*(-.14+.85*lift*sin(t*9.1+j))
   hand.rotation.z=side*(-.21+.31*lift*sin(t*9.1+j-.61))
   w.scale.x=.43+.57*lift
  }
 }
 }
 companionShoal(dt)
 fishSchool.visible=!!(close&&i.n>=5&&!i.tidal&&!estuary.rings.some(c=>c.d<46))
 if(fishSchool.visible)fishSchool.children.forEach((fish,k)=>{
  const a=i.seed*.04+1.07*k
  const r=coastRadius(i,a)+5.4
  const u=((t+k*.087)%9.6)/1.12
  fish.visible=u<1
  if(!fish.visible)return
  const x=i.x+r*sin(a)+cos(a)*(u-.5)*5,z=i.z+r*cos(a)-sin(a)*(u-.5)*5
  if(groundSurface(x,z)>.1||Math.hypot(pos.x-x,pos.z-z)<5){fish.visible=false;return}
  fish.position.set(x,swell(x,z)-.44+1.92*4*u*(1-u),z)
  fish.rotation.set(1.44*(1-2*u),a-PI/2,0,'YXZ')
 })
}
function craftDecor(key,root,pin,tier,wood,stone){
 const cut=(x,y,z,w,h,d,colors)=>{
  const verts=y=>[[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d]]
  const a=verts(y),b=verts(y+h)
  paper(root,[[colors[1],...b]])
  for(let j=0;j<4;j++)paper(root,[[colors[j%colors.length],a[j],a[(j+1)%4],b[(j+1)%4],b[j]]])
 }
 if(key==='tablet'){
  tier(-.31,.54,.88,.81,stone,6)
  cut(0,.23,0,.56,2.22,.24,stone)
  tier(2.45,.19,.86,.43,stone,4)
  cut(0,.54,.254,.41,1.72,.017,[0x31434a,0x263940])
 }else if(key==='deck'){
  for(let j=-5;j<=5;j++){
   const x=j*.48,h=.45+.55*cos(j*.27)
   cut(x,h,0,.224,.116,.96,wood)
   for(const s of [-1,1]){
    if(j%2)pin([x,-.79,s*.86],[x,h+.91,s*.86],.11,.081,wood)
    if(j!==5)pin([x,h+.81,s*.86],[x+.48,.45+.55*cos((j+1)*.27)+.81,s*.86],.071,.071,wood)
   }
  }
 }else if(key==='cabinet'||key==='cabinetOpen'){
  for(const s of [-1,1])cut(.83*s,-.22,0,.072,2.52,.37,wood)
  for(let j=0;j<4;j++)cut(0,.27+j*.63,0,.94,.094,.38,wood)
  for(let k=0;k<(key==='cabinet'?3:2);k++)for(const x of [-.54,.04,.55]){
   const y=.36+k*.63,tone=k===0?[0x48787e,0x70a399]:k===1?[0xe5b96b,0xc78242]:[0xf3ede6,0xb2c5cc]
   tier(y,.24,.063,.23,tone,5,x,0)
   tier(y+.24,.21,.23,.081,tone,5,x,0)
  }
 }
}
function inscription(land,lot){
 let item=lot.script
 const name=Array.from(siteName(land).replace(/\s/g,'')).slice(0,9).join('')
 if(item&&item.userData.value===name)return
 if(!item){
  const canvas=document.createElement('canvas')
  canvas.width=192;canvas.height=512
  const map=new T.CanvasTexture(canvas)
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
  item=lot.script=new T.Mesh(new T.PlaneGeometry(.76,1.62),mat)
  item.userData.script=true
  item.position.set(0,1.395,.28)
  lot.model.add(item)
 }
 item.userData.value=name
 const surface=item.material.map.image,ctx=surface.getContext('2d')
 ctx.clearRect(0,0,192,512);ctx.fillStyle='#f8e2af';ctx.textAlign='center';ctx.textBaseline='middle'
 const h=min(91,465/Array.from(name).length)
 ctx.font='bold '+h+'px KaiTi,serif'
 Array.from(name).forEach((char,i,all)=>ctx.fillText(char,96,256+(i-(all.length-1)*.5)*h))
 item.material.map.needsUpdate=true
}
// Groups of small, flat-folded firs, stitched into the island mesh in one draw.
function coastalGroves(land,face){
 if(land.n<38)return
 const rnd=seeded(land.seed^195703),r=reefSize(land.n)
 const count=min(22,Math.floor((land.n-28)/19)+1)
 const h=min(3.85,r*.073)
 for(let j=0;j<count;j++){
  const a=2.4*j+land.seed*.003,d=.46+.24*rnd(),size=.72+.68*rnd()
  const stage=ease01((land.n-24-19*j)/29)
  const x=r*d*sin(a),z=r*d*cos(a)
  let top=0
  const trunks=[]
  const pad=2.1*size
  for(let k=0;k<6;k++){
   const turn=k*2.399
   const u=x+pad*Math.sqrt(k)*sin(turn),v=z+pad*Math.sqrt(k)*cos(turn)
   const height=h*size*(.55+.91*rnd())*stage
   const lean=rnd()*.26
   const base=landY(land,land.x+u,land.z+v)
   if(height<.22||base<1.71||overWater(land,u,v,.5)||land.lots.some(l=>Math.hypot(l.x-u,l.z-v)<l.r+height*.43+.6))continue
   top=max(top,base+height)
   trunks.push({u,v,r:.35*height})
   for(let i=0;i<4;i++){
    const point=(theta,y,w)=>[u+sin(theta)*height*w-height*y*lean,base+y*height,v+cos(theta)*height*w]
    const theta=i*PI/2+a,b=theta+PI/2
    face(0x614f44,point(theta,-.08,.059),point(b,-.08,.059),point(theta,.61,.03))
    for(let t=0;t<2;t++){
     const y=t?.5:.22,w=t?.215:.32
     const tip=point(0,t?1:.78,0)
     const edge=point(theta+.42,y+.056,w*.73)
     face([0x26494b,0x39615f,0x437268,0x355756][(i+k)%4],point(theta,y,w),edge,tip)
     face([0x4a7068,0x568372,0x497769,0x729080][(i+k+t)%4],point(b,y+.028,w*.9),edge,tip)
    }
   }
  }
  if(top)land.obstacles.push({x,z,h:top,r:pad*2.34+.66,grove:trunks})
 }
}
