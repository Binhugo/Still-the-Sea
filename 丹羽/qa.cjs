// Run from the source directory. Playwright and local Chrome are required.
const {spawnSync}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path')
const out=path.resolve(__dirname,'测试记录','回归')
fs.mkdirSync(out,{recursive:true})
const plan=[['build'],['test'],['stress'],['mouse'],['locktest'],['banktest'],['flight'],['previewtest','chrome'],['archivetest'],['layouttest'],['qualitytest'],['recoverytest'],['coasttest','岛岸'],['packtest','行囊'],['encountertest','奇遇'],['wardrobetest','羽衣'],['placetest','营造'],['relaytest','传灯'],['logtest','航记'],['skiptest','掠海'],['touchtest','触摸'],['charttest','海图'],['reeftest','筑岛'],['soundtest'],['musictest'],['cycletest'],['longflight','长途'],['screencheck','界面'],['cadencetest'],['soartest'],['causewaytest'],['hoptest'],['seamtest'],['jumptest'],['groundtest'],['sweepstest'],['pitchtest'],['climatetest'],['wondertest'],['crafttest'],['habittest'],['storytest'],['clearancetest'],['plumetest'],['arctest']]
let failed=0
for(const [file,folder] of plan){
 const args=[file+'.cjs']
 if(folder)args.push(folder==='chrome'?folder:path.join(out,folder))
 const start=Date.now()
 const step=spawnSync(process.execPath,args,{cwd:__dirname,windowsHide:true,encoding:'utf8',timeout:150000})
 const log=(step.stdout||'')+(step.stderr||'')+(step.error||'')
 fs.writeFileSync(path.join(out,file+'.log'),log)
 if(step.status!==0){console.error('FAILED',file,log.slice(-780));failed++}
 else console.log('OK',file,Math.round((Date.now()-start)/100)/10+'s')
}
if(failed)process.exitCode=1
