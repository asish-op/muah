import type {Photo} from './model'

export type Timing=NonNullable<Photo['timing']>
export const fps=15
export const seconds=(frames:number)=>Number((frames/fps).toFixed(2))
const bound=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,Math.round(n)))

// Intervals are half-open. Hold the first and last selected frames outside
// their active time. A frozen slot always uses its still photo instead.
export function timing(p:Photo,patch:Partial<Timing>={}){
  const length=p.live?.length||45,min=Math.min(length,3)
  const current={start:0,end:length,delay:0,...p.timing,...patch}
  const limit=patch.end===undefined?Math.min(length,current.end):length
  const start=bound(current.start,0,Math.max(0,limit-min))
  const end=bound(current.end,start+min,length)
  return {start,end,delay:bound(current.delay,0,length-(end-start))}
}
export function sourceFrame(p:Photo,tick:number){
  const {start,end,delay}=timing(p)
  return bound(tick-delay+start,start,end-1)
}
