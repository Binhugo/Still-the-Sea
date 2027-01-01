// Relief is made of concentric, irregular paper terraces. The geometry and
// the collision sampler share the same radii, heights and angular wedges.
const growRadius=24
const reefStock=new T.MeshStandardMaterial({flatShading:true,side:T.DoubleSide,vertexColors:true,roughness:1})
reefStock.onBeforeCompile=paperStock.onBeforeCompile
scene.fog=new T.Fog(0x879eab,38,245)
const nearReefs=[]
let nearestReef=null,goal=null,guide=false,keptDistance=0,tripDistance=0
const metersTo=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function reefSize(n){
 const m=max(1,min(n||1,256))
 return 1.83+2.42*Math.sqrt(m-1)+1.12*Math.log2(m)+22*Math.log2(max(1,(n||1)/256))
}
const reefHeight=n=>1.55+1.35*(1-exp(-.14*(n-1)))+.86*(1-exp(-.023*(n-1)))
const reefName=n=>n<3?'礁石':n<5?'浅滩':n<8?'新岛':n<20?'松屿':n<50?'青岬':n<120?'云洲':n<300?'长汀':'山海'
const reefRadius=reef=>reef.extent?reef.extent*max(1,reef.mesh?.scale.x||1):reefSize(reef.n)*1.18
const reachOf=reef=>max(growRadius,reefRadius(reef)+13)+(hasPlace(reef,'tower')?18:0)
const approachOf=reef=>reachOf(reef)+20
const siteName=reef=>reef.name||reefName(reef.n)+' '+String(isles.indexOf(reef)+1).padStart(2,'0')
const shoreAngles=32,shoreStep=2*PI/shoreAngles
const terrace=[0,.33,.56,.78,1,1.16]
function seeded(seed){
 let x=seed|0
 return function(){x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
function shapeCoast(reef){
 const rand=seeded(reef.seed),rad=reefSize(tideCore(reef)),h=reefHeight(tideCore(reef))
 const a=rand()*6.28,b=rand()*6.28
 reef.radii=[]
 for(let i=0;i<shoreAngles;i++){
  const theta=i*shoreStep
  // A stone deposited along a coast leaves that side slightly fuller.
  const index=Math.floor(i/4),frac=(i%4)/4
  const local=Math.sqrt(reef.rim?.[index]||0)*(1-frac)+Math.sqrt(reef.rim?.[(index+1)%8]||0)*frac
  const shore=.962+.073*sin(theta*3+a)+.051*sin(theta*5+b)+.047*(rand()-.5)
  reef.radii.push(rad*shore+min(rad*.11,local*.4))
 }
 reef.extent=Math.max(...reef.radii)
 reef.levels=[h,h,.91*h,.58*h,.16,-1.66]
}
function coastRadius(reef,angle){
 if(!reef.radii)shapeCoast(reef)
 const s=((angle/(2*PI))%1+1)%1*shoreAngles
 const i=Math.floor(s)%shoreAngles,a=(s-Math.floor(s))*shoreStep
 return sin(shoreStep)/(sin(shoreStep-a)/reef.radii[i]+sin(a)/reef.radii[(i+1)%shoreAngles])
}
function landY(reef,x,z){
 const s=reef.mesh?.scale.x||1
 const dx=x-reef.x,dz=z-reef.z,l=Math.hypot(dx,dz)
 if(l>(reef.extent||reefRadius(reef))*1.16*s)return -2
 const u=l/(s*coastRadius(reef,Math.atan2(dx,dz)))
 for(let i=1;i<terrace.length;i++){
  if(u<=terrace[i]){
   const w=(u-terrace[i-1])/(terrace[i]-terrace[i-1])
   return peakSurface(reef.levels[i-1]*(1-w)+reef.levels[i]*w,reef,dx/s,dz/s)*(reef.mesh?.scale.y||1)
  }
 }
 return -2
}
function reefMesh(reef,display=false){
 shapeCoast(reef)
 const {x,z}=reef,n=tideCore(reef),rad=reefSize(n),h=reefHeight(n),rnd=seeded(reef.seed^5713)
 const points=[],colors=[]
 reef.obstacles=[];reef.boulders=[]
 terrainFeatures(reef)
 planLots(reef)
 function face(color,a,b,c){
  const rgb=new T.Color(color)
  for(const p of [a,b,c]){points.push(...p);colors.push(rgb.r,rgb.g,rgb.b)}
 }
 function pick(tints){return tints[Math.floor(rnd()*tints.length)]}
 function shell(bottom,top,tints){
  for(let i=0;i<bottom.length;i++){
   const j=(i+1)%bottom.length
   face(pick(tints),bottom[i],top[i],bottom[j])
   face(pick(tints),bottom[j],top[i],top[j])
  }
 }
 function spot(angle,fraction){
  const radius=coastRadius(reef,angle)*fraction
  const u=radius*sin(angle),v=radius*cos(angle)
  return [u,landY(reef,x+u,z+v),v]
 }
 const spring=n>=5
 const grass=spring?[0x6a857c,0x778e7c,0x829984,0x819986,0x7b9284,0x6c887d]:[0x7c9098,0x8da0a7,0x88989b,0x8297a0]
 const layers=[grass,grass,spring?[0x627e72,0x55766e,0x6f8d7f,0x657f77,0x57766e]:[0x627782,0x859398,0x86979d],
  [0x889292,0x627986,0x506980,0xb1b2a0,0x80959e],[0x2d4858,0x384f60,0x405566,0x486475]]
 const rings=terrace.map((f,k)=>reef.radii.map((r,i)=>[r*f*sin(shoreStep*i),reef.levels[k],r*f*cos(shoreStep*i)]))
 for(let k=1;k<rings.length;k++){
  if(k===1){
   // The plateau remains level, while its facets break up the radial fan.
   const inner=[],scatter=seeded(reef.seed^7391)
   for(let j=0;j<8;j++){
    const a=(4*j+1.52*scatter())*shoreStep,d=rad*(.114+.091*scatter())
    inner.push([d*sin(a),h,d*cos(a)])
   }
   for(let j=0;j<8;j++){
    const A=inner[j],B=inner[(j+1)%8]
    for(let i=0;i<4;i++){
     const a=j*4+i
     face(pick(grass),i<2?A:B,rings[k][a],rings[k][(a+1)%shoreAngles])
    }
    face(pick(grass),A,B,rings[k][j*4+2])
   }
   const inside=T.ShapeUtils.triangulateShape(inner.map(v=>new T.Vector2(v[0],v[2])),[])
   for(const [i,j,l] of inside)face(pick(grass),inner[i],inner[j],inner[l])
  }
  else shell(rings[k],rings[k-1],layers[k-1])
 }
 // Cliff blocks, with a broad flat top instead of a single high peak.
 const shale=[0x4c6470,0x526e7a,0x405b6d,0x374f63]
 for(let j=0;j<min(32,3+n);j++){
  const a=rnd()*2*PI,r=coastRadius(reef,a)*(.85+.24*rnd()),q=(.08+.13*rnd())*min(rad,18)
  const u=sin(a)*r,v=cos(a)*r,edge=[],top=[],y=.42+rnd()*min(.49*h,q)
  for(let k=0;k<6;k++){
   const theta=2*PI*k/6,scale=q*(.72+.38*rnd())
   edge.push([u+sin(theta)*scale,-1.44,v+cos(theta)*scale])
   top.push([u+sin(theta)*scale*.6,y*(.66+.3*rnd()),v+cos(theta)*scale*.57])
  }
  if(reef.lots.some(o=>Math.hypot(o.x-u,o.z-v)<o.r+q*.86&&o.y<y+.23))continue
  reef.boulders.push({x:u,z:v,h:y,r:q})
  shell(edge,top,shale)
  for(let k=0;k<6;k++)face(k%3?0x7e928f:0x93a4a8,top[k],top[(k+1)%6],[u,y,v])
 }
 // A wind-bent tree grows in folded fans, facing the prevailing east wind.
 function pine(x,y,z,s){
  const at=(a,b,c)=>[x+a*s,y+b*s,z+c*s]
  function branch(a,b,w,v){
   let A=[],B=[]
   for(let j=0;j<5;j++){
    let sn=sin(j*1.257),cs=cos(j*1.257)
    A.push([a[0]+sn*w*s,a[1],a[2]+cs*w*s])
    B.push([b[0]+sn*v*s,b[1],b[2]+cs*v*s])
   }
   shell(A,B,[0x372f35,0x494142,0x61524a])
  }
  function tuft(u,v,w,width){
   let rim=[],tips=[]
   for(let j=0;j<9;j++){
    let a=j*PI*2/9,l=(.67+.45*rnd())*width
    rim.push(at(u+l*cos(a),v+(.04+.08*rnd())*width,w+l*.64*sin(a)))
    tips.push(at(u+l*.33*cos(a)+.09,v+(.29+.24*rnd())*width,w+l*.32*sin(a)))
   }
   shell(rim,tips,[0x316566,0x2a5858,0x3d716b,0x486f65])
   for(let j=0;j<9;j++){
    face(j%2?0x698d76:0x527761,tips[j],tips[(j+1)%9],at(u+.12,v+width*.48,w))
    face(j%2?0x143f44:0x204b49,rim[j],rim[(j+1)%9],at(u,v-.11,w))
   }
  }
  const trunk=[at(0,-.3,0),at(.03,.59,.07),at(-.34,.96,.12),at(-.29,1.38,.1),at(-.83,1.84,.04)]
  for(let i=0;i<4;i++)branch(trunk[i],trunk[i+1],.117-i*.022,.093-i*.022)
  for(const [i,u,v,w,width] of [[1,.54,.93,-.34,.58],[2,-.97,1.08,.32,.78],[3,.15,1.54,.22,.51],[3,-.74,1.52,-.4,.6],[4,-.85,1.84,.05,.83]]){
   branch(trunk[i],at(u,v+.06,w),.055,.02)
   tuft(u,v,w,width)
  }
 }
 landscape(reef,face,shell)
 const trees=[[-1.1,.48,min(2.38,.56+(n-5)*.284),5],[2.42,.56,1.19,12],[2.1,.61,.73,16],[-2.43,.68,1.53,24]]
 for(let i=0;i<min(12,Math.floor(n/26));i++)trees.push([-.72-i*.51,.54+.16*rnd(),.7+1.23*rnd(),0])
 meadow(reef,trees,face)
 coastalGroves(reef,face)
 for(const [a,r,size,when] of trees){
  if(n<when)continue
  const [u,y,v]=spot(a,r)
  if(overWater(reef,u,v,size*.78)||reef.lots.some(l=>Math.hypot(l.x-u+.38*size,l.z-v)<l.r+1.37*size))continue
  pine(u,y-.08,v,size)
  reef.obstacles.push({x:u-.38*size,z:v,h:y+2.25*size,r:1.18*size})
  // Thin folded shadow on the ground below the tree.
  const center=[u,y+.025,v]
  for(let i=0;i<7;i++){
   const rim=theta=>{
    const X=u+size*(sin(theta)-.44)*.96,Z=v+size*(cos(theta)+.32)*.63
    return [X,landY(reef,x+X,z+Z)+.026,Z]
   }
   face(0x506d62,center,rim(i*2*PI/7),rim((i+1)*2*PI/7))
  }
 }
 // Short folded shadows follow the same terrain sampler as the props.
 for(const plot of reef.lots){
  const {x:u,y,z:v,r}=plot
  const oblique=.42*r
  const edge=a=>{
   const px=u+r*1.036*sin(a)-oblique,pz=v+r*.87*cos(a)+oblique*.6
   return [px,landY(reef,x+px,z+pz)+.028,pz]
  }
  for(let i=0;i<11;i++)face(spring?0x506c62:0x5c727c,[u,y+.035,v],edge(i*2*PI/11),edge((i+1)*2*PI/11))
 }
 if(n>=3){
  const rank=min(75,3+n*2)
  for(let i=0;i<rank;i++){
   const a=rnd()*PI*2,[u,y,v]=spot(a,.335+.405*rnd())
   const scale=.14+.42*rnd()
   if(overWater(reef,u,v,.47)||reef.lots.some(l=>Math.hypot(l.x-u,l.z-v)<l.r+.18))continue
   for(let leaf=0;leaf<4;leaf++){
    const dx=sin(a+leaf*1.6)*scale,dz=cos(a+leaf*1.6)*scale
    const root=[u,y-.06,v],end=[u+dx*.84,y+scale*(.55+.75*rnd()),v+dz*.84]
    face(pick([0x44645c,0x7e9679,0x91a67c]),root,[u+dx*.35+dz*.16,y+scale*.4,v+dz*.35-dx*.16],end)
    face(pick([0x55745b,0x879d7f,0xa8b193]),root,end,[u+dx*.35-dz*.14,y+scale*.38,v+dz*.35+dx*.14])
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,reefStock)
 mesh.position.set(x,0,z)
 installPlaces(reef,mesh,display)
 livingShore(reef,mesh,reef.portID??shoreIndex(reef))
 if(!display){
  reef.baseSize=rad
  scene.add(mesh)
  const foam=laceShore(reef,mesh);foam.position.copy(mesh.position);scene.add(foam)
 }
 return mesh
}
function detachLand(reef){
 if(!reef.mesh)return
 const foam=reef.mesh.userData.foam
 if(foam){foam.removeFromParent();foam.geometry.dispose()}
 scene.remove(reef.mesh)
 reef.mesh.traverse(o=>{if(o.userData.script){o.material.map.dispose();o.material.dispose()}if(o.geometry&&!o.userData.shared)o.geometry.dispose()})
 reef.mesh=null
 reef.lots=null
 reef.reedBed=reef.wildNest=reef.lee=null
}
function rebuildLand(reef,oldN){
 // Beyond the last habitat change tiny additions would regenerate tens of
 // thousands of vertices. Grow the existing shore in XZ, including its props,
 // until the next full contour. Directed fills are a separate, exact surface.
 const next=reefSize(tideCore(reef)),growth=next/reef.baseSize
 const prior=reef.mesh?.scale
 if(!reef.tidal&&prior&&oldN>=500&&reef.n>oldN&&growth<=1.012&&prior.y===1){
  prior.set(growth,1,growth)
  const lace=reef.mesh.userData.foam
  if(lace)lace.scale.copy(prior)
  return
 }
 const start=prior?.y||1
 detachLand(reef)
 reef.mesh=reefMesh(reef)
 if(oldN===0)reef.mesh.scale.setScalar(.035)
 else if(!reef.tidal&&oldN>0&&oldN<reef.n)reef.mesh.scale.setScalar(start*max(.88,reefSize(oldN)/next))
}
function findReef(point,items=isles){
 let found=null,best=Infinity
 for(const island of items){
  const distance=metersTo(point,island)
  if(distance<best&&distance<reachOf(island)){found=island;best=distance}
 }
 return found
}
function impact(point,preferred=null,amount=1,source='player',precise=false){
 if(preferred?.wild||landBlocked(point))return null
 const intertidal=nearTidalBed(point)
 if(intertidal&&!preferred)precise=true
 let reef=preferred||findReef(point)||(precise?shoalOwner(point,20):null)
 count+=amount
 if(!reef){
  reef={x:point.x,z:point.z,n:0,seed:(Math.floor(point.x*271)+Math.floor(point.z*83)+count*991)|0}
  isles.push(reef)
 }
 const was=reef.n
 reef.n+=amount
 // New hand-laid causeways keep their own footprint out at sea as well.
 // Existing aggregate shelves retain the profile they had in the old save.
 const id=precise?shoreIndex(reef):-1
 const shaped=precise&&!reef.tidal&&(!was||!shelf.edits.some(p=>p.id===id))
 if(shaped)reef.tidal=true
 const dot=precise?markCauseway(point,id,amount):null
 if(!dot&&shaped)reef.tidal=false
 storeLanding(reef,dot?{x:dot.x+shelf.root.position.x,z:dot.z+shelf.root.position.z}:point,amount,!!dot,source)
 if(was&&source!=='friend'&&metersTo(point,reef)>.1){
  const sector=(Math.round(Math.atan2(point.x-reef.x,point.z-reef.z)*4/PI)+8)%8
  if(!reef.rim)reef.rim=Array(8).fill(0)
  reef.rim[sector]+=amount
 }
 const onLand=was>0&&landY(reef,point.x,point.z)>max(.1,swell(point.x,point.z))
 reef.time=t
 rebuildLand(reef,was)
 disturbWater(reef.x,reef.z,reefRadius(reef)*1.3+6)
 if(dot)disturbWater(point.x,point.z)
 // An in-flight landing request is resolved by finishThrow in this very
 // frame, after arrangeReefs has run. Let the foot and camera samplers see
 // the new island before they reserve the first perch.
 if(!was&&metersTo(pos,reef)-reefRadius(reef)<86&&!nearReefs.includes(reef))nearReefs.push(reef)
 if(!goal||(!guide&&source==='player'))goal=reef
 if(onLand)scatterChips(point)
 else splashAt(point)
 reefChanged(reef,was,amount,source)
 return reef
}
function arrangeReefs(dt){
 streamShoals()
 nearReefs.length=0
 nearestReef=null
 let distance=Infinity
 for(const reef of isles){
  const d=metersTo(pos,reef),gap=max(0,d-reefRadius(reef))
  if(gap<distance){nearestReef=reef;distance=gap}
  if(gap>280){detachLand(reef);continue}
  if(!reef.mesh)reef.mesh=reefMesh(reef)
  const scale=reef.mesh.scale.x
  if(scale<1)reef.mesh.scale.setScalar(scale>.999?1:scale+(1-scale)*(1-exp(-dt*5.2)))
  const foam=reef.mesh.userData.foam
  if(foam){foam.position.copy(reef.mesh.position);foam.scale.copy(reef.mesh.scale)}
  if(gap<86)nearReefs.push(reef)
 }
}
function groundSurface(x,z){
 let floor=max(0,shoalFloor(x,z),tidelandY(x,z))
 for(const reef of nearReefs)floor=max(floor,landY(reef,x,z))
 return floor
}
function clearance(x,z){
 let floor=max(0,shoalFloor(x,z),tidelandY(x,z),tideAt(x,z),rockyHeight(x,z,1.75),whaleBodySpace(x,z))
 for(const reef of nearReefs){
  if(!reef.mesh)continue
  const s=reef.mesh.scale.x,dx=x-reef.x,dz=z-reef.z
  const d=Math.hypot(dx,dz)
  if(d>reef.extent*s+9)continue
  const shore=coastRadius(reef,Math.atan2(dx,dz))*s
  const u=max(0,min(1,(d-shore*.5)/(shore*.56+4.6)))
  // Cushion the shoreline, but only lift over a tree when actually near it.
  floor=max(floor,landY(reef,x,z),reefHeight(reef.n)*reef.mesh.scale.y*(1-u*u*(3-2*u)))
  for(const o of reef.obstacles){
   const gap=Math.hypot(dx-o.x*s,dz-o.z*s)
   const w=min(1,max(0,(gap-o.r*s*.76)/(o.r*s+5.2)))
   floor=max(floor,o.h*reef.mesh.scale.y*(1-w*w*(3-2*w)))
  }
 }
 return floor
}
