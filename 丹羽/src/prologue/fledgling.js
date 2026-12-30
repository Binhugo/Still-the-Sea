// Folded paper geometry for a painted, depth-correct silhouette.
// Model axes: x across wings, y up, +z toward the fork of the tail.
// Tiny z-buffer rasterizer keeps long moving primaries from changing draw order.
let paperBuffer
function cutPaper(faces,x,y,sz){
 const scale=canvas.width/1600
 const aa=scale<.8?2.65:1.88
 const d=scale*aa
 let xl=2000,xh=-2000,yl=2000,yh=-2000
 for(const [,a,b,c0] of faces)for(const v of [a,b,c0]){
  xl=min(xl,v[0]);xh=max(xh,v[0]);yl=min(yl,v[1]);yh=max(yh,v[1])
 }
 const x0=floor(xl*sz*d)-3,y0=floor(yl*sz*d)-3
 const W=Math.ceil(xh*sz*d)-x0+4,H=Math.ceil(yh*sz*d)-y0+4
 if(!Number.isFinite(W+H))throw Error("Non-finite paper geometry")
 if(!paperBuffer||paperBuffer.w<W||paperBuffer.h<H){
  const w=Math.ceil(max(W,paperBuffer?.w||0)/256)*256,h=Math.ceil(max(H,paperBuffer?.h||0)/256)*256
  const elem=makeCanvas(w,h),ctx=elem.getContext('2d')
  paperBuffer={w,h,elem,ctx,z:new Float32Array(w*h),pixels:ctx.createImageData(w,h)}
 }
 const {w,h,elem,ctx,z,pixels}=paperBuffer,raw=new Uint32Array(pixels.data.buffer)
 z.fill(0,0,H*w);raw.fill(0,0,H*w)
 for(const [col,A,B,C] of faces){
  const ax=A[0]*sz*d-x0,ay=A[1]*sz*d-y0
  const bx=B[0]*sz*d-x0,by=B[1]*sz*d-y0
  const cx=C[0]*sz*d-x0,cy=C[1]*sz*d-y0
  const f=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
  if(abs(f)<.001)continue
  const left=max(0,floor(min(ax,bx,cx))), right=min(W,Math.ceil(max(ax,bx,cx)))
  const top=max(0,floor(min(ay,by,cy))),bot=min(H,Math.ceil(max(ay,by,cy)))
  const colInt=parseInt(col.slice(1),16),clr=0xff000000|((colInt&255)<<16)|(colInt&0xff00)|(colInt>>16)
  const da=(by-cy)/f,db=(cy-ay)/f,va=(cx-bx)/f,vb=(ax-cx)/f
  const d1=A[2]-C[2],d2=B[2]-C[2]
  for(let j=top;j<bot;j++){
   let a=da*(left-cx)+va*(j-cy),b=db*(left-cx)+vb*(j-cy),ind=j*w+left
   for(let i=left;i<right;i++,a+=da,b+=db,ind++){
    if(a<-.00001||b<-.00001||a+b>1.00001)continue
    const depth=C[2]+a*d1+b*d2
    if(depth>=z[ind]){z[ind]=depth;raw[ind]=clr}
   }
  }
 }
 ctx.clearRect(0,0,W+6,H+6);ctx.putImageData(pixels,0,0,0,0,W,H)
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(elem,0,0,W,H,x+x0/d,y+y0/d,W/d,H/d);c.restore()
}
// The wrist and the paper fan at the tip trail the upper arm during a stroke.
const diveBeats=[40.68,42.02,43.25,44.36]
function wingCurve(t){
 const keys=[[38,0],[39.34,.1],[40.22,.87],[40.92,-.86],[41.55,.82],[42.26,-.77],[42.83,.86],[43.47,-.72],[43.99,.72],[44.57,-.7],[45.07,.11],[48,.11]]
 for(let j=1;j<keys.length;j++)if(t<keys[j][0]){
  const a=keys[j-1],b=keys[j]
  return L(a[1],b[1],S(a[0],b[0],t))
 }
 return .11
}
function fledgling(t,x,y,sz,yaw,pitch,roll,opening,red,shade=0,flap=false,focus=1040,elevation=0,track=null){
 const CY=cos(yaw),SY=sin(yaw),CP=cos(pitch),SP=sin(pitch),CB=cos(roll),SB=sin(roll)
 const CE=cos(elevation),SE=sin(elevation)
 const project=([X,Y,Z])=>{
  if(track && track.roll){
   // Bank in body coordinates before pitching and turning. The eye stays
   // steadier than the shoulders and the tail steers a beat behind the chest.
   const neck=S(49,119,-Z)*max(0,1-abs(X)/95)
   const aft=S(123,274,Z)
   const angle=L(track.roll,track.tail,aft)*(1-.51*neck)
   const ca=cos(angle),sa=sin(angle)
   const across=X*ca+Y*sa
   Y=Y*ca-X*sa
   X=across+track.roll*14*neck-27*track.tail*aft
  }
  // Bird pitch is local. Orbit and camera height are independent of the wings.
  const zz=Y*SP+Z*CP,up=Y*CP-Z*SP
  const xx=X*CY-zz*SY,near=X*SY+zz*CY
  const yy=near*SE-up*CE,depth=focus/(focus-near*CE-up*SE)
  return [(CB*xx-SB*yy)*depth,(SB*xx+CB*yy)*depth,depth]
 }
 const faces=[]
 function face(col,...p){
  const a=project(p[0]);let b=project(p[1])
  for(let j=2;j<p.length;j++){
   let q=project(p[j]);faces.push([col,a,b,q]);b=q
  }
 }
 const tint=(a,b,k=red)=>ink(ink(a,b,k),'#132b44',shade*.86)
 const black=tint('#415e77','#09162c'),navy=tint('#678498','#172541'),slate=tint('#839fad','#2f435f')
 const steel=tint('#abbec6','#536882'),light=tint('#e8efdf','#8ba0ac')
 const snow=tint('#fffbed','#fff7df'),bone=tint('#e8e3ce','#e1d7bd'),cream=tint('#f6f4de','#f5eed9'),grey=tint('#b3c1bf','#97abaf')
 const ruby=tint('#60788b','#971325',S(.02,.51,red)),red1=tint('#aac2cf','#f3211d',S(.12,.58,red))
 const fire=tint('#fbfff0','#ff6536',S(.26,.63,red)),crest=tint('#f7f5de','#ef261f',S(.68,.97,red))
 const crestHi=tint('#fffbe5','#ff6435',S(.72,1,red))
 const crestLo=tint('#8da5bb','#9e1b28',S(.57,.92,red))
 const k=opening
 const beat=a=>typeof flap==="function"?flap(t-a):flap?wingCurve(t-a):0
 // Ring cross sections of the folded body. Back of the head is dark, chest faces away.
 const nod=flap?S(37.66,39,t)*15+beat(.07)*4:6
 const bands=[[-148,21+nod,4,5],[-124,24+nod,24,26],[-91,23+nod,32,34],[-62,14+nod*.58,36,34],[-22,2,46,44],[31,0,43,40],[71,2,32,31],[109,7,15,17],[125,9,3,3]]
 function lat(i,s,j){
  const [z,y,w,h]=bands[i],a=j*PI/4
  return [s*w*sin(a),y+h*cos(a),z]
 }
 for(const s of [-1,1]){
  for(let i=0;i<bands.length-1;i++)for(let j=0;j<4;j++){
   const a=lat(i,s,j),b=lat(i+1,s,j),q=lat(i,s,j+1),v=lat(i+1,s,j+1)
   const p=[i<3?navy:slate,i===2?steel:navy,i<4?black:navy,i<6?bone:slate]
   const l=[i<3?black:(i===4?steel:navy),i%3?black:slate,i<3?navy:slate,i<6?cream:navy]
   face(p[j],a,b,q);face(l[j],b,v,q)
  }
  const beak=[0,24+nod,-189],h0=[0,36+nod,-134],h1=[s*15,23+nod,-128],h2=[0,13+nod,-132]
  face(cream,h0,h1,beak);face('#b88d60',h1,h2,beak)
  const A=[0,51+nod,-119],B=[s*22,46+nod,-97],C=[0,56+nod,-70],D=[0,85+nod,-36]
  face(s>0?crest:crestHi,A,B,D);face(crest,B,C,D);face(crestLo,B,C,[s*18,41+nod,-75])
  const tip=[s*34,67+nod,-53]
  face(crest,[s*17,48+nod,-103],[s*27,33+nod,-92],tip)
  face(crestLo,[s*27,33+nod,-92],[s*18,43+nod,-61],tip)
  // Three split paper quills, folded about their length.
  const fan=.72+.28*opening
  const tailRise=flap?beat(.24)*9:0
  function quill(dx,dy,z,start,w,ridge,base,lit,shadow,mid){
   const O=[s*start,4+dy*.3,63]
   const A=[s*(ridge-w)*fan,base,149],B=[s*(ridge+w)*fan,base-2,149]
   const M=[s*ridge*fan,base+11,158],V=[s*dx*fan,dy+tailRise,z]
   face(lit,O,A,M);face(mid,O,M,B)
   face(lit,M,A,V);face(shadow,M,V,B);face(shadow,O,B,A)
  }
  quill(99,-27,312,19,20,50,9,slate,black,navy)
  quill(51,-19,279,11,14,26,17,red1,ruby,fire)
  quill(12,-8,220,4,10,10,23,steel,navy,slate)
  face(navy,[0,0,64],[s*31,12,88],[s*33*fan,13,161],[0,13,179])
  face(black,[0,14,109],[s*26,16,117],[0,11,192])

  // Stations are the shoulder, elbow, carpus, primary bases and tips.
  // Each record is [out, up, aft, half-chord].
  const closed=[[26,8,-47,28],[52,33,-5,42],[63,45,37,46],[66,40,68,43],[62,33,91,32],[40,-13,206,18]]
  const open=[[28,7,-20,52],[115,25,-18,63],[188,33,-33,65],[244,18,-16,66],[296,13,8,59],[436,1,56,62]]
  let chain=[]
  for(let j=0;j<6;j++){
   const u=j/5,ext=S(.175*u,1-.145*(1-u),k)
   const a=closed[j],b=open[j]
   const rise=sin(ext*PI)
   let X=L(a[0],b[0],ext)+u*rise*41,Y=L(a[1],b[1],ext)+rise*(7+63*u),Z=L(a[2],b[2],ext)+rise*91*u
   let angle=(.54+.39*u)*beat(.19*u)*ext
   if(j){
    const r=chain[j-1],dx=X-r.X,dy=Y-r.Y
    chain.push({X,Y,x:r.x+dx*cos(angle)-dy*sin(angle),y:r.y+dx*sin(angle)+dy*cos(angle),z:Z,w:L(a[3],b[3],ext),angle,ext})
   }else chain.push({X,Y,x:X,y:Y,z:Z,w:a[3]+(b[3]-a[3])*ext,angle,ext})
  }
  function loc(j,across,ridge=0){
   const a=chain[j],m=across*a.w
   const twist=.59*(1-a.ext)+.235+.069*beat(j*.038)
   const lift=-m*sin(twist)+ridge
   return [s*(a.x-lift*sin(a.angle)+m*.28*(1-a.ext)),a.y+lift*cos(a.angle),a.z+m*cos(twist)]
  }
  for(let j=0;j<4;j++){
   const A=loc(j,-1),B=loc(j+1,-1),C=loc(j+1,1),D=loc(j,1)
   const M=loc(j,.04,j%2?15:5),N=loc(j+1,.04,j%2?5:15)
   const highlight=s<0?cream:snow
   face(j===0?slate:bone,A,B,M)
   face(j===0?grey:highlight,B,M,N)
   face(j===0?grey:cream,M,D,N)
   face(j===0?steel:j%2?bone:grey,D,C,N)
   face(highlight,A,B,loc(j+1,-.93,1))
   face(slate,C,D,loc(j,.91,1));face(steel,loc(j,.91,1),loc(j+1,.92,1),C)
  }
  let previousTip
  for(let j=0;j<6;j++){
   const v=j/6
   const baseA=loc(4,2*v-1,0),baseB=loc(4,2*(v+1/6)-1,0),M=loc(4,2*v-5/6,9)
   let p=loc(5,2*v-.91,0),u=[0,.075,.18,.32,.49,.64][j]
   p=p.map((x,i)=>L(x,M[i],u))
   p[1]+=k*(6-21*v)+18*sin(k*PI)*(1-2*v)
   p[0]+=s*(1-k)*(6-28*v)
   p[2]+=v*(29*k-27*(1-k))
   if(previousTip){const A=p.map((x,i)=>L(x,baseA[i],.42)),B=previousTip.map((x,i)=>L(x,baseA[i],.55));face(black,baseA,A,B);face(black,baseA,p.map((x,i)=>L(x,M[i],.73)),A)}
   previousTip=p
   const joint=p.map((x,i)=>L(x,M[i],.63))
   const hi=j===2?red1:(j%2===1?slate:steel),lo=j===2?ruby:(j%2===1?black:navy)
   face(hi,baseA,M,p);face(lo,baseB,M,p)
   face(j===2?fire:j%2?navy:light,baseA,joint,M)
   face(lo,baseA,baseB,M)
   if(j<5){
    const ridge=loc(4,2*(v+1/6)-1,2)
    face(black,ridge,p.map((x,i)=>L(x,baseB[i],.77)),baseA)
   }
  }
 }
 cutPaper(faces,x,y,sz)
 // Anchor the moving colour to the actual folded red quill.
 const target=project([26,-13,246])
 return [x+target[0]*sz,y+target[1]*sz]
}
