// Optional pages. A remembered object stays even after a prop is packed away.
const leaves=[
 ['stone','白纹石','去码头的路上，她捡了一颗有白纹的石头。妈妈给她拍照的时候，她正把它藏进裙兜。','走两步，石头就轻轻敲一下膝盖。','<path fill="#718b95" d="m44 130 26-53 63-18 45 31 14 55-69 31-59-7Z"/><path fill="#b6ceca" d="m44 130 66-8 23-63-63 18Z"/><path fill="#384e61" d="m110 122 13 54 69-31-14-55Z"/><path d="m62 101 47 10 69-21-65 32Z" fill="#f6e2b4"/>'],
 ['shoe','左脚','甲板上刚洒过水。她脱了凉鞋，一脚一个小印，倒着走回妈妈身边。','等她牵妈妈来看，已经干到只剩左脚。','<path fill="#b79164" d="m55 148 48-85 59-25 26 36-57 98-39 18-37-24Z"/><path fill="#e6c395" d="m48 149 65-99 51-16 17 27-64 100-31 14Z"/><path d="m93 111 70-67-16 65-46-38 48 6-25-27" fill="none" stroke="#976247" stroke-width="7"/><path d="m111 156-3-53 27 14 42-5-29 16-37-4Z" fill="#a8432e"/>'],
 ['bow','绳结','码头的缆绳有她的胳膊那么粗。开船前，她看见岸上的人把绳子从铁桩上摘下来。','她在栏杆上打了个小小的结。这样，船就认得回来的路了。','<path fill="#9e7752" d="m91 38 40-8 24 156-36 8Z"/><path fill="#d7b789" d="m91 38 14-9 26 1-15 7 21 155-18 2Z"/><path d="M38 164Q148 68 150 86T85 121Q62 97 133 82Q163 79 153 109L92 137Q64 133 131 108Q155 102 195 86" fill="none" stroke="#e3c9a2" stroke-width="7"/>'],
 ['jade','缺角玉','船上的纪念品店里有一块缺了角的玉。对着太阳看，缺口里正好盛得下一小片海。','她在明信片背面描了下来，说这是今天去过的岛。','<path fill="#599d96" fill-rule="evenodd" d="m49 126 17-62 72-20 45 43-23 17 26 32-65 48Zm42-21 14 28 32-2 10-42-36-5Z"/><path fill="#bddacf" d="m49 126 42-21 20-21 27-40-72 20Z"/><path fill="#386f73" d="m160 104-13-15-10 42-16 53 65-48Z"/><path fill="none" stroke="#dbc28b" stroke-width="5" d="M78 40q66 46 60-27"/>'],
 ['branch','枝巢','她把餐巾纸撕成细条，在窗台上绕出一个窝。纸鸟太大，尾巴总是露在外头。','第二天早上，窝的旁边又多了一只。折痕歪歪的，像妈妈的字。','<path fill="#896953" d="m54 192 35-73-36-53 43 41 12-9 4-66 9 60 57-50-34 42 46 3-55 9-34 30-35 72Z"/><path fill="#c2c9bb" d="m71 129 18-34 27 5 6 44Z"/><path fill="#efdfbc" d="m114 136 6-29 26-10 20 17-16 32Z"/><path fill="#996339" d="m43 116 79 24 70-29-41 48-65-6Z"/>'],
 ['lamp','岸上一灯','船要离岸的时候，她一直数着窗外的灯。数到最后一盏，妈妈说，该睡了。','这回她从海上回来，那一盏还在。是她自己衔来的。','<path fill="#b68c60" d="m67 94 102-2-9 74-44 22-40-23Z"/><path fill="#ffdf96" d="m78 100 38 9 41-11-9 55-32 18-28-19Z"/><path fill="#ffeecd" d="m116 109 41-11-9 55-32 18Z"/><path fill="#77909b" d="m38 88 60-25 18-30 19 31 57 18-76 22Z"/><path fill="#365061" d="m38 88 78-55v71Z"/>']
]
function cleanLeaves(data){
 const memories={}
 for(const id of ['stone','shoe','bow','jade','branch','lamp'])memories[id]=data?.memories?.[id]===true
 // cleanBook also runs while the world is bootstrapping, before page art exists.
 const echoes={}
 for(const key of ['liner','ribbon','shoalFish','ticket','secondNest','oldThread'])echoes[key]=data?.echoes?.[key]===true
 return {memories,echoes,ending:['fly','stay'].includes(data?.ending)?data.ending:''}
}
function collectLeaves(){
 if(!isles.length)return
 const m=journal.memories
 const seen=Object.values(journal.found).filter(Boolean).length
 m.stone=true
 m.shoe||=journal.rests>0
 m.bow||=isles.some(a=>!!a.name)||Object.values(journal.records).some(Boolean)
 m.jade||=seen>=2||isles.some(a=>a.n>=50)
 m.branch||=shelf.edits.length>=15||isles.some(a=>['nest','plum','pier'].some(k=>hasPlace(a,k)))
 m.lamp||=(journal.deliveries>0||seen>0||!!routes.length)&&(journal.stamps.build||isles.some(a=>hasPlace(a,'lamp')||hasPlace(a,'tower')))
}
// These find their way into the log independently, even on a voyage with no land.
const scraps=[
 ['photo','舷窗里的相片','「妈妈，别把我的手拍进去。」','相片里，纸鸟悬在半空。仔细看，右边的翅膀底下还露着一点指尖。','<circle cx="115" cy="114" r="78" fill="#99bcc3" stroke="#536b7d" stroke-width="9"/><path fill="#e3e3cf" d="M44 89Q83 19 167 63L186 96Z"/><path fill="#344f69" d="M45 125H184V132H45ZM77 129H82V178H77ZM156 129H161V178H156Z"/><path d="M115 108L36 90 62 120 116 131 175 119 198 89Z" fill="#fff2d4"/><path d="M115 108L62 120 116 131 175 119Z" fill="#d1c5b1"/><path d="M101 101L115 111 130 101 115 144Z" fill="#31526a"/><path d="M115 128L97 165 115 145 131 166Z" fill="#c73f35"/>'],
 ['liner','第七扇窗','她和妈妈在码头上数过。从船尾往前，第三排，第七扇。','隔着那么远的海，别的窗子一盏盏暗下去。那扇窗又亮了一小会儿。','<path d="M23 126L207 115 177 154 48 154Z" fill="#42657c"/><path d="M35 125L61 79 170 79 192 115Z" fill="#e8e5d1"/><path fill="#7998a5" d="M43 108L182 104 185 111 39 115ZM50 96H175L178 101H48ZM60 84H171V89H56Z"/><path fill="#fcd479" d="M96 84H103V89H96Z"/><path d="M90 79L78 52H105L119 79Z" fill="#425a70"/><path d="M51 163L186 158 132 165 95 184 64 177 135 168Z" fill="#97bdc7"/>'],
 ['shoalFish','飞鱼','她在甲板上画了一条鱼。妈妈问，鱼怎么有翅膀？','她把纸对折，沿着鱼背压了一道。「你看，这样就有了。」','<path fill="#8fbbbe" d="M26 145L56 110 79 97 194 63 151 116 110 132 63 128 57 156Z"/><path fill="#426079" d="M72 119L194 63 151 116 110 132 63 128Z"/><path fill="#f4e3c2" d="M138 96L63 43 85 93Z"/><path fill="#cbd9d3" d="M138 96L85 93 52 71ZM134 110L66 181 111 163Z"/><path fill="#88acb3" d="M28 181L78 186 190 169 133 190Z"/>'],
 ['ribbon','红蝴蝶结','妈妈总把蝴蝶结别在她左边。照相前，她对着舷窗的倒影，扶正歪了的那一角。','起风了。精卫低下头，用喙理了理左翼上那一小片红。','<path fill="#bc342f" d="M110 111L32 65 53 158 117 122 187 157 201 65Z"/><path fill="#ed6841" d="M110 111L32 65 66 121ZM114 121L187 157 169 110Z"/><path d="M43 103L110 119 53 158ZM118 115L168 109 201 65Z" fill="#8c2931"/><path d="M100 107L124 99 133 125 109 133Z" fill="#efce92"/>'],
 ['ticket','儿童票','登船那天，妈妈把两张票叠在一起。她抽出短的那张。','「这一张我自己拿。回来的时候还要用的。」','<path fill="#dfbc87" d="m44 138 65-91 82 44-66 101Z"/><path fill="#fbebc8" d="m32 108 65-66 89 90-64 62Z"/><path stroke="#947752" stroke-dasharray="4 3" d="m53 90 87 86"/><path fill="#ac3831" d="m97 78 38 43-42-19 22 2Z"/><path d="m65 112 44 44" stroke="#638797" stroke-width="6"/>'],
 ['secondNest','多折的一个','「够了，妈妈。只有一只鸟。」','妈妈照着她的样子又折了一个。底没压平，放上桌就往一边歪。','<path fill="#dcc69d" d="m26 103 51 18 50-23-23 54-53-4Z"/><path fill="#fff2d5" d="m26 103 51 18-26 27 40-52 36 2-50 23Z"/><path fill="#b29472" d="m108 126 55-15 46 11-19 42-60 12Z"/><path fill="#ebdab3" d="m108 126 55 9 46-13-34 42-12-29-33 41Z"/><path fill="#e3b35e" d="M54 77h8V31h-8z"/>'],
 ['oldThread','左边','从前每次出门，妈妈都要叫她回来一下。','一只手扶住她的肩，另一只手把蝴蝶结捋平。好了，去吧。','<path fill="#9e7e70" d="m37 63 78 41 70-57-18 80-46-9 29 68-42-35-24 35 14-58-47 10Z"/><path fill="#d2b097" d="m37 63 50 27-36 48Zm78 41 70-57-35 57Z"/><path fill="#ffebbb" d="m101 96 24-3 4 22-25 4Z"/>']
]
function keepScrap(key){
 if(journal.echoes[key])return
 journal.echoes[key]=true
 markJournal()
}
const bookPaper=$('leaves')
bookPaper.setAttribute('aria-label','海上拾遗')
function hasAfterword(){
 return !!journal.ending||leaves.every(([key])=>journal.memories[key])
}
function showLeaves(visible){
 if(visible&&!$('chart').classList.contains('reading')){
  bookPaper.previousMeta=[$('logTotal').textContent,$('logSub').textContent]
 }else if(!visible&&bookPaper.previousMeta){
  const [n,tip]=bookPaper.previousMeta
  $('logTotal').textContent=n;$('logSub').textContent=tip;bookPaper.previousMeta=null
 }
 bookPaper.hidden=!visible
 $('chart').classList.toggle('reading',visible)
 $('leafSwitch').setAttribute('aria-pressed',visible)
 $('leafSwitch').textContent=visible?'合卷':'拾遗'
 if(visible){
  collectLeaves()
  $('logTotal').textContent=''
  $('logSub').textContent='海上拾遗'
  const latest=scraps.filter(([id])=>journal.echoes[id]).pop()
  leafPage(latest?.[0]||'photo')
 }
}
function leafPage(key){
 const list=$('leafList'),last=key==='after'
 const pages=[scraps[0],...leaves.filter(([id])=>journal.memories[id]),...scraps.filter(([id])=>journal.echoes[id])]
 if(hasAfterword())pages.push(['after','灯下','','',leaves[journal.ending==='stay'?5:0][4]])
 const note=pages.find(([id])=>id===key)
 if(!note)return
 list.replaceChildren()
 for(const [id,name] of pages){
  const btn=smallButton(name,()=>leafPage(id),list,'leafTab')
  btn.setAttribute('aria-pressed',key===id)
 }
 const [,title,one,two,icon]=note
 $('leafArt').innerHTML='<svg viewBox="0 0 230 230" aria-hidden="true"><circle cx="115" cy="115" r="105" fill="#708c9917" stroke="#cedad84d"/><path fill="none" stroke="#cedad830" d="M29 172h172M52 185h127M28 53h164"/>'+icon+'</svg>'
 $('leafTitle').textContent=title
 $('leafNo').textContent=last?'今夜':key==='photo'?'相册背面':journal.echoes[key]?'潮声里':'旧物'
 $('leafOne').textContent=one
 $('leafTwo').textContent=two
 $('lastChoice').hidden=!last
 if(!last)return
 const stay=journal.ending==='stay',fly=journal.ending==='fly'
 $('leafOne').textContent=stay?'她把最后一枚石子搁在灯下。夜风很大，巢里却很暖。':fly?'天没亮，她又飞出了小岛。潮水涨过昨日的石头，灯还亮着。':'灯下有一小块干燥的地方，恰好容得下一只鸟。'
 $('leafTwo').textContent=stay?'这一夜，她睡得很沉。':fly?'她朝那一点亮光飞过去。':'今夜，还要渡海吗？'
 $('endingFly').setAttribute('aria-pressed',fly);$('endingStay').setAttribute('aria-pressed',stay)
}
function chooseEnding(key){
 if(!hasAfterword()||!['fly','stay'].includes(key))return
 journal.ending=key;markJournal();leafPage('after')
}
$('leafSwitch').onclick=()=>showLeaves(bookPaper.hidden)
$('endingFly').onclick=()=>chooseEnding('fly')
$('endingStay').onclick=()=>chooseEnding('stay')
const homeFire=group(scene)
const emberMat=new T.MeshBasicMaterial({color:0xffda8a,transparent:true,depthWrite:false})
const motes=new T.InstancedMesh(new T.OctahedronGeometry(1),emberMat,28)
homeFire.add(motes);motes.frustumCulled=false
// A fold of red passes over the bird's shoulder, once on a quiet perch.
const bowEcho=group(scene)
for(const side of [-1,1]){
 const loop=group(bowEcho),s=side
 folded(loop,[[s<0?0xe74f33:0xc12826,[0,0,0],[s*.34,.15,-.08],[s*.23,-.01,.08]],
 [s<0?0xb51d22:0xfa6336,[0,0,0],[s*.23,-.01,.08],[s*.27,-.14,-.04]],
 [0xffd7a0,[0,.055,.03],[s*.055,0,.045],[0,-.055,.03]]],signalStock)
}
bowEcho.visible=false
let quietSince=null,perchSeen=false
function recallBow(){
 bowEcho.visible=smallFold.visible=false
 brushWing()
 if(!settled())perchSeen=false
 if(!flying||!settled()||!journal.eventsOn||stride.walking||stride.jump||perchSeen){
  quietSince=null;return
 }
 quietSince??=t
 const age=t-quietSince-5
 if(age<=0||t<lineEnd+.35||t<shellUntil+.22)return
 if(shoreStory(age))return
 if(age>=5.5){perchSeen=true;return}
 const side=-1.05+.23*sin(age*1.51),forward=.98+.4*cos(age)
 const x=pos.x+side*cos(yaw)-forward*sin(yaw),z=pos.z-side*sin(yaw)-forward*cos(yaw)
 const y=pos.y+1.45+.24*cos(age*1.7)+.18*age
 if(clearance(x,z)>y-.48)return
 bowEcho.position.set(x,y,z)
 bowEcho.rotation.set(.24*cos(age),yaw+.4*sin(age),.22*sin(age*1.7),'YXZ')
 bowEcho.scale.setScalar(ease01(age/.96)*ease01((5.5-age)/1.9))
 for(const [i,wing] of bowEcho.children.entries())wing.rotation.y=(i?1:-1)*(.4+.38*sin(age*4.2))
 bowEcho.visible=true
 if(age>1.22)keepScrap('ribbon')
}
function afterword(){
 recallBow()
 homeFire.visible=journal.ending==='stay'&&settled()&&flying
 if(!homeFire.visible)return
 homeFire.position.copy(pos)
 const o=dropTransform
 for(let i=0;i<28;i++){
  const a=t*.24+i*2.4,d=1.6+3.3*Math.abs(sin(i*12.62))
  o.position.set(d*sin(a),1+.8*sin(t*.66+i)+.42*cos(i),d*cos(a))
  o.scale.setScalar(.046*(.55+.5*sin(t*1.4+i)))
  o.updateMatrix()
  motes.setMatrixAt(i,o.matrix)
 }
 motes.instanceMatrix.needsUpdate=true
 emberMat.opacity=.45+.38*uniforms.air.value.x
}
