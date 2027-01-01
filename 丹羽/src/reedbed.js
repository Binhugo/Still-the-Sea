// The nest belongs to a place in the world, never an index in the island list.
// Keep a few old stem stubs after opening a bay, then unfold new green blades.
const sedges=new Map()
function makeRushes(parent,seed,stage,buds,nested){
 const leaves=[],rand=seeded(seed)
 for(let i=0;i<14+stage*4;i++){
  const a=i*2.4,r=.68+.57*rand(),x=sin(a)*r,z=cos(a)*r
  const dry=i%4!==0||!buds,h=dry?.57+rand()*.86:1.13+rand()*.45
  const root=[x,-.32,z],stem=[x-.18,h*.71,z+.027],tip=[x-.28+rand()*.25,h,z+.056]
  const wax=i%4?0xd9bd80:0x918365
  leaves.push([dry?0x806649:0x3c7966,root,[x+.081,.11,z-.014],stem],
   [dry?wax:0xabc286,root,stem,tip],
   [dry?0xab945d:0x6aab82,[x,.04,z],[x-.17,.29,z],[x-.27-rand()*.23,h*.86,z-.2]])
  if(i%3===0)leaves.push([0xe5cd9f,stem,[tip[0]+.125,h*.86,tip[2]+.1],[tip[0]-.079,h+.14,tip[2]]])
 }
 if(nested)for(let i=0;i<15;i++){
  const a=2*PI*i/15
  const p=(r,v,h)=>[r*sin(a+v),h,r*cos(a+v)]
  const dark=i%2?0x674e3f:0x825d3d
  leaves.push([dark,p(.33,0,-.11),p(.67,-.21,.29),p(.56,.42,.33),[0,.03,0]],
   [0x493d35,[0,.08,0],p(.67,-.21,.29),p(.56,.42,.33)],
   [i%3?0xc99968:0xe1bf8d,p(.64,-.17,.29),p(.68,.67,.39),p(.52,.47,.31)])
 }
 return folded(parent,leaves)
}
function reedSite(c){
 const b=c.bay,foot=b.nest?{x:b.nest[0],z:b.nest[1]}:c.foot
 if(!foot||!b.roots)return
 const root=shelf.root.position,x=foot.x+root.x,z=foot.z+root.z
 const y=groundSurface(x,z)
 // Never move an old nest onto another player's island if its rock is lifted.
 if(y<1.21||rockyHeight(x,z,1.5)>y+.3||nearReefs.some(r=>(r.lots||[]).some(p=>Math.hypot(r.x+p.x-x,r.z+p.z-z)<p.r+1.3)))return
 return {x,y,z}
}
function growBank(c,root,p){
 const b=c.bay,g=c.grid,rng=seeded(b.x*31+b.z*193)
 const ox=shelf.root.position.x,oz=shelf.root.position.z
 const a=Math.atan2(p.x-ox-b.x,p.z-oz-b.z)
 const used=[p]
 for(let n=0;n<8;n++){
  const angle=a+(n%2?-1:1)*(.53+.34*Math.floor(n/2)+.16*rng())
  for(let r=2.6;r<=15;r+=.72){
   const x=b.x+sin(angle)*r,z=b.z+cos(angle)*r
   const k=inletIndex(g,x,z)
   if(g.bed[k]<1.35)continue
   const tx=x+ox,tz=z+oz,base=groundSurface(tx,tz)
   if(base<1.28||used.some(q=>Math.hypot(tx-q.x,tz-q.z)<1.67))continue
   if(nearReefs.some(i=>(i.lots||[]).some(q=>Math.hypot(i.x+q.x-tx,i.z+q.z-tz)<q.r+1)))continue
   const s=group(root,tx-p.x,base-p.y,tz-p.z)
   s.scale.setScalar(.48+rng()*.37)
   makeRushes(s,b.x*31+b.z*73+n,1,!!(b.marks&4),false)
   used.push({x:tx,z:tz});break
  }
 }
}
function animateRushes(dt){
 for(const s of sedges.values())s.shown=false
 for(const c of estuary.rings){
  if(c.d>79||!c.bay.roots)continue
  const p=reedSite(c)
  if(!p)continue
  const b=c.bay,key=[b.x,b.z,b.roots,b.marks&4,c.grid.stamp].join(',')
  let s=sedges.get(key)
  if(!s){
   const root=group(scene)
   const mesh=makeRushes(root,b.x*779+b.z*671,b.roots,!!(b.marks&4),!!b.nest)
   mesh.scale.setScalar(1.22)
   growBank(c,root,p)
   s={root,mesh,shown:true};sedges.set(key,s)
  }
  s.shown=true
  const scale=bell(c.d-62,17)*(.35+.65*ease01((Math.hypot(pos.x-p.x,pos.z-p.z)-.4)/2))
  s.root.position.set(p.x,p.y-.046,p.z)
  s.root.scale.y=scale*(.92+.02*cos(t*1.54))
  s.mesh.rotation.z=.035*sin(t*1.8)+.022
 }
 for(const [key,s] of sedges)if(!s.shown){s.root.traverse(o=>o.geometry?.dispose());s.root.removeFromParent();sedges.delete(key)}
}
