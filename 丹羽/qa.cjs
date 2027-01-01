// Run from the source directory. Playwright and local Chrome are required.
const {spawnSync}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path')
const edition=fs.readFileSync('src/page.html','utf8').match(/application-version" content="([^"]+)"/)[1]
const label='v'+edition.split('-')[0].replaceAll('.','')
const out=path.resolve(__dirname,'测试记录',label,'回归')
fs.mkdirSync(out,{recursive:true})
const plan=[['build'],['test'],['stress'],['mouse'],['locktest'],['banktest'],['flight'],['previewtest','chrome'],['archivetest'],['layouttest'],['qualitytest'],['recoverytest'],['coasttest','岛岸'],['packtest','行囊'],['encountertest','奇遇'],['wardrobetest','羽衣'],['placetest','营造'],['relaytest','传灯'],['logtest','航记'],['skiptest','掠海'],['touchtest','触摸'],['charttest','海图'],['reeftest','筑岛'],['soundtest'],['musictest'],['cycletest'],['longflight','长途'],['screencheck','界面'],['cadencetest'],['soartest'],['causewaytest'],['hoptest'],['seamtest'],['jumptest'],['groundtest'],['sweepstest'],['pitchtest'],['climatetest'],['wondertest'],['crafttest'],['habittest'],['storytest'],['clearancetest'],['plumetest'],['arctest']]
// The published TapTap artifact is built separately with private constants.
const coastSuites=['tidetest','walkshoretest','movestonetest','emptyseatest','crosswindtest','seaguardtest','crossingtest']
const currentSuites=['inlettest','historytest','bendtest','confluencetest','baytraveltest']
const deepSuites=['ridgewindtest','geesetest','deepwatertest','whaleroutetest','homecurrenttest','tidepooltest','voyageupgrade','oldwindtest']
const devices=['speedhudtest','actionstest','hometest','returntest','windtest','mobileviewtest','mobilemaptest','fieldtest','friendtest','buildshoretest','stickrolltest','stonechargetest','echotest','cloudtest','joysticktest','tapinputtest','prologuetest']
const sightings=['gullflighttest','kingflighttest','riseexampletest','windwordtest']
const suites={wind:sightings.map(x=>[x,'sea']),base:plan,far:deepSuites.map(x=>[x,'sea']),inlets:currentSuites.map(x=>[x,'sea']),sea:coastSuites.map(x=>[x,'sea']),devices:devices.map(x=>[x,'device']),history:[['compatibility','device']]}
const names=process.argv.slice(2)
const requested=names.length?names:['base']
const selected=requested.flatMap(n=>suites[n]||Object.values(suites).flat().filter(v=>v[0]===n))
if(!selected.length)throw Error('Choose wind, base, sea, inlets, far, devices, history or a test name')
const report={}
let failed=0
for(const [file,folder] of selected){
 const args=[file+'.cjs']
 if(folder==='sea')args.push(process.env.SEA_BROWSER||'msedge',label)
 else if(folder==='device')args.push(process.env.SEA_BROWSER||'msedge')
 else if(folder)args.push(folder==='chrome'?folder:path.join(out,folder))
 const start=Date.now()
 const step=spawnSync(process.execPath,args,{cwd:__dirname,windowsHide:true,encoding:'utf8',timeout:file==='compatibility'?1100000:250000})
 const log=(step.stdout||'')+(step.stderr||'')+(step.error||'')
 fs.writeFileSync(path.join(out,file+'.log'),log)
 report[file]={ok:step.status===0,ms:Date.now()-start}
 fs.writeFileSync(path.join(out,requested.join('-')+'.json'),JSON.stringify({edition,report},null,2))
 if(step.status!==0){console.error('FAILED',file,log.slice(-780));failed++}
 else console.log('OK',file,Math.round((Date.now()-start)/100)/10+'s')
}
if(failed)process.exitCode=1
