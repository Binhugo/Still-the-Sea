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
for(const sheet of sheets.keys())crease(sheet)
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
