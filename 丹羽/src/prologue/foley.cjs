// node src/prologue/foley.cjs [V7 project directory] [ffmpeg executable]
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const game = path.resolve(__dirname, '../..')
const film = path.resolve(process.argv[2] || path.join(game, '../../海未平-序章/V7'))
const bins = path.join(game, '测试记录/音频工具/imageio_ffmpeg/binaries')
const local = fs.existsSync(bins) && fs.readdirSync(bins).find(p => /^ffmpeg.*\.exe$/.test(p))
const ff = process.argv[3] || process.env.FFMPEG || (local && path.join(bins, local)) || 'ffmpeg'
const work = path.join(game, '测试记录/序章音效')
const tmp = path.join(work, 'foley-v7.cjs')
const wav = path.join(work, 'foley.wav')
const source = fs.readFileSync(path.join(film, 'src/mix.cjs'), 'utf8')
if (source.match(/^score\(/gm)?.length !== 2) throw Error('Expected two V7 score cues')
fs.mkdirSync(work, {recursive:true})
// Drop the music decoder and both cues. Preserve openAir, timing and random sequence.
const silent = source.replace(/const music=spawnSync[\s\S]*?(?=const openAir=)/, '').replace(/^score\(.*\)$/gm, '')
fs.writeFileSync(tmp, silent)
const options = {windowsHide:true, stdio:'inherit'}
execFileSync(process.execPath, [tmp, path.join(game, 'src/tide.mp3'), ff, wav], options)
if (fs.statSync(wav).size !== 44 + 66*48000*4) throw Error('Unexpected V7 duration')
execFileSync(ff, ['-v','error','-y','-i',wav,'-map_metadata','-1','-c:a','libmp3lame',
  '-b:a','128k','-ar','48000','-ac','2',path.join(__dirname, 'foley.mp3')], options)
