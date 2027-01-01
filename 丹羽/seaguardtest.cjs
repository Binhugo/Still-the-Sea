const {run}=require('./crossingtest.cjs')
run(async({p,assert,width,open})=>{
 const outcome=await p.evaluate(()=>{
  journal.eventsOn=false
  const land=(x,n)=>impact(V(x,0,-30),null,n)
  land(-38,1)
  land(0,8)
  land(48,8)
  land(96,8)
  land(154,1)
  routes=[[1,2,1,1590],[2,3,2,2000]]
  hearth.life[2]={stage:2,mem:1,away:true}
  hearth.home=3;hearth.former=[2]
  hearth.lanes={'1/2':4,'2/3':7}
  hearth.stations[1]={anchor:[.38,.17,1],turn:1,style:1,add:3}
  hearth.keeps=['geese'];hearth.displays[2]='geese'
  journal.bonds.gull=true;journal.stay={id:3,kind:'gull',age:0}
  isles[2].name='归舟';isles[2].visited=true
  saveSea()
  const locked=stoneGuard(ocean.marks[1])
  const empty=moveProposal(ocean.marks[0],V(154,0,-30))
  if(!empty)throw Error('merge failed')
  const a=readVoyage(empty.raw)
  const c=JSON.parse(voyageText())
  const future={...c,version:voyageFormat+1}
  const v4={...c,version:3,shoals:[[1,7,-22,3]]}
  delete v4.ocean
  const older=readVoyage(JSON.stringify(v4))
  const mass=readVoyage(JSON.stringify({...v4,shoals:[[1,7,-22,9]]}))
  const large=JSON.parse(voyageText())
  large.reefs[1][2]=24001
  large.shoals=Array.from({length:21000},(_,i)=>[1,10000+i*2.41,-88000+Math.sin(i)*3,1])
  large.ocean.marks=large.ocean.marks.filter(m=>m[0]!==1)
  const old=JSON.stringify(large)
  const valid=!!readVoyage(old)
  const limit=JSON.stringify({...large,pad:'x'.repeat(2000010-old.length)})
  return {locked,to:a.last,id:a.hearth.home,former:a.hearth.former,lanes:a.hearth.lanes,links:a.links,
   posts:Object.keys(a.hearth.stations),keeps:a.hearth.displays,friend:a.book.stay?.id,
   named:a.names,visits:a.visits,marks:a.ocean.marks.map(m=>m[0]),life:a.hearth.life[1],
   old:older.ocean.marks[0],invalid:!mass&&valid&&!readVoyage(limit)&&!readVoyage(old.slice(0,-13))&&!readVoyage(JSON.stringify(future)),bytes:old.length}
 })
 console.log(width,outcome)
 assert.match(outcome.locked,/驿站/)
 assert.equal(outcome.id,2)
 assert.deepEqual(outcome.former,[1])
 assert.deepEqual(outcome.posts,['0'])
 assert.deepEqual(outcome.keeps,{1:'geese'})
 assert.deepEqual(outcome.links,[[0,1,1,1590],[1,2,2,2000]])
 assert.deepEqual(outcome.lanes,{'0/1':4,'1/2':7})
 assert.equal(outcome.friend,2)
 assert.deepEqual(outcome.named,{1:'归舟'})
 assert.deepEqual(outcome.visits,[1])
 assert.equal(outcome.life.stage,2)
 assert.deepEqual(outcome.old,[1,7,-22,3,1,2])
 assert.equal(outcome.invalid,true)
 const unknown=await p.evaluate(()=>{
  maySave=false
  const bad=JSON.stringify({version:voyageFormat+1,reefs:[]})
  localStorage.setItem(saveKey,bad);return bad
 })
 await open()
 const permitted=await p.evaluate(()=>{impact(V(-29,0,-49));saveSea();return [maySave,localStorage.getItem(saveKey)]})
 assert.deepEqual(permitted,[false,unknown])
 console.log('future slot untouched')
}).catch(e=>{console.error(e);process.exitCode=1})
