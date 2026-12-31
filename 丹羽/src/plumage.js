// A preview and the live bird have separate geometry. Track the exact
// original inks on every triangle to keep repeated dye changes lossless.
const garmentBase=[ink,blue,jade,snow,cream,red,wine,amber,0xff5932,0xb5aa97,0xd9cdb6,0xe0d3b8,0xd7c8aa,0xd6c8b0]
function dyedPalette(id){
 const c=garments[id].tones.map(v=>new T.Color(v))
 const tmp=garmentBase.slice(8).map(v=>new T.Color(v))
 if(id==='cinnabar')return [...c,...tmp]
 return [...c,c[5].clone().lerp(c[3],.15),c[4].clone().multiplyScalar(.74),
  c[4].clone().lerp(c[3],.13),c[4].clone().lerp(c[3],.18),c[4].clone().multiplyScalar(.91),c[4].clone().multiplyScalar(.96)]
}
function prepareWardrobe(model,crown){
 const surfaces=[],color=new T.Color()
 model.traverse(o=>{
  const attr=o.geometry?.getAttribute('color')
  if(!attr)return
  const inks=new Int8Array(attr.count)
  for(let i=0;i<inks.length;i++)inks[i]=garmentBase.indexOf(color.fromBufferAttribute(attr,i).getHex())
  surfaces.push({attr,inks})
 })
 const trims=makeTrims(model,crown)
 return {surfaces,trims,model,animated:Object.values(trims).filter(part=>part.animate)}
}
function applyDye(target,id,slots){
 const colors=dyedPalette(id)
 for(const {attr,inks} of target.surfaces){
  for(let i=0;i<inks.length;i++){
   const c=colors[inks[i]]
   if(c)attr.setXYZ(i,c.r,c.g,c.b)
  }
  attr.needsUpdate=true
 }
 for(const [key,tag] of Object.entries(target.trims))tag.node.visible=slots[trimmings[key].place]===key
}
function makeTrims(model,crown){
 const parts={}
 const gilded=0xf2c074,sunlit=0xffeaad,shadow=0x86603b
 function bead(parent,x,y,z,w,h,d,light,deep){
  const a=[x-w,y,z],b=[x,y,z+d],c=[x+w,y,z],e=[x,y,z-d]
  const u=[x,y+h,z],l=[x,y-h,z]
  paper(parent,[[light,a,b,u],[deep,b,c,u],[light,c,e,u],[sunlit,e,a,u],
   [deep,l,a,b],[deep,l,b,c],[deep,l,c,e],[light,l,e,a]])
 }
 for(const key of ['plume','branch']){
  const node=group(crown)
  const white=key==='plume'
  const lo=white?0x6299b0:0xb27947,hi=white?0xe3faff:sunlit
  for(const side of [-1,1]){
   const point=(x,y,z)=>[x*side,y,z]
   const a=point(.09,.336,-.19),b=point(.211,.203,-.12),c=point(.227,.137,.055)
   const d=point(.274,.309,.259),tip=point(.384,.53,.569)
   paper(node,[[gilded,a,b,d],[shadow,b,d,c],[hi,tip,d,b],[lo,c,d,tip]])
   for(let j=0;j<(white?3:2);j++){
    const x=.224+.05*j,y=.24+.078*j,z=.024+.143*j
    const end=white?point(.607-j*.166,.308+.185*j,.794+.14*j):point(.536-.18*j,.483+.23*j,.53+.1*j)
    const root=point(x,y,z),outer=point(x+.136-.019*j,y+.14,z+.244),inner=point(x-.015,y+.025,z+.209)
    const top=point(x+.088,y+.124,z+.254)
    paper(node,[[lo,root,inner,top],[hi,outer,top,root],[hi,outer,end,top],[lo,inner,end,top]])
   }
   bead(node,.218*side,.232,.061,.066,.086,.072,white?0x91e0e1:sunlit,white?0x52849e:0xb14f2c)
  }
  folded(node)
  parts[key]={node}
 }
 const jadeNode=group(model,0,.2,.14)
 for(const side of [-1,1]){
  const p=(x,y,z)=>[x*side,y,z]
  const a=p(0,.142,-.237),b=p(.197,.078,-.026),c=p(0,.069,.355)
  const d=p(.46,.167,-.119),e=p(.716,.183,.016)
  paper(jadeNode,[[gilded,a,b,c],[shadow,b,c,p(.09,0,.302)],
   [0x2d9c88,b,d,e],[0x80b8a6,p(.1,.125,-.163),b,d],
   [sunlit,p(.1,.125,-.163),d,p(.325,.16,-.19)],
   [gilded,d,p(.54,.178,-.156),e],[shadow,b,c,p(.298,.081,.127)]])
 }
 bead(jadeNode,0,.137,.019,.143,.081,.229,0x76cbb5,0x197177)
 folded(jadeNode)
 parts.jadePin={node:jadeNode}
 const feather=group(model,0,.29,.054)
 const shaft=q=>[.14*(q-.44),.113-.08*q+.085*q*q,q*.875-.177]
 for(const side of [-1,1])for(let j=0;j<8;j++){
  const u=.11+.092*j,v=u+.092
  const fan=w=>{
   const [x,y,z]=shaft(w)
   return [x+.125*side*sin(w*PI),y-.042,z+.119+(side>0?.038:0)]
  }
  const c=j>5?0x4b6480:side<0?0xf2edd6:0xb9cdd2
  paper(feather,[[c,shaft(u),fan(u),shaft(v)],[j>5?0x27364a:side<0?0xfff5de:0x91acbc,fan(u),fan(v),shaft(v)]])
 }
 paper(feather,[[0xfcce83,shaft(0),[-.026,.132,-.032],shaft(1)]])
 bead(feather,-.027,.113,-.008,.084,.041,.041,0xe1452c,0x982134)
 folded(feather)
 parts.pinion={node:feather,animate(time,turn,fold){feather.rotation.x=.102*fold+.037*sin(time*3.3);feather.rotation.y=.06*turn}}
 // The keel follows the slope of the mantle. Keep both gunwales inside
 // the shoulder joints even when the primaries fold back for landing.
 const skiff=group(model,0,.226,.254)
 skiff.rotation.x=.24
 for(const s of [-1,1]){
  const bow=[0,.159,-.35],stern=[0,.142,.36],rim=[s*.17,.117,0]
  const heel=[s*.085,.005,.188],toe=[s*.075,.005,-.19]
  const peak=[0,.314,-.045],mid=[s*.086,.124,.045],fold=[0,.121,.225]
  paper(skiff,[[0xf5dfad,bow,rim,toe],[0xe0b171,toe,rim,heel],[0xffefd1,rim,stern,heel],
   [0x914844,bow,[0,.075,0],rim],[0xd85d3e,rim,[0,.075,0],stern],
   [0xfff9e3,bow,mid,peak],[0xe9c797,peak,mid,fold],[0xfb7755,fold,mid,stern],
   [0x8b5139,heel,toe,[0,-.065,0]]])
 }
 folded(skiff)
 parts.skiff={node:skiff}
 // Gather the loose ends inside the folded tail when on foot.
 for(const key of ['ribbon','pennant']){
  const node=group(model,0,0,.61),strips=[]
  const long=key==='ribbon',segments=long?13:11
  for(const s of [-1,1]){
   const vertices=[]
   for(let i=0;i<=segments;i++){
    const row=[[],[],[]]
    if(i>0){
     const [a,b,c]=vertices[i-1],[A,B,C]=row
     const bright=long?0xec4a32:0xffedd1,dark=long?0xa71621:0xdea054
     const band=i===segments-2||i===3
     paper(node,[[band?sunlit:bright,a,A,B,b],[band?gilded:dark,b,B,C,c]])
    }
    vertices.push(row)
   }
   strips.push({s,vertices})
  }
  const shape=(time,turn,fold)=>{
   const live=model===body
   const raised=live?max(0,-tails[0].tail.rotation.x,-tails[1].tail.rotation.x):0
   const lowFlight=live&&flying&&pos.y<9
   if(lowFlight)node.updateWorldMatrix(true,false)
   const m=node.matrixWorld.elements
   for(const {s,vertices} of strips)for(let i=0;i<=segments;i++){
    const q=i/segments,wave=sin(q*6.2-time*4.2+s*.73)
    const z=q*(long?3.31:2.96)*(1-fold*.68)
    // Share the tail's turn at the roots, then allow the silk to lag.
    // Carry both strips above the higher feather on a steep bank.
    const x=s*(.066+(.68*q-.11*q*q+(long?.09:.22)*wave*q)*(1-.78*fold))+turn*z*(.31-.48*q*q)*(1-fold)
    let y=.136+.124*sin(PI*q)+raised*min(1.9,z)*(1-.4*q*q)
       +(.15*wave*q-.27*q*q)*(1-fold)+.08*q*fold
    const w=(1-.52*fold)*(.044+(long?.017:.103)*q)*(1-.6*(i===segments))
    const twist=.64*cos(q*6.8-time*4.2)
    if(lowFlight&&i&&m[5]>.38){
     const high=m[1]*x+m[5]*y+m[9]*z+m[13]
     if(high<5.3){
      const X=m[0]*x+m[4]*y+m[8]*z+m[12],Z=m[2]*x+m[6]*y+m[10]*z+m[14]
      const floor=max(high<1.95?swell(X,Z):0,nearReefs.length||shelf.edits.length?groundSurface(X,Z):0)
      y+=max(0,floor+w+.19-high)/m[5]
     }
    }
    const row=vertices[i]
    for(let j=-1;j<=1;j++){
     const v=row[j+1]
     v[0]=x+s*j*w*cos(twist)
     v[1]=y+j*w*sin(twist)+(j===0?.019:0)
     v[2]=z+(i===segments&&j===0?(long?.126:-.22):0)
    }
   }
  }
  shape(.75,0,0)
  node.userData.flexible=true
  folded(node)
  parts[key]={node,animate(time,turn,fold){shape(time,turn,fold);node.userData.fold()}}
 }
 return parts
}
function moveTrims(target,time,turn,fold){
 for(const part of target.animated)if(part.node.visible)part.animate(time,turn,fold)
}
// Capture the open-wing silhouette once, before applying any saved dye.
function portraitCopy(){
 const refs=new Map()
 function copy(src){
  const o=src.clone(false)
  if(o.geometry)o.geometry=src.geometry.clone()
  refs.set(src,o)
  for(const child of src.children)if(child!==pebble)o.add(copy(child))
  return o
 }
 // Populate the cut edges before cloning. Before the first flight frame
 // both edges of each primary still coincide with its root.
 for(const w of wings)flexWings(w,0,0,0,0,0)
 const dummy=copy(body)
 const replica=prepareWardrobe(dummy,refs.get(head))
 for(const {wing,s} of wings)refs.get(wing).rotation.z=.143*s
 replica.rows=wings.map(w=>({wing:refs.get(w.wing),tip:refs.get(w.tip),s:w.s,point:w.feathers[0].end.slice()}))
 return replica
}
const portrait=portraitCopy(),heroSuit=prepareWardrobe(body,head)
function setPlumage(){
 const {color,slots}=journal.dress
 applyDye(heroSuit,color,slots)
 setTrailInk(slots.trail)
 frozenImage=''
}
function plumageMark(key){
 if(garments[key]){
  const color=garments[key].tones.map(v=>'#'+v.toString(16).padStart(6,'0'))
  return '<svg class="paperMark" viewBox="0 0 80 66">'+
   [[0,'7,3 24,32 14,33 37,52 64,45'],[1,'7,3 29,12 56,47 24,32'],[2,'7,3 43,14 68,43 29,24'],
    [3,'22,29 45,22 68,43 49,45'],[4,'22,29 49,45 30,44'],[0,'49,45 68,43 77,65'],
    [5,'7,3 22,16 28,29 19,22'],[5,'31,21 54,27 43,27'],[5,'43,35 68,43 55,44']].map(([i,p])=>'<polygon fill="'+color[i]+'" points="'+p+'"/>').join('')+'</svg>'
 }
 const part=trimmings[key],tint=part.tint
 if(key==='skiff')return '<svg class="paperMark" viewBox="0 0 76 66"><path fill="#fff4dd" d="M23 34L39 8L53 34Z"/><path fill="#e69b65" d="M39 8L53 34L45 34Z"/><path fill="#d2503e" d="M3 25L38 32L73 25L38 45Z"/><path fill="#ffedbd" d="M3 25L53 52H23Z"/><path fill="#e9bd78" d="M73 25L23 52H53Z"/></svg>'
 const polys={
  tail:['22,5 38,17 25,52 9,62','49,5 35,17 43,48 63,59','22,5 49,5 37,20'],
  crown:['5,14 22,21 37,57 19,51','37,57 55,19 71,14 55,51','26,26 37,4 49,26 37,56'],
  back:['9,26 36,6 65,26 36,59','36,6 65,26 36,59','36,6 9,26 36,30'],
  trail:['35,8 45,34 37,55 26,33','16,28 23,44 16,59 11,42','61,22 66,34 60,42 54,31']
 }
 return '<svg class="paperMark" viewBox="0 0 76 66">'+polys[part.place].map((p,i)=>'<polygon fill="'+tint+'" opacity="'+[.91,.64,1][i]+'" points="'+p+'"/>').join('')+'</svg>'
}
const showThreads=portrait.rows.map(({tip,s,point})=>{
 const node=group(tip,...point)
 folded(node,[
  [0xffeab8,[0,0,0],[.062*s,-.05,.69],[.057*s,.14,2.1]],
  [0xebb056,[0,0,0],[-.052*s,-.06,.68],[.057*s,.14,2.1]]
 ],signalStock)
 return node
})
function drawCloset(key,cloth){
 const options=cloth?garments:trimmings
 const look=journal.dress
 const wearing=id=>cloth?look.color===id:look.slots[options[id].place]===id
 for(const [id,spec] of Object.entries(options)){
  const active=wearing(id)
  let state=active?'使用中':hasDress(id)?'已收下':spec.find?'遇见'+sightings[spec.find][0]:spec.event?'完成「'+encounters[spec.event].name+'」':spec.price+' 海贝'
  if(!cloth)state=spec.label+' · '+state
  packRow(id,spec.name,state,active,plumageMark(id))
 }
 const data=options[key],active=wearing(key),unlocked=hasDress(key)
 const fee=unlocked?0:data.price
 const slots={...look.slots}
 if(!cloth)slots[data.place]=key
 const id=cloth?key:look.color
 applyDye(portrait,id,slots)
 for(const thread of showThreads){
  thread.visible=!!slots.trail
  if(!thread.visible)continue
  const colors=thread.children[0].geometry.attributes.color
  const primary=new T.Color(slots.trail==='argent'?0xf2f7ff:slots.trail==='foam'?0x92fff5:0xffeab8)
  const shade=new T.Color(slots.trail==='argent'?0xafc6e5:slots.trail==='foam'?0x37969d:0xebb056)
  for(let i=0;i<colors.count;i++){
   const c=i<3?primary:shade
   colors.setXYZ(i,c.r,c.g,c.b)
  }
  colors.needsUpdate=true
 }
 $('itemName').textContent=data.name
 $('rank').textContent=active?'使用中':unlocked?'可使用':data.event?'奇遇所得':'试穿'
 $('itemText').textContent=data.blurb
 $('benefit').textContent=cloth?'拖动旋转　·　双击回正':data.place==='trail'?'翼迹　·　飞行时可见':(data.place==='crown'?'头冠':data.label+'部')+'　·　同一位置可选一件'
 $('packNote').textContent=cloth?'羽衣只改变外观，换下的羽衣会留在行囊中。':'冠、背、尾、翼迹可分别搭配。拖动模型查看细节。'
 if(!unlocked&&data.find){
  smallButton('查看「'+sightings[data.find][0]+'」',()=>{
   packState.tab='records';packState.key=data.find;drawPack()
  },$('applyRow'),'wear')
 }else if(!unlocked&&data.event){
  smallButton('完成「'+encounters[data.event].name+'」解锁　›',()=>{
   packState.tab='records';packState.key=data.event;drawPack()
  },$('applyRow'),'wear')
 }else if(active&&cloth){
  smallButton('已穿上',()=>{},$('applyRow'),'wear').disabled=true
 }else{
  const label=active?'卸下':unlocked?cloth?'穿上':'佩戴':cloth?'换取并穿上':'换取并佩戴'
  tradeButton(label,fee,()=>wearDress(key))
 }
 showModel(portrait.model,'bird')
 if(key==='pinion'&&studio&&studio.object===portrait.model){
  studio.yaw=.36;studio.pitch=1.14;studio.zoom=1
  studio.flip.textContent='看正面'
  studio.draw()
 }
}
