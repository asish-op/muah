import type {FaceLandmarker} from '@mediapipe/tasks-vision'
import {type Pose,fromMesh,orderFaces} from './face-fit'
import {eyePairs} from './eye-pairs'
import {modelHash,modelURL} from './model-source.mjs'

type TrackerKind='mesh'|'basic'|'loading'
export type FaceStatus={kind:TrackerKind,count:number}
let model:Promise<Uint8Array>|undefined
async function checked(url:string){
  const response=await fetch(url,{signal:AbortSignal.timeout(12000),credentials:'omit',referrerPolicy:'no-referrer'})
  if(!response.ok)throw Error('No face model')
  const buf=await response.arrayBuffer()
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),v=>v.toString(16).padStart(2,'0')).join('')
  if(hash!==modelHash)throw Error('Invalid face model')
  return new Uint8Array(buf)
}
async function loadModel(){
  const local=await fetch('/vendor/status.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>null)
  if(local?.faceModel)return checked('/vendor/face_landmarker.task')
  return checked(modelURL)
}
async function openMesh(video:boolean){
  const [{FilesetResolver,FaceLandmarker},bytes]=await Promise.all([
    import('@mediapipe/tasks-vision'),
    model??=loadModel()
  ])
  const engine=await FilesetResolver.forVisionTasks('/vendor/vision')
  return FaceLandmarker.createFromOptions(engine,{
    baseOptions:{modelAssetBuffer:bytes.slice(),delegate:'CPU'},
    runningMode:video?'VIDEO':'IMAGE',
    numFaces:4,minFaceDetectionConfidence:.5,minFacePresenceConfidence:.5,minTrackingConfidence:.55,
    outputFaceBlendshapes:false,outputFacialTransformationMatrixes:false
  })
}

// Always detect on a clean frame before drawing props. Positions never leave this session.
export class FaceTracker{
  private mesh?:FaceLandmarker
  private stopped=false
  private kind:TrackerKind='loading'
  private work=document.createElement('canvas')
  private prev:Pose[]=[]
  private last=0
  private seen=0
  private loading:Promise<void>
  private reported=''
  constructor(private video=true,private report?:(s:FaceStatus)=>void){
    this.loading=openMesh(video).then(detector=>{
      if(this.stopped){detector.close();return}
      this.mesh=detector
      this.kind='mesh'
      this.prev=[]
      this.last=0
    }).catch(()=>{this.kind='basic'})
  }
  dispose(){
    this.stopped=true
    this.mesh?.close()
    this.mesh=undefined
    this.prev=[]
  }
  async photo(src:HTMLCanvasElement){
    await this.loading
    if(this.stopped)return []
    this.prev=[]
    return this.detect(src,performance.now())
  }
  detect(src:HTMLCanvasElement,now:number){
    if(this.stopped)return []
    if(this.video&&now-this.last<(this.mesh?55:96))return this.prev
    this.last=now
    const w=src.width,h=src.height,ratio=w/h,c=this.work
    const scale=Math.min(1,(this.mesh?(this.video?512:820):240)/Math.max(w,h))
    if(c.width!==Math.round(w*scale)||c.height!==Math.round(h*scale)){
      c.width=Math.round(w*scale);c.height=Math.round(h*scale)
      this.prev=[]
    }
    const ctx=c.getContext('2d',{willReadFrequently:true})!
    ctx.drawImage(src,0,0,c.width,c.height)
    let faces:Pose[]=[]
    if(this.mesh)try{
      const result=this.video?this.mesh.detectForVideo(c,now):this.mesh.detect(c)
      faces=result.faceLandmarks.filter(p=>p.length>454).map(p=>fromMesh(p,ratio))
    }catch{
      this.mesh.close()
      this.mesh=undefined
      this.kind='basic'
      this.prev=[]
      this.last=0
      return []
    }
    if(!this.mesh)faces=eyePairs(c,this.prev[0])
    if(faces.length){
      this.prev=orderFaces(faces,this.prev,ratio)
      this.seen=now
    }else if(!this.video||now-this.seen>300)this.prev=[]
    const id=this.kind+this.prev.length
    if(id!==this.reported){
      this.reported=id
      this.report?.({count:this.prev.length,kind:this.kind})
    }
    return this.prev
  }
}
