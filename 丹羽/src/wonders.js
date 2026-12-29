// Distant signs are found simply by flying. No pointer or countdown.
const sightings={
 flotilla:['鲸群迁徙','跟上远处前后浮沉的鲸。沿它们的航向飞近，在离海二十五米内同行。','青鳞',2],
 city:['蜃楼','海上若出现翘起的屋檐，试着一直飞向它。靠近时，城墙会在雾里消散。','',0],
 drift:['流木','掠过海上的枯木和残帆，离水八米以内可拾到散枝。','松枝',4],
 cyclone:['风眼','风带在海面绕成一圈，飞入中心的静处。','风羽',2],
 meteor:['星落','一颗星坠入海中，靠近水面的金色余辉。','星砂',3],
 relic:['沉阙','低飞穿过古石门的缺口，辨认石阶上的刻痕。','星砂',2],
 geese:['归雁','追上迁徙的雁群，在两翼之间同行。','风羽',2],
 glass:['镜海','远处有一片不动的水，飞过它的中央。','',0]
}
const wonderLayer=group(scene),wonderModels={},discoveryIDs=Object.keys(sightings)
let wonder=null,wonderTime=26+Math.random()*15,lastWonder=null,quietPulse=0
function memoryOfSea(data){
 const safe=(key)=>natural(data?.cargo?.[key],99999)
 return {found:Object.fromEntries(['flotilla','city','drift','cyclone','meteor','relic','geese','glass'].map(k=>[k,natural(data?.found?.[k])])),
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
 if(kind==='city'){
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
    slab(k*(10+j*4),-1.68,-j*5,2.1,h,2.8,0x809397,.79)
    slab(k*(10+j*4),h-1.73,-j*5,3.4,.82,3,0xa4a886)
   }
   slab(8.2*k,13.45,0,8.8,1.22,3.7,0x768583)
   for(let j=0;j<4;j++)slab(k*10.1,1.86+j*.74,1.32,.49,.36,.2,0xe2c37f)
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
function findWonder(kind){
 if(!journal.eventsOn||boundToCoast()||wonder||mail||encounter||shelf.mode||!sightings[kind])return false
 const model=wonderModels[kind]||(wonderModels[kind]=createSign(kind))
 const d=kind==='city'?170:max(88,min(152,speed*7.44))
 const p=V(pos.x-sin(yaw)*d,0,pos.z-cos(yaw)*d)
 if(isles.some(i=>metersTo(i,p)<reefRadius(i)+47)||shoalOwner(p,31)){model.root.visible=false;return false}
 model.root.position.copy(p);model.root.visible=true;model.root.scale.setScalar(1)
 model.root.rotation.set(0,yaw,0)
 wonder={kind,model,age:0,heading:yaw,seen:false,fade:0,altitude:max(7,min(43,pos.y+1.55)),start:p}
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
 const [name,,material,n]=sightings[a.kind]
 journal.found[a.kind]++
 if(material)journal.cargo[material]=min(99999,journal.cargo[material]+n)
 if(material||journal.found[a.kind]===1)showLine(name+(material?'　·　'+material+' +'+n:''),3.2)
 markJournal()
}
function signFloor(x,z){
 const a=wonder
 if(!a)return 0
 const p=a.model.root.position
 const d=Math.hypot(p.x-x,p.z-z)
 if(d>55)return 0
 if(a.kind==='drift'||a.kind==='meteor')return 4*bell(d-5,13)
 if(a.kind==='flotilla')return 7*bell(d-22,19)
 if(a.kind!=='relic')return 0
 const dx=(x-p.x)*cos(a.heading)-(z-p.z)*sin(a.heading)
 const dz=(z-p.z)*cos(a.heading)+(x-p.x)*sin(a.heading)
 const along=bell(Math.abs(dz+6)-16,25)
 return along*max(2.1,15.5*bell(Math.abs(Math.abs(dx)-17)-12,12))
}
function wonderPass(dt){
 if(!journal.eventsOn||mail){if(wonder)eraseWonder();return false}
 if(!wonder){
  if(encounter||boundToCoast()||shelf.mode||guide)return false
  wonderTime-=dt
  if(wonderTime>0)return false
  const choices=discoveryIDs.filter(k=>k!==lastWonder&&(k!=='meteor'||uniforms.air.value.x>.5))
  const rare=choices.filter(k=>!journal.found[k])
  const deck=rare.length?rare:choices
  if(!findWonder(deck[Math.floor(Math.random()*deck.length)])){wonderTime=9;return false}
 }
 const a=wonder,kind=a.kind,{root,parts,inks}=a.model
 a.age+=dt
 const age=a.age,run=kind==='geese'?min(9,speed*.54):kind==='flotilla'?3.05:0
 root.position.x-=dt*run*sin(a.heading);root.position.z-=dt*run*cos(a.heading)
 const d=metersTo(pos,root.position),low=pos.y
 if(a.fade||age>36||boundToCoast()||shelf.mode||d>222||encounter||guide||shoalOwner(root.position,18)){
  a.fade+=dt
  if(a.fade>1){eraseWonder();return false}
 }
 let alpha=ease01(age/1.72)*(1-ease01(a.fade))
 let win=d<16&&low<18
 if(kind==='geese'){
  root.position.y=a.altitude
  parts.forEach(({unit,wings},i)=>{
   unit.position.y=.85*sin(i*2.3+age)
   const lift=sin(age*5.8+i*.82)*.53
   wings[0].rotation.z=-lift;wings[1].rotation.z=lift
  })
  win=d<28&&Math.abs(low-a.altitude)<8
 }else if(kind==='flotilla'){
  parts.forEach(({whale,swim},i)=>{
   const p=age*1.3+i*1.88
   whale.position.set((i-1)*16,1.58*sin(p)-.46,(i%2)*13-6)
   whale.rotation.set(.23*cos(p),.14*sin(p*.39),.19*sin(p))
   swim(age+i*.6)
  })
  win=d<25&&low<25
 }else if(kind==='city'){
  alpha*=.81*ease01((d-42)/53)
  if(d<45&&a.seen)a.fade+=dt
  win=d<82
 }else if(kind==='meteor'){
  const {gem,tail}=parts[0],u=ease01(age/2.75)
  tail.visible=u<1;gem.position.set((1-u)*71,1.6+(1-u)*54+.36*sin(age*3),(u-1)*34)
  if(!tail.visible&&!a.splash){a.splash=true;splashAt(root.position)}
  win=u>=1&&d<15&&low<10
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
 $('rank').textContent=key==='meteor'?'月夜偶遇':'远航偶遇'
 $('itemText').textContent=tip
 $('benefit').textContent=m?m+' × '+n+'　·　行囊已有 '+journal.cargo[m]:'留一笔见闻'
 $('packNote').textContent='自由飞行中偶遇，不必追赶。关闭奇遇也会收起远海见闻。'
 return true
}
for(const [index,id] of discoveryIDs.entries()){
 const icons=['whale','vane','sail','wind','tide','hammer','gull','jade']
 const base=patterns[icons[index]]||patterns.sail
 patterns[id]=base.map(([c,p],i)=>[i%4===1?'#c8ab76':c,p])
}
