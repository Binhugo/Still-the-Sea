// Replay against a built file, using disposable, offline profiles only.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const file=f=>require('node:url').pathToFileURL(path.resolve(f)).href
const out=path.resolve('测试记录',process.argv[3]||'coast', 'crossing')
fs.mkdirSync(out,{recursive:true})
async function run(test,views=[[1240,720,false],[844,390,true]]){
 const b=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  for(const [width,height,touch] of views){
   const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,offline:true})
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(String(e.stack).slice(0,430))})
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
   p.setDefaultTimeout(15000)
   p.setDefaultNavigationTimeout(35000)
   await p.addInitScript(()=>{
    const raf=requestAnimationFrame
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
   })
   const open=async()=>{await p.goto(file(touch?process.env.SEA_H5_PATH||(process.env.SEA_PREVIEW?'.taptap/web-preview/index.html':'.taptap/h5/index.html'):process.env.SEA_PC_PATH||'../海未平.html'));await setup()}
   async function setup(){
    await p.evaluate(()=>{
     Math.random=seeded(4205)
     manual=true;play()
     window.realRender=r.render.bind(r);r.render=()=>{}
     window.advance=(n,dt=.04)=>{for(let i=0;i<n;i++)frame(last+dt*1000)}
     window.showSea=()=>{updateCamera(.02);realRender(scene,cam)}
     advance(1)
    })
   }
   const snap=async tag=>{
    await p.evaluate(()=>showSea())
    await p.waitForTimeout(110)
    await p.screenshot({path:path.join(out,tag+'-'+width+'.jpg'),quality:92})
   }
   await open()
   await test({p,width,height,touch,open,snap,assert,out,setup})
   assert.deepEqual(errors,[])
   await p.close()
  }
 }finally{await b.close()}
}
module.exports={run}
if(require.main===module)run(async({p,width,snap})=>{
 await snap('start')
 const report=await p.evaluate(()=>{
  const stats=[]
  function collect(name){
   const times=[]
   for(let i=0;i<180;i++){
    const a=performance.now();advance(1,1/60);times.push(performance.now()-a)
   }
   realRender(scene,cam)
   times.sort((a,b)=>a-b)
   stats.push({name,p95UpdateMs:times[170],maxUpdateMs:times.at(-1),draw:r.info.render.calls,triangles:r.info.render.triangles,geometries:r.info.memory.geometries})
  }
  collect('open')
  impact(V(pos.x,0,pos.z-90),null,1000)
  collect('1000')
  return stats
 })
 console.log(width,report)
 fs.writeFileSync(path.join(out,'update-'+width+'.json'),JSON.stringify(report))
 await snap('island')
}).catch(e=>{console.error(e);process.exitCode=1})
