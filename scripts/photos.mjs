import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync as run} from 'node:child_process'
for(const [id,v] of Object.entries(JSON.parse(fs.readFileSync("data/heritage.json")).photography)){
 if(fs.existsSync(v.path)||!v.license?.startsWith('CC BY-SA'))continue
 const name=decodeURIComponent(v.source).split('File:')[1].replaceAll(' ','_')
 const hash=createHash('md5').update(name).digest('hex')
 const url='https://upload.wikimedia.org/wikipedia/commons/'+hash[0]+'/'+hash.slice(0,2)+'/'+encodeURIComponent(name)
 console.log('PHOTO',id,url)
 try{
 run('curl',['-fsSL','--max-time','40','--retry','1','-A','ZhuhaiGuide/4.3 (https://xxgalt.github.io/zhuhai-invest/)','-o','/tmp/img',url])
 run('convert',['/tmp/img','-auto-orient','-resize','1600x1600>','-quality','89',v.path])
 }catch(e){console.log('Missing',id,e.message)}
}