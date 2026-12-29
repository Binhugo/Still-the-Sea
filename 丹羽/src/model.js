function group(parent,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
const rig=group(scene),body=group(rig),wings=[],tails=[]
// One draw per moving sheet. Shared point references keep the seam closed
// even when the wrist both twists and sweeps backwards.
const sheets=new Map()
const paperStock=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true,roughness:1})
function paper(parent,faces){
 if(!sheets.has(parent))sheets.set(parent,{points:[],colors:[]})
 const {points,colors}=sheets.get(parent)
 for(const [color,...pts] of faces){
  const c=new T.Color(color)
  for(let i=1;i<pts.length-1;i++){
   points.push(pts[0],pts[i],pts[i+1])
   for(let j=0;j<3;j++)colors.push(c.r,c.g,c.b)
  }
 }
}
function crease(parent){
 const {points,colors}=sheets.get(parent)
 const geo=new T.BufferGeometry()
 const attr=new T.BufferAttribute(new Float32Array(points.length*3),3)
 geo.setAttribute('position',attr)
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 if(parent.userData.flexible)attr.setUsage(T.DynamicDrawUsage)
 parent.userData.fold=()=>{
  for(let i=0;i<points.length;i++){
   const v=points[i]
   attr.setXYZ(i,v[0],v[1],v[2])
  }
  attr.needsUpdate=true
 }
 parent.userData.fold()
 geo.computeVertexNormals()
 const surface=new T.Mesh(geo,paperStock)
 surface.frustumCulled=false
 parent.add(surface)
}
const ambient=new T.HemisphereLight(0xf5f6ff,0xb7aabc,1.86);scene.add(ambient)
let light=new T.DirectionalLight(0xf4faff,2.3);light.position.set(5,8,-4);scene.add(light)
// @bird
// Two folded legs, with a rear toe and two splayed front toes.
const feet=group(rig)
for(const sign of [-1,1]){
 const X=sign*.142,ankle=[X,-.493,-.037],knee=[X,-.30,.102]
 const connect=(a,b,width,root,tip)=>{
  const ring=(v,w)=>[0,1,2,3].map(i=>[v[0]+w*cos(PI*.5*i),v[1],v[2]+w*sin(PI*.5*i)])
  const upper=ring(a,width),lower=ring(b,width*.69)
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   paper(feet,[[j<2?root:tip,upper[j],lower[j],lower[k],upper[k]]])
  }
 }
 connect([X,-.1,.012],knee,.048,0x684036,0x975d3c)
 connect(knee,ankle,.035,0xae683c,0xe8b567)
 for(const [dx,dz] of [[-.103,-.16],[.089,-.185],[.018,.14]]){
  const tip=[X+dx,-.537,-.037+dz],l=[X-.044,-.534,-.041],h=[X+.044,-.534,-.041]
  paper(feet,[[0xc69656,ankle,l,tip],[0x8e5643,ankle,tip,h],[0x714438,l,h,tip]])
 }
}
for(const sheet of sheets.keys())crease(sheet)
const perchShade=new T.Mesh(new T.CircleGeometry(1,17),new T.MeshBasicMaterial({color:0x102328,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}))
perchShade.frustumCulled=false
const shadowPlane=perchShade.geometry.attributes.position
const shadowRest=shadowPlane.array.slice()
shadowPlane.setUsage(T.DynamicDrawUsage)
rig.add(perchShade)
feet.visible=perchShade.visible=false
// Groups of vertices share an ankle or toe. Flex each contact separately
// so both feet can plant on different faces of the same paper fold.
const sole=feet.children[0].geometry.attributes.position
sole.setUsage(T.DynamicDrawUsage)
const plantPoints=[]
for(let i=0;i<sole.count;i++){
 const x=sole.getX(i),z=sole.getZ(i),y=sole.getY(i)
 let point=plantPoints.find(p=>p.x===x&&p.z===z&&p.y===y)
 if(!point){point={x,y,z,side:x>0?1:-1,vertices:[]};plantPoints.push(point)}
 point.vertices.push(i)
}
sheets.clear()
const joint=V()
function flexWings(w,phase,sweep,effort,beat,t){
 const {s,wing,tip,feathers,hinge}=w
 for(const [root,local] of hinge)joint.fromArray(local).applyQuaternion(tip.quaternion).add(tip.position).toArray(root)
 wing.userData.fold()
 for(let i=0;i<feathers.length;i++){
  const f=feathers[i]
  const flex=effort*sin(phase-1.42-i*.115)
  f.end[1]=f.rest[1]+(.106-i*.008)*flex+.014*sin(t*3.6+i*.38)
  f.end[2]=f.rest[2]+.065*sin(beat-.54)*effort+.08*sweep
  f.end[0]=f.rest[0]-s*i*.017*(sweep+.42*effort*cos(phase))
 }
 for(const [i,f] of feathers.entries()){
  for(let k=0;k<3;k++){
   f.left[k]=f.a[k]*f.cutL+f.end[k]*(1-f.cutL)
   f.right[k]=f.b[k]*f.cutR+f.end[k]*(1-f.cutR)
   f.ridge[k]=(f.a[k]+f.b[k])*.32+f.end[k]*.36
  }
  // Keep a taper instead of pinching each primary down to a needle.
  f.left[0]+=s*.035;f.right[0]-=s*.035
  f.left[2]-=.034;f.right[2]+=.034
  f.ridge[1]+=.047
 }
 tip.userData.fold()
}
