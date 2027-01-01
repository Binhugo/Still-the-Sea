const logPath=[],chartEl=$('track')
const chartView={x:0,z:0,scale:1,chosen:null,mode:'local',visible:[]}
const mapTouches=new Map()
function setMapMore(open){
 $('chart').classList.toggle('showExtras',open)
 $('mapMore').setAttribute('aria-expanded',String(open))
}
$('mapMore').onclick=()=>setMapMore(!$('chart').classList.contains('showExtras'))
$('mapLess').onclick=()=>setMapMore(false)
function traceFlight(){
 if(logPath.length&&metersTo(logPath[logPath.length-1],pos)<4)return
 if(logPath.length>=1000)logPath.shift()
 logPath.push({x:pos.x,z:pos.z})
}
function distanceText(d){
 return d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'
}
function fitChart(all){
 chartJourney()
 chartView.mode=all?'all':'island'
 if(isTouch()&&!all&&chartView.chosen){
  const reef=chartView.chosen
  chartView.x=reef.x;chartView.z=reef.z
  chartView.scale=min(8,min(chartEl.clientWidth,chartEl.clientHeight)/max(144,reachOf(reef)*2.9))
  return drawChart()
 }
 const points=all?[...isles,...visitedSeas(),...logPath,...shelf.edits.map(p=>({x:p.x+shelf.root.position.x,z:p.z+shelf.root.position.z}))]:[chartView.chosen]
 let x0=pos.x,x1=pos.x,z0=pos.z,z1=pos.z
 for(const v of points){
  if(!v)continue
  x0=min(x0,v.x);x1=max(x1,v.x)
  z0=min(z0,v.z);z1=max(z1,v.z)
 }
 const selected=chartView.chosen
 if(selected){
  x0=min(x0,selected.x-reachOf(selected));x1=max(x1,selected.x+reachOf(selected))
  z0=min(z0,selected.z-reachOf(selected));z1=max(z1,selected.z+reachOf(selected))
 }
 chartView.x=(x0+x1)/2;chartView.z=(z0+z1)/2
 const margin=isTouch()?76:94
 chartView.scale=max(.000001,min((chartEl.clientWidth-margin)/max(100,x1-x0),(chartEl.clientHeight-margin)/max(83,z1-z0)))
 drawChart()
}
function nearbyChart(){
 // A distant waypoint or a long flight history must not shrink the home waters.
 const nearest=isles.reduce((best,p)=>!best||metersTo(p,pos)<metersTo(best,pos)?p:best,null)
 const target=mail?.to||goal
 const reef=target&&metersTo(target,pos)<165?target:nearest
 chartView.chosen=reef
 chartView.mode='local'
 chartJourney()
 const span=min(chartEl.clientWidth,chartEl.clientHeight)
 const close=reef&&metersTo(reef,pos)<max(182,reachOf(reef)*1.6)
 const gap=close?metersTo(reef,pos):0
 const extent=close?reachOf(reef):0
 const center=close?reef:pos
 chartView.x=(pos.x+center.x)/2;chartView.z=(pos.z+center.z)/2
 chartView.scale=min(8,span/max(225,(gap+extent*2)*1.27))
 drawChart()
}
function drawChart(){
 if($('chart').hidden||$('chart').classList.contains('showLog'))return
 chartJourney()
 $('localMap').setAttribute('aria-pressed',String(chartView.mode==='local'))
 $('whole').setAttribute('aria-pressed',String(chartView.mode==='all'))
 const w=chartEl.clientWidth,h=chartEl.clientHeight
 if(!w||!h)return
 const {scale,chosen}=chartView,touch=isTouch()
 const X=x=>w*.5+(x-chartView.x)*scale,Z=z=>h*.5-8+(z-chartView.z)*scale
 const x=X(pos.x),z=Z(pos.z)
 const spacing=Math.pow(10,Math.floor(Math.log10(92/scale)))
 const meters=spacing*([5,2,1].find(n=>spacing*n*scale<96)||1)
 const span=meters*scale
 const path=logPath.map(p=>X(p.x).toFixed(1)+','+Z(p.z).toFixed(1)).join(' ')
 const track=[`<defs><pattern id="seaGrid" width="${span}" height="${span}" x="${x%span}" y="${z%span}" patternUnits="userSpaceOnUse"><path d="M0 ${span}V0H${span}" stroke="#bed6e5" stroke-opacity=".15" fill="none"/></pattern></defs>
 <rect width="${w}" height="${h}" fill="url(#seaGrid)"/>
 <circle r="${span*2}" cx="${x}" cy="${z}" fill="none" stroke="#b3d1de" stroke-opacity=".21"/>
 <polyline points="${path} ${x},${z}" stroke="#d7e9ef" stroke-linecap="round" stroke-width="1.5" stroke-opacity=".67" stroke-dasharray="3 6" fill="none"/>`]
 chartDepth(track,X,Z,w,h,scale)
 mapTide(track,X,Z,w,h,scale)
 traceShoals(track,X,Z,scale)
 if(chosen){
  const cx=X(chosen.x),cz=Z(chosen.z)
  track.push(`<path d="M${x} ${z}L${cx} ${cz}" stroke="#ffebba" stroke-opacity=".55" stroke-dasharray="6 5"/>
  <circle cx="${cx}" cy="${cz}" r="${max(11,scale*reachOf(chosen))}" fill="#fcedbc09" stroke="#ecd8a7" stroke-dasharray="3 4" stroke-opacity=".65"/>`)
 }
 mapRoutes(track,X,Z)
 chartView.visible=[]
 for(let i=0;i<isles.length;i++){
  const island=isles[i],u=X(island.x),v=Z(island.z)
  const selected=chosen===island,shade=selected?'#ffeab0':island.n>=5?'#8bbfad':'#a1b9c4'
  const size=reefSize(tideCore(island))*scale
  const contour=(touch||island.tidal)&&size>=8
  const radius=contour?reefRadius(island)*scale:touch?(selected?10:6):min(18,max(4+Math.sqrt(island.n),size))
  const edge=max(22,radius+3)
  if(u<-edge||u>w+edge||v<-edge||v>h+edge)continue
  chartView.visible.push({u,v,island,radius,contour,index:i})
  if(contour){
   // Match the actual island outline, including additions along individual edges.
   if(!island.radii)shapeCoast(island)
   const outline=island.radii.map((r,j)=>(r*scale*sin(j*shoreStep)).toFixed(1)+','+(r*scale*cos(j*shoreStep)).toFixed(1)).join(' ')
   track.push(`<g transform="translate(${u} ${v})" style="cursor:pointer"><polygon points="${outline}" fill="${selected?'#86734b':'#365e60'}" stroke="${shade}" stroke-width="${selected?2.1:1.3}"/><polygon points="${outline}" transform="scale(.74)" fill="${shade}" fill-opacity=".17" stroke="${shade}" stroke-opacity=".68"/><polygon points="${outline}" transform="scale(.48)" fill="${shade}" fill-opacity=".21"/></g>`)
   continue
  }
  track.push(`<g transform="translate(${u} ${v})" style="cursor:pointer">
   <circle r="${radius+2}" fill="#1c3549" stroke="${shade}" stroke-width="${selected?2:1}"/>
   <path transform="scale(${radius*.1})" d="M-8 3L-2 -5L1 -1L5 -6L9 4L2 6Z" fill="${shade}"/>
   <circle r="16" fill="transparent"/></g>`)
 }
 mapPortSymbols(track,X,Z)
 track.push(`<g transform="translate(${x} ${z}) rotate(${-yaw*180/PI})"><path d="M0 -13 L10 9 L0 5 L-10 9 Z" stroke="#ffcbb2" fill="#eb5a40"/><path d="M0 -12L0 5L-10 9Z" fill="#9f3030"/></g>
 <g transform="translate(25 34)"><path d="M0 -12L6 4L0 1L-6 4Z" fill="#c4d9de"/><text x="0" y="-16" text-anchor="middle">北</text></g>
 <path d="M${w-span-20} 17v6h${span}v-6" stroke="#c1d4da" fill="none"/><text x="${w-20}" y="41" text-anchor="end">${tidalPhase()} · ${distanceText(meters)}</text>`)
 chartEl.setAttribute('viewBox','0 0 '+w+' '+h)
 chartEl.innerHTML=track.join('')
 islandLabels(w,h,x,z)
 $('summary').textContent=distanceText(keptDistance+tripDistance)+'　·　'+count+' 石　·　'+isles.length+' 处'
 $('mapStats').textContent=$('summary').textContent
 if(chosen){
  const n=chosen.n
  const progress=n<3?'再投 '+(3-n)+' 石成滩':n<5?'再投 '+(5-n)+' 石生芽':n<8?'再投 '+(8-n)+' 石成松':'岛宽约 '+Math.round(reefSize(n)*2)+' 米'
  $('siteTitle').textContent=siteName(chosen)+'　·　'+(chosen.n>=38?biome(chosen)+'　':'')+distanceText(metersTo(chosen,pos))
  $('siteText').textContent='已筑 '+n+' 石　·　'+(chosen.decor?.length?chosen.decor.length+' 处营造　·　':'')+progress
  $('mark').textContent=chosen===goal&&guide?'收起航标':'设为航标'
 }else{
  $('siteTitle').textContent=ocean.known.length?'沿途记下 '+ocean.known.length+' 片海':'海上尚无岛礁'
  $('siteText').textContent=ocean.known.length?'点海域名称，再从左上角选择方向。':'海上飞过的浅滩和投下的石头都会记在这里。'
 }
 portMapActions()
}
function openMap(){
 showLeaves(false)
 setMapMore(false)
 mapTouches.clear()
 $('pack').hidden=true
 if(pending||!flying)return
 if(!paused)pause()
 $('veil').hidden=false;$('options').hidden=true;$('chart').hidden=false
 syncArchive()
 $('chart').classList.remove('showLog')
 $('logSwitch').textContent='航记'
 $('logSwitch').setAttribute('aria-pressed',false)
 chartView.sea=null
 $('chartHeading').textContent='东海图'
 $('waypoints').hidden=!isles.length
 $('previous').hidden=$('next').hidden=isles.length<2
 chartView.chosen=mail?.to||goal||nearestReef
 endEdit()
 $('foldMap').focus()
 if(isTouch()||ocean.known.length)nearbyChart()
 else fitChart(true)
}
function chooseReef(direction){
 const n=isles.length
 if(!n)return
 chartView.chosen=isles[(isles.indexOf(chartView.chosen)+n+direction)%n]
 fitChart(false)
}
function magnifyChart(multiplier,x=0,y=0){
 chartView.mode='manual'
 const start=chartView.scale
 chartView.scale=max(.000001,min(8,start*multiplier))
 chartView.x+=x*(1/start-1/chartView.scale)
 chartView.z+=y*(1/start-1/chartView.scale)
 drawChart()
}
chartEl.onwheel=e=>{
 e.preventDefault()
 const box=chartEl.getBoundingClientRect()
 magnifyChart(Math.exp(-clamp(e.deltaY/100)*.24),e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2+8)
}
// Finger positions belong to the SVG, whose individual paths are redrawn on zoom.
chartEl.onpointerdown=e=>{
 if(e.button!==0||mapTouches.size>=2)return
 if($('chart').classList.contains('showExtras')){setMapMore(false);return}
 const x=e.clientX,y=e.clientY
 mapTouches.set(e.pointerId,{x,y,x0:x,y0:y,tap:true})
 if(mapTouches.size===2)for(const finger of mapTouches.values())finger.tap=false
 chartEl.setPointerCapture(e.pointerId)
}
chartEl.onpointermove=e=>{
 const finger=mapTouches.get(e.pointerId)
 if(!finger)return
 const x=e.clientX,y=e.clientY
 const other=[...mapTouches.values()].find(p=>p!==finger)
 if(other){
  // The other contact is stationary for this event. Anchor the world at
  // the previous midpoint and translate it to the new midpoint.
  const b=chartEl.getBoundingClientRect()
  const old=chartView.scale
  const ratio=max(5,Math.hypot(x-other.x,y-other.y))/max(5,Math.hypot(finger.x-other.x,finger.y-other.y))
  const next=chartView.scale=max(.000001,min(8,old*ratio))
  const ox=b.left+b.width/2,oy=b.top+b.height/2-8
  chartView.x+=((finger.x+other.x)/2-ox)/old-((x+other.x)/2-ox)/next
  chartView.z+=((finger.y+other.y)/2-oy)/old-((y+other.y)/2-oy)/next
 }else{
  if(finger.tap&&Math.hypot(x-finger.x0,y-finger.y0)<6)return
  finger.tap=false
  chartView.x-=(x-finger.x)/chartView.scale
  chartView.z-=(y-finger.y)/chartView.scale
 }
 finger.x=x;finger.y=y
 chartView.mode='manual'
 drawChart()
}
chartEl.onpointerup=e=>{
 const d=mapTouches.get(e.pointerId)
 mapTouches.delete(e.pointerId)
 if(!d?.tap||Math.hypot(e.clientX-d.x0,e.clientY-d.y0)>7)return
 const b=chartEl.getBoundingClientRect()
 let closest=Infinity
 for(const v of chartView.visible){
  const dx=e.clientX-b.left-v.u,dz=e.clientY-b.top-v.v,r=Math.hypot(dx,dz)
  if(v.pin){
   const pd=Math.hypot(e.clientX-b.left-v.pin.x,e.clientY-b.top-v.pin.y)
   if(pd<16&&pd<closest){closest=pd;chartView.chosen=v.island}
  }
  if(r>=closest||r>max(18,v.radius+3))continue
  const limit=v.contour?coastRadius(v.island,Math.atan2(dx,dz))*chartView.scale+3:v.radius
  if(r<=max(18,limit)){closest=r;chartView.chosen=v.island}
 }
 tapWater(e.clientX-b.left,e.clientY-b.top,closest)
 drawChart()
}
chartEl.onpointercancel=chartEl.onlostpointercapture=e=>mapTouches.delete(e.pointerId)
$('mapBtn').onclick=openMap
$('nearMap').onclick=()=>magnifyChart(1.55)
$('farMap').onclick=()=>magnifyChart(1/1.55)
$('whole').onclick=()=>fitChart(true)
$('localMap').onclick=nearbyChart
$('previous').onclick=()=>chooseReef(-1)
$('next').onclick=()=>chooseReef(1)
$('mark').onclick=()=>{
 if(!chartView.chosen||mail)return
 endBreeze()
 const off=guide&&chartView.chosen===goal
 goal=chartView.chosen
 guide=off
 toggleGuide()
 saveSea()
 closePanel()
 msg.textContent=guide?'航标已设　·　靠近后按提示投石':'航标已收起'
}
$('foldMap').onclick=closePanel
window.addEventListener('resize',()=>{
 if($('chart').hidden||$('chart').classList.contains('showLog'))return
 mapTouches.clear()
 if(chartView.mode==='all')fitChart(true)
 else if(chartView.mode==='local')nearbyChart()
 else drawChart()
})
