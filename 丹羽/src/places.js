// Island improvements live in 8 coastal sectors. Their anchors adapt to
// the local coastline, leaving the centre free for the bird to alight.
const structures={
 vane:{name:'风幡',price:0,min:3,h:3.46,r:1.71,blurb:'把一角纸系在竹竿上。海风吹过时，远远就能认出自己的岸。'},
 lamp:{name:'岸灯',price:8,min:3,h:2.81,r:.8,blurb:'檐下的灯火入夜不熄。沿岸摆上几盏，月夜里就有了回家的路。'},
 plum:{name:'白梅',price:16,min:5,h:4.6,r:2.87,blurb:'老枝斜向海面，花瓣折成一小片一小片，落在灰蓝的石头上。'},
 mill:{name:'采石轮',price:30,min:8,h:5.11,r:2.36,single:true,blurb:'近岸或栖息时，每九秒给本岛添两石。八米内有承露台，缩短至六秒。'},
 pier:{name:'听潮亭',price:32,min:12,h:4.96,r:2.59,single:true,blurb:'梁下悬灯，檐角朝海。栖息满三秒，蓄势从三投延长到五投。'},
 tower:{name:'引潮塔',price:56,min:24,h:9.12,r:2.48,single:true,blurb:'三重青瓦，一塔暖灯。本岛能从更远处接住石子，投石和补石范围增加十八米。'},
 nest:{name:'枝巢',price:18,min:5,h:1.43,r:.94,single:true,blurb:'用枝条编成一个浅窝。栖息满三秒，下五投各多一石。'},
 tablet:{name:'题名石',price:19,min:8,h:2.73,r:.91,blurb:'一方青石，刻下这座岛的名字。通过海图改名，碑文也会改变。'},
 deck:{name:'木栈桥',price:28,min:18,h:2.04,r:2.8,blurb:'十一段弧形木板，两道扶栏。可放在溪涧边。'},
 cabinet:{name:'藏珍架',price:28,min:15,h:2.43,r:1.05,blurb:'把拾来的贝壳、琥珀和玉石陈放在木架上。'},
 dew:{name:'承露台',price:24,min:10,h:3.23,r:1.36,single:true,blurb:'纸莲盛露，本岛近岸补石速度提高 50%。与采石轮相距八米以内，每六秒添两石。'}
}
const placeIDs=Object.keys(structures)
// Reserved shore fixture. Keep the legacy numbering and all eight sectors intact.
Object.defineProperty(structures,'lodge',{value:{name:'折纸驿站',min:8,r:2.36,h:4.92,single:true}})
const placeNames=['北','东北','东','东南','南','西南','西','西北']
const hasPlace=(reef,key)=>!!reef?.decor?.some(v=>v.key===key)
const decorLimit=n=>n<3?0:n<5?2:n<8?3:n<15?4:n<30?5:n<50?6:8
function readDecor(v){
 const safe={}
 for(const [id,rows] of Object.entries(v.places||{})){
  if(!/^(0|[1-9]\d*)$/.test(id)||+id>=v.reefs.length||!Array.isArray(rows))throw Error('Unknown island')
  const n=v.reefs[+id][2],items=[]
  if(rows.length>decorLimit(n))throw Error('Too many places')
  for(const data of rows){
   const raw=Array.isArray(data)?data[0]:data
   if(!Number.isInteger(raw)||raw<0||raw>=384&&raw<512||raw>=(placeIDs.length+2)*64)throw Error('Unknown piece')
   const {key,slot,turn,anchor}=decodeLot(data)
   if(anchor&&(anchor.length!==3||!anchor.every(Number.isFinite)||Math.hypot(anchor[0],anchor[1])>1||anchor[2]<.75||anchor[2]>1.2))throw Error('Anchor')
   const spec=structures[key]
   if(n<spec.min||items.some(v=>v.slot===slot||v.key===key&&spec.single))throw Error('Invalid placement')
   items.push({slot,key,turn})
  }
  if(items.length)safe[id]=rows
 }
 return safe
}
function decodeLot(data){
 const num=Array.isArray(data)?data[0]:data
 const row={slot:num%8,key:placeIDs[Math.floor(num/64)-(num>=512?2:0)],turn:(num>>3)%8}
 if(Array.isArray(data))row.anchor=data.slice(1)
 return row
}
function packPlaces(reefs){
 return Object.fromEntries(reefs.flatMap((reef,i)=>reef.decor?.length?
 [[i,reef.decor.map(lotCode)]]:[]))
}
function plotCoords(reef,slot){
 const a=PI-slot*PI/4
 const d=coastRadius(reef,a)*.538
 const x=sin(a)*d,z=cos(a)*d
 const scale=min(1,max(.62,d/6.42))
 return {x,y:landY(reef,reef.x+x,reef.z+z),z,scale}
}
const models=new Map()
function structureModel(key){
 if(!models.has(key))models.set(key,buildStructure(key))
 return models.get(key).clone()
}
function buildStructure(key){
 const root=new T.Group(),warm=group(root)
 const stone=[0x687e83,0x485e68,0x78898b,0x5c737a],wood=[0x633c32,0x513334,0x904e38],brass=[0xba874c,0xe6bd78,0x916747]
 const roof=[0x1c4048,0x2e5963,0x317076,0x25434f],porcelain=[0xf7efd9,0xcfc5a9,0xe3dabe]
 const glow=[0xffedaf,0xf3ac59,0xffdc83],dark=[0x18303e,0x315061]
 function ring(p,r,n=6,a0=PI/6){
  return Array.from({length:n},(_,i)=>{
   const a=a0+2*PI*i/n
   return [p[0]+r*sin(a),p[1],p[2]+r*cos(a)]
  })
 }
 function wall(a,b,colors,to=root){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   paper(to,[[colors[i%colors.length],a[i],a[j],b[j]],[colors[(i+1)%colors.length],a[i],b[j],b[i]]])
  }
 }
 function pin(a,b,r,s,col=wood,n=5,to=root){
  const u=ring(a,r,n),v=ring(b,s,n)
  wall(u,v,col,to)
  paper(to,[[col[0],...v],[col[1],...u]])
 }
 function tier(y,h,b,t,c,n=6,x=0,z=0,to=root){
  pin([x,y,z],[x,y+h,z],b,t,c,n,to)
 }
 function lantern(x,y,z,k){
  tier(y-.39*k,.09*k,.22*k,.31*k,brass,6,x,z)
  tier(y-.30*k,.2*k,.32*k,.42*k,glow,6,x,z,warm)
  tier(y-.1*k,.28*k,.42*k,.40*k,glow,6,x,z,warm)
  tier(y+.18*k,.18*k,.4*k,.3*k,glow,6,x,z,warm)
  tier(y+.36*k,.09*k,.31*k,.24*k,brass,6,x,z)
  for(const [u,,v] of ring([x,y,z],k*.432,6))tier(y-.33*k,.69*k,.022*k,.026*k,wood,4,u,v)
  tier(y-.67*k,.29*k,.086*k,.031*k,wood,5,x,z)
 }
 function eaves(y,r,h,n=6){
  // A scalloped paper roof with raised corners and narrow ridge caps.
  const lip=[],under=[],middle=[],inner=[]
  for(let i=0;i<n*2;i++){
   const a=i*PI/n+PI/6,sn=sin(a),cs=cos(a)
   const rise=i%2?0:r*.157,scale=r*(i%2?cos(PI/n)*.84:1)
   lip.push([sn*scale,y+rise,cs*scale])
   under.push([sn*scale,y+rise-.054*r,cs*scale])
   middle.push([sn*scale*.55,y+h*.35+rise*.42,cs*scale*.55])
   inner.push([sn*scale*.184,y+h*.92,cs*scale*.184])
  }
  wall(under,lip,brass)
  wall(lip,middle,roof);wall(middle,inner,roof)
  for(let i=0;i<n*2;i++){
   const j=(i+1)%(n*2)
   paper(root,[[dark[i%2],under[i],under[j],[0,y+.28*h,0]],[roof[i%4],inner[i],inner[j],[0,y+h,0]]])
   if(i%2===0){
    const ridge=(p,q)=>{
     const d=[p[0]-.018*r*cos(i*PI/n),p[1]+.029*r,p[2]+.018*r*sin(i*PI/n)]
     paper(root,[[0x4b7b78,p,d,q]])
    }
    ridge(lip[i],middle[i]);ridge(middle[i],inner[i])
   }
  }
 }
 function finial(y,k){
  tier(y,.15*k,.23*k,.12*k,brass)
  tier(y+.15*k,.25*k,.12*k,.18*k,brass)
  tier(y+.4*k,.38*k,.18*k,.011*k,brass)
 }
 if(key.startsWith('keep-'))foldKeepsake(key.slice(5),root)
 else if(key==='redKnot'||key==='oldKnot'){
  const faded=key==='oldKnot'
  const dye=faded?[0x966b62,0xc29d86,0x9f827b,0xe0bc99]:[0x9a2424,0xe73426,0xbb2922,0xff6941]
  tier(-.65,.94,.49,.36,stone)
  tier(.28,2.5,.117,.077,wood)
  tier(.42,.18,.143,.12,brass)
  lantern(0,2.82,0,.67)
  tier(3.1,.16,.37,.045,roof)
  const knot=group(root,0,2,.16)
  knot.userData.wave=3;knot.userData.knot=true
  for(const s of [-1,1]){
   const v=(x,y,z)=>[s*x,y,z],a=v(.03,0,.07),b=v(.74,.42,-.05),c=v(.61,-.18,.06),d=v(.37,.09,.22)
   const e=v(.38,-.55,.09),f=v(.21,-.61,.19),g=v(.52,s<0?-1.32:-1.09,-.05)
   paper(knot,[[dye[0],a,b,c],[dye[1],a,d,b],[dye[3],c,b,d],[dye[2],a,c,d],
    [dye[2],a,e,f],[dye[1],f,e,g],[dye[3],e,g,v(.56,-.78,.07)]])
  }
  tier(-.12,.23,.14,.16,brass,5,0,.15,knot)
  folded(knot)
 }else if(key.startsWith('lodge')){
  const [,style,add]=key.split('-').map(Number)
  if(style===1)roof.splice(0,4,0x764133,0x914431,0xcf6f4a,0x6c3933)
  if(style===2)roof.splice(0,4,0xd9d5b9,0xb2cccb,0xf4eacc,0x7b9da3)
  tier(-.85,1.02,1.51,1.49,stone,8)
  tier(.17,.21,1.6,1.53,wood,8)
  tier(.38,.08,1.48,1.48,porcelain,8)
  for(const [x,,z] of ring([0,0,0],1.18)){
   tier(.45,2.04,.098,.08,wood,6,x,z)
   tier(.49,.21,.159,.139,brass,6,x,z)
   pin([x,1.91,z],[x*.55,2.51,z*.55],.061,.064,wood)
  }
  tier(2.34,.16,1.4,1.45,wood)
  eaves(2.42,(add&1)?2.29:1.75,1.02)
  tier(3.36,.39,.34,.38,glow,6,0,0,warm)
  eaves(3.72,.83,.53)
  finial(4.23,.76)
  if(add&1){
   for(const s of [-1,1]){
    lantern(s*1.55,1.98,.04,.55)
    tier(2.16,.38,.024,.024,brass,4,s*1.55,.04)
   }
  }
  if(add&2){
   for(const s of [-1,1])tier(-.24,1.81,.081,.059,wood,5,s*.71,-1.59)
   pin([-.98,1.49,-1.59],[.98,1.53,-1.59],.09,.092,brass)
  }
  if(add&4){
   const flag=group(root,0,4.58,0)
   flag.userData.wave=5
   paper(flag,[[0xa5392c,[0,0,0],[0,-.36,0],[.86,-.21,.1]],
    [0xcf5337,[0,0,0],[.86,-.21,.1],[.74,.095,.09]],
    [0xecac70,[.74,.095,.09],[.86,-.21,.1],[1.44,.1,-.09]]])
   folded(flag)
  }
 }else if(['tablet','deck','cabinet','cabinetOpen'].includes(key))craftDecor(key,root,pin,tier,wood,stone)
 else if(key==='nest')weaveNest(root,pin,tier,wood)
 else if(key==='dew'){
  // Folded celadon leaves cup the water. One moving sheet for the falling bead.
  const jade=[0x397775,0x62a8a0,0x91c4b3],water=[0x89dae2,0xe6fff7,0x4db2c9]
  tier(-.53,.78,1.04,.93,stone,8)
  tier(.25,.21,.86,.52,brass,8)
  tier(.46,.35,.51,.39,jade,8)
  tier(.81,.3,.4,.84,brass,8)
  tier(1.11,.1,.86,.95,water,8,0,0,warm)
  for(let j=0;j<8;j++){
   const a=j*PI/4
   const v=(angle,y,d)=>[sin(angle)*d,y,cos(angle)*d]
   const base=v(a,.78,.36),l=v(a-PI/8,1.24,.98),r=v(a+PI/8,1.24,.98)
   const fold=v(a,1.27,1.09),tip=v(a,1.49+(j%2)*.19,1.32)
   paper(root,[[jade[0],base,l,fold],[jade[1],base,r,fold],
    [0xc9e3c9,l,tip,fold],[jade[2],r,tip,fold],[0x488c85,l,r,tip]])
  }
  for(const s of [-1,1]){
   const stem=[[.57*s,.14,-.44],[.96*s,1.55,-.68],[.77*s,2.45,-.45],[0,2.97,0]]
   for(let i=1;i<stem.length;i++)pin(stem[i-1],stem[i],.083,.06,brass)
  }
  tier(2.73,.18,.05,.32,jade)
  tier(2.91,.08,.32,.29,brass)
  tier(2.99,.23,.28,.02,porcelain)
  const bead=group(root,0,2,0)
  bead.userData.dew=true
  tier(-.19,.14,.01,.142,water,5,0,0,bead)
  tier(-.05,.3,.142,.005,water,5,0,0,bead)
  folded(bead,undefined,signalStock)
 }else if(key==='vane'){
  tier(-.38,.76,.48,.26,stone)
  tier(.25,3.11,.065,.036,wood)
  tier(3.26,.19,.11,0,brass)
  for(let i=0;i<2;i++){
   const flag=group(root,0,3.23-i*.51,0)
   flag.userData.wave=i+1
   const a=[0,0,0],b=[0,-.43,0],c=[.67,-.35,.19],d=[.61,.1,.146]
   const e=[1.68-i*.31,-.11,.008],f=[1.32-i*.35,-.52,.12]
   folded(flag,[[i?0x4d827c:0xc54a2c,a,b,c],[i?0x84a9a1:0xec7644,c,d,a],[i?0x31605d:0x9e3024,c,e,d],[i?0x6c9990:0xd8562a,e,c,f]])
  }
 }else if(key==='lamp'){
  tier(-.38,.59,.61,.56,stone)
  tier(.21,.26,.52,.245,stone)
  tier(.47,.72,.26,.22,stone)
  tier(1.19,.18,.32,.53,stone)
  tier(1.37,.1,.55,.49,brass)
  tier(1.47,.58,.377,.377,glow,6,0,0,warm)
  for(const p of ring([0,1.45,0],.39))tier(1.45,.76,.052,.039,wood,4,p[0],p[2])
  eaves(2.09,.79,.39);finial(2.45,.45)
 }else if(key==='plum'){
  makePlum(root,pin)
 }else if(key==='mill'){
  tier(-.56,1.22,.95,.73,stone)
  tier(.66,2.67,.65,.29,wood)
  tier(2.37,.23,.67,.56,brass)
  eaves(3.31,.85,.43)
  pin([0,2.95,0],[0,2.95,1.01],.13,.095,brass)
  const rotor=group(root,0,2.95,.93)
  rotor.userData.rotor=true
  for(let i=0;i<6;i++){
   const point=(d,r,z)=>[d*cos(i*PI/3)+r*sin(i*PI/3),r*cos(i*PI/3)-d*sin(i*PI/3),z]
   const a=point(.04,0,0),b=point(.34,1.02,.19),c=point(-.19,1.14,0)
   const d=point(.71,1.92,-.15),e=point(-.23,2.04,.12),f=point(-.15,1.69,.24)
   paper(rotor,[[0xba874c,a,c,b],[porcelain[i%3],b,c,f],[i%2?0xebbe79:0x9bc7c5,b,d,f],
     [porcelain[(i+1)%3],c,e,f],[i%2?0x9c5c3a:0x337174,d,e,f]])
  }
  pin([0,0,.01],[0,0,.32],.272,.071,brass,6,rotor)
  folded(rotor)
 }else if(key==='pier'){
  tier(-.64,.87,2.06,2,stone)
  tier(.23,.134,2.06,1.94,wood)
  for(const [x,,z] of ring([0,0,0],1.39)){
   tier(.36,.34,.224,.18,stone,5,x,z)
   tier(.69,2.19,.128,.116,wood,6,x,z)
   tier(2.7,.33,.16,.27,brass,5,x,z)
  }
  tier(2.88,.17,1.85,1.88,wood)
  eaves(3.05,2.57,1.22)
  finial(4.19,.96)
  lantern(0,2.34,0,1.23)
 }else if(key==='tower'){
  tier(-.54,.98,2.24,1.97,stone)
  for(let i=0;i<3;i++){
   const y=.44+i*2.26,r=1.38-.193*i
   tier(y,.24,1.31*r,r*1.16,stone)
   tier(y+.24,1.34,r*1.06,r*.945,porcelain)
   tier(y+.69,.56,r*1.056,r*1.01,glow,6,0,0,warm)
   for(const [x,,z] of ring([0,0,0],r*1.055))tier(y+.22,1.49,.116,.103,wood,5,x,z)
   tier(y+1.58,.16,r*1.38,r*1.4,wood)
   eaves(y+1.74,r*1.78,i===2?1.45:.99)
  }
  finial(8.07,1.34)
 }
 if(sheets.has(root))folded(root)
 if(sheets.has(warm))folded(warm,undefined,signalStock)
 root.traverse(o=>{
  if(o.geometry){o.userData.shared=true;o.frustumCulled=true}
 })
 return root
}
function makePlum(root,pin){
 const rng=seeded(1518)
 const bark=[0x382b30,0x65433e,0x4c3836]
 const boughs=[
  [[0,-.43,0],[.23,.86,-.09],[-.36,1.73,.07],[-.17,2.39,.04],[-.78,2.97,.07],[-.68,3.59,0]],
  [[.04,1.01,.04],[.82,1.76,.32],[1.41,1.84,.66],[1.79,2.39,.54]],
  [[-.34,1.72,.07],[-.88,2.06,-.04],[-1.69,2.03,-.24],[-2.13,2.61,.01]],
  [[-.19,2.38,.04],[.34,2.86,-.36],[1.36,3.18,-.05]],
  [[-.8,2.93,.07],[-1.39,3.36,.29],[-1.98,3.28,.36]],
  [[.23,.79,-.1],[.43,1.46,-.73],[.95,2.16,-1.23]],
  [[-.36,1.72,.07],[-.35,2.69,.82],[.22,2.99,1.72]]
 ]
 function bloom([x,y,z],size){
  for(let j=0;j<5;j++){
   const a=j*2*PI/5+.6
   const dx=sin(a)*size,dz=cos(a)*size
   const base=[x,y,z],p=[x+dx,y+size*(rng()*.9+.16),z+dz]
   paper(root,[[j%2?0xe6cebc:0xffecda,base,p,[x+dx*.4-dz*.57,y+.16*size,z+dz*.4+dx*.57]],
    [j%2?0xc8b8ad:0xe8dfd4,base,p,[x+dx*.49+dz*.48,y+.27*size,z+dz*.49-dx*.48]]])
  }
 }
 for(const [i,limb] of boughs.entries()){
  for(let k=1;k<limb.length;k++){
   const a=limb[k-1],b=limb[k],w=(i===0?.213:.122)*(1-k/limb.length)
   pin(a,b,w+.032,w,bark,4)
   if(k===1||(!i&&k<4))continue
   for(let j=0;j<4;j++){
    const p=[b[0]+rng()*.72-.36,b[1]+rng()*.5,b[2]+rng()*.78-.39]
    pin(b,p,.031,.01,bark,3)
    bloom(p,.18+.22*rng())
   }
  }
 }
}
function planLots(reef){
 reef.lots=(reef.decor||[]).map(item=>{
  const spec=structures[item.key]
  const p=lotAt(reef,item.slot,item)
  return {...p,...item,h:p.y+spec.h*p.scale,r:spec.r*p.scale}
 })
 planPorts(reef)
}
function installPlaces(reef,mesh,display){
 for(const lot of reef.lots){
  const displayKey=hearth.displays[reef.portID??shoreIndex(reef)]
  const item=structureModel(lot.key==='cabinet'&&displayKey?'cabinetOpen':lot.skin||lot.key)
  lot.model=item
  if(lot.key==='cabinet'||lot.key==='lodge')showcase(lot,displayKey)
  item.rotation.y=(lot.turn-lot.slot)*PI/4
  item.position.set(lot.x,lot.y,lot.z)
  item.scale.setScalar(lot.scale)
  mesh.add(item)
  if(!display)putLamps(reef,lot)
  if(!display&&lot.key==='tablet')inscription(reef,lot)
  lot.joints=[]
  item.traverse(o=>{
   if(o.userData.rotor)o.rotation.z=reef.windAngle||0
   if(o.userData.rotor||o.userData.wave||o.userData.dew)lot.joints.push(o)
  })
  reef.obstacles.push({x:lot.x,z:lot.z,h:lot.h,r:lot.r})
 }
}
function wheelSeconds(lots,scale=1){
 if(!lots||lots.length<2)return 9
 const mill=lots.find(v=>v.key==='mill'),dew=lots.find(v=>v.key==='dew')
 return mill&&dew&&metersTo(mill,dew)*scale<=8?6:9
}
function animatePlaces(dt){
 keepWatch(dt)
 wakingShore(dt)
 for(const reef of nearReefs){
  const linked=reef.lots&&wheelSeconds(reef.lots,reef.mesh.scale.x)===6
  for(const lot of reef.lots||[]){
   if(lot.key==='tablet')inscription(reef,lot)
   for(const o of lot.joints){
    if(o.userData.rotor)reef.windAngle=o.rotation.z=(o.rotation.z-dt*(linked?2.595:1.73))%(2*PI)
    if(o.userData.dew){
     const u=t%(linked?1:1.5)/(linked?1:1.5)
     o.position.y=2.52-1.32*ease01((u-.28)/.72)
     o.scale.setScalar(ease01(u/.26)*(1-ease01((u-.84)/.16)))
    }
    if(o.userData.wave){
     const u=t*3.87+o.userData.wave*.85
     if(o.userData.knot)o.rotation.x=0
     o.rotation.y=.21*sin(u)+.061*sin(2.31*u)
     o.rotation.z=.064*sin(u*1.44)
    }
   }
  }
 }
 const land=localReef()
 if(!land||!hasPlace(land,'mill'))return
 const wheel=land.lots.find(o=>o.key==='mill')
 if(!wheel)return
 // Accumulate equivalent seconds at the base rate, even across layout changes.
 land.windAge=(land.windAge||0)+dt*9/wheelSeconds(land.lots,land.mesh.scale.x)
 if(land.windAge>=9){
  land.windAge-=9
  const p=wheel.model.localToWorld(V(0,2.97,.82))
  tossFrom(p,2,land,'mill',.12)
 }
}
