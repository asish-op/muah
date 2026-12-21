import fs from 'node:fs';
fs.mkdirSync('public/vendor', {
  recursive: true
});
const file = 'node_modules/fabric/dist/index.min.js';
if (fs.existsSync(file)) fs.copyFileSync(file, 'public/vendor/fabric.js');else fs.rmSync('public/vendor/fabric.js', {
  force: true
});


import {createHash} from 'node:crypto'
import {modelURL,modelHash} from '../lib/model-source.mjs'
fs.cpSync('node_modules/@mediapipe/tasks-vision/wasm','public/vendor/vision',{recursive:true})
const model='public/vendor/face_landmarker.task'
const valid=bytes=>createHash('sha256').update(bytes).digest('hex')===modelHash
if (!fs.existsSync(model)||!valid(fs.readFileSync(model))){
  try{
    const res=await fetch(modelURL,{signal:AbortSignal.timeout(15000)})
    if(!res.ok)throw Error('HTTP '+res.status)
    const bytes=Buffer.from(await res.arrayBuffer())
    if(!valid(bytes))throw Error('Model verification failed')
    fs.writeFileSync(model,bytes)
  }catch(err){
    if(process.argv.includes('--require-model'))throw err
    console.warn('Face model unavailable at build time. The browser will try the model host, then basic eye tracking.')
  }
}

fs.writeFileSync('public/vendor/status.json',JSON.stringify({
  fabric: fs.existsSync(file),
  faceModel: fs.existsSync(model)&&valid(fs.readFileSync(model))
}))
