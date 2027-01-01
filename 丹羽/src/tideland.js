// Each patch has a stable coordinate, even when travelling for thousands of kilometres.
// Empty cells are intentional. One permanent island lies far to the north-west.
const chartTitles=['雾汀','墨礁','长岬','深蓝水道']
function seaPatch(i,j){
 const key=i+','+j,rand=seeded((Math.imul(i,773777)^Math.imul(j,145079)^31647)>>>0)
 const first=!i&&!j
 const kind=first?0:i===-1&&j===-2?2:i===0&&j===-1?1:rand()<.37?-1:rand()<.035?2:rand()<.49?1:0
 if(kind<0)return null
 const ax=i*seaSpan+(first?0:(rand()-.5)*891),az=j*seaSpan-348+(first?0:(rand()-.5)*774)
 const angle=first?.32:(rand()-.5)*2.4
 return {key,i,j,ax,az,kind,angle,ca:cos(angle),sa:sin(angle),x:ax+shelf.root.position.x,z:az+shelf.root.position.z,
  name:chartTitles[kind],wild:true,n:1,extent:kind===2?60:46,seed:1487+i*971+j*31847,lots:[],obstacles:[],boulders:[],decor:[]}
}
function localPatch(point,pad=0){
 const x=point.x-shelf.root.position.x,z=point.z-shelf.root.position.z
 const i=Math.round(x/seaSpan),j=Math.round((z+348)/seaSpan)
 // Even the largest offset plus 470 m fits inside a half-cell.
 if(pad<=470){const q=seaPatch(i,j);return q&&(q.ax-x)**2+(q.az-z)**2<pad*pad?q:null}
 let best=null,d=pad*pad
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
  const q=seaPatch(a,b)
  if(!q)continue
  const r=(q.ax-x)**2+(q.az-z)**2
  if(r<d){best=q;d=r}
 }
 return best
}
function patchProfile(q,u,v){
 const dx=u/47,k=q.kind
 const w=v+5.4*sin(.085*u)-2*cos(.16*u+.5)
 const stria=.05*sin(2.73*u+w)*cos(.71*v)+.04*sin(.42*u+2.3*v)
 if(k===2){
  const d=Math.hypot(u/51,(v+.061*u)/29)
  return max(-3,1.39+(1-d)*3+1.75*cos(u*.136)*sin(.18*v)*ease01((1-d)*2)+stria*2-16*max(0,d-.84))
 }
 if(k===1){
  const a=Math.hypot((u+20)/19,(v+4)/11),b=Math.hypot((u-11)/12,(w-3)/12),c=Math.hypot((u-32)/10,(v+4)/7)
  const h=1-min(a,b,c)
  return max(-2,.08+1.34*min(.55,h)+.105*sin(v*.76+u*.18)+stria)
 }
 const radius=dx*dx+(w/(12.4+1.6*sin(u*.23)))**2
 return max(-2,.74-.86*radius+.07*sin(.19*u)+stria*.43)
}
function makeSeafloor(q){
 const unit=q.kind===2?2.7:1.65,m=36,n=21,cols=m*2+1
 const field=new Float32Array(cols*(n*2+1))
 const vertices=[],faces=[],rand=seeded(q.seed)
 for(let j=-n;j<=n;j++)for(let i=-m;i<=m;i++){
  const u=i*unit,v=j*unit,h=patchProfile(q,u,v)
  field[(j+n)*cols+i+m]=h
  vertices.push([u*q.ca-v*q.sa,h,u*q.sa+v*q.ca])
 }
 const clay=[0x968775,0xb6a78b,0xcbbea4,0xd6cbb3,0xcdbf9f,0xecdbb6]
 const slate=[0x354d5c,0x455b68,0x617885,0x778b90,0x91a4a6,0xb2b9b4]
 const island=[0x435666,0x627681,0x9ea6a0,0x69867f,0x789487,0x98a998]
 function triangle(a,b,c){
  const h=(a[1]+b[1]+c[1])/3
  if(max(a[1],b[1],c[1])<-.32)return
  const colors=q.kind===2?island:q.kind===1?slate:clay
  const row=min(5,max(0,Math.floor((q.kind===2?h*.92:h*4.7)+rand()*2)))
  faces.push([colors[row],a,b,c])
 }
 for(let j=0;j<n*2;j++)for(let i=0;i<m*2;i++){
  const k=j*cols+i,a=vertices[k],b=vertices[k+1],c=vertices[k+cols],d=vertices[k+cols+1]
  triangle(a,c,b);triangle(c,d,b)
 }
 const root=group(scene,q.x,0,q.z)
 q.mesh=root;q.field=field;q.unit=unit;q.m=m;q.nv=n;q.cols=cols
 const stock=paperStock.clone()
 stock.onBeforeCompile=shader=>{
  shader.uniforms.wetline=q.wet={value:tidalLevel()}
  shader.vertexShader='varying float shoreY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shoreY=position.y;')
  shader.fragmentShader='varying float shoreY;uniform float wetline;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float dy=shoreY-wetline;diffuseColor.rgb*=mix(vec3(.44,.63,.7),vec3(1.),smoothstep(.04,.29,dy));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.92,.86),.59*(1.-smoothstep(.006,.04,abs(dy))));')
 }
 q.ground=folded(root,faces,stock)
 buildTidalDetails(q,rand)
 return q
}
function floorAtPatch(q,x,z){
 const a=x-q.x,b=z-q.z
 const u=(a*q.ca+b*q.sa)/q.unit+q.m,v=(b*q.ca-a*q.sa)/q.unit+q.nv
 if(u<0||v<0||u>=2*q.m||v>=2*q.nv)return -4
 const i=Math.floor(u),j=Math.floor(v),k=j*q.cols+i,f=q.field,dx=u-i,dz=v-j
 return dx+dz<=1?f[k]*(1-dx-dz)+f[k+1]*dx+f[k+q.cols]*dz:
  f[k+q.cols+1]*(dx+dz-1)+f[k+1]*(1-dz)+f[k+q.cols]*(1-dx)
}
function shorePatch(x,z){
 const q=seaMoment.near
 return q&&Math.abs(q.x-x)<98&&Math.abs(q.z-z)<98?q:null
}
function tidelandY(x,z){
 const q=shorePatch(x,z)
 return q?floorAtPatch(q,x,z):-4
}
function tideFactor(x,z){
 const q=shorePatch(x,z)
 if(!q)return 0
 const d=(x-q.x)**2+(z-q.z)**2
 return d<=4096?1:d>=9216?0:bell(Math.sqrt(d)-64,32)
}
function tideAt(x,z,ahead=0){return seaMoment.near?tideFactor(x,z)*tidalLevel(ahead):0}
function safeShoreY(x,z,y,delay=0){
 if(y>=1.21)return true
 const q=shorePatch(x,z)
 return !!q&&floorAtPatch(q,x,z)>.13+tideAt(x,z,delay)
}
function isProtectedSea(point){
 const q=shorePatch(point.x,point.z)||localPatch(point,77)
 if(!q||q.kind!==2)return false
 if(q!==seaMoment.near&&isles.some(r=>metersTo(r,q)<reefRadius(r)+68))return false
 const x=point.x-q.x,z=point.z-q.z
 return ((x*q.ca+z*q.sa)/60)**2+((z*q.ca-x*q.sa)/39)**2<1
}
function patchPerch(q){
 const p=V()
 let best=null,score=Infinity
 // A clear centre, or the nearest dry shoulder within a few wing lengths.
 for(let u=-42;u<=42;u+=3)for(let v=-15;v<=15;v+=3){
  p.set(q.x+u*q.ca-v*q.sa,0,q.z+u*q.sa+v*q.ca)
  const d=metersTo(p,pos),h=floorAtPatch(q,p.x,p.z)
  if(d>48||d>=score||h<max(tidalLevel(),tidalLevel(6))+.19||h<groundSurface(p.x,p.z)-.04)continue
  if(!safeFoot(p.x,p.z)||!roomToTurn(p.x,p.z))continue
  score=d;best=V(p.x,h+.54,p.z)
 }
 return best
}
function closePatch(){
 const q=seaMoment.near
 if(!q||metersTo(q,pos)>79||q.kind!==2&&tidalLevel()>.74)return null
 if(q.perchAt==null||q.perchAt<t){
  q.perch=patchPerch(q)
  q.perchAt=t+.26
 }
 return q.perch?q:null
}
function sweepSea(){
 const q=seaMoment.near
 if(q){
  scene.remove(q.mesh)
  q.mesh.traverse(o=>{if(o.geometry)o.geometry.dispose()})
  q.ground.material.dispose()
 }
 seaMoment.near=null
 uniforms.tide.value.set(1e5,1e5,0,0)
}
function findWater(){
 let q=seaMoment.near
 if(t>=seaMoment.nextScan||q&&metersTo(q,pos)>491){
  seaMoment.nextScan=t+.7
  const at=q&&metersTo(q,pos)<470?q:localPatch(pos,470)
  if(q&&at?.key!==q.key){sweepSea();q=null}
  if(at&&!q){
   if(at.kind===2&&isles.some(r=>metersTo(r,at)<reefRadius(r)+68))return
   seaMoment.near=q=makeSeafloor(at)
  }
 }
 if(!q)return
 q.mesh.position.set(q.x,0,q.z)
 const level=tidalLevel(),d=metersTo(pos,q)
 uniforms.tide.value.set(q.x,q.z,level,q.kind+1)
 if(q.wet)q.wet.value=level
 if(t<seaMoment.chartAfter)return
 if(flying&&!opening.active&&d<119&&!q.visited){
  q.visited=true
  if(!ocean.known.some(m=>m[0]===q.i&&m[1]===q.j)&&ocean.known.length<11000){
   ocean.known.push([q.i,q.j,1]);ocean.revision++
   q.notice=q.name+'　·　'+(q.kind===2?'可在岬角歇脚':tidalPhase())
   if(!guide&&!mail&&!wonder&&!encounter&&!windTrip.to&&d>68)showLine(q.notice,riverBird.pass&&windHints.on?1.02:2.25)
   saveSea()
  }
 }
 updateTidalDetails(q,d,level)
}
function shiftPatch(x,z){
 if(seaMoment.way){seaMoment.way.x-=x;seaMoment.way.z-=z}
 const q=seaMoment.near
 if(q){q.x-=x;q.z-=z;q.mesh.position.set(q.x,0,q.z);q.perchAt=null;uniforms.tide.value.set(q.x,q.z,tidalLevel(),q.kind+1)}
 if(seaMoment.escape)for(const p of [seaMoment.escape,...seaMoment.escape.route]){p.x-=x;p.z-=z}
}
