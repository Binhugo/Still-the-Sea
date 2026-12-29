const courses=[
 ['初潮',7,[[0,8,-62],[15,11,-132],[4,16,-205],[-31,12,-273],[-15,7,-352]]
 ],
 ['凌云',6,[[0,8,-56],[-22,17,-128],[-58,28,-195],[-64,38,-261],[-21,29,-327],[14,16,-404],[0,7,-477],[33,15,-546]]],
 ['逐日',5,[[0,8,-50],[34,19,-112],[69,10,-156],[53,21,-220],[4,33,-263],[-58,24,-290],[-93,12,-349],[-58,9,-416],[-18,22,-464],[36,31,-501],[24,16,-572],[0,7,-640]]]
]
const current=Math.max(0,Math.min(2,Number(location.hash.slice(1))|0)),[courseName,radius,route]=courses[current],bestKey='jingwei.danyu.best.'+current
const options=document.createElement('div')
options.id='courses';center.prepend(options)
courses.forEach(([title,r,path],i)=>{
 let btn=document.createElement('button')
 btn.textContent=title+' · '+path.length+' 环'
 btn.classList.toggle('active',current===i)
 btn.onclick=()=>selectCourse(i)
 options.append(btn)
})
const gates=route.map(([x,y,z],i)=>{
 const ring=new T.Group()
 scene.add(ring);ring.position.set(x,y,z)
 for(let [rad,size,color] of [[7,.16,0xffdb88],[7.43,.045,0xfff4c6]]){
  const halo=new T.Mesh(new T.TorusGeometry(rad,size,8,80),new T.MeshBasicMaterial({color}))
  ring.add(halo)
 }
 for(let n=0;n<12;n++){
  const star=new T.Mesh(new T.OctahedronGeometry(n%3?.19:.45),new T.MeshBasicMaterial({color:0xffdf89}))
  star.position.set(7.43*sin(n*PI/6),7.43*cos(n*PI/6),0);ring.add(star)
 }
 ring.scale.setScalar(radius/7)
 const prev=route[i-1]||[0,8,0]
 ring.rotation.y=Math.atan2(prev[0]-x,prev[2]-z)
 return ring
})
let goal=0,clock=0,won=false,record=null
try{record=+localStorage.getItem(bestKey)||null}catch{}
const ribbon=$('ribbon')
function challenge(dt){
 if(won)return;options.hidden=flying
 if(flying&&!paused)clock+=dt
 gates.forEach((g,i)=>{g.visible=i===goal||i===goal+1;g.rotation.z=t*.19})
 let g=gates[goal],delta=g.position.clone().sub(pos)
 if(flying&&delta.length()<radius&&Math.abs(delta.x*sin(g.rotation.y)+delta.z*cos(g.rotation.y))<1.25){
  g.visible=false;goal++
  if(goal===route.length){
   won=true;paused=true;document.body.classList.remove('hide')
   if(!record||clock<record){record=clock;try{localStorage.setItem(bestKey,String(clock))}catch{}}
   ribbon.textContent=courseName+'完成　·　'+clock.toFixed(1)+' 秒'
   options.hidden=false;center.hidden=false;msg.textContent='掠海归来　最佳 '+record.toFixed(1)+' 秒'
   start.textContent='再飞一次';start.onclick=()=>selectCourse(current)
   $('pause').textContent='自由飞行';$('pause').onclick=()=>{center.hidden=true;paused=false;options.hidden=true;ribbon.hidden=true;$('pause').textContent='暂停';$('pause').onclick=pause;start.onclick=play}
   return
  }
  delta=gates[goal].position.clone().sub(pos)
 }
 let bearing=Math.atan2(-delta.x,-delta.z)-yaw,a=Math.atan2(sin(bearing),cos(bearing))
 let steer=Math.abs(a)<.10?'直飞':a>0?'← 左转':'右转 →'
 let lift=Math.abs(delta.y)<3?'':delta.y>0?' ↑ 升高':' ↓ 降低'
 ribbon.textContent=courseName+'　'+goal+' / '+route.length+'　·　'+steer+lift+'　'+Math.round(delta.length())+' m　·　'+clock.toFixed(1)+' s'
}
function selectCourse(i){location.hash=String(i);location.reload()}
msg.textContent='跟随指引穿过金环'+(record?'　最佳 '+record.toFixed(1)+' 秒':'')

