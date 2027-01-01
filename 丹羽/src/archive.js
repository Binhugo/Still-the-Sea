// A backup transfers islands between file paths/browsers. Flight controls,
// local preferences and the current session's transient trail stay private.
const previousKey=saveKey+'.previous'
let candidate=null,readingID=0
const fileSea=$('fileSea'),archiveState=$('archiveState')
function previousSea(){
 try{return readVoyage(localStorage.getItem(previousKey))}catch{return null}
}
function syncArchive(){
 readingID++
 candidate=null
 $('checkSea').hidden=true
 $('archiveTools').hidden=false
 $('undoSea').hidden=!previousSea()
 $('exportSea').hidden=!isles.length&&!oceanPlayed()&&!journal.shells&&!journal.throws&&!journal.charges&&journal.dress.color==='cinnabar'
 archiveState.textContent=!maySave?'自动保存已停用，请导出本次进度':isles.length?'岛屿、家与风路已保存在本机':oceanPlayed()?'走过的海域已留在本机':'飞过的海域可以留在这里'
}
function inspectVoyage(data){
 if(!data){
  syncArchive()
  archiveState.textContent='无法读取，请选择游戏导出的 JSON 备份'
  return
 }
 candidate=data
 const total=data.reefs.reduce((sum,row)=>sum+row[2],0)
 archiveState.textContent='读取 '+data.reefs.length+' 处岛礁、'+total+' 石 · '+archiveLabel(data)+seaLabel(data)+'，重新开始飞行？'+(isles.length?'将替换本地记录，保留上一份。':'')
 $('archiveTools').hidden=true
 $('checkSea').hidden=false
 $('cancelSea').focus()
}
$('exportSea').onclick=()=>{
 if($('exportSea').hidden)return
 const blob=new Blob([voyageText()],{type:'application/json'})
 const a=document.createElement('a'),url=URL.createObjectURL(blob)
 a.href=url;a.download='海未平-东海-'+count+'石-'+Date.now()+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),10000)
 archiveState.textContent='已生成备份，含 '+count+' 石'
}
$('importSea').onclick=()=>{fileSea.value='';fileSea.click()}
fileSea.onchange=async()=>{
 const file=fileSea.files[0]
 if(!file)return
 const token=++readingID
 try{
  const value=file.size>2000000?null:readVoyage(await file.text())
  if(token===readingID)inspectVoyage(value)
 }catch{if(token===readingID)inspectVoyage(null)}
}
$('cancelSea').onclick=syncArchive
$('undoSea').onclick=()=>inspectVoyage(previousSea())
$('applySea').onclick=()=>{
 if(!candidate)return
 try{
  const prior=localStorage.getItem(saveKey)
  if(!validSaveSize(JSON.stringify(candidate)))throw Error('Backup too large')
  if(prior!==lastWritten){
   syncArchive()
   archiveState.textContent='其他窗口已更改进度，请先导出本次记录并刷新'
   return
  }
  if(readVoyage(prior))localStorage.setItem(previousKey,prior)
  // An imported file or undo is a different branch of the voyage.
  if(document.documentElement.hasAttribute('data-taptap'))localStorage.removeItem(saveKey+'.tap.revision')
  localStorage.setItem(saveKey,JSON.stringify(candidate))
  maySave=false // pagehide must not replace the newly imported islands
  location.reload()
 }catch{
  syncArchive()
  archiveState.textContent='此窗口无法保存备份，请用独立浏览器打开'
 }
}
