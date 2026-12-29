// Optional pages. A remembered object stays even after a prop is packed away.
const leaves=[
 ['stone','口中石','让第一枚石子落水。','她曾在山脚挑过一颗石头。滚圆，带一道白纹，放在掌心正合适。','如今要衔起它，须把头偏一偏。','<path fill="#718b95" d="m44 130 26-53 63-18 45 31 14 55-69 31-59-7Z"/><path fill="#b6ceca" d="m44 130 66-8 23-63-63 18Z"/><path fill="#384e61" d="m110 122 13 54 69-31-14-55Z"/><path d="m62 101 47 10 69-21-65 32Z" fill="#f6e2b4"/>'],
 ['shoe','小履','登上陆地，歇满三秒。','水退下去，一只草履搁在礁上。脚尖朝西，鞋带上结着盐。','鸟把两只脚都踩进去，空出好大一截。','<path fill="#b79164" d="m55 148 48-85 59-25 26 36-57 98-39 18-37-24Z"/><path fill="#e6c395" d="m48 149 65-99 51-16 17 27-64 100-31 14Z"/><path d="m93 111 70-67-16 65-46-38 48 6-25-27" fill="none" stroke="#976247" stroke-width="7"/><path d="m111 156-3-53 27 14 42-5-29 16-37-4Z" fill="#a8432e"/>'],
 ['bow','系舟绳','给一座岛题名，或遇见一次奇遇。','岸边木桩上的绳结，是父亲教她打的。她嫌难看，偷偷添了两圈。','那天一早，岸上只剩一个结。','<path fill="#9e7752" d="m91 38 40-8 24 156-36 8Z"/><path fill="#d7b789" d="m91 38 14-9 26 1-15 7 21 155-18 2Z"/><path d="M38 164Q148 68 150 86T85 121Q62 97 133 82Q163 79 153 109L92 137Q64 133 131 108Q155 102 195 86" fill="none" stroke="#e3c9a2" stroke-width="7"/>'],
 ['jade','缺角玉','筑起五十石的岛，或找到两种远海见闻。','她叫女娃。玉上的「女」字，是父亲用小刀刻的。再往下，刀锋断在一个横画里。','她还记得自己笑他手笨。','<path fill="#599d96" fill-rule="evenodd" d="m49 126 17-62 72-20 45 43-23 17 26 32-65 48Zm42-21 14 28 32-2 10-42-36-5Z"/><path fill="#bddacf" d="m49 126 42-21 20-21 27-40-72 20Z"/><path fill="#386f73" d="m160 104-13-15-10 42-16 53 65-48Z"/><path fill="none" stroke="#dbc28b" stroke-width="5" d="M78 40q66 46 60-27"/>'],
 ['branch','西山枝','安放枝巢、白梅或听潮亭，或筑出十五段堤岸。','西山的枝子很轻。往日她把它们一根一根投进海里。','这一回，风把一根枝子挂在树杈上。过了几日，上面多了两枚卵。','<path fill="#896953" d="m54 192 35-73-36-53 43 41 12-9 4-66 9 60 57-50-34 42 46 3-55 9-34 30-35 72Z"/><path fill="#c2c9bb" d="m71 129 18-34 27 5 6 44Z"/><path fill="#efdfbc" d="m114 136 6-29 26-10 20 17-16 32Z"/><path fill="#996339" d="m43 116 79 24 70-29-41 48-65-6Z"/>'],
 ['lamp','岸上一灯','安放岸灯或引潮塔，再传灯一次或找到一处远海见闻。','黄昏，风从东边吹来。海那边有一盏小灯在晃，像是有人提灯沿岸慢慢地走。','不久，她认出了那一小段岸。是她自己衔来的。','<path fill="#b68c60" d="m67 94 102-2-9 74-44 22-40-23Z"/><path fill="#ffdf96" d="m78 100 38 9 41-11-9 55-32 18-28-19Z"/><path fill="#ffeecd" d="m116 109 41-11-9 55-32 18Z"/><path fill="#77909b" d="m38 88 60-25 18-30 19 31 57 18-76 22Z"/><path fill="#365061" d="m38 88 78-55v71Z"/>']
]
function cleanLeaves(data){
 const memories={}
 for(const id of ['stone','shoe','bow','jade','branch','lamp'])memories[id]=data?.memories?.[id]===true
 return {memories,ending:['fly','stay'].includes(data?.ending)?data.ending:''}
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
const bookPaper=$('leaves'),glyphs='一二三四五六'
let openedLeaf=0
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
  const amount=leaves.filter(([id])=>journal.memories[id]).length
  $('logTotal').textContent=amount+' / 6';$('logSub').textContent=amount===6?'旧物齐了，可以翻到尾声':'旧物 · 轻点未拾的页签查看线索'
  openedLeaf=max(0,leaves.reduce((v,[key],i)=>journal.memories[key]?i:v,0))
  leafPage(openedLeaf)
 }
}
function leafPage(i){
 openedLeaf=i
 const list=$('leafList'),m=journal.memories
 const full=leaves.every(([id])=>m[id])
 list.replaceChildren()
 for(const [j,[key,title]] of leaves.entries()){
  const btn=smallButton(glyphs[j]+'　'+(m[key]?title:'未拾'),()=>leafPage(j),list,'leafTab')
  btn.setAttribute('aria-pressed',i===j)
 }
 const end=smallButton('尾声',()=>leafPage(6),list,'leafTab')
 end.setAttribute('aria-pressed',i===6)
 const page=i===6
 const [id,title,hint,first,last,icon]=leaves[page?(journal.ending==='stay'?5:0):i]
 const seen=!!m[id]
 const art=page&&full?icon:!page&&seen?icon:'<path fill="none" stroke="#86a4b1" stroke-width="3" stroke-dasharray="7 9" d="M44 127 Q135 155 181 84 M64 124 L122 104 179 34 135 122 94 144"/>'
 $('leafArt').innerHTML='<svg viewBox="0 0 230 230" aria-hidden="true"><circle cx="115" cy="115" r="105" fill="#708c9917" stroke="#cedad84d"/><path fill="none" stroke="#cedad830" d="M29 172h172M52 185h127M28 53h164"/>'+art+'</svg>'
 $('leafTitle').textContent=page?'海未平':seen?title:'未拾之物'
 $('leafNo').textContent='女娃小记　·　'+(page?'尾声':'第'+glyphs[i]+'页')
 $('leafOne').textContent=seen?first:'海上仍有旧物。'
 $('leafTwo').textContent=seen?last:hint
 $('lastChoice').hidden=!page||!full
 if(!page)return
 if(!full){
  $('leafOne').textContent='六件旧物，已拾得'+leaves.filter(([a])=>m[a]).length+'件。'
  $('leafTwo').textContent='翻到未拾的一页，看看它落在何处。'
  return
 }
 const stay=journal.ending==='stay',fly=journal.ending==='fly'
 $('leafOne').textContent=stay?'她把最后一枚石子搁在灯下。夜风很大，巢里的两枚卵还是温的。':fly?'天没亮，她又飞出了西山。潮水涨过昨日的石头，灯还亮着。':'灯下有一小块干燥的地方，恰好容得下一只鸟。'
 $('leafTwo').textContent=stay?'这一夜，她睡得很沉。':fly?'她朝那一点亮光飞过去。':'今夜，还要渡海吗？'
 $('endingFly').setAttribute('aria-pressed',fly);$('endingStay').setAttribute('aria-pressed',stay)
}
function chooseEnding(key){
 if(!leaves.every(([id])=>journal.memories[id])||!['fly','stay'].includes(key))return
 journal.ending=key;markJournal();leafPage(6)
}
$('leafSwitch').onclick=()=>showLeaves(bookPaper.hidden)
$('endingFly').onclick=()=>chooseEnding('fly')
$('endingStay').onclick=()=>chooseEnding('stay')
const homeFire=group(scene)
const emberMat=new T.MeshBasicMaterial({color:0xffda8a,transparent:true,depthWrite:false})
const motes=new T.InstancedMesh(new T.OctahedronGeometry(1),emberMat,28)
homeFire.add(motes);motes.frustumCulled=false
function afterword(){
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
