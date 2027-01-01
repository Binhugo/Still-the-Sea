// The air only changes ground speed. Never write to the pilot's yaw, pitch or view.
const windTrip={to:null,from:null,bonus:0,phase:0,tracked:null,departed:false,near:null}
function lanePower(a,b){
 const runs=windLane(shoreIndex(a),shoreIndex(b))
 return runs===null?0:1-Math.exp(-runs/5)
}
function embarkAt(){
 if(settled())return coast.reef.wild?null:coast.reef
 const a=nearestReef
 return a&&metersTo(pos,a)<=approachOf(a)?a:null
}
function canRide(to){
 if(!to||mail||shelf.mode||['approach','leave'].includes(coast.mode))return false
 const from=embarkAt()
 if(from===to&&(metersTo(pos,to)<reefRadius(to)+6||boundToCoast()))return false
 return to===namedHome()||windLane(shoreIndex(from),shoreIndex(to))!==null
}
function endBreeze(){
 windTrip.to=null;windTrip.from=null
 $('airMark').hidden=true
}
function rideHome(to){
 if(!canRide(to))return
 const start=embarkAt()
 if(coast.mode==='circle')freeCoast()
 windTrip.from=start;windTrip.to=to
 if(start){windTrip.tracked=start;windTrip.departed=false}
 guide=false
 closePanel();play()
 if(settled()){
  riseFromLand()
  coast.takeoffYaw=Math.atan2(pos.x-to.x,pos.z-to.z)
 }
 showLine(siteName(to)+'　·　顺着风痕滑翔，转向可离开',3.4)
}
function crossWaters(){
 const w=windTrip
 const a=w.tracked
 if(a&&!boundToCoast()&&metersTo(pos,a)>min(reefRadius(a)*.68+6,18))w.departed=true
 let port=settled()?coast.reef:nearestReef
 if(!port||port.wild||!settled()&&metersTo(pos,port)>reefRadius(port)+6)return
 if(!settled()&&!mooring(shoreIndex(port)))return
 if(port!==a){
  if(a&&w.departed){
   const i=shoreIndex(a),j=shoreIndex(port),n=windLane(i,j)
   if(n!==null)hearth.lanes[laneKey(i,j)]=min(99999,n+1)
  }
  w.tracked=port;w.departed=false
 }
}
function windAssist(dt){
 const w=windTrip,to=w.to
 let target=0
 if(to){
  const dx=to.x-pos.x,dz=to.z-pos.z,d=Math.hypot(dx,dz)
  const aligned=-(sin(yaw)*dx+cos(yaw)*dz)/max(.1,d)
  const gap=d-reefRadius(to)
  const bypass=nearestReef&&nearestReef!==to?metersTo(pos,nearestReef)-reefRadius(nearestReef):1e6
  const natural=seaMoment.near
  const cape=natural?.kind===2?metersTo(pos,natural)-48:1e6
  const margin=ease01((min(gap,bypass,cape)-32)/106)
  const head=ease01((aligned-.61)/.36)*ease01((1.03-Math.abs(tilt))/.68)
  if(!throttle.braking&&!keys.KeyS&&!seaMoment.move&&!shelf.mode&&!mail&&!guide)target=margin*head*(18+18*lanePower(w.from,to))
  if(shelf.mode||mail||guide||gap<5||coast.mode==='approach')endBreeze()
 }
 w.bonus+=(target-w.bonus)*(1-exp(-dt*(target>w.bonus?1.65:4.6)))
 if(w.bonus<.01)w.bonus=0
 w.phase=(w.phase+dt*(14+w.bonus*.55))%120
}
// Tapered strips within sight of the bird. One dynamic mesh, no new mesh per frame.
const windMesh=(()=>{
 const geo=new T.BufferGeometry()
 const buf=new T.BufferAttribute(new Float32Array(3*6*4*36),3)
 buf.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',buf)
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xc9eee9,transparent:true,opacity:.46,depthWrite:false})
 const o=new T.Mesh(geo,mat);o.frustumCulled=false;o.visible=false
 scene.add(o)
 return o
})()
function traceBreeze(dt){
 const w=windTrip,to=w.to,mark=$('airMark')
 if(!flying||!to||boundToCoast()||paused||opening.active||mail||shelf.mode){
  windMesh.visible=false;mark.hidden=true
  if(boundToCoast()&&coast.mode!=='leave')endBreeze()
  return
 }
 const gap=metersTo(pos,to),dx=(to.x-pos.x)/max(.1,gap),dz=(to.z-pos.z)/max(.1,gap)
 const power=lanePower(w.from,to),width=2.9+3.9*power
 const buf=windMesh.geometry.attributes.position
 const sea=min(6.5,max(1.05,pos.y*.48))
 let n=0
 const put=(s,l,q)=>buf.setXYZ(n++,pos.x+dx*s+dz*l,sea+q,pos.z+dz*s-dx*l)
 for(let i=0;i<36;i++){
  const start=(i*37.24+w.phase)%120-5
  const length=6+3*(i%4)+power*6
  if(start+length>gap-reefRadius(to))continue
  let prev,wide=0,h
  for(let j=0;j<=4;j++){
   const s=start+length*j*.25,u=(i%2?1:-1)*(width+((i*19)%7)*.73)
   const current=u+.88*sin(i*19+s*.083+t*.9)
   const a=(.025+.021*power)*sin(j*PI/4)*(1+max(0,s)*.036)
   const y=.39*sin(i*13+s*.12-t*1.4)+.19*(i%5)
   if(j){
    const p=s-length*.25
    put(p,prev-wide,h);put(p,prev+wide,h);put(s,current+a,y)
    put(p,prev-wide,h);put(s,current+a,y);put(s,current-a,y)
   }
   prev=current;wide=a;h=y
  }
 }
 buf.needsUpdate=true
 windMesh.geometry.setDrawRange(0,n)
 windMesh.visible=n>0
 windMesh.material.opacity=(.33+.23*power)*ease01((gap-reefRadius(to))/65)
 // Keep the direction visible while turning away but hide it during a deliberate look around.
 mark.hidden=!!(lens.held||lens.home||Math.abs(az)>.16||Math.abs(el)>.16)
 cam.updateMatrixWorld()
 const p=projected.set(to.x,reefHeight(to.n)+3.3,to.z).applyMatrix4(cam.matrixWorldInverse)
 const behind=p.z>=0,limitX=min(.83,1-146/innerWidth)
 let x=behind?(p.x<0?-1:1):p.x*cam.projectionMatrix.elements[0]
 let y=behind?0:-p.y*cam.projectionMatrix.elements[5]
 const norm=max(.001,-p.z,Math.abs(x)/limitX,Math.abs(y)/.58)
 mark.style.left=(50+50*x/norm)+'%'
 mark.style.top=(50+50*y/norm)+'%'
 mark.style.setProperty('--turn',Math.atan2(y,x*cam.aspect)+'rad')
 mark.classList.toggle('away',behind||norm>-p.z)
 mark.classList.toggle('ribbon',to===namedHome())
 mark.style.setProperty('--gleam',String(.24+.75*bell(gap-95,390)))
 const text=(to===namedHome()?'家':legacyStation(shoreIndex(to))?'旧家':'驿')+' · '+distanceText(gap)
 if(mark.lastChild.textContent!==text)mark.lastChild.textContent=text
}
function mapPortSymbols(track,X,Z){
 const chosen=shoreIndex(chartView.chosen),visible=chartView.visible
 // Scan only the selected port's visible links. Unselected routes stay in the background.
 if(chosen>=0&&mooring(chosen))for(const v of visible){
  const k=windLane(chosen,v.index)
  if(k===null)continue
  const a=isles[chosen],weight=1-Math.exp(-k/5)
  track.push('<path d="M'+X(a.x)+' '+Z(a.z)+'L'+v.u+' '+v.v+'" fill="none" stroke="#b9eee3" opacity=".74" stroke-width="'+(1.7+weight*2.2)+'" stroke-dasharray="8 4"/>')
 }
 for(const v of visible){
  const i=v.index
  if(!mooring(i))continue
  const home=i===hearth.home,old=legacyStation(i)
  const x=max(13,min(v.u,chartEl.clientWidth-13)),y=max(13,min(v.v+(v.v<49?25:-25),chartEl.clientHeight-14))
  v.pin={x,y}
  const ink=home?'#ff5644':old?'#ce9d84':'#a7dcd9'
  const ship=!!hearth.stations[i]
  track.push('<g transform="translate('+x+','+y+')" stroke="#0b2339" stroke-width="2"><circle r="12" fill="#102d40"/><circle r="10" stroke="'+ink+'" fill="none" stroke-width="1"/>'+
   (home||old?'<path d="M-8 -5L0 -1 8 -5 6 3 2 1 4 8 0 3 -4 8 -2 1 -6 3Z" fill="'+ink+'" stroke="none"/><path d="M-1 -1H2V2H-1Z" fill="#fff0bd" stroke="none"/>':'<path d="M-6 5V-5L-1 -8 7 -4 5 1 -1 -2 -4 0V6Z" fill="'+ink+'" stroke="none"/>')+
   (ship?'<circle cx="9" cy="7" r="3.6" fill="#ffdb86" stroke-width="1"/>':'')+'</g>')
 }
}
function portMapActions(){
 const to=chartView.chosen,home=namedHome(),chosen=shoreIndex(to)
 const ride=$('rideWind'),locate=$('homeMap')
 locate.hidden=!home
 $('portMap').hidden=!houseCount()&&!hearth.former.length
 ride.hidden=!canRide(to)&&!windTrip.to
 if(!ride.hidden)ride.textContent=windTrip.to===to||!canRide(to)?'离开风路':to===home?'归航':'乘风'
 if(to&&mooring(chosen)){
  const name=chosen===hearth.home?'家':legacyStation(chosen)?'旧家':'驿站'
  const runs=windLane(shoreIndex(embarkAt()),chosen)
  const label=runs===null?'':runs===0?'初通风路':'乘风 '+runs+' 趟'
  $('siteText').textContent=name+(hearth.stations[chosen]&&name!=='驿站'?' · 驿站':'')+'　'+to.n+' 石'+(label?'　'+label:'')
 }
}
$('homeMap').onclick=()=>{chartView.chosen=namedHome();fitChart(false)}
$('portMap').onclick=()=>{
 const list=isles.filter((v,i)=>mooring(i))
 if(list.length){chartView.chosen=list[(list.indexOf(chartView.chosen)+1)%list.length];fitChart(false)}
}
$('rideWind').onclick=()=>{
 const to=chartView.chosen
 if(to!==windTrip.to&&canRide(to))rideHome(to)
 else {endBreeze();drawChart()}
}
