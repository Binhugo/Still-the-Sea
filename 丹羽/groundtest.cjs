// Contact recorder. Run with node groundtest.cjs [html] [chrome|msedge] [stride].
// Uses a private ephemeral browser. Tests exercise actual ground controls (including
// U-turns), comparing transformed bird triangles with generated island geometry.
// FPS sets simulation rate, LAND the number of stones, REPORT the report stem.
// STRICT=0 enables collecting a failing baseline. The QA default is strict.
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const source=__dirname
const out=path.join(source,'测试记录/groundcheck')
const file=path.resolve(process.argv[2]||path.resolve(source,'../海未平.html'))
const report=process.env.REPORT||'contacts'
const fps=Number(process.env.FPS||30),sampleEvery=Number(process.argv[4]||1)
;(async()=>{
 const b=await chromium.launch({channel:process.argv[3]||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1120,height:640},offline:true})
  p.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(pathToFileURL(file).href)
  const stats=await p.evaluate(({fps,sampleEvery,n})=>{
   manual=true;play();frame(last+15);journal.eventsOn=false;Math.random=seeded(12377)
   const paint=r.render;r.render=()=>{}
   const island=impact(V(0,0,0),null,n)
   const pieces=['tower','mill','plum','pier','nest','vane','tablet','deck','lamp']
   island.decor=pieces.filter(key=>structures[key].min<=n).slice(0,decorLimit(n)).map((key,slot)=>({key,slot,turn:slot}))
   rebuildLand(island,island.n);arrangeReefs(8);island.mesh.updateMatrixWorld(true)
   const table=new Map(),key=(x,z)=>Math.floor(x)*4096+Math.floor(z)
   const results={land:n,seed:island.seed,fps,sampleEvery,scenes:[],frames:0,bad:0,terrain:0,structures:0,groundHit:{},solidHit:{},worst:{},examples:{},support:{left:0,right:0,both:0,neither:0}}
   // Order mirrors reefMesh and landscape. Omit foliage blades, hand-drawn
   // shadows, halos, ripples and inscription planes from collision results.
   const floorCount=8*5+6+4*2*32
   const boulderEnd=floorCount+island.boulders.length*18
   const rockEnd=boulderEnd+island.ridges.reduce((sum,v)=>sum+v.segments*5,0)
   const tree=new Set([0x372f35,0x494142,0x61524a,0x316566,0x2a5858,0x3d716b,0x486f65,0x698d76,0x527761,0x143f44,0x204b49,0x614f44,0x26494b,0x39615f,0x437268,0x355756,0x4a7068,0x568372,0x497769,0x729080])
   const tint=new T.Color()
   const makeFace=(a,b,c,label)=>{
    const f={a,b,c,label,minX:min(a.x,b.x,c.x),maxX:max(a.x,b.x,c.x),minY:min(a.y,b.y,c.y),maxY:max(a.y,b.y,c.y),minZ:min(a.z,b.z,c.z),maxZ:max(a.z,b.z,c.z)}
    f.det=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)
    return f
   }
   function faceAt(mesh,i,label){
    const g=mesh.geometry
    const at=j=>V().fromBufferAttribute(g.attributes.position,g.index?g.index.getX(j):j).applyMatrix4(mesh.matrixWorld)
    return makeFace(at(i),at(i+1),at(i+2),label)
   }
   const coastGeo=island.mesh.geometry
   function addFace(f){
    for(let x=Math.floor(f.minX);x<=f.maxX;x++)for(let z=Math.floor(f.minZ);z<=f.maxZ;z++){
     const k=key(x,z)
     if(!table.has(k))table.set(k,{floor:[],solid:[]})
     table.get(k)[f.label==='tree'?'solid':'floor'].push(f)
    }
   }
   for(let i=0;i<coastGeo.attributes.position.count;i+=3){
    const idx=i/3
    const label=idx<floorCount?'ground':idx<boulderEnd?'boulder':idx<rockEnd?'mountain':tree.has(tint.fromBufferAttribute(coastGeo.attributes.color,i).getHex())?'tree':''
    if(label)addFace(faceAt(island.mesh,i,label))
   }
   // Walk all transformed bird vertices against the height of the actual
   // folded faces, retaining boulders and peaks, ignoring visual-only shadows.
   const pad=1e-5,round=x=>Math.round(x*1000)/1000
   function heightPoint(v){
    const rows=table.get(key(v.x,v.z))
    if(!rows)return
    let limit=-Infinity,label=''
    for(const f of rows.floor){
     if(f.maxY<limit||v.x<f.minX-pad||v.x>f.maxX+pad||v.z<f.minZ-pad||v.z>f.maxZ+pad||Math.abs(f.det)<1e-9)continue
     const {a,b,c}=f
     const u=((v.x-a.x)*(c.z-a.z)-(v.z-a.z)*(c.x-a.x))/f.det
     const w=((b.x-a.x)*(v.z-a.z)-(b.z-a.z)*(v.x-a.x))/f.det
     if(u< -pad||w< -pad||u+w>1+pad)continue
     const top=a.y+(b.y-a.y)*u+(c.y-a.y)*w
     if(top>limit){limit=top;label=f.label}
    }
    return {top:limit,label}
   }
   const ray=new T.Ray(),contact=V()
   function edge(a,b,f){
    ray.origin.copy(a);ray.direction.subVectors(b,a)
    const pt=ray.intersectTriangle(f.a,f.b,f.c,false,contact)
    return !!pt&&a.distanceToSquared(pt)<a.distanceToSquared(b)-1e-9
   }
   function cross(f,g){
    if(g.maxX<f.minX||g.minX>f.maxX||g.maxY<f.minY||g.minY>f.maxY||g.maxZ<f.minZ||g.minZ>f.maxZ)return false
    return edge(f.a,f.b,g)||edge(f.b,f.c,g)||edge(f.c,f.a,g)||edge(g.a,g.b,f)||edge(g.b,g.c,f)||edge(g.c,g.a,f)
   }
   const meshes=[]
   function watch(node,label){
    if(!node||!node.visible)return
    if(node===feet)label='feet'
    if(node===head)label='head'
    if(node===pebble)label='stone'
    if(wings.some(w=>w.wing===node))label='wing'
    if(tails.some(w=>w.tail===node))label='tail'
    if(node.isMesh&&node!==perchShade&&node.geometry.attributes.position)meshes.push({node,label})
    node.children.forEach(child=>watch(child,label))
   }
   const staticLots=[]
   function nearby(){
    const out=[]
    for(const lot of island.lots){
     if(Math.hypot(pos.x-lot.x,pos.z-lot.z)>lot.r+4.2)continue
     lot.model.updateWorldMatrix(true,true)
     let shape=staticLots[lot.slot]
     if(!shape||lot.joints.length){
      shape=[]
      lot.model.traverseVisible(node=>{
       if(!node.isMesh||node.userData.halo||node.userData.script)return
       const g=node.geometry
       for(let i=0;i<(g.index||g.attributes.position).count;i+=3)shape.push(faceAt(node,i,lot.key))
      })
      staticLots[lot.slot]=shape
     }
     out.push(...shape)
    }
    return out
   }
   let sceneName='',frameNo=0,collect=null
   const coords=v=>v.toArray().map(round)
   function probe(){
    rig.updateMatrixWorld(true)
    meshes.length=0;watch(rig,'body')
    const obs=nearby(),seen=new Set(),blocked=new Set(),status={scene:sceneName,frame:frameNo,p:coords(pos),yaw:round(rig.rotation.y)}
    results.frames++
    let left=Infinity,right=Infinity
    const cs=Math.cos(rig.rotation.y),sn=Math.sin(rig.rotation.y)
    for(const {node,label} of meshes){
     const g=node.geometry
     const count=(g.index||g.attributes.position).count
     const local=[]
     for(let i=0;i<count;i+=3){
      const f=faceAt(node,i,label)
      local.push(f)
      for(const v of [f.a,f.b,f.c]){
       const height=heightPoint(v)
       if(!height)continue
       const gap=v.y-height.top
       if(label==='feet'){
        if((v.x-pos.x)*cs-(v.z-pos.z)*sn<0)left=min(left,gap)
        else right=min(right,gap)
       }
       const id=label+'/'+height.label
       if(gap<-(label==='feet'?.008:.018)){
        seen.add(id)
        if(!results.worst[id]||results.worst[id].gap>gap)results.worst[id]={...status,gap:round(gap),vertex:coords(v)}
       }
      }
     }
     const bounds=new T.Box3()
     for(const f of local){bounds.expandByPoint(f.a);bounds.expandByPoint(f.b);bounds.expandByPoint(f.c)}
     const low=bounds.min,hi=bounds.max
     const solids=obs.filter(g=>g.maxX>=low.x&&g.minX<=hi.x&&g.maxY>=low.y&&g.minY<=hi.y&&g.maxZ>=low.z&&g.minZ<=hi.z)
     for(let x=Math.floor(low.x);x<=hi.x;x++)for(let z=Math.floor(low.z);z<=hi.z;z++){
      const area=table.get(key(x,z))
      if(area)solids.push(...area.solid)
     }
     for(const g of solids){
      const id=label+'/'+g.label
      if(blocked.has(id))continue
      for(const f of local)if(cross(f,g)){
       blocked.add(id);results.examples[id]||={...status,contact:coords(contact)}
       break
      }
     }
    }
    for(const tag of seen)results.groundHit[tag]=(results.groundHit[tag]||0)+1
    for(const tag of blocked)results.solidHit[tag]=(results.solidHit[tag]||0)+1
    if(left===Infinity&&right===Infinity)throw Error('No visible feet sampled in '+sceneName)
    results.support[left<.02?(right<.02?'both':'left'):(right<.02?'right':'neither')]++
    if(seen.size)results.terrain++
    if(blocked.size)results.structures++
    if(blocked.size||seen.size){results.bad++;collect.bad++}
   }
   function tick(){island.windAge=0;frame(last+1000/fps)}
   function setup(label,x,z,a){
    sceneName=label;frameNo=0;collect={name:label,bad:0,meters:0};results.scenes.push(collect)
    keys={};coast.mode='free';coast.fold=0;coast.reef=null;fixFeet()
    pos.set(x,24,z);speed=12;tilt=bank=rollVelocity=terrainLift=0;yaw=a;az=el=0
    resetLook();arrangeReefs(1);landOrFly()
    for(let i=0;i<fps*6&&!settled();i++)tick()
    if(!settled())throw Error(label+' did not settle')
    for(let i=0;i<fps;i++)tick()
    lens.home=null;az=-.94*lens.settle-lens.parallax
    collect.start=coords(pos)
   }
   function walk(key,duration,shift=false){
    keys={};if(key)keys[key]=true;keys.ShiftLeft=shift
    for(let i=0;i<Math.round(duration*fps);i++){
     const p=pos.clone()
     tick()
     collect.meters+=metersTo(pos,p)
     if(frameNo%sampleEvery===0)probe()
     frameNo++
    }
    collect.meters=round(collect.meters);collect.end=coords(pos)
   }
   if(n<50){
    setup('center',0,0,0)
    walk('KeyW',2);walk('KeyS',2);walk('KeyD',1.5);walk('KeyA',2);walk(null,.4)
   }
   for(const [index,lot] of island.lots.entries()){
    const a=Math.atan2(-lot.x,-lot.z),d=lot.r+4.6
    setup(lot.key,lot.x+d*sin(a),lot.z+d*cos(a),a)
    walk('KeyW',2.15);walk('KeyS',.52);walk('KeyW',.78,true);walk('KeyD',.86);walk('KeyA',1.14);walk('KeyS',1);walk(null,.48)
   }
   for(const [i,m] of island.ridges.entries()){
    const a=Math.atan2(-m.x,-m.z)
    setup('mountain'+i,m.x,m.z,a)
    walk('KeyW',1.4);walk('KeyS',2.7,true);walk('KeyD',1.22);walk('KeyS',2.26);walk('KeyW',1.5);walk(null,.4)
    setup('foot'+i,m.x+sin(a)*(m.w+.6),m.z+cos(a)*(m.w+.6),a)
    walk('KeyW',2.74);walk('KeyS',1.21);walk('KeyD',1.35);walk('KeyA',1.77);walk(null,.3)
   }
   for(const [i,q] of island.boulders.filter(o=>o.h>1.61).slice(0,4).entries()){
    const a=Math.atan2(-q.x,-q.z)
    setup('stone'+i,q.x+sin(a)*(q.r+5),q.z+cos(a)*(q.r+5),a)
    walk('KeyW',2.7,true);walk('KeyS',1);walk('KeyA',1.25);walk('KeyW',1.08);walk(null,.39)
   }
   r.render=paint
   return results
  },{fps,sampleEvery,n:Number(process.env.LAND||460)})
  fs.mkdirSync(out,{recursive:true})
  fs.writeFileSync(path.join(out,report+'.json'),JSON.stringify(stats,null,2))
  const {scenes,worst,examples,...totals}=stats
  console.log(JSON.stringify(totals))
  console.log(scenes.map(x=>[x.name,x.meters,x.bad].join(':')).join(', '))
  console.log(JSON.stringify(worst))
  console.log(JSON.stringify(examples))
  const stuck=scenes.filter(row=>row.meters<.3)
  if(stuck.length)console.warn('Movement blocked on',stuck.map(row=>row.name).join(', '))
  if((stats.bad||stats.support.neither||!stats.support.left||!stats.support.right||stuck.length)&&process.env.STRICT!=='0')process.exitCode=1
  // Test a formerly legal custom tower site on a separate island.
  const page=await b.newPage({offline:true})
  await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await page.goto(pathToFileURL(file).href)
  const data=await page.evaluate(()=>{
   manual=true;play();frame(last+15);journal.eventsOn=false;Math.random=seeded(12377)
   r.render=()=>{}
   const land=impact(V(0,0,0),null,75)
   rebuildLand(land,land.n);arrangeReefs(8)
   const shape=[0,3.7/reefSize(land.n),1]
   pos.set(0,24,reefRadius(land)+1);yaw=0
   const centerMessage=canPlace(land,0,'tower',shape)
   land.decor=[{key:'tower',slot:0,turn:0,anchor:shape}]
   rebuildLand(land,land.n);arrangeReefs(8)
   landOrFly()
   const step=()=>frame(last+1000/30)
   for(let i=0;i<220&&!settled();i++)step()
   if(!settled())throw Error('Landing failed')
   const site=pos.clone()
   const safe=safeFoot(pos.x,pos.z)
   let meters=0
   for(const code of ['KeyW','KeyA','KeyD','KeyS']){
    keys={[code]:true}
    for(let i=0;i<38;i++){const start=pos.clone();step();meters+=metersTo(start,pos)}
   }
   keys={}
   const p=plotCoords(land,1)
   pos.set(p.x+structures.lamp.r*p.scale+1.1,p.y+.54,p.z)
   const slotMessage=canPlace(land,1,'lamp',null)
   yard.land=land;yard.slot=0
   const priorLayout=JSON.stringify(land.decor)
   if(moveHere(1)||priorLayout!==JSON.stringify(land.decor))throw Error('Move too close to player')
   pos.set(0,4,-6)
   const customMessage=canPlace(land,3,'lamp',[0,-(6+structures.lamp.r+1.1)/reefSize(land.n),1])
   return {centerMessage,slotMessage,customMessage,site:site.toArray(),safe,meters}
  })
  console.log("Previously legal centre-adjacent tower",data)
  if(!data.centerMessage||!data.slotMessage||!data.customMessage||!data.safe||data.meters<.3)process.exitCode=1
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
