// The sea chart owns both the optional island names and permanent routes.
// All user-provided names go through textContent, never SVG/HTML markup.
const cleanName=s=>typeof s==='string'?Array.from(s.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,10).join(''):''
function readAtlas(v){
 const names={},links=[],seen=new Set()
 for(const [id,raw] of Object.entries(v.names||{})){
  if(!/^(0|[1-9]\d*)$/.test(id)||+id>=v.reefs.length)throw Error('Unknown shore')
  if(cleanName(raw))names[id]=cleanName(raw)
 }
 if(v.links!=null){
  if(!Array.isArray(v.links)||v.links.length>12000)throw Error('Routes')
  for(const r of v.links){
   if(!Array.isArray(r)||r.length!==4||!r.every(Number.isSafeInteger))throw Error('Flight record')
   const [a,b,lights,ms]=r,id=a+'-'+b
   if(a<0||a>=b||b>=v.reefs.length||lights<0||lights>5||ms<1||ms>1e12||seen.has(id))throw Error('Flight bounds')
   seen.add(id);links.push([a,b,lights,ms])
  }
 }
 return {names,links}
}
let routes=[]
function chartNames(){
 return Object.fromEntries(isles.flatMap((v,i)=>v.name?[[i,v.name]]:[]))
}
function routeKey(a,b){
 const i=isles.indexOf(a),j=isles.indexOf(b)
 return [min(i,j),max(i,j)]
}
function findRoute(a,b){
 const [i,j]=routeKey(a,b)
 return routes.find(v=>v[0]===i&&v[1]===j)
}
function linkedIslands(){
 return new Set(routes.flatMap(r=>r.slice(0,2)))
}
