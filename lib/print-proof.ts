// Geometry in millimetres. Keep a common scale for preview, paper and PDF.
export const papers={
  '4 × 6 in':[101.6,152.4],
  '5 × 7 in':[127,177.8],
  '6 × 8 in':[152.4,203.2],
  'A4':[210,297],
  'US Letter':[215.9,279.4]
} as const
export type ProofSettings={paper:keyof typeof papers,landscape:boolean,marks:boolean,bleed:number,width:number}

export function paperLayout(ratio:number,options:ProofSettings){
  const [a,b]=papers[options.paper]
  const [width,height]=options.landscape?[b,a]:[a,b]
  const bleed=Math.min(5,Math.max(0,options.bleed))
  const inset=bleed+(options.marks?10:5)
  const max=Math.min(width-2*inset,(height-2*inset)*ratio)
  const w=options.width>0?Math.min(options.width,max):max,h=w/ratio
  const x=(width-w)/2,y=(height-h)/2
  return {width,height,bleed,x,y,w,h,max,marks:options.marks}
}
type Page=ReturnType<typeof paperLayout>
export function paintProof(c:HTMLCanvasElement,im:HTMLImageElement,page:Page){
  const {width,height,x,y,w,h,bleed,marks}=page
  c.width=Math.round(width*300/25.4);c.height=Math.round(height*300/25.4)
  const a=c.getContext('2d')!
  a.scale(c.width/width,c.height/height)
  a.fillStyle='#fff';a.fillRect(0,0,width,height)
  a.imageSmoothingQuality='high'
  if(bleed>0){
    // Extend edge pixels beyond the cut, including corners. Nothing inside
    // the trim box is enlarged or cropped to create the bleed.
    const sw=im.naturalWidth,sh=im.naturalHeight
    const xs=[[0,1,x-bleed,bleed],[0,sw,x,w],[sw-1,1,x+w,bleed]]
    const ys=[[0,1,y-bleed,bleed],[0,sh,y,h],[sh-1,1,y+h,bleed]]
    for(const [sx,dw,dx,pw] of xs)for(const [sy,dh,dy,ph] of ys){
      if(dw===sw&&dh===sh)continue
      a.drawImage(im,sx,sy,dw,dh,dx-.04,dy-.04,pw+.08,ph+.08)
    }
  }
  a.drawImage(im,x,y,w,h)
  if(marks){
    a.strokeStyle='#111';a.lineWidth=.17;a.beginPath()
    for(const dx of [-1,1])for(const dy of [-1,1]){
      const left=x+(dx===1?w:0),top=y+(dy===1?h:0)
      a.moveTo(left+dx*(bleed+1),top);a.lineTo(left+dx*(bleed+5),top)
      a.moveTo(left,top+dy*(bleed+1));a.lineTo(left,top+dy*(bleed+5))
    }
    a.stroke()
  }
}

// One raster proof with a true-size PDF page, a TrimBox and a BleedBox.
// The stock sizes and all offsets use the same physical measurements.
export async function proofPDF(canvas:HTMLCanvasElement,page:Page){
  const jpg=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Could not prepare PDF.')),'image/jpeg',.98))
  const pt=(mm:number)=>(mm*72/25.4).toFixed(4)
  const {width,height,x,y,bleed}=page
  const box=(inset:number)=>[x-inset,y-inset,width-x+inset,height-y+inset].map(pt).join(' ')
  const size=pt(width)+' '+pt(height)
  const commands='q\n'+pt(width)+' 0 0 '+pt(height)+' 0 0 cm\n/Print Do\nQ\n'
  const chunks:BlobPart[]=[],offsets:number[]=[]
  let total=0
  const add=(part:string|Blob)=>{chunks.push(part);total+=typeof part==='string'?part.length:part.size}
  const object=(body:string,payload?:Blob|string)=>{
    offsets.push(total)
    add(offsets.length+' 0 obj\n<< '+body+' >>\n')
    if(payload){add('stream\n');add(payload);add('\nendstream\n')}
    add('endobj\n')
  }
  add('%PDF-1.7\n')
  object('/Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >>')
  object('/Type /Pages /Kids [3 0 R] /Count 1')
  object('/Type /Page /Parent 2 0 R /MediaBox [0 0 '+size+'] /TrimBox ['+box(0)+'] /BleedBox ['+box(bleed)+'] /Resources << /XObject << /Print 4 0 R >> >> /Contents 5 0 R')
  object('/Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.size,jpg)
  object('/Length '+commands.length,commands)
  const start=total
  add('xref\n0 6\n0000000000 65535 f \n')
  for(const offset of offsets)add(String(offset).padStart(10,'0')+' 00000 n \n')
  add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
  return new Blob(chunks,{type:'application/pdf'})
}
