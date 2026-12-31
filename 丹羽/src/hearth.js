// v4. Islands are append-only. Their ordinal survives renaming and world-origin shifts.
// Do not infer a home from the active marker, a decoration, a helper or a landing.
function emptyHearth(){
 return {home:-1,former:[],stations:{},lanes:{},miles:0,gifts:0,life:{},displays:{},keeps:[],written:0}
}
let hearth=emptyHearth()
const shoreIndex=land=>{
 if(!land)return -1
 if(isles[land.ordinal]===land)return land.ordinal
 return land.ordinal=isles.indexOf(land)
}
const laneKey=(i,j)=>min(i,j)+'/'+max(i,j)
const ropeValue=(h=hearth)=>min(8000,h.miles+h.gifts*2000)
const namedHome=(h=hearth)=>isles[h.home]
const legacyStation=(i,h=hearth)=>h.former.includes(i)
const fullPort=(i,h=hearth)=>i>=0&&(i===h.home||!!h.stations[i])
const mooring=(i,h=hearth)=>fullPort(i,h)||legacyStation(i,h)
const houseCount=(h=hearth)=>Object.keys(h.stations).length
const wicks=(h=hearth)=>max(0,routes.length-houseCount(h))
const stationRanks=[[1,1],[3,2],[6,4],[10,6],[15,8]]
function stationRank(){
 const grown=isles.reduce((n,a)=>n+Number(a.n>=8),0)
 let rank=0,limit=0
 for(const [n,k] of stationRanks)if(grown>=n){rank++;limit=k}
 return {rank,limit,grown,next:stationRanks[rank]?.[0]}
}
function readHearth(v){
 const h=emptyHearth(),n=v.reefs.length
 if(v.version<3)return h
 const src=v.hearth
 const check=b=>{if(!b)throw Error('Invalid home record')}
 const uint=(i,top)=>Number.isSafeInteger(i)&&i>=0&&i<=top
 const id=i=>uint(i,n-1)
 const entries=(a,limit)=>{
  check(a&&typeof a==='object'&&!Array.isArray(a))
  const list=Object.entries(a);check(list.length<=limit);return list
 }
 check(src&&(src.home===-1||id(src.home))&&Array.isArray(src.former)&&src.former.length<=n)
 check(src.former.every(i=>id(i)&&i!==src.home)&&new Set(src.former).size===src.former.length)
 check(src.home!==-1||!src.former.length)
 h.home=src.home;h.former=src.former
 check(uint(src.gifts,2)&&Number.isFinite(src.miles)&&src.miles>=0&&src.miles<=8000)
 h.gifts=src.gifts;h.miles=src.miles;h.written=uint(src.written,8640000000000000)?src.written:0
 for(const [k,s] of entries(src.stations,8)){
  check(id(+k)&&String(+k)===k&&v.reefs[k][2]>=8&&s&&Array.isArray(s.anchor)&&s.anchor.length===3)
  const [x,z,scale]=s.anchor
  check([x,z,scale].every(Number.isFinite)&&Math.hypot(x,z)<=1&&scale>=.75&&scale<=1.2&&uint(s.turn,7)&&uint(s.style,2)&&uint(s.add,7))
  h.stations[k]={anchor:[x,z,scale],turn:s.turn,style:s.style,add:s.add}
 }
 check(houseCount(h)<=(v.links?.length||0))
 for(const [k,crossings] of entries(src.lanes,24000)){
  const [a,b]=k.split('/').map(Number)
  check(id(a)&&id(b)&&a<b&&laneKey(a,b)===k&&uint(crossings,99999))
  h.lanes[k]=crossings
 }
 for(const [k,item] of entries(src.life,n)){
  check(id(+k)&&String(+k)===k&&item&&uint(item.stage,3)&&uint(item.mem,3))
  h.life[k]={stage:item.stage,mem:item.mem,away:item.away===true}
 }
 check(Array.isArray(src.keeps)&&src.keeps.length<=12&&src.keeps.every(k=>['geese','glass','ticket','scale'].includes(k)))
 h.keeps=[...new Set(src.keeps)]
 for(const [k,pick] of entries(src.displays,n)){
  check(id(+k)&&String(+k)===k&&h.keeps.includes(pick))
  h.displays[k]=pick
 }
 return h
}
// An existing courier record unlocks its lane once both ends are ready.
// Once opened, a lane remembers its strength, even when a pier is packed away.
function connectPorts(h){
 const ports=new Set([h.home,...Object.keys(h.stations).map(Number)])
 for(const [i,j] of routes)if(ports.has(i)&&ports.has(j))h.lanes[laneKey(i,j)]??=0
}
function windLane(i,j){
 if(!mooring(i)||!mooring(j)||i===j)return null
 return hearth.lanes[laneKey(i,j)]??null
}
function newResidence(h,i){
 if(i===h.home||!isles[i])return '已经在家'
 if(h.home>=0){
  if(ropeValue(h)<8000)return '红线还未成束'
  h.lanes[laneKey(i,h.home)]??=0
  h.former.push(h.home)
 }
 h.former=h.former.filter(n=>n!==i)
 h.home=i;h.gifts=0;h.miles=0
}
// A confirmed choice is a single save. Never leave the player with a half-paid move.
function commitHearth(edit){
 if(!settled()||!maySave||!flying)return '请先检查海图中的存档状态'
 const old=hearth,next=JSON.parse(JSON.stringify(old))
 const block=edit(next)
 if(block)return block
 connectPorts(next)
 hearth=next
 if(!saveSea()){hearth=old;return '保存没有成功，已保留原来的安排'}
 const a=coast.reef
 const changed=old.home===next.home?[a]:[a,namedHome(old),namedHome()]
 for(const land of new Set(changed))if(land?.mesh)rebuildLand(land,land.n)
 frozenImage=''
 return ''
}
function earnThread(meters){
 if(hearth.home<0||ropeValue()>=8000||!Number.isFinite(meters))return
 hearth.miles=min(8000,hearth.miles+max(0,meters))
 if(ropeValue()>=8000&&!mail&&!wonder&&!encounter&&t>lineEnd&&windHints.on)
  showLine('一束红线　·　落脚后可在营造中迁居',3.2)
}
function archiveLabel(data){
 if(!data?.hearth)return ''
 const h=data.hearth
 const name=h.home<0?'尚未系结':(data.names?.[h.home]||'家')+'〔'+(h.home+1)+'〕'
 const date=h.written?new Date(h.written).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):''
 return name+' · '+houseCount(h)+' 站 · 红线 '+Math.floor(ropeValue(h)/80)+'%'+(date?' · '+date:'')
}
