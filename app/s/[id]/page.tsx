import type {Metadata} from 'next'
import Shared from './Shared'
export const metadata:Metadata={title:'A moment for you · muah.cam',robots:{index:false,follow:false,nocache:true}}
export default async function Page({params}:{params:Promise<{id:string}>}){
  return <Shared id={(await params).id}/>
}
