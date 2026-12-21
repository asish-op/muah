import type {Frame, Layout, Sheet} from './model'

export type Cell={x:number,y:number,w:number,h:number,idx:number}
type Preset={
  key:string, title:string, color:string, pad:number, gap:number, radius:number,
  columns:number, aspect:number, footer:number, min:number, max:number, surface:string
}
function design(key:string,title:string,color:string,pad:number,gap:number,radius:number,
                columns:number,aspect:number,footer:number,min=1,max=8,surface='Custom'):Preset{
  return {key,title,color,pad,gap,radius,columns,aspect,footer,min,max,surface}
}

// The count always refers to source photos, never the number of visible cells.
export const templates=[
  design('cream','Cream grid','#fff8ee',6,2.5,0,2,.82,.135,2),
  design('ticket','Admit one','#faaf7f',5,3,2,2,1.07,.205,1,8),
  design('black','Classic noir','#100e13',5,3,1,1,1.65,.078),
  design('love','With love','#f6bfd2',11,6,0,1,1.32,.18),
  design('film','Film roll','#231e20',8,4,1,1,1.48,.07),
  design('feature','Front page','#fcf2df',4,2,0,3,.9,.092,3),
  design('press','Cover story','#fff6ee',3,1.4,0,2,1,.086,3),
  design('pass','Photo ID','#dceeff',4,2,4,2,.79,.038,1,4),
  design('arch','Sunroom','#ffe7cb',6,5,0,2,.72,.124),
  design('pixel','1UP club','#291943',6,4,0,1,1.23,.147),
  design('lucky','Lucky 777','#cbb9e2',4,2,0,1,1.52,.21),
  design('frost','First snow','#e1f0ff',7,4,6,2,1,.142),
  design('post','Air mail','#fff6e0',7,5,0,2,1.22,.12),
  design('tape','Side A','#ede6d7',6,3,2,2,1.27,.245),
  design('cafe','Café date','#471f18',5,3,8,2,.92,.12,2),
  design('chrome','Superstar','#ffdaec',5,3,9,2,.93,.15,1,8,'Holographic'),
  design('oval','Cameo','#33263c',6,4,0,2,.82,.112),
  design('mint','Mint stamp','#c4f0db',8,7,0,1,1.19,.145),
  design('zine','Hot press','#ed3855',3,1.5,1,3,.84,.105,3),
  design('diary','Dear diary','#fffef9',7,7,1,1,1.24,.22,1,8,'Gingham'),
  design('wide','Panorama','#15131b',3,1.4,0,4,.72,.061,2),
  design('instant','Instant','#fffdf6',6,4,0,1,1,.22,1,3),
  design('duet','Double take','#fb86a6',4,3,0,2,1.36,.12,2,6),
  design('kisses','Kiss & tell','#fddce7',6,4,4,2,1,.13,1,8,'Lipstick kisses'),
  design('booth','Photo booth','#faf9f2',3,1.6,0,1,1.7,.085),
  design('cinema','Matinée','#19181b',4,1.4,0,1,2.12,.103),
  design('school','Notebook','#fffdf5',7,4,1,2,1.14,.16,2),
  design('starcut','Starlet','#ebcef7',7,4,0,2,1,.126),
  design('coast','Riviera','#225cb0',7,4,0,2,.86,.142),
  design('club','After hours','#062b27',4,2.2,0,3,.86,.11,3),
]
export const newDesigns=new Set(['ticket','feature','arch','pixel','tape','cafe','mint','zine','cinema','school','starcut','coast'])
export function available(count:number){
  return templates.filter(t=>count>=t.min&&count<=t.max)
}
export function applyTemplate(doc:Sheet,t?:Preset):Partial<Sheet>{
  const originalFrame=doc.layout.template?(doc.originalFrame??doc.frame):doc.frame
  const layout={...doc.layout,template:t?.key}
  if(!t)return {layout,frame:originalFrame,originalFrame:undefined}
  return {layout,originalFrame,frame:{...originalFrame,bg:'',name:t.surface,color:t.color,
    pad:t.pad,gap:t.gap,radius:t.radius,watermark:doc.frame.watermark}}
}

export function templateBoxes(l:Layout,f:Frame,w:number){
  const t=available(l.count).find(t=>t.key===l.template)
  if(!t)return
  const n=l.count, key=t.key
  const pad=w*Math.max(f.pad,key==='film'?7:key==='love'?4:0)/100
  const gap=w*f.gap/100, inner=w-2*pad
  const foot=w*t.footer
  const cells:Cell[]=[]
  let y=pad+(key==='press'?.155:key==='pass'?.116:key==='lucky'?.075:key==='feature'?.165:key==='pixel'?.092:key==='zine'?.136:key==='coast'?.079:0)*w
  if(key==='feature'){
    cells.push({x:pad,y,w:inner,h:inner*.76,idx:0})
    y+=inner*.76
  }else if(key==='zine'){
    const wide=(inner-gap)*.62,high=inner*.78
    cells.push({x:pad,y,w:inner-wide-gap,h:high,idx:0})
    cells.push({x:w-pad-wide,y,w:wide,h:high,idx:1})
    y+=high
  }else if(key==='pass'){
    // The first portrait is the cover. Additional shots fill the right side.
    const first=inner*.391, height=first/.79, right=inner-first-gap
    cells.push({x:pad,y,w:first,h:height,idx:0})
    const g=Math.min(gap,right*.1), pw=(right-g*(n-2))/Math.max(1,n-1)
    for(let i=1;i<n;i++)cells.push({x:pad+first+gap+(i-1)*(pw+g),y,w:pw,h:height*.52,idx:i})
    y+=height
  }else if(key==='press'){
    const side=(inner-gap)*.345, height=inner*.86
    cells.push({x:pad,y,w:inner-side-gap,h:height,idx:0})
    for(let i=0;i<2;i++)cells.push({x:w-pad-side,y:y+i*(height+gap)/2,w:side,h:(height-gap)/2,idx:i+1})
    y+=height
  }
  const start=cells.length, count=n-start
  if(count){
    const double=key==='duet'
    const cols=double?2:Math.min(t.columns,count),rows=double?count:Math.ceil(count/cols)
    const ph=(inner-(cols-1)*gap)/cols/t.aspect
    if(start)y+=gap
    let index=start
    for(let r=0;r<rows;r++){
      if(r)y+=gap
      // Balance partial rows to fill the print without adding empty slots.
      const m=double?2:Math.ceil((n-index)/(rows-r))
      const pw=(inner-gap*(m-1))/m
      const height=Math.min(ph*1.32,pw/t.aspect)
      for(let k=0;k<m;k++){
        cells.push({x:pad+k*(pw+gap),y,w:pw,h:height,idx:double?r:index++})
      }
      y+=height
    }
  }
  return {cells,h:Math.ceil(y+pad+foot),foot}
}
