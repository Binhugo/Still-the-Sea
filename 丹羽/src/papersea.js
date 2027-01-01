// Folded paper encounters. Geometry is built once for each kind and reused.
function folded(parent,faces,stock=paperStock){
 if(faces)paper(parent,faces)
 crease(parent)
 sheets.delete(parent)
 const surface=parent.children[parent.children.length-1]
 surface.material=stock
 return surface
}
const signalStock=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:true})
function windGate(parent){
 const gate=group(parent)
 const facets=[]
 for(let i=0;i<24;i++){
  const a=PI*i/12
  const corner=(r,d,z)=>[r*cos(a+d),r*sin(a+d),z]
  const long=i%3===0
  const A=corner(7.04,-.108,0),B=corner(long?8.53:7.84,-.072,-.42),C=corner(7.1,.13,.07)
  const fold=corner(7.41,.01,.26)
  facets.push([long?0xffcf79:0xd4edf1,A,B,fold],[long?0xb8884e:0x9fbac8,fold,B,C],[0xfff1d1,A,fold,C])
 }
 folded(gate,facets,signalStock)
 return gate
}
function paperBoat(parent){
 const vessel=group(parent),faces=[]
 for(const s of [-1,1]){
  const A=[-3.7,1.61,0],B=[-1.61,-.31,s*.81],C=[0,.92,s*1.26],D=[1.86,-.31,s*.81],E=[3.7,1.61,0]
  const K=[0,-.46,0],G=[0,.92,0]
  faces.push([0xf6e5bc,A,B,C],[0xd4daca,B,C,D],[0x9bb0b2,C,D,E],[0x598793,A,B,K],
   [0x546374,K,D,E],[0x607584,K,B,D],[0xb88560,A,G,C],[0x977154,C,E,G])
  // Fold a sail along the diagonal. Its lower edge meets the hull.
  const U=[.64,4.97,0],L=[-1.93,1.06,0],R=[.58,.91,0],M=[.08,2.97,s*.3]
  faces.push([0xfaf0ce,U,L,M],[0xdab684,M,L,R],[0xf1e4ca,R,M,U],
   [0xd5ad6d,[.76,4.43,0],[1.93,1.17,0],[1.18,2.56,s*.18]],
   [0xc1864b,[.76,4.43,0],[.81,1.06,0],[1.18,2.56,s*.18]],
   [0xe0c4a7,[.81,1.06,0],[1.93,1.17,0],[1.18,2.56,s*.18]] )
  const p=[.68,5.31,s*.035],q=[.68,.42,s*.035]
  faces.push([0x74482c,p,q,[.75,.45,s*.035],[.75,5.31,s*.035]])
 }
 folded(vessel,faces)
 const pennant=group(vessel,.69,5.28,0)
 folded(pennant,[[0xe9b357,[0,0,0],[1.9,-.17,.04],[.84,-.61,-.21],[0,-.54,0]],
                 [0xb67431,[1.9,-.17,.04],[1.49,-.63,-.15],[.84,-.61,-.21]]],signalStock)
 return {vessel,pennant}
}
function blueWhale(parent,notch=false){
 // The tail stock and the back bend as one continuous sheet. Each point
 // stores its own undeformed paper coordinates to avoid accumulated drift.
 const whale=group(parent)
 const spine=[
  [-13.9,.05,.18,.04],[-13.3,.23,1.29,.72],[-11.2,.26,2.58,1.65],
  [-8.45,.27,3.38,2.46],[-4.55,.03,3.75,3.17],[-.58,0,3.68,3.28],
  [3.7,.02,2.97,2.86],[7.1,.22,2.12,2.13],[10.39,.33,1.36,1.46],
  [13.68,.42,.84,.88],[16.52,.6,.72,.59],[17.72,.72,.84,.29]
 ]
 const cols=[0x244053,0x275368,0x32637a,0x55899a,0x8db7bf,0xd0ddd7,0xeee8cf]
 const faces=[],rows=spine.map(([z,y,rx,ry])=>Array.from({length:14},(_,i)=>{
  const a=PI*i/7
  return [rx*sin(a),y+ry*cos(a),z]
 }))
 for(let k=1;k<rows.length;k++){
  const a=rows[k-1],b=rows[k]
  for(let j=0;j<14;j++){
   const m=(j+1)%14,d=min(j,13-j)
   const x=cols[d],y=cols[min(6,d+(k+j)%2)]
   faces.push([x,a[j],b[j],b[m]],[y,a[j],a[m],b[m]])
  }
 }
 for(const s of [-1,1]){
  const point=(x,y,z)=>[x*s,y,z]
  const a=point(0,.48,16.12),b=point(2.43,1.09,16.66),c=point(6.2,1.34,20.5)
  const d=point(3.01,.32,19.1),e=point(0,.51,18.22),f=point(2.55,1.57,17.38)
  if(notch&&s===1){
   const notch1=point(4.83,.94,19.88),inner=point(4.09,1.35,18.17),notch2=point(3.75,.56,19.41)
   faces.push([0x275269,a,b,f],[0x3a6f83,b,c,f],[0xb8cfcb,c,notch1,inner],[0x5d91a1,c,inner,f],
    [0xeae1bb,f,inner,notch2],[0x5892a0,notch2,d,f],[0x416d7c,a,f,d],[0x325164,d,a,e],[0xa6c5c5,a,d,e])
  }else faces.push([0x275269,a,b,f],[0x3a6f83,b,c,f],[0x5892a0,f,d,c],[0x416d7c,a,f,d],
    [0x325164,d,a,e],[0x8bafba,a,b,c,d],[0xa6c5c5,a,d,e])
  const g=point(2.66,.07,-5.21),h=point(6.63,-.26,-2.16),i=point(9.24,-3.56,3.42)
  const j=point(6.04,-1.72,1.51),l=point(2.63,-.96,-1.44),m=point(4.89,.01,-1.63)
  faces.push([0x345d73,g,h,m],[0x427789,m,h,i],[0x477e8e,m,i,j],[0x608e99,l,m,j],
    [0x254860,g,m,l],[0x9ebabd,g,h,l],[0xc7d7cf,h,l,i],[0xa4c4c6,j,l,i])
  const tip=point(.06,4.23,7.6),base=point(.35,2.08,6.3)
  faces.push([0x3e7181,point(0,2.5,4.8),tip,base],[0x284861,tip,base,point(0,2.01,9.19)])
  const lower=point(3.15,-.33,-9.55)
  faces.push([0x152b3c,point(.16,.015,-13.938),point(2.55,-.082,-11.37),lower,point(2.51,-.28,-11.37)])
  for(let q=0;q<4;q++){
   const start=point(3.18-q*.19,1.46+.2*q,-4.27+q*1.82)
   faces.push([0x8db6ba,start,point(3.13-q*.19,1.68+.15*q,-4.07+q*1.82),point(3.33-q*.2,1.49+.16*q,-3.38+q*1.82)])
  }
 }
 const skin=folded(whale,faces)
 const vertices=skin.geometry.attributes.position
 vertices.setUsage(T.DynamicDrawUsage)
 const rest=vertices.array.slice()
 function swim(age){
  for(let i=0;i<rest.length;i+=3){
   const x=rest[i],y=rest[i+1],z=rest[i+2]
   const tail=max(0,z+4)/23
   const wing=max(0,Math.abs(x)-3)*max(0,1-Math.abs(z)/8)
   const sweep=sin(age*1.54-.14*z)
   vertices.array[i+1]=y+3.7*tail*tail*sweep+.41*wing*sin(1.98*age-.18*z)
   vertices.array[i+2]=z-.86*tail*tail*sweep*sweep
  }
  vertices.needsUpdate=true
 }
 return {whale,swim}
}
function tideStars(parent){
 const crest=group(parent)
 const faces=[]
 for(let i=-4;i<=4;i++){
  const h=1.56-.2*Math.abs(i),x=.94*i,z=.12*i*i
  const low=[x,.18,z],left=[x-.32,h*.72,z-.17],right=[x+.42,h*.7,z],top=[x+.22,h+.58,z-.34]
  faces.push([0xd9a350,low,left,top],[0xffdf8e,low,top,right],[0xfff9ce,left,right,top])
 }
 folded(crest,faces,signalStock)
 return crest
}
