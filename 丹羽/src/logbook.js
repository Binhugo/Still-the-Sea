// The log is optional, and never places a task list over the sea.
const stamps=[
 ['first','积石成滩','在同一处筑满 3 石','M6 29 11 17 22 9 31 14 35 28 22 32Z M11 17 20 22 31 14M20 22 22 32M22 9 20 22'],
 ['rest','栖枝','在自己的岛上歇满 3 秒','M5 26 17 24 26 17 33 7 29 23 20 27 16 33M12 24 8 11 17 15 22 22M7 31 17 28 31 31'],
 ['build','此地有灯','在岛上安放一盏岸灯','M7 15 20 4 33 15 30 16 30 25 23 27 25 33H15L17 27 10 25V16ZM10 16H30M10 25H30M18 16V25M23 16V25'],
 ['event','海面来客','完成一次海上奇遇','M4 25 13 8 20 14 24 23 34 13 31 29 14 32ZM4 25 24 23 31 29M13 8 16 24 14 32'],
 ['chain','海上归途','在两座岛之间完成传灯','M5 19 12 10 19 19 12 26ZM19 19 27 13 35 19 27 26ZM12 10 29 7 35 12M28 26 11 32 5 29'],
 ['pine','万顷之间','将一处岛屿筑到 50 石','M5 31 9 20 14 21 20 6 25 19 29 16 35 30ZM20 6 18 25 25 19M14 21 18 25 16 30M29 16 25 29']
]
function collectStamps(){
 const s=journal.stamps
 if(!s.first||!s.pine||!s.build){
  const land=isles.length?isles:saved?.reefs||[]
  if(land.some(v=>(v.n||v[2])>=3))s.first=true
  if(land.some(v=>(v.n||v[2])>=50))s.pine=true
  if(isles.some(v=>hasPlace(v,'lamp'))||Object.values(saved?.places||{}).some(a=>a.some(x=>decodeLot(x).key==='lamp')))s.build=true
 }
 if(journal.rests)s.rest=true
 if(Object.values(journal.records).some(n=>n>0))s.event=true
 if(journal.deliveries||routes.length)s.chain=true
 const unlocked=stamps.every(([id])=>s[id])
 const b=$('dawn')
 if(unlocked===!b.disabled&&b.dataset.ready)return unlocked
 b.dataset.ready='yes'
 if(unlocked&&flying)showLine('印记已齐　·　海图航记中可看初明',5)
 b.disabled=!unlocked
 b.title=unlocked?'初明':'集齐海图里六枚印记可用'
 b.textContent=unlocked?'初明':'初明 · 锁'
 return unlocked
}
function showLog(){
 showLeaves(false)
 setMapMore(false)
 const chart=$('chart')
 const active=!chart.classList.contains('showLog')
 chart.classList.toggle('showLog',active)
 $('logSwitch').textContent=active?'东海图':'航记'
 $('chartHeading').textContent=active?'航记':'东海图'
 $('logSwitch').setAttribute('aria-pressed',active)
 if(!active){drawChart();return}
 endEdit()
 const unlocked=collectStamps()
 const body=$('badges')
 body.replaceChildren()
 let n=0
 for(const [id,title,detail,path] of stamps){
  const earned=journal.stamps[id]===true
  if(earned)n++
  const item=document.createElement('div')
  item.className='stamp'+(earned?' earned':'')
  item.innerHTML='<svg viewBox="0 0 40 38" aria-hidden="true"><path d="'+path+'"/></svg><div><strong>'+title+'</strong><small>'+detail+'</small></div>'
  item.setAttribute('aria-label',title+'，'+detail+(earned?'，已收录':'，未完成'))
  body.append(item)
 }
 $('logSub').textContent=unlocked?'印记已齐　·　初明可用':'集齐印记可开启「初明」'
 $('logTotal').textContent=n+' / 6'
 $('daybreak').hidden=!unlocked
 $('daybreak').textContent=skyMode===3?'初明已开启':'看初明'
 const values=[[journal.throws,'亲自投石','次'],[journal.assists,'白翎鸥添石','石'],[journal.mills,'采石轮添石','石'],[journal.rests,'栖息','次'],[Object.values(journal.records).reduce((a,b)=>a+b,0),'海上奇遇','次'],[routes.length,'连通航线','条']]
 $('tally').innerHTML=values.map(([v,title,unit])=>'<div><small>'+title+'</small><b>'+v+'</b> '+unit+'</div>').join('')
}
$('logSwitch').onclick=showLog
$('daybreak').onclick=()=>{
 if(!collectStamps())return
 changeSky(3)
 closePanel()
 play()
}
collectStamps()
