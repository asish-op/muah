import {gifData} from './gif-encoder'

self.onmessage=(e:MessageEvent<ImageData[]>)=>{
  const blob=gifData(e.data,10)
  self.postMessage(blob)
}
