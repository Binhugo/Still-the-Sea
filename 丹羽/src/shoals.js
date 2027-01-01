// Hand-placed causeways. The old islands remain named destinations, even after a join.
// All tiles sample the same vertex field, including the seam on a chunk boundary.
const shelf={mode:false,range:17,root:new T.Group(),edits:[],heights:new Map(),chunks:new Map(),dirty:new Set(),spacing:1.5}
scene.add(shelf.root)
const sounding=new T.Group()
scene.add(sounding);sounding.visible=false
for(let k=0;k<4;k++){
 const arc=new T.Mesh(new T.RingGeometry(1.27,1.37,18,1,k*PI*.5,.39*PI),
 new T.MeshBasicMaterial({color:0xf7f4db,side:T.DoubleSide,transparent:true,opacity:.87,depthWrite:false,depthTest:false}))
 arc.rotation.x=-PI*.5;arc.renderOrder=7;sounding.add(arc)
}
const pip=new T.Mesh(new T.OctahedronGeometry(.25),new T.MeshBasicMaterial({color:0xffe3ae,depthTest:false}))
pip.position.y=.36;pip.renderOrder=8;sounding.add(pip)
function toggleShaping(){
 if(!flying||paused||pending)return
 if(seaMoment.move)return showLine('先放下衔着的石头',1.6)
 if(groundMode())return showLine('起飞后可按 T 定点投石')
 if(coast.mode==='circle')freeCoast()
 clearTouchControls()
 shelf.mode=!shelf.mode
 if(shelf.mode){shelf.cruise=speed;guide=false}
 else if(shelf.cruise)speed=shelf.cruise
 showLine(shelf.mode?(isTouch()?'轻触距离键调整落点，按住投石铺岸':'筑堤　·　滚轮调整落点，按住空格铺岸'):'自由投石',3.3)
}
function aimShoal(){
 const dist=max(4,shelf.range+sin(tilt)*9)
 const x=pos.x-sin(yaw)*dist,z=pos.z-cos(yaw)*dist
 return V(x,max(.15,groundSurface(x,z),swell(x,z)),z)
}
function drawSounding(){
 const hold=seaMoment.move,choice=hold?hold.m:seaMoment.choice
 const live=flying&&!lens.held&&!paused&&!pending
 sounding.visible=!!(live&&(hold||shelf.mode&&!boundToCoast()||choice))
 fromStone.visible=!!(live&&hold&&metersTo(seaPoint(choice),pos)<105)
 if(!sounding.visible)return
 let p
 if(hold||!shelf.mode&&choice){
  const a=seaPoint(choice)
  p=V(a.x,max(.16,groundSurface(a.x,a.z),swell(a.x,a.z))+.1,a.z)
  if(hold){fromStone.position.copy(p);p=stoneDestination()}
 }else p=aimShoal()
 const blocked=(hold||shelf.mode)&&landBlocked(p)
 for(const child of sounding.children)child.material.color.setHex(blocked?0xff8760:hold?0xffd990:choice&&!shelf.mode?0xbde6e5:0xf7f4db)
 sounding.position.copy(p)
 sounding.position.y+=.1
 sounding.rotation.y=t*.45
 sounding.scale.setScalar(.88+.093*sin(t*3)+Math.abs(pos.y-p.y)*.015)
}
function layShot(origin,amount,bias=0,source='player'){
 const mark=aimShoal()
 mark.x+=cos(yaw)*bias;mark.z-=sin(yaw)*bias
 if(bias)mark.y=max(.15,groundSurface(mark.x,mark.z),swell(mark.x,mark.z))
 const o=rock(scene,.207+.033*Math.sqrt(amount),0xe8cf9b)
 const dist=metersTo(origin,mark)
 let left=max(.47,dist/28,Math.sqrt(max(0,origin.y-mark.y)/7)+.07)
 // The guide marks the final point. Clear an intervening roof with a higher arc.
 for(let i=1;i<18;i++){
  const u=i/18,p=origin.clone().lerp(mark,u)
  const h=clearance(p.x,p.z)
  if(h>p.y)left=max(left,Math.sqrt((h+.22-p.y)/(7*u*(1-u))))
 }
 o.position.copy(origin)
 const v=mark.sub(origin).divideScalar(left);v.y+=7*left
 falls.push({o,v,left,reef:null,amount,source,skips:0,manual:true,base:source==='player'&&!!level('foundation')})
}
function readShelves(v){
 const rows=v.shoals||[]
 if(!Array.isArray(rows)||rows.length>21000)throw Error('shoal count')
 const sums=new Map()
 for(const row of rows){
  if(!Array.isArray(row)||row.length!==4||!row.every(Number.isFinite))throw Error('shoal')
  const [i,x,z,n]=row
  if(!Number.isInteger(i)||!v.reefs[i]||Math.abs(x)>1e9||Math.abs(z)>1e9||!Number.isInteger(n)||n<1)throw Error('sounding')
  sums.set(i,(sums.get(i)||0)+n)
  if(sums.get(i)>v.reefs[i][2])throw Error('mass')
 }
 const datum=v.datum||[0,0]
 if(!Array.isArray(datum)||datum.length!==2||datum.some(x=>!Number.isFinite(x)||Math.abs(x)>2e9))throw Error('datum')
 return {shoals:rows,datum}
}
function packShoals(){
 return {shoals:shelf.edits.map(p=>[p.id,p.x,p.z,p.n]),datum:[shelf.root.position.x,shelf.root.position.z]}
}
function loadShoals(v){
 for(const i of v.ocean?.spits||[])if(isles[i])isles[i].tidal=true
 shelf.root.position.set(v.datum[0],0,v.datum[1])
 for(const [id,x,z,n] of v.shoals){
  const p={x,z,n,id}
  shelf.edits.push(p);stampShoal(p)
 }
}
function nearShoal(p,dist){
 if(!shelf.edits.length)return null
 let nearest=null
 const x=p.x-shelf.root.position.x,z=p.z-shelf.root.position.z
 for(const a of shelf.edits){
  const gap=(x-a.x)**2+(z-a.z)**2
  if(gap<dist*dist){nearest=a;dist=Math.sqrt(gap)}
 }
 return nearest
}
function shoalOwner(point,dist=14){
 const dot=nearShoal(point,dist)
 return dot?isles[dot.id]:null
}
function pave(point,n,source='player'){
 const owner=findReef(point)||shoalOwner(point,20)
 return impact(point,owner,n,source,true)
}
function stampShoal(p,field=shelf.heights){
 const d=shelf.spacing,rad=5.28+min(3.4,Math.log2(p.n)*.81)
 const intertidal=!!isles[p.id]?.tidal
 const h=intertidal?1.62+min(.81,Math.log2(p.n)*.22):1.78+min(1.6,Math.log2(p.n)*.38)
 for(let i=Math.floor((p.x-rad)/d);i<=Math.ceil((p.x+rad)/d);i++){
  for(let j=Math.floor((p.z-rad)/d);j<=Math.ceil((p.z+rad)/d);j++){
   const r=Math.hypot(i*d-p.x,j*d-p.z)/rad
   if(r>=1)continue
   const key=i+','+j
   // A folded ramp on a tidal causeway leaves a dry crown and a walkable apron.
   const height=intertidal?h*(1-ease01((r-.27)/.79)):h-(h+1.5)*ease01((r-.53)/.47)
   if((field.get(key)??-1.5)>=height)continue
   field.set(key,height)
   if(field!==shelf.heights)continue
   for(const u of [i-1,i])for(const v of [j-1,j])shelf.dirty.add(Math.floor(u/16)+','+Math.floor(v/16))
  }
 }
}
function shelfAt(i,j){return shelf.heights.get(i+','+j)??-1.5}
function shoalFloor(x,z,at=shelfAt){
 if(!shelf.edits.length)return -1.5
 const X=(x-shelf.root.position.x)/shelf.spacing,Z=(z-shelf.root.position.z)/shelf.spacing
 const i=Math.floor(X),j=Math.floor(Z),a=X-i,b=Z-j
 return a+b<1?at(i,j)*(1-a-b)+at(i+1,j)*a+at(i,j+1)*b:
  at(i+1,j+1)*(a+b-1)+at(i+1,j)*(1-b)+at(i,j+1)*(1-a)
}
// Damp paper changes colour all the way up to the current tide mark.
const strandStock=reefStock.clone()
strandStock.onBeforeCompile=shader=>{
 shader.uniforms.tidalDatum=uniforms.tide
 shader.vertexShader='varying vec3 beach;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n beach=(modelMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader='varying vec3 beach; uniform vec4 tidalDatum;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float edge=1.-smoothstep(64.,96.,distance(beach.xz,tidalDatum.xy));
  float level=beach.y-edge*tidalDatum.z;
  float foam=(1.-smoothstep(.017,.095,abs(level-.032)))*(.69+.27*sin(beach.x*1.24+beach.z*1.79));
  diffuseColor.rgb*=mix(vec3(.26,.51,.6),vec3(1.),smoothstep(.08,.31,level));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.9,.83),edge*foam*.64);`)
}
function drawShoalTile(key){
 const [u,v]=key.split(',').map(Number)
 const positions=[],colors=[],d=shelf.spacing
 function tri(a,b,c){
  if(max(a[1],b[1],c[1])<-1.22)return
  const y=min(a[1],b[1],c[1])
  const d=sin(a[0]*3.36+b[2]*7.13+c[0]+c[2]*3.88)
  const rgb=new T.Color(y>1.4?d>.61?0xb2b597:d<-.7?0x61897b:0x889f87:y>.9?d<0?0x858d79:0x81948b:y>-.6?0x70818a:0x455765)
  rgb.multiplyScalar(.94+.19*d)
  for(const p of [a,b,c]){positions.push(...p);colors.push(rgb.r,rgb.g,rgb.b)}
 }
 for(let i=u*16;i<(u+1)*16;i++)for(let j=v*16;j<(v+1)*16;j++){
  const a=[d*i,shelfAt(i,j),d*j],b=[d*(i+1),shelfAt(i+1,j),j*d]
  const c=[d*i,shelfAt(i,j+1),d*(j+1)],e=[b[0],shelfAt(i+1,j+1),c[2]]
  tri(a,c,b);tri(c,e,b)
 }
 const old=shelf.chunks.get(key)
 if(old){shelf.root.remove(old);old.geometry.dispose();shelf.chunks.delete(key)}
 if(!positions.length)return
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,strandStock);shelf.root.add(mesh);shelf.chunks.set(key,mesh)
}
function streamShoals(){
 if(!shelf.edits.length)return
 if(t<shelf.nextScan)return
 shelf.nextScan=t+.66
 const x=pos.x-shelf.root.position.x,z=pos.z-shelf.root.position.z
 const nearby=k=>{const [u,v]=k.split(',').map(Number);return Math.abs(x-24*u-12)<275&&Math.abs(z-24*v-12)<275}
 for(const key of shelf.dirty)if(nearby(key)){
  drawShoalTile(key);shelf.dirty.delete(key)
 }
 for(const [key,m] of shelf.chunks)if(!nearby(key)){
  shelf.root.remove(m);m.geometry.dispose();shelf.chunks.delete(key);shelf.dirty.add(key)
 }
}
function traceShoals(track,X,Z,scale){
 if(!shelf.edits.length)return
 const origin=shelf.root.position
 const path=shelf.edits.map(p=>'M'+X(p.x+origin.x).toFixed(1)+' '+Z(p.z+origin.z).toFixed(1)+'h.1').join('')
 track.push('<path d="'+path+'" stroke="#92b4a2" stroke-linecap="round" stroke-width="'+max(1.8,7.6*scale)+'" opacity=".86"/>')
}
