// Wave crests are transient. Use the shelf's fixed lattice and the still-water
// tide for connectivity. All coordinates in these arrays are sea coordinates.
const inletSpan=48, inletStep=1.5, inletHalo=60
const estuary={tiles:new Map(),near:[],rows:new Map(),watch:new Map(),scan:0,stamp:0,changed:0,
 rings:[],cx:NaN,cz:NaN,look:null,next:0,known:-1}
function inletGrid(w,h,x=0,z=0,step=inletStep){
 const n=w*h
 return {w,h,x,z,step,bed:new Float32Array(n),tide:new Float32Array(n),depth:new Float32Array(n),
  width:new Uint16Array(n),rank:new Uint8Array(n),fit:new Uint8Array(n),parent:new Int32Array(n),
  queue:new Int32Array(n),off:[-w,1,w,-1],coves:[]}
}
// Cardinal flood only. A deep pool on the other side of a thin sill should
// inherit the sill's grade. Expand the widest class first, then smaller craft.
function floodInlet(g,level){
 const {w,h,step,bed,tide,depth,width,rank,fit,parent,off,queue}=g,n=w*h
 g.height=level
 for(let k=0;k<n;k++){
  const d=tide[k]*level-bed[k]
  depth[k]=d
  width[k]=d>.12?6550:0
  rank[k]=0;parent[k]=-1
 }
 // Chamfer distance to the dry edge, including the corners of a narrow throat.
 for(let j=0;j<h;j++)for(let i=0,k=j*w;i<w;i++,k++)if(width[k]){
  let a=i?width[k-1]+10:6550
  if(j)a=min(a,width[k-w]+10,i?width[k-w-1]+14:6550,i+1<w?width[k-w+1]+14:6550)
  width[k]=min(a,6550)
 }
 for(let j=h-1;j>=0;j--)for(let i=w-1,k=(j+1)*w-1;i>=0;i--,k--){
  if(width[k]){
   let a=i+1<w?width[k+1]+10:6550
   if(j+1<h)a=min(a,width[k+w]+10,i?width[k+w-1]+14:6550,i+1<w?width[k+w+1]+14:6550)
   width[k]=min(width[k],a)
  }
  const r=width[k]*step*.1,d=depth[k]
  fit[k]=d>2.25&&r>=10?4:d>.85&&r>=4.5?3:d>.16&&r>=.85?2:d>.025?1:0
 }
 for(let grade=4;grade>0;grade--){
  let count=0
  for(let k=0;k<n;k++){
   if(fit[k]<grade)continue
   if(rank[k]){queue[count++]=k;continue}
   if(k<w||k>=n-w||k%w===0||k%w===w-1){rank[k]=grade;queue[count++]=k}
  }
  for(let head=0;head<count;head++){
   const k=queue[head],i=k%w
   for(let j=0;j<4;j++){
    const next=k+off[j]
    if(next<0||next>=n||j===1&&i===w-1||j===3&&!i||rank[next]||fit[next]<grade)continue
    parent[next]=k;rank[next]=grade;queue[count++]=next
   }
  }
 }
 return g
}
function inletPoint(g,k){return {x:g.x+k%g.w*g.step,z:g.z+Math.floor(k/g.w)*g.step}}
function inletIndex(g,x,z){
 const i=Math.round((x-g.x)/g.step),j=Math.round((z-g.z)/g.step)
 return i>=0&&i<g.w&&j>=0&&j<g.h?i+g.w*j:-1
}
function soundPassage(g,k,path=false){
 const rank=g.rank[k]||0,route=[]
 let narrow=Infinity,shallow=Infinity,pinch=-1
 if(rank)for(let a=k;a>=0;a=g.parent[a]){
  const r=max(.5,g.width[a]*.1)*g.step
  if(r<narrow){narrow=r;pinch=a}
  shallow=min(shallow,g.depth[a])
  if(path)route.push(inletPoint(g,a))
 }
 return {rank,open:rank>=3?2:rank?1:0,fish:rank>=2,whale:rank===4&&g.width[k]*g.step>=150,
  width:rank?narrow*2:0,depth:rank?shallow:0,pinch,route}
}
function resetInlets(){
 const a=estuary
 a.tiles.clear();a.rows.clear();a.watch.clear();a.rings=[];a.near=[];a.look=null
 a.known=-1;a.scan=a.next=0
 a.cx=a.cz=NaN
}
function disturbWater(x,z,r=12){
 const a=estuary
 x-=shelf.root.position.x;z-=shelf.root.position.z
 for(const g of a.tiles.values()){
  if(Math.abs(x-g.cx)<=inletHalo+r&&Math.abs(z-g.cz)<=inletHalo+r)g.dirty=true
 }
 a.changed++;a.scan=a.next=0
}
function bedInlet(cx,cz){
 const w=1+2*inletHalo/inletStep,g=inletGrid(w,w,cx-inletHalo,cz-inletHalo)
 const base=shelf.root.position,x0=g.x+base.x,z0=g.z+base.z
 g.cx=cx;g.cz=cz
 g.tile=cx+','+cz
 g.stamp=++estuary.stamp
 const rlist=[]
 for(const r of isles){
  const range=(r.extent||reefRadius(r))*1.2
  if(Math.abs(r.x-x0-inletHalo)>inletHalo+range||Math.abs(r.z-z0-inletHalo)>inletHalo+range)continue
  // Geometry grows after the impact. Hydrology uses its final, unanimated size.
  if(!r.radii)shapeCoast(r)
  rlist.push({...r,mesh:null})
 }
 const xCell=Math.round(g.x/inletStep),zCell=Math.round(g.z/inletStep)
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
  const k=i+w*j,x=x0+i*inletStep,z=z0+j*inletStep
  let bed=shelf.heights.get((i+xCell)+','+(j+zCell))??-12
  const floor=tidelandY(x,z)
  if(floor>-3.999)bed=max(bed,floor)
  for(let a=0;a<rlist.length;a++){
   const r=rlist[a]
   if(Math.abs(r.x-x)>r.extent*1.17||Math.abs(r.z-z)>r.extent*1.17)continue
   const y=landY(r,x,z)
   if(y>-1.99)bed=max(bed,y)
  }
  g.bed[k]=bed
  g.tide[k]=tideFactor(x,z)
 }
 return g
}
const gazeDirections=Array.from({length:16},(_,i)=>Array.from({length:17},(_,j)=>{
 const a=i*PI/8
 return [Math.round(sin(a)*(j+1)),Math.round(cos(a)*(j+1))]
}))
function shelterAt(g,k){
 const i=k%g.w,j=Math.floor(k/g.w)
 let screen=0,reach=0,shore=-1,near=Infinity,upwind=0
 for(let q=0;q<16;q++){
  const ray=gazeDirections[q]
  for(let l=0;l<ray.length;l++){
   const a=i+ray[l][0],b=j+ray[l][1]
   if(a<0||b<0||a>=g.w||b>=g.h)break
   const m=b*g.w+a
   if(g.depth[m]>.09)continue
   screen++;reach+=1-l/22
   if(l<near){near=l;shore=m}
   upwind+=max(0,cos(q*PI/8-.56))
   break
  }
 }
 return {screen,shore,score:reach+upwind*.36+min(4,g.width[k]*.03)}
}
// Choose a pool with land on several sides, not the first hole between two
// stones. Already observed pools keep their anchor even when a sill is cut.
function bankPools(g,old){
 const w=g.w,mid=(w-1)/2,n=inletSpan/(2*g.step)
 const spots=[],options=[]
 for(const bay of old){
  const k=inletIndex(g,bay.x,bay.z)
  if(k<0)continue
  spots.push({k,bay,...shelterAt(g,k)})
 }
 for(let j=mid-n;j<mid+n;j+=2)for(let i=mid-n;i<mid+n;i+=2){
  const k=j*w+i
  if(g.depth[k]<.24||g.width[k]<20||g.width[k]>188)continue
  const p=shelterAt(g,k)
  if(p.screen<9||p.score<7.3)continue
  options.push({k,...p})
 }
 options.sort((a,b)=>b.score-a.score)
 for(const p of options){
  if(spots.length>=3)break
  const pt=inletPoint(g,p.k)
  if(spots.some(s=>metersTo(pt,inletPoint(g,s.k))<27))continue
  if(ocean.bays.some(s=>metersTo(pt,s)<23))continue
  spots.push(p)
 }
 return spots
}
