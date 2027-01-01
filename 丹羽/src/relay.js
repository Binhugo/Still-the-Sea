// An optional point-to-point flight. The route is fixed by the two seeds,
// so the same pair presents the same lights on a later or reverse journey.
let mail=null
const lightPath=new T.Group()
scene.add(lightPath)
const lightTokens=[]
function paperLamp(){
 const lantern=new T.Group(),sides=8,rings=[]
 const tan=[0xd9a255,0xffeda5,0xffd67f,0xfff2c9]
 for(const [y,d] of [[-1.47,.61],[-1.26,.82],[-.71,1.1],[.84,1.03],[1.2,.71],[1.28,.62]]){
  const ring=Array.from({length:sides},(_,i)=>[d*sin(PI*i/4),y,d*cos(PI*i/4)])
  if(rings.length){
   const last=rings[rings.length-1]
   for(let j=0;j<8;j++){
    const k=(j+1)%8
    const fill=rings.length===1||rings.length===5?0x8e5540:tan[(j%2)+1]
    paper(lantern,[[fill,last[j],last[k],ring[j]],[rings.length===3?tan[3-j%2]:fill,last[k],ring[j],ring[k]]])
   }
  }
  rings.push(ring)
 }
 for(let j=0;j<8;j++){
  let k=(j+1)%8
  paper(lantern,[[0xffebba,rings[5][j],rings[5][k],[0,1.62,0]],[0xcb6d35,rings[0][j],rings[0][k],[0,-1.58,0]]])
 }
 for(let s of [-1,1])paper(lantern,[[0xd0753f,[0,-1.58,0],[s*.08,-1.54,.06],[s*.17,-2.52,.17],[.1,-2.16,.03]]])
 folded(lantern,undefined,signalStock)
 const light=new T.Mesh(haloShape,wickLight)
 light.scale.setScalar(7.7);lantern.add(light)
 // Fold four trailing strips, leaving the centre clear on approach.
 for(let j=0;j<4;j++){
  const a=PI*j/2
  const P=(d,r,z)=>[d*cos(a)-r*sin(a),d*sin(a)+r*cos(a),z]
  paper(lantern,[[0xffffda,P(5.8,0,0),P(4.65,.34,0),P(4.06,0,.14)],[0xd8ac62,P(5.8,0,0),P(4.65,-.34,0),P(4.06,0,.14)]])
 }
 folded(lantern,undefined,signalStock)
 lightPath.add(lantern)
 return lantern
}
const routeSize=(a,b)=>max(1,min(5,Math.floor(metersTo(a,b)/85)+1))
function wayLights(from,to){
 const sorted=isles.indexOf(from)<isles.indexOf(to)
 const a=sorted?from:to,b=sorted?to:from
 const random=seeded(a.seed^b.seed^127)
 const d=metersTo(a,b),nx=(b.z-a.z)/d,nz=(a.x-b.x)/d
 const total=routeSize(a,b),targets=[]
 for(let i=0;i<total;i++){
  const q=(i+1)/(total+1)
  const offset=(i%2?-1:1)*(random()*.6+.4)*min(21,d/(total+1)*.22)
  const x=a.x*(1-q)+b.x*q+nx*offset,z=a.z*(1-q)+b.z*q+nz*offset
  let y=9.2+random()*8+(i%2===1?7:0)
  for(const reef of isles)if(metersTo(reef,{x,z})<=reefRadius(reef)+6)y=max(18.6,y)
  targets.push(V(x,y,z))
 }
 return sorted?targets:targets.reverse()
}
function startMail(destination){
 if(!onMadeLand()||!destination||destination===coast.reef||!isles.includes(destination)||mail)return false
 const from=coast.reef,targets=wayLights(from,destination)
 const d=metersTo(from,destination)
 if(!Number.isFinite(d)||d<1)return false
 if(encounter)retireEvent()
 endBreeze()
 const endYaw=Math.atan2(from.x-destination.x,from.z-destination.z)
 const goals=targets.map((p,i)=>{
  const node=lightTokens[i]||(lightTokens[i]=paperLamp())
  node.visible=true;node.position.copy(p);node.rotation.y=endYaw
  return {p,node,lit:false,missed:false}
 })
 mail={from,to:destination,goals,started:t,distance:d,score:0,active:0,direct:false}
 goal=destination
 guide=true
 riseFromLand()
 coast.takeoffYaw=Math.atan2(from.x-targets[0].x,from.z-targets[0].z)
 showLine('传灯去'+siteName(destination)+'　·　掠过灯笼，靠岸落地',3.6)
 saveSea()
 return true
}
function finishMail(deliver){
 if(!mail)return
 const {from,to,started,score,goals}=mail
 mail=null
 lightTokens.forEach(l=>l.visible=false)
 eventPanel.hidden=eventPointer.hidden=true
 quietFor=17+Math.random()*13
 if(!deliver){
  guide=false
  showLine('已收起纸灯',2)
  return
 }
 const pair=routeKey(from,to),previous=findRoute(from,to)
 const duration=max(1,Math.round((t-started)*1000))
 const full=score===goals.length
 const bonus=full&&journal.charges<maxCharges?1:0
 const amount=(previous?2:7)+score*3
 const firstRun=!previous&&routes.length<12000
 if(firstRun){routes.push([...pair,score,duration]);connectPorts(hearth)}
 else if(previous&&(score>previous[2]||score===previous[2]&&duration<previous[3])){
  previous[2]=score;previous[3]=duration
 }
 guide=false
 journal.charges+=bonus
 journal.deliveries++
 gainShells(amount)
 showLine('灯抵'+siteName(to)+'　·　'+score+' / '+goals.length+' 盏　·　'+amount+' 贝'+(firstRun?'　灯芯 +1':bonus?'　潮石 +1':''),4.7)
 markJournal()
}
function mailFrame(dt){
 if(!mail)return
 const a=mail,dist=a.distance
 if(settled()&&coast.reef===a.to)return finishMail(true)
 const dx=a.to.x-a.from.x,dz=a.to.z-a.from.z
 const along=((pos.x-a.from.x)*dx+(pos.z-a.from.z)*dz)/dist
 for(const [i,g] of a.goals.entries()){
  if(g.lit)continue
  const p=g.p
  g.node.position.y=p.y+.51*sin(t*1.51+i)
  g.node.rotation.z=.12*sin(t*2.5+i*1.9)
  if(pos.distanceTo(g.node.position)<6.42){
   g.lit=true
   g.node.visible=false
   a.score++
   for(let k=0;k<25;k++){
    const u=PI*k*.08
    sprayBit(p.x,p.y,p.z,sin(u)*4,Math.random()*7,cos(u)*4,.098,.83)
   }
  }
  const crossing=(i+1)/(a.goals.length+1)*dist
  if(along>crossing+9.5)g.missed=true
  else if(along<crossing-6)g.missed=false
 }
 const beforeEnd=metersTo(pos,a.to)>min(16,dist*.25)
 a.active=beforeEnd?a.goals.findIndex(g=>!g.lit&&!g.missed):-1
}
function mailHud(){
 const e=mail
 if(!e)return
 const next=e.direct?null:e.goals[e.active],target=next?next.p:e.to
 eventPanel.dataset.kind='relay'
 eventPanel.hidden=false;eventPanel.classList.remove('catch')
 const dock=localReef()===e.to
 const title='传灯　'+e.score+' / '+e.goals.length
 const time=distanceText(metersTo(pos,target))
 const message=next?'掠过第 '+(e.active+1)+' 盏灯':dock?(isTouch()?'轻触栖息送抵':'按 F 落地交付'):'飞往'+siteName(e.to)
 for(const [id,text] of [['eventName',title],['eventMeter',time],['eventTask',message]]){
  if($(id).textContent!==text)$(id).textContent=text
 }
 if(next)pointEvent(next.p,pos.distanceTo(next.p),false,3.9)
}
function shiftMail(shift){
 if(mail)for(const g of mail.goals){shift(g.p);shift(g.node.position)}
}
const nameEdit=$('nameEdit'),mapTitle=$('siteTitle')
let writingName=null
function endEdit(){
 writingName=null
 nameEdit.hidden=true
 $('editSite').hidden=!chartView.chosen
 mapTitle.hidden=false
}
$('editSite').onclick=()=>{
 if(!chartView.chosen)return
 writingName=chartView.chosen
 nameEdit.hidden=false;mapTitle.hidden=true;$('editSite').hidden=true
 $('islandName').value=writingName.name||''
 $('islandName').placeholder=siteName(writingName)
 $('islandName').focus();$('islandName').select()
}
nameEdit.onsubmit=e=>{
 e.preventDefault()
 if(writingName&&chartView.chosen===writingName){
  writingName.name=cleanName($('islandName').value)
  saveSea()
 }
 endEdit();drawChart()
}
nameEdit.onkeydown=e=>{
 e.stopPropagation()
 if(e.code==='Escape'&&!e.isComposing){e.preventDefault();endEdit()}
}
$('cancelName').onclick=endEdit
function mapRoutes(track,X,Z){
 const all=routes.slice()
 if(mail)all.push([...routeKey(mail.from,mail.to),-1,0])
 for(const [a,b,lights] of all){
  const l=isles[a],r=isles[b]
  if(!l||!r)continue
  const k=lights===-1?'#ffe5a4':lights===routeSize(l,r)?'#f3c774':'#b0dae0'
  const width=lights===-1?2.4:1.45
  const path='M'+X(l.x)+' '+Z(l.z)+'L'+X(r.x)+' '+Z(r.z)
  track.push('<path d="'+path+'" fill="none" stroke="'+k+'" stroke-width="'+width+'" opacity=".72"/>')
 }
 if(mail)for(const s of mail.goals){
  if(s.lit)continue
  track.push('<path d="M-4 0L0 -6L4 0L0 6Z" fill="#f4cf88" transform="translate('+X(s.p.x)+' '+Z(s.p.z)+')"/>')
 }
}
function islandLabels(w,h,px,pz){
 const touch=isTouch(),{visible,chosen,scale}=chartView
 const used=[{x:px,y:pz,l:14,r:15},{x:23,y:22,l:22,r:25},{x:w-60,y:24,l:60,r:25},
  {x:w-101,y:h-25,l:101,r:26},{x:98,y:h-18,l:98,r:18}]
 if(!$('homeMap').hidden||!$('portMap').hidden)used.push({x:110,y:27,l:70,r:22})
 for(const {u,v,radius,pin} of visible){
  used.push({x:u,y:v,l:radius+2,r:radius+2})
  if(pin)used.push({x:pin.x,y:pin.y,l:14,r:14})
 }
 // Give the selected island first choice of open space, then named places.
 const rank=({island})=>island===chosen?2:island.name?1:0
 let left=touch?min(11,Math.ceil(w*h/24000)):20
 for(const {u,v,island,radius} of [...visible].sort((a,b)=>rank(b)-rank(a))){
  if(!left)break
  const selected=island===chosen
  if(!island.name&&(!touch||(!selected&&(scale<.45||island.n<3))))continue
  const name=siteName(island),l=Array.from(name).length*7.6+5
  const offset=radius+17
  const slot=[[u,v-offset],[u,v+offset],[u+l*.7,v-offset],[u-l*.7,v-offset],
   [u+radius+l+7,v],[u-radius-l-7,v],[u+l*.7,v+offset],[u-l*.7,v+offset]].find(([x,y])=>
    x>l&&x<w-l&&y>11&&y<h-11&&!used.some(b=>Math.abs(y-b.y)<11+b.r&&Math.abs(x-b.x)<l+b.l))
  if(!slot)continue
  const [x,y]=slot
  const tag=document.createElementNS('http://www.w3.org/2000/svg','text')
  tag.setAttribute('x',x);tag.setAttribute('y',y+5)
  if(selected)tag.setAttribute('class','selected')
  tag.setAttribute('text-anchor','middle')
  tag.setAttribute('pointer-events','none')
  tag.textContent=name
  chartEl.appendChild(tag)
  used.push({x,y,l,r:10})
  left--
 }
}
function chartJourney(){
 const selected=chartView.chosen
 if(writingName&&writingName!==selected)endEdit()
 $('editSite').hidden=!selected||!!writingName
 const bar=$('journey'),info=$('routeText'),button=$('startMail')
 portMapActions()
 bar.hidden=!selected
 $('mark').hidden=!!mail
 if(!selected)return
 const ready=onMadeLand()&&coast.reef!==selected
 button.hidden=!mail&&!ready
 if(mail){
  info.textContent='传灯往'+siteName(mail.to)+'　·　'+mail.score+' / '+mail.goals.length+' 盏　·　落地交付'
  button.textContent='结束传灯'
 }else if(ready){
  const record=findRoute(coast.reef,selected)
  const n=routeSize(coast.reef,selected)
  info.textContent=record?'最佳 '+record[2]+' / '+n+' 盏　·　'+(record[3]/1000).toFixed(1)+' 秒':'沿途 '+n+' 盏灯　·　到岸栖息得灯芯'
  button.textContent=record?'再飞一次':'传灯出发'
 }else if(windTrip.to===selected||canRide(selected)){
  info.textContent=windTrip.to===selected?'风路已开启　·　靠近岸边风会渐缓':'顺着风痕飞，转向可随时离开'
 }else if(isles.length<2)info.textContent='在远处再筑一座岛，就能传灯往返。'
 else info.textContent=(routes.length?'已连通 '+routes.length+' 条航线　·　':'')+(settled()?'选择另一座岛，启程传灯':'在岛上栖息后，可以向另一座岛传灯')
}
$('startMail').onclick=()=>{
 if(mail){
  finishMail(false)
  drawChart()
 }else if(startMail(chartView.chosen)){
  closePanel()
  play()
 }
}
