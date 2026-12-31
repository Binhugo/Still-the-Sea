// A warm haze around lantern paper, and a shallow pool of light following
// the terraces. No point-light arrays or render-to-texture passes.
const haloShape=new T.PlaneGeometry(1,1)
const wickLight=new T.ShaderMaterial({
 uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`
 varying vec2 paperUV;
 varying float distanceFade;
 void main(){
  paperUV=uv;
  vec4 point=modelViewMatrix*vec4(0.,0.,0.,1.);
  point.z+=length(modelMatrix[0].xyz)*.126;
  point.xy+=position.xy*length(modelMatrix[0].xyz);
  distanceFade=1.-smoothstep(80.,225.,-point.z);
  gl_Position=projectionMatrix*point;
 }`,
 fragmentShader:`
 uniform vec2 air;
 varying float distanceFade;varying vec2 paperUV;
 void main(){
  float a=1.-smoothstep(0.,.5,length(paperUV-.5));
  a=a*a*(.15+.65*air.x)*distanceFade;
  gl_FragColor=vec4(1.,.642,.264,a);
 }`
})
const floorGlow=new T.ShaderMaterial({
 uniforms,side:T.DoubleSide,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`
 attribute float strength;
 varying float glow;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  glow=strength*(1.-smoothstep(66.,164.,-p.z));
  gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 uniform vec2 air; varying float glow;
 void main(){gl_FragColor=vec4(.943,.577,.268,glow*glow*(.005+.39*air.x));}`
})
function putLamps(reef,lot){
 const tower=lot.key==='tower',pier=lot.key==='pier'
 const knot=lot.key==='redKnot'||lot.key==='oldKnot',lodge=lot.key==='lodge'
 if(!tower&&!pier&&!knot&&!lodge&&lot.key!=='lamp')return
 for(const y of (tower?[1.41,3.67,5.93]:[knot?2.82:lodge?3.55:pier?2.27:1.73])){
  const lamp=new T.Mesh(haloShape,wickLight)
  lamp.position.y=y
  lamp.scale.setScalar(knot||lodge?6.8:tower?8.6:pier?5.3:4.11)
  lamp.userData.shared=true
  lamp.userData.halo=true
  lot.model.add(lamp)
 }
 const geometry=new T.BufferGeometry(),verts=[],levels=[]
 const radius=tower?5.84:pier?4.68:3.21
 const put=(a,weight)=>{
  const x=radius*(1-weight)*sin(a),z=radius*(1-weight)*cos(a)
  const rx=lot.x+lot.scale*x,rz=lot.z+lot.scale*z
  const y=(landY(reef,reef.x+rx,reef.z+rz)-lot.y+.065)/lot.scale
  verts.push(x*cos(lot.model.rotation.y)-z*sin(lot.model.rotation.y),y,z*cos(lot.model.rotation.y)+x*sin(lot.model.rotation.y))
  levels.push(weight)
 }
 for(let i=0;i<14;i++){
  const a=i*PI/7,b=(i+1)*PI/7
  for(let k=0;k<3;k++){
   const u=k/3,v=(k+1)/3
   put(a,u);put(b,u);put(a,v)
   if(k<2){put(a,v);put(b,u);put(b,v)}
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geometry.setAttribute('strength',new T.Float32BufferAttribute(levels,1))
 const lampPool=new T.Mesh(geometry,floorGlow)
 lampPool.userData.halo=true
 lot.model.add(lampPool)
}
