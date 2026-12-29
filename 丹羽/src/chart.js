const logPath=[],chartEl=$('track')
const chartView={x:0,z:0,scale:1,chosen:null,drag:null,visible:[]}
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
 const points=all?[...isles,...logPath,...shelf.edits.map(p=>({x:p.x+shelf.root.position.x,z:p.z+shelf.root.position.z}))]:[chartView.chosen]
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
 chartView.scale=max(.000001,min((chartEl.clientWidth-94)/max(100,x1-x0),(chartEl.clientHeight-94)/max(83,z1-z0)))
 drawChart()
}
function drawChart(){
 if($('chart').hidden)return
 chartJourney()
 const w=chartEl.clientWidth,h=chartEl.clientHeight
 if(!w||!h)return
 const {scale,chosen}=chartView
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
  if(u<-22||u>w+22||v<-22||v>h+22)continue
  const selected=chosen===island,shade=selected?'#ffeab0':island.n>=5?'#8bbfad':'#a1b9c4'
  const radius=min(18,max(4+Math.sqrt(island.n),reefSize(island.n)*scale))
  chartView.visible.push({u,v,island,radius})
  track.push(`<g transform="translate(${u} ${v})" style="cursor:pointer">
   <circle r="${radius+2}" fill="#1c3549" stroke="${shade}" stroke-width="${selected?2:1}"/>
   <path transform="scale(${radius*.1})" d="M-8 3L-2 -5L1 -1L5 -6L9 4L2 6Z" fill="${shade}"/>
   <circle r="16" fill="transparent"/></g>`)
 }
 track.push(`<g transform="translate(${x} ${z}) rotate(${-yaw*180/PI})"><path d="M0 -13 L10 9 L0 5 L-10 9 Z" stroke="#ffcbb2" fill="#eb5a40"/><path d="M0 -12L0 5L-10 9Z" fill="#9f3030"/></g>
 <g transform="translate(25 34)"><path d="M0 -12L6 4L0 1L-6 4Z" fill="#c4d9de"/><text x="0" y="-16" text-anchor="middle">北</text></g>
 <path d="M${w-span-20} 17v6h${span}v-6" stroke="#c1d4da" fill="none"/><text x="${w-20}" y="41" text-anchor="end">${distanceText(meters)}</text>`)
 chartEl.setAttribute('viewBox','0 0 '+w+' '+h)
 chartEl.innerHTML=track.join('')
 islandLabels(w,h)
 $('summary').textContent=distanceText(keptDistance+tripDistance)+'　·　'+count+' 石　·　'+isles.length+' 处'
 $('waypoints').hidden=!isles.length
 $('previous').hidden=$('next').hidden=isles.length<2
 if(chosen){
  const n=chosen.n
  const progress=n<3?'再投 '+(3-n)+' 石成滩':n<5?'再投 '+(5-n)+' 石生芽':n<8?'再投 '+(8-n)+' 石成松':'岛宽约 '+Math.round(reefSize(n)*2)+' 米'
  $('siteTitle').textContent=siteName(chosen)+'　·　'+(chosen.n>=38?biome(chosen)+'　':'')+distanceText(metersTo(chosen,pos))
  $('siteText').textContent='已筑 '+n+' 石　·　'+(chosen.decor?.length?chosen.decor.length+' 处营造　·　':'')+progress
  $('mark').textContent=chosen===goal&&guide?'收起航标':'设为航标'
 }else{
  $('siteTitle').textContent='海上尚无岛礁'
  $('siteText').textContent='飞行时投下一颗石，它的位置会记在海图上。'
 }
}
function openMap(){
 showLeaves(false)
 $('pack').hidden=true
 if(pending||!flying)return
 if(!paused)pause()
 $('veil').hidden=false;$('options').hidden=true;$('chart').hidden=false
 syncArchive()
 $('chart').classList.remove('showLog')
 $('logSwitch').textContent='航记'
 $('logSwitch').setAttribute('aria-pressed',false)
 $('chartHeading').textContent='东海图'
 chartView.chosen=mail?.to||goal||nearestReef
 endEdit()
 $('foldMap').focus()
 fitChart(true)
}
function chooseReef(direction){
 const n=isles.length
 if(!n)return
 chartView.chosen=isles[(isles.indexOf(chartView.chosen)+n+direction)%n]
 fitChart(false)
}
function magnifyChart(multiplier,x=0,y=0){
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
chartEl.onpointerdown=e=>{
 if(e.button!==0)return
 chartView.drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:chartView.x,cz:chartView.z}
 chartEl.setPointerCapture(e.pointerId)
}
chartEl.onpointermove=e=>{
 const d=chartView.drag
 if(d?.id!==e.pointerId)return
 chartView.x=d.cx-(e.clientX-d.x)/chartView.scale
 chartView.z=d.cz-(e.clientY-d.y)/chartView.scale
 drawChart()
}
chartEl.onpointerup=e=>{
 const d=chartView.drag
 if(d?.id!==e.pointerId)return
 chartView.drag=null
 if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)return
 const b=chartEl.getBoundingClientRect()
 let closest=Infinity
 for(const v of chartView.visible){
  const r=Math.hypot(e.clientX-b.left-v.u,e.clientY-b.top-v.v)
  if(r<=max(18,v.radius)&&r<closest){closest=r;chartView.chosen=v.island}
 }
 drawChart()
}
chartEl.onpointercancel=()=>chartView.drag=null
$('mapBtn').onclick=openMap
$('nearMap').onclick=()=>magnifyChart(1.55)
$('farMap').onclick=()=>magnifyChart(1/1.55)
$('whole').onclick=()=>fitChart(true)
$('previous').onclick=()=>chooseReef(-1)
$('next').onclick=()=>chooseReef(1)
$('mark').onclick=()=>{
 if(!chartView.chosen||mail)return
 const off=guide&&chartView.chosen===goal
 goal=chartView.chosen
 guide=off
 toggleGuide()
 saveSea()
 closePanel()
 msg.textContent=guide?'航标已设　·　靠近后按提示投石':'航标已收起'
}
$('foldMap').onclick=closePanel
window.addEventListener('resize',()=>{if(!$('chart').hidden)fitChart(true)})
