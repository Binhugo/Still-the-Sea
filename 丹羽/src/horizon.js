// Preflight the camera boom at the eventual touchdown. Approach with a view
// of the chosen perch rather than jumping over a tree on the last frame.
function scoreView(point,a,r){
 let score=0
 const sx=sin(a),sz=cos(a)
 for(const land of nearReefs){
  const s=land.mesh.scale.x
  const test=(cx,cz,radius,top)=>{
   const dx=land.x+cx*s-point.x,dz=land.z+cz*s-point.z
   const along=dx*sx+dz*sz
   if(along<=0||along>r+radius+2)return
   const side=Math.abs(dx*sz-dz*sx)
   const over=top-point.y-.16*along
   if(over<-.5)return
   score=max(score,bell(side-radius-.32,1.64)*bell(along-radius-r,.93)*min(1,.63+.33*over))
  }
  for(const o of land.obstacles){
   if(o.rock)continue
   if(o.grove)for(const p of o.grove)test(p.u,p.v,p.r*s,o.h)
   else test(o.x,o.z,o.r*s,o.h)
  }
 }
 for(let j=1;j<=6;j++){
  const d=r*j/6
  const g=groundSurface(point.x+d*sx,point.z+d*sz)-point.y-.16*d
  score=max(score,ease01((g+.41)/.75))
 }
 return score
}
function surveyView(c){
 const face=c.finalYaw+.94,len=max(5.5,4/cam.aspect)*max(1,zoom)
 let best=scoreView(c.site,face,len),choice=0
 if(best>.045){
  for(let i=1;i<=14;i++)for(const s of [1,-1]){
   const angle=i*s*.207,score=scoreView(c.site,face+angle,len)+i*.034
   if(score<best){choice=angle;best=score}
  }
 }
 c.viewTurn=choice
}
function trackLand(dt){
 if(!paused&&!pending){
  const incoming=coast.mode==='approach'
  const leaving=coast.mode==='leave'||(coast.mode==='circle'&&coast.lifting)
  const fraction=coast.elapsed/max(.01,coast.duration)
  const close=settled()?1:incoming?ease01(fraction/(coast.direct?.61:.8)):leaving?1-ease01((fraction-.19)/.75):0
  const alpha=1-exp(-dt*(incoming||leaving?8:4.65))
  lens.settle+=(close-lens.settle)*alpha
  const extra=close*(coast.viewTurn||0)
  lens.parallax+=(extra-lens.parallax)*alpha
 }
 return .94*lens.settle+lens.parallax
}
function adjustBoom(x,z,back,desired,dt){
 let target=-Infinity,limit=-Infinity
 if(nearReefs.length||shelf.edits.length){
  const sx=(x-pos.x)/max(.001,back),sz=(z-pos.z)/max(.001,back)
  for(let j=1;j<=8;j++){
   const u=j/8,px=pos.x+(x-pos.x)*u,pz=pos.z+(z-pos.z)*u
   const floor=groundSurface(px,pz)
   const need=(floor+.25-pos.y)/u
   limit=max(limit,need)
   target=max(target,(floor+.45-pos.y)/u)
  }
  for(const land of nearReefs){
   const s=land.mesh.scale.x
   const test=(cx,cz,rad,h)=>{
    const dx=land.x+cx*s-pos.x,dz=land.z+cz*s-pos.z
    const along=sx*dx+sz*dz,side=Math.abs(dx*sz-dz*sx)
    if(h<pos.y-.4||along<0||along>back+rad+2.5||side>rad+2.75)return
    const influence=bell(side-rad-.07,2.51)*bell(along-back-rad,2.28)*ease01(along/max(1,rad*.5))
    const required=back*(h+.36-pos.y)/max(.61,along-rad)
    target=max(target,min(back*3.2,required)*influence)
   }
   for(const o of land.obstacles){
    if(o.rock||o.h<pos.y-.4)continue
    if(o.grove){
     // Exclude a whole stand before testing its individual trunks.
     const dx=land.x+o.x*s-pos.x,dz=land.z+o.z*s-pos.z
     const reach=back+s*(o.r+3)+5
     if(dx*dx+dz*dz>reach*reach)continue
     for(const p of o.grove)test(p.u,p.v,s*p.r,o.h)
    }else test(o.x,o.z,s*o.r,o.h)
   }
  }
 }
 const initial=Math.atan2(desired-pos.y,back)
 const wanted=max(0,Math.atan2(target,back)-initial)
 const cap=(wanted>lens.climb?2.3:1.65)*dt
 const delta=(wanted-lens.climb)*(1-exp(-dt*(wanted>lens.climb?10:4.3)))
 lens.climb+=min(cap,max(-cap,delta))
 // If a ridge forced the camera up, carry that actual angle into the
 // damped release. Forgetting it snapped the camera down on the next frame.
 lens.climb=max(lens.climb,min(1.458,Math.atan2(limit,back))-initial)
 if(lens.climb<.00001)lens.climb=0
 // Arc the boom rather than turning a six metre camera into a thirty metre one.
 const angle=min(1.458,initial+lens.climb)
 const distance=Math.hypot(back,desired-pos.y)
 const horizontal=distance*cos(angle),ratio=horizontal/max(.00001,back)
 cam.position.x=pos.x+(x-pos.x)*ratio
 cam.position.z=pos.z+(z-pos.z)*ratio
 cam.position.y=max(1.31,pos.y+distance*sin(angle))
 return horizontal
}
