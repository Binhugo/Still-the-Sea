// Distant signs are found simply by flying. No pointer or countdown.
const sightings={
 flotilla:['鲸群迁徙','跟上远处前后浮沉的鲸。沿它们的航向飞近，在离海二十五米内同行。','青鳞',2],
 city:['蜃楼','海上若出现翘起的屋檐，试着一直飞向它。靠近时，城墙会在雾里消散。','',0],
 drift:['流木','掠过海上的枯木和残帆，离水八米以内可拾到散枝。','松枝',4],
 cyclone:['风眼','风带在海面绕成一圈，飞入中心的静处。','风羽',2],
 meteor:['星落','一颗星坠入海中，靠近水面的金色余辉。','星砂',3],
 relic:['沉阙','低飞穿过古石门的缺口，辨认石阶上的刻痕。','星砂',2],
 geese:['归雁','追上迁徙的雁群，在两翼之间同行。','风羽',2],
 glass:['镜海','远处有一片不动的水，飞过它的中央。','',0],
 ticket:['雨后纸船','雨停后，低飞靠近海面漂来的小船。折缝里有一张旧船票。','',0]
}
// Unlike the eight supply signs, these leave only an illustrated page.
const seaEchoes={liner:1,shoalFish:1}
const wonderLayer=group(scene),wonderModels={},discoveryIDs=Object.keys(sightings)
let wonder=null,wonderTime=26+Math.random()*15,lastWonder=null,quietPulse=0
function memoryOfSea(data){
 const safe=(key)=>natural(data?.cargo?.[key],99999)
 return {found:Object.fromEntries(['flotilla','city','drift','cyclone','meteor','relic','geese','glass','ticket'].map(k=>[k,natural(data?.found?.[k])])),
 cargo:Object.fromEntries(['青鳞','松枝','风羽','星砂'].map(k=>[k,safe(k)]))}
}
function createSign(kind){
 const root=group(wonderLayer),parts=[],planes=[],rng=seeded(982)
 function slab(x,y,z,width,height,depth,c,w=.95){
  const corners=(h,s)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+a*s*width/2,h,z+b*s*depth/2])
  const lo=corners(y,1),hi=corners(y+height,w)
  planes.push([c,...hi])
  for(let k=0;k<4;k++)planes.push([k%2?c:0x526775,lo[k],lo[(k+1)%4],hi[(k+1)%4],hi[k]])
 }
 if(kind==='liner'){
  // The promenade, the two-tone funnel and the wing on the bow echo the opening.
  const windows=group(root),porthole=group(root),lights=[],lamp=[]
  for(const s of [-1,1]){
   const deck=[-41,5.3,s*6],stern=[-37,-2,s*4],prow=[42,6.5,0],rim=[31,5.2,s*6]
   planes.push([0x2e475f,deck,stern,[32,-2,s*4],rim],[0x536879,rim,[32,-2,s*4],prow],
    [0x374f64,[32,-2,s*4],[34,-2,0],prow],[0x8facb4,deck,rim,prow,[-41,5.3,0]],
    [0xe4e6d6,[22,3.1,s*6.04],[24,2.4,s*6.04],[27,3.4,s*6.04],[24,1.7,s*6.04]])
   for(let j=0;j<5;j++){
    const start=-35+j*.95,y=6.45+j*1.22
    for(let i=0;i<39;i++){
     const x=start+i*1.57,z=5.16*s
     const pane=[[x,y,z],[x+1.07,y,z],[x+1.07,y+.52,z],[x,y+.52,z]]
     if(i===6&&j===2)lamp.push([0xffd18c,...pane])
     else if(rng()>.53)lights.push([rng()>.2?0xfbe2ac:0xd5f4fa,...pane])
     else planes.push([0x415e70,...pane])
    }
   }
   for(let j=0;j<12;j++)slab(-32+j*4.3,5.25,s*5.5,3.45,.86,1.2,0xc69b72,1.12)
  }
  slab(-5,5.1,0,65,7.54,10.24,0xa4b6bf,1)
  slab(-1,12.64,0,61.5,.71,11.4,0xebf2de)
  slab(2,13.35,0,54,1.18,9,0x73919e)
  slab(2,14.53,0,54,.36,10,0xd5e3df)
  slab(-12,14.89,0,8.4,4.3,6.4,0x3b546a,.68)
  slab(-12,17.05,0,7.38,.7,5.8,0xe3e7d5)
  slab(21,14.85,0,.54,6.65,.54,0x66828e,.32)
  slab(21,18.41,0,3.5,.27,1.5,0x8598a6)
  for(const x of [-21,-6,12,16])slab(x,14.85,0,2.7,1.9,2.7,0xd7e2de,.45)
  for(let i=0;i<9;i++)slab(-40-i*1.91,.26,-1+sin(i)*2,3,.12,.55,0xbbd9e2)
  // Individual inks allow the last window to linger after the rest fade out.
  const bank=folded(windows,lights,signalStock.clone()),last=folded(porthole,lamp,signalStock.clone())
  parts.push({bank,last})
 }else if(kind==='shoalFish'){
  for(let i=0;i<14;i++){
   const fish=group(root),faces=[]
   for(const s of [-1,1]){
    const g=[.23*s,.09,0],tip=[0,0,-1],tail=[0,0,.86]
    faces.push([0x4f929d,tip,g,tail],[0xc8efeb,tip,[0,-.24,0],tail,g],
     [0xe8edd5,g,[1.25*s,.48,.58],[s*.42,.22,.49]],
     [0x91cccf,g,[s*.42,.22,.49],tail],[0x70aeb9,[0,.05,.61],[s*.44,.18,1.18],tail])
   }
   folded(fish,faces,signalStock)
   parts.push(fish)
  }
 }else if(kind==='city'){
  for(let i=-6;i<=6;i++){
   const x=i*7,h=3+Math.floor(rng()*6),z=-rng()*20
   slab(x,-3,z,7,4+h,5,0x92a7ad)
   const floors=i===0?6:1+Math.floor(rng()*3)
   for(let j=0;j<floors;j++){
    const y=1+h+j*3.5,width=8-j*.69
    slab(x,y,z,width*.56,2.44,width*.5,0xa5a599)
    slab(x,y+2.41,z,width,1.28,width*.82,0x395365,.36)
    for(const s of [-1,1])planes.push([0x5d768b,[x+s*width*.34,y+2.86,z+2],[x+s*width*.67,y+3.19,z+3],[x+s*width*.29,y+2.41,z+3]])
    if(j===floors-1)slab(x,y+3.45,z,.56,2,.56,0xe4c198,.05)
   }
  }
 }else if(kind==='relic'){
  for(const k of [-1,1]){
   for(let j=0;j<5;j++){
    const h=j?4+6*rng():15
    slab(k*(14+j*4),-1.68,-j*5,2.1,h,2.8,0x809397,.79)
    slab(k*(14+j*4),h-1.73,-j*5,3.4,.82,3,0xa4a886)
   }
   slab(13*k,13.45,0,6,1.22,3.7,0x768583)
   for(let j=0;j<4;j++)slab(k*14.1,1.86+j*.74,1.32,.49,.36,.2,0xe2c37f)
  }
  // The crossing is open all the way to the sky.
  for(let j=0;j<7;j++)slab(0,-1.58,5+j*1.2,23-j*1.5,2.08-.12*j,1.3,0xa4aba0)
 }else if(kind==='drift'){
  for(let j=-2;j<=2;j++)slab(j*.62,.12,j*.3,.58,.57,4.8+rng()*2,j%2?0x997251:0xb2855c)
  slab(0,0,0,.23,3.4,.21,0xbda889)
  planes.push([0xeabf7d,[0,3.45,0],[3.6,2.83,-.6],[1.6,2.58,.33]],[0xe4ddd0,[0,3.45,0],[1.6,2.58,.33],[0,1.71,0]])
 }else if(kind==='flotilla'){
  for(let i=0;i<3;i++){
   const a=blueWhale(root)
   a.whale.scale.setScalar(i===1?.62:.87)
   parts.push(a)
  }
 }else if(kind==='geese'){
  for(let i=-6;i<=6;i++){
   const unit=group(root,5.1*i,1.47*sin(i*2),Math.abs(i)*3.81)
   folded(unit,[[0xd8e4df,[0,0,-1.1],[.24,.07,0],[0,0,.76],[-.24,.07,0]],[0x6f8088,[0,0,-1.1],[0,-.25,0],[0,0,.76]]])
   const wings=[]
   for(const s of [-1,1]){
    const w=group(unit)
    folded(w,[[0xc9cfc7,[0,0,-.26],[1.15*s,.26,-.36],[1.81*s,.15,.52],[0,0,.41]],[0x536780,[1.15*s,.26,-.36],[2.54*s,.16,.86],[1.81*s,.15,.52]]])
    wings.push(w)
   }
   parts.push({unit,wings})
  }
 }else if(kind==='meteor'){
  const gem=rock(root,.97,0xffdf8b)
  gem.material.emissive.setHex(0xe99834)
  const tail=group(gem)
  folded(tail,[[0xffdeb2,[-.3,0,0],[27,19,-13],[.58,.13,.13]],[0xf6b276,[-.6,0,0],[19,14,-8],[.62,.41,.37]]],signalStock)
  parts.push({gem,tail})
 }
 if(kind==='cyclone'||kind==='glass'||kind==='meteor'){
  for(let i=0;i<48;i++){
   const a=i*2.399,eye=kind==='cyclone'
   const r=eye?(24+i*.28):kind==='glass'?39:3.45+i%3
   const height=eye?i*.54:.12+.12*sin(i)
   const p=(b,h,s=0)=>[(r+s)*sin(b),h,(r+s)*cos(b)]
   planes.push([eye?0xa6c7cb:kind==='glass'?0xcce5ec:0xffd889,p(a,height),p(a+.085,height+.2,1),p(a+.38,height+(eye?1.1:.13))])
  }
 }
 if(kind==='ticket'){
  const boat=group(root)
  foldKeepsake('ticket',boat);folded(boat)
  boat.scale.setScalar(2.16)
  parts.push(boat)
 }
 if(planes.length)folded(root,planes,kind==='meteor'?signalStock:paperStock)
 const inks=new Map()
 root.traverse(o=>{
  if(!o.isMesh)return
  if(!inks.has(o.material)){
   const m=o.material.clone();m.transparent=true;m.depthWrite=kind!=='city';inks.set(o.material,m)
  }
  o.material=inks.get(o.material)
 })
 return {root,parts,inks}
}
// A capsule along the proposed path, measured in world space after sea shifts.
// Scan only on placement, movement of a few metres, or a change to the coastline.
function clearSeaLane(x,z,pad,dx=0,dz=0){
 const len=dx*dx+dz*dz
 function blocked(u,v,r){
  const a=u-x,b=v-z,k=len?max(0,min(1,(a*dx+b*dz)/len)):0
  return (a-k*dx)**2+(b-k*dz)**2<(r+pad)**2
 }
 for(const island of isles)if(blocked(island.x,island.z,reefRadius(island)))return false
 const origin=shelf.root.position
 for(const dot of shelf.edits)if(blocked(origin.x+dot.x,origin.z+dot.z,10))return false
 return true
}
const signRadii={city:54,liner:59,shoalFish:36,geese:44,flotilla:42,drift:7,cyclone:41,meteor:10,relic:38,glass:44,ticket:7}
function roomForSign(kind,p,heading){
 const ahead=kind==='geese'?49:kind==='flotilla'?23:0
 const offset=kind==='liner'?14:kind==='meteor'?71:0
 const reach=kind==='meteor'?34:ahead
 return clearSeaLane(p.x,p.z,signRadii[kind]+5,offset*cos(heading)-reach*sin(heading),-offset*sin(heading)-reach*cos(heading))
}
function findWonder(kind){
 if(!journal.eventsOn||boundToCoast()||wonder||mail||encounter||shelf.mode||!Object.hasOwn(signRadii,kind))return false
 const d=kind==='city'?170:kind==='liner'?max(152,min(210,speed*7.7)):max(88,min(176,speed*7.44))
 const p=V(pos.x-sin(yaw)*d,0,pos.z-cos(yaw)*d)
 if(!roomForSign(kind,p,yaw))return false
 const model=wonderModels[kind]||(wonderModels[kind]=createSign(kind))
 model.root.position.copy(p);model.root.visible=true;model.root.scale.setScalar(1)
 model.root.rotation.set(0,yaw,0)
 wonder={kind,model,age:0,heading:yaw,seen:false,fade:0,altitude:max(7,min(61,pos.y+1.55)),coastCount:count,nextCheck:.64}
 lastWonder=kind
 return true
}
function eraseWonder(){
 if(wonder)wonder.model.root.visible=false
 wonder=null;wonderTime=24+Math.random()*28;quietPulse=0
 uniforms.glass.value.z=0
}
function rememberWonder(a){
 if(a.seen)return
 a.seen=true
 if(a.kind==='shoalFish')findThread('scale')
 if(seaEchoes[a.kind]){
  keepScrap(a.kind)
  return
 }
 const [name,,material,n]=sightings[a.kind]
 journal.found[a.kind]++
 const gift=findThread(a.kind)
 if(material)journal.cargo[material]=min(99999,journal.cargo[material]+n)
 if(material||gift||journal.found[a.kind]===1)showLine(name+(material?'　·　'+material+' +'+n:'')+gift,3.2)
 markJournal()
}
function signFloor(x,z){
 if(encounter&&(encounter.kind==='sail'||encounter.kind==='whale')){
  const p=encounter.mark,d=Math.hypot(p.x-x,p.z-z)
  if(encounter.kind==='sail')return (5.27+p.y)*bell(d-5.5,16)
  const lift=encounter.actor.whale.position.y
  return max(0,min(13.9,lift+10.5))*bell(d-25,28)
 }
 const a=wonder
 if(!a)return 0
 const p=a.model.root.position
 const d=Math.hypot(p.x-x,p.z-z)
 if(d>72)return 0
 if(a.kind==='ticket')return 2.1*bell(d-2.5,12)
 if(a.kind==='drift'||a.kind==='meteor')return 5*bell(d-6,16)
 if(a.kind==='flotilla')return 10.8*bell(d-35,20)
 if(a.kind!=='relic')return 0
 const dx=(x-p.x)*cos(a.heading)-(z-p.z)*sin(a.heading)
 const dz=(z-p.z)*cos(a.heading)+(x-p.x)*sin(a.heading)
 const along=bell(Math.abs(dz+6)-18,27)
 return along*max(2.1,16.4*bell(Math.abs(dx)-35,23)*ease01((Math.abs(dx)-2)/6))
}
// The school parts at low altitude. Each fish skips along a short arc on its
// own beat and dives outside the flight corridor instead of crossing a wing.
function schooling(a,age,d){
 const {root,parts}=a.model
 const side=(pos.x-root.position.x)*cos(a.heading)-(pos.z-root.position.z)*sin(a.heading)
 const near=bell(d-28,26)*bell(pos.y-6,12)
 for(let i=0;i<parts.length;i++){
  const fish=parts[i],s=i%2?-1:1,p=(age*.56+i*.617)%1
  const x=s*(5.9+(i%7)*1.6+sin(age+i)),z=(i%7-3)*5+8-16*p
  const avoid=near*bell(Math.abs(x-side)-4.9,5)
  const y=sin(PI*p)*(4.4+1.2*sin(i)+near*aero.glide*2.4)*(1-avoid)-1.48
  fish.position.set(x+s*near*1.18,y,z)
  fish.rotation.set(.74*cos(p*PI),.19*s,.27*s*sin(age*4+i),'YXZ')
  fish.visible=y>-.96
 }
}
function nextSign(){
 const night=uniforms.air.value.x>.5
 if(afterShower>0&&lastWonder!=='ticket'&&(!journal.found.ticket||Math.random()<.46))return 'ticket'
 const choices=discoveryIDs.filter(k=>k!=='ticket'&&k!==lastWonder&&(k!=='meteor'||night))
 const rare=choices.filter(k=>!journal.found[k])
 const deck=rare.length?rare:choices
 // Give a first sighting a higher chance without replacing the supply deck.
 if(lastWonder!=='liner'&&lastWonder!=='shoalFish'){
  if(night||!journal.echoes.liner)deck.push('liner')
  if(pos.y<20)deck.push('shoalFish')
  if(night&&!journal.echoes.liner)deck.push('liner','liner')
  if(pos.y<13&&!journal.echoes.shoalFish)deck.push('shoalFish','shoalFish')
 }
 return deck[Math.floor(Math.random()*deck.length)]
}
let afterShower=0,wasRaining=false
function wonderPass(dt){
 const wet=uniforms.climate.value.x
 if(wet>.64)wasRaining=true
 if(wasRaining&&wet<.18){wasRaining=false;afterShower=118}
 afterShower=max(0,afterShower-dt)
 if(!journal.eventsOn||mail){if(wonder)eraseWonder();return false}
 if(!wonder){
  if(encounter||boundToCoast()||shelf.mode||guide)return false
  wonderTime-=dt
  if(wonderTime>0)return false
  if(!findWonder(nextSign())){wonderTime=9;return false}
 }
 const a=wonder,kind=a.kind,{root,parts,inks}=a.model
 a.age+=dt
 const age=a.age,run=kind==='geese'?min(9,speed*.54):kind==='flotilla'?3.05:0
 const lifted=kind==='geese'?flightOfGeese(a,dt):0
 root.position.x-=dt*run*sin(a.heading);root.position.z-=dt*run*cos(a.heading)
 if(kind==='liner'&&age<9){
  root.position.x+=dt*1.42*cos(a.heading);root.position.z-=dt*1.42*sin(a.heading)
 }
 const d=metersTo(pos,root.position),low=pos.y
 if(!a.fade&&(a.coastCount!==count||(run&&age>=a.nextCheck))){
  a.coastCount=count;a.nextCheck=age+.64
  if(!roomForSign(kind,root.position,a.heading))a.fade=.001
 }
 if(a.fade||age>(run?54:40)||boundToCoast()||shelf.mode||d>240||encounter||guide){
  a.fade+=dt
  if(a.fade>1){eraseWonder();return false}
 }
 let alpha=ease01(age/1.72)*(1-ease01(a.fade))
 let win=d<16&&low<18
 if(kind==='liner'){
  root.rotation.z=.012*sin(age*1.76)
  root.position.y=.23*sin(age*1.3)
  // Let it slip back into the fog on approach. No physical hull to collide with.
  win=d<112&&age>1.4
  if(d<67)a.fade=max(.001,a.fade)
 }else if(kind==='shoalFish'){
  schooling(a,age,d)
  win=d<29&&low<14
  if(d<21&&low<12&&aero.glide>.35&&!a.gift&&!a.fade){
   a.gift=true
   journal.cargo['青鳞']=min(99999,journal.cargo['青鳞']+2)
   showLine('飞鱼伴游　·　青鳞 +2',2.8)
   markJournal()
  }
 }else if(kind==='geese'){
  root.position.y=a.altitude+4.3*lifted
  const fan=bell(d-39,29)
  parts.forEach(({unit,wings},i)=>{
   const side=i>=6?1:-1
   unit.position.x=(i-6)*5.1+side*7*fan
   const span=ease01((lifted-.036*Math.abs(i-6))/.74)
   unit.rotation.z=1.38*a.skein.turn
   unit.position.y=.85*sin(i*2.3+age)*(1-.61*span)+fan*2.8
   const dx=pos.x-root.position.x,dz=pos.z-root.position.z
   const across=dx*cos(a.heading)-dz*sin(a.heading)-unit.position.x
   const depth=dz*cos(a.heading)+dx*sin(a.heading)-unit.position.z
   const room=bell(Math.hypot(across,depth)-7,15)
   unit.position.y+=room*max(0,min(13,low-root.position.y+5.5-unit.position.y))
   const lift=sin(age*5.8+i*.82)*.53*(1-.94*span)-.15*span
   wings[0].rotation.z=-lift;wings[1].rotation.z=lift
  })
  win=d<28&&Math.abs(low-root.position.y)<8
 }else if(kind==='flotilla'){
  parts.forEach(({whale,swim},i)=>{
   const p=age*1.3+i*1.88
   whale.position.set((i-1)*16,1.58*sin(p)-.46,(i%2)*13-6)
   whale.rotation.set(.23*cos(p),.14*sin(p*.39),.19*sin(p))
   swim(age+i*.6)
  })
  win=d<25&&low<25
 }else if(kind==='city'){
  alpha*=.81*ease01((d-59)/53)
  if(d<59&&a.seen)a.fade+=dt
  win=d<82
 }else if(kind==='meteor'){
  const {gem,tail}=parts[0],u=ease01(age/2.75)
  tail.visible=u<1;gem.position.set((1-u)*71,1.6+(1-u)*54+.36*sin(age*3),(u-1)*34)
  if(!tail.visible&&!a.splash){a.splash=true;splashAt(root.position)}
  win=u>=1&&d<15&&low<10
 }else if(kind==='ticket'){
  afterShower=0
  root.position.y=.21+.71*swell(root.position.x,root.position.z)
  root.rotation.z=.14*sin(age*1.85)
  parts[0].rotation.y=.43+.17*sin(age*.84)
  win=d<15&&low<11
 }else if(kind==='glass'){
  uniforms.glass.value.set(root.position.x,root.position.z,alpha)
  win=d<27
 }else if(kind==='cyclone'){
  root.rotation.y=a.heading+age*.82
  win=d<15&&low<28
 }else if(kind==='drift'){
  root.position.y=.55+.56*swell(root.position.x,root.position.z)
  root.rotation.z=.115*sin(age*2)
  win=d<13&&low<9
 }
 if(win&&!a.seen&&!a.fade)rememberWonder(a)
 if(a.seen&&kind==='drift'&&!a.fade)a.fade=dt
 for(const ink of inks.values())ink.opacity=alpha
 if(kind==='liner'){
  const {bank,last}=parts[0]
  for(const ink of inks.values())ink.opacity*=.86*ease01((d-74)/41)
  bank.material.opacity=alpha*ease01((d-91)/30)
  last.material.opacity=alpha*ease01((d-66)/17)
  root.visible=d>66
 }
 return true
}
function signArchive(key){
 for(const [id,[name]] of Object.entries(sightings)){
  const n=journal.found[id]
  packRow(id,name,n?'遇见 '+n+' 次':'远海见闻',!!n,paperMark(id))
 }
 if(!sightings[key])return false
 const [name,tip,m,n]=sightings[key]
 $('art').innerHTML='<i></i>'+paperMark(key)
 $('itemName').textContent=name
 $('rank').textContent=key==='ticket'?'雨后偶遇':key==='meteor'?'月夜偶遇':'远航偶遇'
 $('itemText').textContent=tip
 $('benefit').textContent=m?m+' × '+n+'　·　行囊已有 '+journal.cargo[m]:'留一笔见闻'
 $('packNote').textContent='自由飞行中偶遇，不必追赶。关闭奇遇也会收起远海见闻。'
 return true
}
for(const [index,id] of discoveryIDs.entries()){
 const icons=['whale','vane','sail','wind','tide','hammer','gull','jade','sail']
 const base=patterns[icons[index]]||patterns.sail
 patterns[id]=base.map(([c,p],i)=>[i%4===1?'#c8ab76':c,p])
}
