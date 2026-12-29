// Each impact belongs to one patch of sea. All reefs are generated locally
// from their initial location and stone count, so revisiting costs no save mesh.
const growRadius=24
const reefStock=new T.MeshStandardMaterial({flatShading:true,side:T.DoubleSide,vertexColors:true,roughness:1})
reefStock.onBeforeCompile=paperStock.onBeforeCompile
scene.fog=new T.Fog(0x879eab,38,245)
const nearReefs=[]
let nearestReef=null,goal=null,guide=false,keptDistance=0,tripDistance=0
const metersTo=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const reefSize=n=>.86+min(13,Math.pow(n-1,.76)*1.58)
const reefHeight=n=>1.39+min(2.75,(n-1)*.29)
const reefName=n=>n<3?'礁石':n<5?'浅滩':n<8?'新岛':'松屿'
function seeded(seed){
 let x=seed|0
 return function(){x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
function reefMesh(reef){
 const {x,z,n}=reef,rad=reefSize(n),h=reefHeight(n),rnd=seeded(reef.seed)
 let points=[],colors=[]
 function face(color,a,b,c){
  const rgb=new T.Color(color)
  points.push(...a,...b,...c)
  for(let j=0;j<3;j++)colors.push(rgb.r,rgb.g,rgb.b)
 }
 function shell(bottom,top,tints){
  for(let i=0;i<bottom.length;i++){
   let j=(i+1)%bottom.length
   let tint=()=>tints[Math.floor(rnd()*tints.length)]
   face(tint(),bottom[i],top[i],bottom[j])
   face(tint(),bottom[j],top[i],top[j])
  }
 }
 function shelf(cx,cz,r,y,steps,bias){
  const base=[],low=[],high=[],cap=[]
  for(let i=0;i<steps;i++){
   const a=(i+.28*rnd())*2*PI/steps
   const l=(.8+.42*rnd())*r,u=sin(a)*l,v=cos(a)*l*.79
   const mid=.34+rnd()*.31
   base.push([cx+u*1.34,-1.44,cz+v*1.34])
   low.push([cx+u,.2*y+rnd()*.22,cz+v])
   high.push([cx+u*mid,(.67+rnd()*.26)*y,cz+v*mid])
   cap.push([cx+u*.235,(.94+.05*rnd())*y,cz+v*.235])
  }
  const cliff=[0x283e50,0x475e6a,0x374f60,0x22394a,0x4c6875]
  shell(base,low,cliff)
  shell(low,high,[0x526875,0x52626c,0x344857,0x657681,0x829098])
  shell(high,cap,bias?[0x637b76,0x597674,0x708884,0x96a093]:[0x81929a,0xabb1b0,0x647983])
  for(let i=0;i<steps;i++)face(bias?0x8a9b84:0xabb5b6,[cx,y,cz],cap[i],cap[(i+1)%steps])
 }
 shelf(0,0,rad,h,n===1?6:13,n>=4)
 for(let i=0;i<min(14,n*2);i++){
  let a=rnd()*PI*2,l=rad*(.83+.6*rnd())
  shelf(l*sin(a),.8*l*cos(a),(.12+rnd()*.26)*rad,h*(.19+.43*rnd()),5,false)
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
 if(n>=5)pine(0,h-.08,0,min(2.27,.51+(n-5)*.324))
 if(n>=12)pine(rad*.37,h*.72,.49,1.1)
 if(n>=16)pine(-rad*.36,h*.78,-1.18,.74)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,reefStock)
 mesh.position.set(x,0,z);mesh.rotation.y=reef.seed*.0001
 scene.add(mesh)
 return mesh
}
function impact(point){
 count++
 let reef=null,best=growRadius
 for(const island of isles){
  const distance=metersTo(point,island)
  if(distance<best){reef=island;best=distance}
 }
 if(!reef){
  reef={x:point.x,z:point.z,n:0,seed:(Math.floor(point.x*271)+Math.floor(point.z*83)+count*991)|0}
  isles.push(reef)
 }
 reef.n++
 reef.time=t
 if(reef.mesh){scene.remove(reef.mesh);reef.mesh.geometry.dispose()}
 reef.mesh=reefMesh(reef)
 reef.mesh.scale.setScalar(reef.n===1?.02:max(.5,reefSize(reef.n-1)/reefSize(reef.n)))
 if(!goal||!guide)goal=reef
 splashAt(point)
 reefChanged(reef)
}
function arrangeReefs(dt){
 nearReefs.length=0
 nearestReef=null
 let distance=Infinity
 for(const reef of isles){
  const d=metersTo(pos,reef)
  if(d<distance){nearestReef=reef;distance=d}
  if(d>280){
   if(reef.mesh){scene.remove(reef.mesh);reef.mesh.geometry.dispose();reef.mesh=null}
   continue
  }
  if(!reef.mesh)reef.mesh=reefMesh(reef)
  const scale=reef.mesh.scale.x
  if(scale<1)reef.mesh.scale.setScalar(scale>.999?1:scale+(1-scale)*(1-exp(-dt*4)))
  if(d<60)nearReefs.push(reef)
 }
}
function clearance(x,z){
 let h=0
 for(const reef of nearReefs){
  let r=reefSize(reef.n),l=Math.hypot(reef.x-x,reef.z-z)
  let top=reefHeight(reef.n)+(reef.n>=5?min(5.4,1.2+(reef.n-5)*.78):0)
  let q=min(1,max(0,(l-r*.25)/(6+r*1.2+top)))
  h=max(h,top*(1-q*q*(3-2*q))*reef.mesh.scale.x)
 }
 return h
}
