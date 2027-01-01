// The small study illustrations are original folded-paper silhouettes.
const patterns={
 basket:[
 ['#52616a','36,54 41,27 55,18 73,29 88,42 77,67'],
 ['#e8e7d7','42,27 56,18 62,32 49,44'],['#95a5ab','56,18 72,27 62,32'],
 ['#b3c6c8','66,43 77,21 91,26 100,46'],['#6f8e9d','75,43 95,31 101,47'],
 ['#a98052','23,39 64,49 107,38 95,88 62,102 35,88'],
 ['#d0ad75','23,39 64,49 62,102 35,88'],['#e4ca96','23,39 64,49 37,67'],
 ['#a5814f','35,88 37,67 62,75 62,102'],['#f1d29b','22,36 65,46 108,34 109,42 65,55 22,45'],
 ['#7d6240','65,55 108,42 103,57 64,80'],['#d5ac6b','64,80 101,62 95,87 63,102'],
 ['#b33e28','57,51 72,52 65,66 72,89 63,80 58,86']
 ],
 hammer:[
 ['#74553e','23,95 36,103 85,43 73,32'],['#ceab72','23,95 28,98 80,38 73,32'],
 ['#f7e7bb','38,11 63,8 114,45 87,51'],['#95aab1','38,11 30,27 74,69 87,51'],
 ['#526c7a','87,51 114,45 101,67 74,69'],['#c4d3d2','38,11 87,51 53,42'],
 ['#485366','30,27 53,42 74,69 45,50'],['#b84c32','61,34 75,43 63,57 52,48'],
 ['#e4b669','51,19 68,31 79,27 72,20 65,22'],['#9c372b','26,91 39,98 34,104 20,98']
 ],
 jade:[
 ['#d6bd82','60,15 64,3 69,10 68,23'],['#8ec5b8','64,12 97,34 105,66 79,96 54,100 22,74 26,35'],
 ['#4d8b8a','64,12 59,52 22,74 26,35'],['#86b3a5','22,74 59,52 54,100'],['#3d706c','54,100 59,52 79,96'],
 ['#afdbcd','26,35 64,12 59,26'],['#c7ebdb','59,26 64,12 97,34 89,50'],['#508682','89,50 105,66 79,96'],
 ['#20575c','53,52 65,38 79,45 82,60 69,75 54,69'],['#10303d','57,54 67,44 77,50 76,61 65,68 57,63'],
 ['#f0da9d','62,12 67,3 69,32 64,44 61,38']
 ],
 gull:[
 ['#acbac0','50,46 12,9 48,24 71,59'],['#596d81','12,9 26,28 38,30'],
 ['#8f9ca8','81,60 122,47 111,62 120,68 79,72'],['#efe9d9','14,52 34,36 65,47 101,60 74,75 42,71'],
 ['#a7b9be','14,52 42,51 74,75 42,71'],['#f4bf67','2,55 20,45 17,56'],
 ['#faf4e3','40,51 82,49 97,88 52,77'],['#c9d6d3','40,51 97,88 52,77'],
 ['#617786','52,77 97,88 107,105 76,91 72,96'],['#313c4e','97,88 107,105 92,98 80,85']
 ],
 fisher:[
 ['#176575','58,52 63,22 92,7 86,35 76,53'],['#80d8c7','59,42 63,22 92,7'],
 ['#155063','90,52 122,49 119,68 83,63'],['#258997','31,49 50,32 87,41 106,59 69,72 47,62'],
 ['#f7bc69','32,53 45,65 82,73 94,61 62,53'],['#f8ecd6','32,53 50,47 62,53 48,61'],
 ['#153647','1,55 36,44 35,52'],['#79ddce','32,45 41,30 63,33 53,43'],
 ['#207580','32,45 53,43 48,51 35,52'],['#40b4b8','55,51 88,49 82,82 54,103 47,78'],
 ['#1a6a87','55,51 75,62 54,103 47,78'],['#164760','54,103 75,62 82,82 72,101']
 ],
 swift:[
 ['#324e61','54,55 59,15 81,4 74,34 82,56'],['#84959b','54,55 59,15 67,27'],
 ['#334955','71,53 125,28 105,53 124,67 69,62'],['#abc9c5','36,46 55,39 94,55 63,67 27,59'],
 ['#778f9e','13,55 33,41 55,39 69,59 30,62'],['#cc7855','15,56 39,56 48,66 29,64'],
 ['#253547','12,55 32,42 48,46 30,56'],['#e1b878','7,58 17,52 19,57'],
 ['#567789','38,56 79,52 57,97 19,108'],['#223448','38,56 57,97 19,108'],
 ['#9c503e','26,85 57,97 41,83'],['#253448','19,108 57,97 41,106 36,103']
 ]
}
function paperMark(key){
 const faces=(patterns[key]||[]).map(([fill,p])=>'<polygon points="'+p+'" fill="'+fill+'"/>').join('')
 return '<svg viewBox="0 0 128 116" class="paperMark" aria-hidden="true">'+faces+'</svg>'
}
const pack=$('pack'),packBody=$('packBody'),picks=$('picks'),tabBar=$('tabs')
const packState={tab:'tools',inventoryTab:'tools',key:'basket',returnToGame:false}
const packTabs={tools:'器具',friends:'同伴',colors:'羽衣',trims:'佩饰',records:'奇遇'}
const lineRank=['未换取','一阶','二阶','三阶']
function smallButton(label,action,parent,style=''){
 const b=document.createElement('button')
 b.type='button';b.className=style;b.textContent=label
 b.onclick=action;parent.append(b)
 return b
}
function tradeButton(label,price,onAccept){
 const suffix=price?'　'+price+' 贝':''
 const b=smallButton(label+suffix,()=>{
  const ok=onAccept()
  if(ok){
   const text=label+'　·　'+$('itemName').textContent
   drawPack()
   $('packNote').textContent=text
  }
 },$('applyRow'),'trade')
 b.disabled=price>journal.shells
 if(b.disabled)b.textContent='还差 '+(price-journal.shells)+' 贝'
 return b
}
function packRow(key,name,subtitle,current,icon=paperMark(key)){
 const row=smallButton('',()=>{
  if(packState.tab==='build')yard.moving=false
  packState.key=key
  drawPack()
 },picks,'pick')
 row.setAttribute('aria-pressed',key===packState.key)
 row.dataset.pick=key
 row.innerHTML=icon+'<span><b></b><small></small></span><i aria-hidden="true"></i>'
 row.querySelector('b').textContent=name
 row.querySelector('small').textContent=subtitle
 row.classList.toggle('activePick',current)
}
function drawPack(){
 const next=packState.tab
 const keep=pack.dataset.page===next
 const oldX=keep?picks.scrollLeft:0,oldY=keep?picks.scrollTop:0
 fillPack()
 picks.scrollLeft=oldX;picks.scrollTop=oldY
 const chosen=picks.querySelector('[aria-pressed=true]')
 if(chosen){
  const item=chosen.getBoundingClientRect(),pane=picks.getBoundingClientRect()
  if(item.left<pane.left)picks.scrollLeft-=pane.left-item.left
  if(item.right>pane.right)picks.scrollLeft+=item.right-pane.right
  if(item.top<pane.top)picks.scrollTop-=pane.top-item.top
  if(item.bottom>pane.bottom)picks.scrollTop+=item.bottom-pane.bottom
 }
}
function fillPack(){
 if(studio)studio.locate=null
 freeDisplay()
 if(pack.hidden)return
 const {tab,key}=packState
 pack.dataset.page=tab
 const building=tab==='build'
 if(!building)packState.inventoryTab=tab
 $('packHeading').textContent=building?'营造':'行囊'
 $('packClose').setAttribute('aria-label',building?'退出营造':'合上行囊')
 $('plotTools').replaceChildren()
 $('purse').textContent=journal.shells+' 海贝'
 $('packReturn').textContent=packState.returnToGame?settled()?'继续休憩':'继续飞行':'返回'
 tabBar.replaceChildren()
 tabBar.hidden=false
 tabBar.setAttribute('aria-label',building?'营造分类':'行囊分类')
 if(building)portTabs()
 if(!building)for(const [id,label] of Object.entries(packTabs)){
  const b=smallButton(label,()=>selectTab(id),tabBar)
  b.setAttribute('aria-pressed',id===tab)
  b.dataset.tab=id
 }
 picks.replaceChildren()
 $('applyRow').replaceChildren()
 $('benefit').replaceChildren()
 $('art').replaceChildren()
 $('itemText').textContent=''
 $('itemName').textContent=''
 $('rank').textContent=''
 $('packNote').textContent=''
 if(tab==='build')return portDraft.tab?drawPort():drawYard(key)
 if(tab==='colors'||tab==='trims')return drawCloset(key,tab==='colors')
 if(tab==='records')return drawRecords(key)
 const isTools=tab==='tools'
 const table=isTools?toolshed:friends
 const data=table[key]
 for(const [id,spec] of Object.entries(table)){
  const unlocked=isTools?journal.levels[id]:journal.bonds[id]
  const active=isTools?journal.tool===id:journal.friend===id
  const status=active?isTools?'已携带':'同行中':unlocked?isTools?'可携带':'可召回':(isTools?spec.cost[0]:spec.cost)+' 海贝'
  packRow(id,spec.name,status,active)
 }
 $('art').innerHTML='<i></i>'+paperMark(key)+'<svg class="tideLines" viewBox="0 0 320 26" preserveAspectRatio="none"><path d="M0 7L57 11L101 9L166 12L226 8L320 14M0 21L42 19L144 22L209 18L320 23"/></svg>'
 $('itemName').textContent=data.name
 $('itemText').textContent=data.blurb
 if(isTools&&data.part)return artisan(key,data)
 if(isTools){
  const n=journal.levels[key],equipped=journal.tool===key
  $('rank').textContent=lineRank[n]
  const stat=key==='basket'?'携带上限':key==='hammer'?'每投筑岛':'云中补石'
  const a=data.power
  const levelText=(n?a[n-1]+data.unit:'')+(n&&n<a.length?'  →  ':'')+(n<a.length?a[n]+data.unit:'')
  $('benefit').textContent=stat+'　'+levelText
  if(n)smallButton(equipped?'卸下':'携带',()=>{equipGear(equipped?null:key);drawPack()},$('applyRow'),'wear')
  if(n<a.length)tradeButton(n?'升级并携带':'换取并携带',data.cost[n],()=>buyGear(key))
  $('packNote').textContent='投石和初次登岛可拾得海贝。一次携带一件器具。'
 }else{
  const active=journal.friend===key,owned=journal.bonds[key]
  $('rank').textContent=owned?active?'同行中':'已结伴':'未结伴'
  $('benefit').textContent=data.benefit
  tradeButton(active?'独自飞行':owned?'唤来同行':'结伴同行',owned?0:data.cost,()=>chooseFriend(active?null:key))
  $('packNote').textContent='同一时间可有一位伙伴随行。已结伴的鸟可随时唤回。'
  if(key==='fisher')$('packNote').textContent=(isTouch()?'按住滑翔':'按住 Shift 滑翔')+'。补石取最快的一种。翠鸟只随飞，不留守。'
  else workButtons(key)
  showFriend(key)
 }
}
function selectTab(tab){
 if(tab==='build'&&coast.reef?.wild)tab='tools'
 packState.tab=tab
 if(tab==='tools')packState.key=journal.tool||'basket'
 else if(tab==='colors')packState.key=journal.dress.color
 else if(tab==='trims')packState.key=Object.values(journal.dress.slots).find(Boolean)||'ribbon'
 else if(tab==='build')yardStart()
 else if(tab==='records')packState.key=encounter?.kind||lastEvent||'wind'
 else if(tab==='friends')packState.key=journal.friend||'gull'
 drawPack()
}
function openBuild(){
 if(settled()&&coast.reef.wild)return showLine('在自己筑起的岸上才能营造',2)
 if(!settled())return showLine('先在岛上栖息，再开始营造',2)
 openPack('build')
}
function openPack(tab=packState.inventoryTab){
 if(pending)return
 if(pack.hidden)packState.returnToGame=flying&&!paused
 if(flying&&!paused)pause()
 $('options').hidden=true;$('chart').hidden=true
 $('veil').hidden=false;pack.hidden=false
 pack.scrollTop=0
 selectTab(tab)
 $('packClose').focus({preventScroll:true})
}
function closePack(){
 if(pack.hidden)return
 pack.hidden=true
 if(studio)studio.locate=null
 freeDisplay()
}
function exitPack(){
 const resume=packState.returnToGame
 closePanel()
 if(resume)play()
}
$('packBtn').onclick=()=>openPack()
$('buildBtn').onclick=openBuild
$('packClose').onclick=exitPack
$('packReturn').onclick=exitPack
