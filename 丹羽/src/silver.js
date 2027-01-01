// Small cutouts ride the surface. The creases, glints and fish share one
// dynamic drawing buffer on both renderers. Distant basins have no actors.
function tideInk(capacity){
 const geometry=new T.BufferGeometry()
 const coords=new T.BufferAttribute(new Float32Array(capacity*3),3)
 const rgba=new T.BufferAttribute(new Float32Array(capacity*4),4)
 for(const a of [coords,rgba])a.setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',coords);geometry.setAttribute('ink',rgba)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:'attribute vec4 ink; varying vec4 col;void main(){col=ink;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec4 col;void main(){gl_FragColor=col;}'})
 const obj=new T.Mesh(geometry,mat)
 obj.frustumCulled=false;obj.visible=false;obj.renderOrder=2;scene.add(obj)
 let n=0
 function vertex(p,c,a){
  coords.setXYZ(n,p[0],p[1],p[2]);rgba.setXYZW(n,(c>>16)/255,((c>>8)&255)/255,(c&255)/255,a);n++
 }
 function triangle(c,f,a,b,d){
  if(f<.006||n+3>capacity)return
  vertex(a,c,f);vertex(b,c,f);vertex(d,c,f)
 }
 function flush(){
  obj.visible=n>0
  if(n){
   geometry.setDrawRange(0,n)
   for(const a of [coords,rgba]){
    if(a.clearUpdateRanges){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize)}
    a.needsUpdate=true
   }
  }
  n=0
 }
 return {obj,triangle,flush}
}
const silver=tideInk(4300)
function pathPoint(path,s){
 const l=path.length-1,i=min(l-1,max(0,Math.floor(s))),k=max(0,min(1,s-i))
 const a=path[i],b=path[i+1]
 return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k}
}
function flowingLine(path,s){
 const a=pathPoint(path,s-.75),b=pathPoint(path,s+.75),p=pathPoint(path,s)
 const d=max(.01,Math.hypot(b.x-a.x,b.z-a.z))
 return {x:p.x*.62+(a.x+b.x)*.19,z:p.z*.62+(a.z+b.z)*.19,dx:(b.x-a.x)/d,dz:(b.z-a.z)/d}
}
function driftScale(x,z,dx,dz,scale,alpha,phase,ink=silver){
 const y=swell(x,z)+.046,s=scale
 const tail=.21*sin(phase*10),p=(a,b,h=0)=>[x+s*(dx*a+dz*b),y+h*s,z+s*(dz*a-dx*b)]
 const fore=p(.64,0),mid=p(.06,.025,.065),left=p(.16,-.21),right=p(.12,.193),back=p(-.41,.035*tail,.01)
 ink.triangle(0x0e3041,alpha,fore,left,back)
 ink.triangle(0x226071,alpha,fore,mid,right)
 ink.triangle(0x3b9292,alpha,back,right,mid)
 ink.triangle(0xc5dfd0,alpha,fore,mid,left)
 ink.triangle(0x163e50,alpha,back,p(-.75,tail-.17),p(-.67,tail+.18))
 ink.triangle(0xe6e6ce,.49*alpha*max(0,cos(phase*4.3)),p(.7,.02,.022),mid,p(.27,.18,.04))
}
function tideDash(x,z,dx,dz,length,width,alpha,color=0xe1f3ef,ink=silver){
 const a=x-.48*length*dx,b=z-.48*length*dz,y=swell(x,z)+.063
 const left=[a-dz*width,y,b+dx*width],right=[a+dz*width,y,b-dx*width]
 ink.triangle(color,alpha,left,right,[a+length*dx,y+.011,b+length*dz])
}
const bayActors=new Map()
function safeMinnow(g,x,z,minimum=.14){
 const k=inletIndex(g,x,z)
 if(k<0||g.depth[k]<minimum)return false
 const a=x+shelf.root.position.x,b=z+shelf.root.position.z
 return max(shoalFloor(a,b),tidelandY(a,b))<tideAt(a,b)-minimum
}
function channelLife(c,dt){
 const g=c.grid,b=c.bay,root=shelf.root.position,flow=c.flow
 const key=b.x+','+b.z
 const ox=root.x,oz=root.z
 let band=bayActors.get(key)
 if(!band){
  band={key,list:[],last:t,age:0,mouth:null}
  bayActors.set(key,band)
 }
 band.last=t;band.age+=dt
 const fade=bell(c.d-54,47)*ease01(band.age/.68)
 const path=flow.route,n=min(26,path.length-1),opening=c.wet&&flow.open&&n>2
 // Ebb carries the white folds out, flood brings them back in.
 const direction=seaTime()<120?-1:1
 if(opening){
  const width=min(1.96,.4+flow.width*.29)
  for(let j=0;j<25;j++){
   const phase=(j*.618034+direction*t*.084+123456)%1
   const a=flowingLine(path,phase*n),off=width*(sin(j*2.4+phase*2.6)+.59*cos(phase*7.2+t*.63))
   const x=a.x-a.dz*off,z=a.z+a.dx*off
   if(!safeMinnow(g,x,z,.024))continue
   const alpha=(.46+.13*cos(3*t+4*j))*fade*sin(phase*PI)
   tideDash(x+ox,z+oz,direction*a.dx,direction*a.dz,1.87+1.17*sin(j*23),.103+.064*cos(j),alpha)
   if(j%3===1)tideDash(x+ox+.28*a.dz,z+oz-.28*a.dx,direction*a.dx,direction*a.dz,.85,.076,alpha*.56)
  }
  band.mouth=inletPoint(g,flow.pinch)
 }else if(c.foot){
  // Break around the outer shoulder of the closed sill.
  const x=b.x+ox,z=b.z+oz
  for(let j=0;j<20;j++){
   const w=(j*.722+t*.084)%1,a=w*PI*2+1.8
   const r=c.size+8+2.7*sin(j*.7)
   const u=x+r*sin(a),v=z+r*cos(a)
   if(!safeMinnow(g,u-ox,v-oz,.08))continue
   tideDash(u,v,cos(a),-sin(a),1.05+.55*w,.085,.52*fade*sin(PI*w))
  }
 }
 const nFish=journal.eventsOn&&opening&&flow.fish?min(8,1+2*b.shoal+(b.seed===0?1:0)):0
 while(band.list.length<nFish)band.list.push({amount:0})
 for(let i=0;i<band.list.length;i++){
  const fish=band.list[i],want=i<nFish
  if(!want&&fish.amount<.01)continue
  if(want){
   const f=.5-.48*cos(t*.42+.41*i+2.35),u=1+f*min(17,n-2),to=flowingLine(path,u)
   const side=sin(i*4.4+t*.75)*min(1.21,flow.width*.175)
   const x=to.x+to.dz*side,z=to.z-to.dx*side
   const target=safeMinnow(g,x,z)?{x,z}:to
   if(fish.amount<=.01)Object.assign(fish,{x:target.x,z:target.z,dx:to.dx,dz:to.dz})
   const a=target.x-fish.x,b=target.z-fish.z,d=Math.hypot(a,b),step=min(1-exp(-dt*9),dt*8/(d+.001))
   // When a tide changes a route, turn back while there is room. If the
   // original track has become land, dive and re-enter at the new mouth.
   const nx=fish.x+a*step,nz=fish.z+b*step
   if(d>5||!safeMinnow(g,nx,nz)){
    fish.amount=max(0,fish.amount-dt*2.9)
   }else{
    if(d>.045){
     const angle=Math.atan2(fish.dx,fish.dz),delta=wrapAngle(Math.atan2(a,b)-angle)
     const dir=angle+clamp(delta)*min(1,dt*6)
     fish.dx=sin(dir);fish.dz=cos(dir)
    }
    fish.x=nx;fish.z=nz;fish.amount=min(1,fish.amount+dt*1.8)
   }
  }else fish.amount=max(0,fish.amount-dt*2.1)
  if(!safeMinnow(g,fish.x,fish.z,.08))continue
  const s=1.09+.33*sin(1.46*i+.6)
  driftScale(fish.x+ox,fish.z+oz,fish.dx,fish.dz,s,fish.amount*.94*fade,t+i)
 }
}
function drawInlets(dt){
 let n=0
 for(const c of estuary.rings)if(c.d<104&&n++<4)channelLife(c,dt)
 for(const [key,band] of bayActors)if(t>band.last+2)bayActors.delete(key)
 reflectedRail()
 showFisher(dt)
 bendFoam(dt)
 liftLines(dt)
 silver.flush()
}
