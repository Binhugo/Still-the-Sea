// TapTap H5 only. The existing voyage is the sole save format on every device.
;(function install(host,ids){
 if(!host)return
 const create=(method,...args)=>{try{return host[method]?.(...args)}catch{return null}}
 const manager=Object.keys(ids).length?create('createAchievementManager',{toastEnable:true}):null
 const achievements=typeof manager?.unlockAchievement==='function'?manager:null
 const cloud=create('getCloudSaveManager'),files=create('getFileSystemManager')
 const root=host.env?.USER_DATA_PATH
 const canSync=root&&['getArchiveList','getArchiveData','createArchive','updateArchive'].every(k=>typeof cloud?.[k]==='function')
  &&['writeFile','readFile'].every(k=>typeof files?.[k]==='function')
 if(!achievements&&!canSync)return

 const bar=document.createElement('div')
 bar.id='seaServices'
 bar.innerHTML='<span role="status"></span><button hidden>云存档</button><button hidden>成就</button>'
 $('archive').after(bar)
 const [status,sync,medals]=bar.children
 const sent=new Set()
 function checkAwards(){
  if(!achievements)return
  const land=saved?.reefs||isles
  const earned={first:land.length>0,rest:journal.rests||journal.stamps.rest,
   build:journal.stamps.build,friend:Object.values(journal.bonds).some(Boolean),
   thousand:land.some(v=>(v.n??v[2])>=1000)}
  for(const [key,yes] of Object.entries(earned)){
   const id=ids[key]
   if(!yes||!id||sent.has(id))continue
   sent.add(id)
   try{achievements.unlockAchievement({achievementId:id})}catch{sent.delete(id)}
  }
 }
 if(achievements){
  try{achievements.registerListener?.({onAchievementSuccess(){},onAchievementFailure(id){sent.delete(id)}})}catch{}
  if(typeof achievements.showAchievements==='function'){
   medals.hidden=false
   medals.onclick=()=>{try{achievements.showAchievements()}catch{status.textContent='成就暂时无法打开'}}
  }
  window.addEventListener('sea-saved',checkAwards)
  checkAwards()
 }
 if(!canSync)return

 const archive='still_the_sea_v7',olderSlots=['still_the_sea_v6','still_the_sea_v5','still_the_sea_v4','still_the_sea'],linkKey=saveKey+'.tap.revision',clockKey=saveKey+'.tap.next'
 function invoke(m,key,args={}){
  let timer
  return new Promise((success,fail)=>{
   timer=setTimeout(()=>fail(new Error('TapTap timeout')),15000)
   const call=m[key]({...args,success,fail})
   if(m===cloud)call?.then?.(success,fail)
  }).finally(()=>clearTimeout(timer))
 }
 const revision=v=>JSON.stringify([v.uuid,v.fileId])
 const describe=v=>v?v.reefs.length+' 岛 · '+v.reefs.reduce((n,row)=>n+row[2],0)+' 石 · '+v.distance+' 米 · '+archiveLabel(v)+seaLabel(v):'尚无进度'
 const entry=document.createElement('button')
 entry.id='titleCloud';entry.hidden=true
 $('actions').before(entry)
 const dialog=document.createElement('dialog')
 dialog.id='seaCompare'
 dialog.innerHTML='<h2>两份航迹</h2><p></p><button></button><button></button><button>稍后决定</button>'
 document.body.append(dialog)
 dialog.onkeydown=e=>e.stopPropagation()
 const [note,restore,keep,cancel]=[...dialog.children].slice(1)
 cancel.onclick=()=>dialog.close()
 let busy=false,timer,choice=null,baseline=null
 function compareStone(v,other){
  if(!v||!other)return ''
  const marks=v.ocean.marks,seen=new Map(other.ocean.marks.map(p=>[p.join(','),1]))
  const mark=marks.find(p=>!seen.has(p.join(',')))
  if(mark)return '落点 '+mark[1]+','+mark[2]+' · '+mark[3]+' 石'
  const previous=new Map(other.ocean.bays.map(r=>[[r.x,r.z].join(),r]))
  const bay=v.ocean.bays.find(b=>{
   const o=previous.get([b.x,b.z].join())
   return !o||b.marks!==o.marks||b.open!==o.open||b.roots!==o.roots||b.shoal!==o.shoal
  })
  if(bay)return [bay.x,bay.z].join(',')+' · '+(!bay.open?'合拢的海湾':bay.marks&2?'重开的水口':'开放的水口')
  const herd=v.ocean.herd,last=other.ocean.herd
  if(herd.seen!==last.seen||herd.met!==last.met||String(herd.water)!==String(last.water)||
     String(herd.place)!==String(last.place)||herd.away!==last.away||herd.offshore!==last.offshore){
   if(!herd.family)return '没有同行的水道记录'
   const [x,z]=herd.place
   const note=['并肩换气','幼鲸领游','两道水雾','又一道小水雾'][herd.level]
   return '同游 '+Math.round(x)+','+Math.round(z)+' · '+note+' · 分别后 '+herd.offshore+' 米'
  }
  return ''
 }
 function previewSave(v,other){
  if(!v)return '尚无进度'
  const mark=compareStone(v,other)
  const total=v.reefs.reduce((n,row)=>n+row[2],0)
  const detail=mark||seaLabel(v).replace(/^ · /,'')
  return total+' 石　'+archiveLabel(v)+'\n'+detail
 }
 function showChoice(){
  if(!choice||busy||!maySave)return
  const current=readVoyage(lastWritten)
  note.textContent='读取云端会重新开始飞行。保留本机将更新云端。另一份进度可在海图的「上份进度」找回。'
  restore.textContent='读取云端　'+previewSave(choice.data,current)
  keep.hidden=!current
  keep.textContent='保留本机　'+previewSave(current,choice.data)
  dialog.showModal()
 }
 function changedElsewhere(){return !maySave||localStorage.getItem(saveKey)!==lastWritten}
 restore.onclick=()=>{
  try{
   if(!choice||changedElsewhere())throw Error()
   if(readVoyage(lastWritten)){
    localStorage.setItem(previousKey,lastWritten)
    if(localStorage.getItem(previousKey)!==lastWritten)throw Error()
   }
   localStorage.setItem(saveKey,choice.raw)
   maySave=false
   localStorage.setItem(linkKey,choice.revision)
   location.reload()
  }catch{note.textContent='本机无法保存或另一窗口已修改进度，请先导出备份。'}
 }
 keep.onclick=()=>{
  if(!choice||!readVoyage(lastWritten))return
  const selected=choice.revision
  try{
   if(changedElsewhere())throw Error()
   // A local choice must be as reversible as a restore, even when the two totals match.
   localStorage.setItem(previousKey,choice.raw)
   if(localStorage.getItem(previousKey)!==choice.raw)throw Error()
  }catch{
   note.textContent='本机未能保留另一份航迹。请先导出备份，云端没有改动。'
   return
  }
  choice=null;entry.hidden=true;sync.textContent='云存档'
  dialog.close()
  refresh(selected)
 }
 function later(ms){
  if(timer||choice)return
  timer=setTimeout(()=>{timer=null;refresh()},ms)
 }
 async function refresh(approved){
  if(busy||choice||!maySave||document.hidden)return
  busy=true;sync.disabled=true;status.textContent='正在核对云存档…'
  try{
   if(changedElsewhere())throw Error()
   const list=await invoke(cloud,'getArchiveList')
   if(!Array.isArray(list?.saves))throw Error()
   const preferred=list.saves.filter(s=>s.name===archive)
   const matches=preferred.length?preferred:(olderSlots.map(key=>list.saves.filter(s=>s.name===key)).find(rows=>rows.length)||[])
   const remote=matches[0]
   if(matches.length>1||remote&&(!remote.uuid||!remote.fileId))throw Error()
   const rev=remote&&revision(remote)
   if(lastWritten&&!readVoyage(lastWritten))localStorage.removeItem(linkKey)
   const same=remote&&rev===localStorage.getItem(linkKey)
   if(remote&&rev!==approved&&(!lastWritten||!same||baseline===null)){
    const file=await invoke(cloud,'getArchiveData',{archiveUUID:remote.uuid,archiveFileId:remote.fileId,targetFilePath:root+'/sea-read.json'})
    const {data:raw}=await invoke(files,'readFile',{filePath:file.filePath,encoding:'utf8'})
    const data=readVoyage(raw)
    if(!data||changedElsewhere())throw Error()
    if(raw!==lastWritten&&(!same||!lastWritten||!readVoyage(lastWritten))){
     choice={data,raw,revision:rev}
     entry.textContent='云端有另一份航迹　·　'+describe(data)
     entry.hidden=false
     sync.textContent='选择进度'
     status.textContent='云端与本机不同，已暂停同步'
     return
    }
    baseline=raw;localStorage.setItem(linkKey,rev)
   }
   if(changedElsewhere())throw Error()
   const raw=lastWritten,data=readVoyage(raw)
   if(!data){status.textContent='飞过一段海后同步';return}
   if(remote&&rev===localStorage.getItem(linkKey)&&baseline===raw&&rev!==approved){status.textContent='已与云端同步';return}
   const delay=Number(localStorage.getItem(clockKey))-Date.now()
   if(delay>0&&delay<=61000){
    status.textContent='本机已保存，稍后同步'
    clearTimeout(timer)
    timer=setTimeout(()=>{timer=null;refresh(approved)},Math.min(delay,61000))
    return
   }
   const path=root+'/sea-write.json'
   await invoke(files,'writeFile',{filePath:path,data:raw,encoding:'utf8'})
   if(changedElsewhere())throw Error()
   localStorage.setItem(clockKey,String(Date.now()+61000))
   const opts={archiveMetaData:{name:archive,summary:describe(data)},archiveFilePath:path}
   const update=remote?.name===archive
   if(update)opts.archiveUUID=remote.uuid
   const result=await invoke(cloud,update?'updateArchive':'createArchive',opts)
   if(!result?.uuid||!result.fileId)throw Error()
   baseline=raw
   localStorage.setItem(linkKey,revision(result))
   status.textContent=lastWritten===raw?'已与云端同步':'本机已保存，稍后同步'
   if(lastWritten!==raw)later(61000)
  }catch{
   status.textContent='暂未同步，进度留在本机'
  }finally{
   busy=false;sync.disabled=false
  }
 }
 sync.hidden=false
 entry.onclick=showChoice
 sync.onclick=()=>choice?showChoice():refresh()
 window.addEventListener('sea-saved',()=>later(2400))
 window.addEventListener('online',()=>{if(!busy&&!choice)refresh()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)later(700)})
 refresh()
})(globalThis.tap,/* @achievements */{})
