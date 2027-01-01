// Cut paper terraces and weathered lintel. The wet edges come from the same
// tide uniform as the sea. All local coordinates are relative to the patch.
function buildTidalDetails(q,rand){
 const shape=[],s=q.sa,c=q.ca
 const point=(u,h,v)=>[u*c-v*s,h,u*s+v*c]
 q.solids=[]
 const pillar=(u,v,y,w,d,H,tilt=0,ink=[0x425b6c,0x67818c,0x97aaab])=>{
  const rim=(a,b,h,lean)=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([x,z])=>point(x+u+lean,h,v+z))
  const lo=rim(w,d,y,0),hi=rim(.88*w,d*.93,y+H,tilt)
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   shape.push([ink[j%2],lo[j],lo[k],hi[k]],[ink[1-j%2],lo[j],hi[k],hi[j]])
  }
  shape.push([ink[2],hi[0],hi[3],hi[2],hi[1]])
 }
 const solid=(u,v,r,h)=>q.solids.push({x:u*c-v*s,z:u*s+v*c,r,h})
 const gateClear=!isles.some(r=>metersTo(r,{x:q.x-26*c-s,z:q.z-26*s+c})<reefRadius(r)+6.9&&!r.tidal)
 if(q.kind===0&&(q.key==='0,0'||rand()<.091)&&gateClear){
  const u=-26,v=1
  for(let k=0;k<3;k++)pillar(u,v+1+k*.76,-.26,6-k*.17,.62,1.03-.19*k)
  for(const k of [-1,1]){
   const a=u+3.96*k
   pillar(a,v,-.32,1.14,1,1.74)
   pillar(a,v,1.42,.79,.72,4.77,-k*.25)
   pillar(a,v,6.18,1.14,.96,.65)
   solid(a,v,1.47,6.83)
  }
  pillar(u,v,6.82,5.68,1.08,.65)
  pillar(u-.8,v,7.46,4.22,.84,.29)
  q.arch={x:u*c-v*s,z:u*s+v*c,r:5.94,h:7.75}
  // Folded silhouettes, engraved just above the first step.
  for(let i=0;i<5;i++){
   const x=u+(i-2)*1.42,z=v+1.16
   const p=(a,b)=>point(x+a,.785,z+b)
   shape.push([0x263d4d,p(-.63,-.23),p(.06,.06),p(-.12,.27)],[0x345468,p(.65,-.35),p(.08,.23),p(-.1,.09)],
    [0x243d52,p(.06,-.17),p(.14,.31),p(-.13,.22)])
   if(!i)shape.push([0xf1eadd,p(-.05,.28),p(.07,.52),p(.19,.34)])
  }
  for(let k=0;k<3;k++)solid(u+(k-1)*3.8,v+1.4,2.05,.8)
 }else if(q.kind===2){
  for(let i=0;i<13;i++){
   const x=-10+rand()*25,z=-6+rand()*9,h=3+rand()*7,r=1.2+rand()*1.7
   pillar(x,z,1,r,r*.84,h,x*.07,[0x314c56,0x52666e,0x7e9487]);solid(x,z,r*1.27,1+h)
  }
 }
 ancientRoost(q,shape,point,solid)
 // Slender rock fans and bleached grasses follow the contour.
 for(let i=0;i<(q.kind===2?135:48);i++){
  const u=(rand()-.5)*85,v=(rand()-.5)*(q.kind===2?47:23)
  const local=point(u,0,v),h=floorAtPatch(q,q.x+local[0],q.z+local[2])
  if(h<.03||u*u+v*v<46)continue
  const k=q.kind===2?.49:.12,r=.17+rand()*.4,H=k*(.3+rand())
  const p=point(u,H+h,v),a=point(u-r,h-.06,v+.07),b=point(u+.25,h-.09,v-.27),d=point(u+.71*r,h-.08,v+.55*r)
  shape.push([0x526471,a,b,p],[0x829296,b,d,p],[0xb4b699,d,a,p])
  if(q.kind===2&&h>1.3)for(let j=-2;j<3;j++){
   const a=rand()*.4+1
   shape.push([j%2?0xb5b593:0x849887,point(u+rand()*.35,h-.2,v+.24),point(u+.25+j*.13,h+a,v-.12),point(u+.31,h,v)])
  }
 }
 if(shape.length)folded(q.mesh,shape)
}
function obstacleAtSea(x,z,pad){
 const q=shorePatch(x,z)
 if(!q)return false
 return q.solids.some(a=>(q.x+a.x-x)**2+(q.z+a.z-z)**2<(a.r+pad)**2)
}
function rockyHeight(x,z,extra=0){
 const q=shorePatch(x,z)
 if(!q)return 0
 let h=0
 for(const rock of q.solids){
  const d2=(q.x+rock.x-x)**2+(q.z+rock.z-z)**2
  if(d2<(rock.r+extra+4)**2)h=max(h,rock.h*bell(Math.sqrt(d2)-rock.r-extra,4))
 }
 if(q.arch)h=max(h,q.arch.h*bell(Math.hypot(q.x+q.arch.x-x,q.z+q.arch.z-z)-q.arch.r-extra,5))
 return h
}
function updateTidalDetails(q,d,level){
 // Closing/fading landmarks are never advanced during the prologue.
 if(!flying||opening.active)return
 if(q.arch&&d<34&&level<.39&&journal.eventsOn&&!smallFold.visible)ocean.trace|=1
}
