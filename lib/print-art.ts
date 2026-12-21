import {themeMark} from './themes'
import type {Cell} from './templates'
import type {Frame} from './model'

type Ctx=CanvasRenderingContext2D
export function cellPath(c:Ctx,key:string|undefined,b:Cell,radius:number){
  const {x,y,w,h}=b
  c.beginPath()
  if(key==='arch'){
    c.moveTo(x,y+h);c.lineTo(x,y+w*.5)
    c.arc(x+w*.5,y+w*.5,w*.5,Math.PI,Math.PI*2)
    c.lineTo(x+w,y+h);c.closePath()
  }else if(key==='starcut'){
    for(let i=0;i<10;i++){
      const t=(i*.2-.5)*Math.PI,r=i%2?.345:.505
      c.lineTo(x+w*(.5+r*Math.cos(t)),y+h*(.54+r*Math.sin(t)))
    }
    c.closePath()
  }else if(key==='mint'){
    const m=16,n=12
    c.moveTo(x,y)
    for(let i=0;i<m;i++)c.quadraticCurveTo(x+w*(i+.5)/m,y+.031*w,x+w*(i+1)/m,y)
    for(let i=0;i<n;i++)c.quadraticCurveTo(x+w-.031*w,y+h*(i+.5)/n,x+w,y+h*(i+1)/n)
    for(let i=m;i>0;i--)c.quadraticCurveTo(x+w*(i-.5)/m,y+h-.031*w,x+w*(i-1)/m,y+h)
    for(let i=n;i>0;i--)c.quadraticCurveTo(x+.031*w,y+h*(i-.5)/n,x,y+h*(i-1)/n)
    c.closePath()
  }else if(key==='love'){
    c.save()
    c.translate(x,y);c.scale(w,h)
    c.moveTo(.5,.995)
    c.bezierCurveTo(.44,.89,0,.65,0,.29)
    c.bezierCurveTo(0,-.02,.318,-.103,.5,.169)
    c.bezierCurveTo(.682,-.103,1,-.02,1,.29)
    c.bezierCurveTo(1,.65,.56,.89,.5,.995)
    c.closePath()
    c.restore()
  }else if(key==='oval'){
    c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2)
  }else c.roundRect(x,y,w,h,radius*.01*Math.min(w,h))
}
function star(c:Ctx,x:number,y:number,r:number,color:string){
  c.save()
  c.translate(x,y)
  c.beginPath();c.moveTo(0,-r)
  for(let i=0;i<4;i++){c.quadraticCurveTo(.09*r,-.08*r,r,0);c.rotate(Math.PI/2)}
  c.fillStyle=color;c.fill();c.restore()
}
export function decorate(c:Ctx,key:string,f:Frame,cells:Cell[],foot:number,assets:Map<string,HTMLImageElement>){
  const {width:w,height:h}=c.canvas
  const pink='#ed96b5',cream='#fff8de',ink='#201d25'
  const bottom=Math.max(...cells.map(b=>b.y+b.h))
  const cy=bottom+(h-bottom)*.5
  const label=(s:string,x:number,y:number,size:number,color:string,font='bold Georgia',limit=.9)=>{
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
    c.font=font.replace(' ', ' '+w*size+'px ')
    c.fillText(s,x,y,limit*w)
  }
  const mono='bold monospace',script='italic Georgia,serif'
  c.save()
  for(const b of cells){
    const {x,y,w:a,h:d,idx}=b
    c.save()
    cellPath(c,key,b,f.radius)
    c.lineWidth=w*.0025
    if(['arch','starcut','mint','pixel','school','cafe','coast','zine','feature','ticket','tape','cinema'].includes(key)){
      c.lineWidth=a*(key==='mint'?.039:key==='starcut'?.027:key==='coast'?.019:key==='school'?.024:.006)
      c.strokeStyle=key==='pixel'?'#75fbea':['arch','feature','ticket','tape'].includes(key)?'#542632':key==='cafe'?'#ffdc99':key==='cinema'?'#000':'#fff'
      c.stroke()
      if(key==='starcut'){
        star(c,x+a*.088,y+d*.18,a*.082,'#fff')
        star(c,x+a*.89,y+d*.82,a*.105,'#a051c4')
      }
      if(key==='pixel'){
        c.fillStyle='#231535';c.fillRect(x+.023*a,y+.024*a,.155*a,.078*a)
        label('P'+(idx+1),x+.101*a,y+.069*a,a/w*.049,'#ffdb80',mono)
      }
      if(key==='school'){
        c.translate(x+a*.19,y+.01*a);c.rotate(-.23)
        c.fillStyle=idx%2?'#b7df8ede':'#ffb6cae0';c.fillRect(-.2*a,-.052*a,.4*a,.104*a)
      }
    }else if(key==='love'||key==='oval'){
      c.strokeStyle=key==='love'?'#e0a2b6':'#ffe5a6';c.lineWidth=.035*a;c.stroke()
      c.strokeStyle=key==='love'?'#fffdf6':'#5b3c39';c.lineWidth=.028*a;c.stroke()
      c.setLineDash([.0001*a,.034*a]);c.lineCap='round'
      c.lineWidth=.032*a;c.strokeStyle=key==='love'?'#eed7cb':'#fad791';c.stroke()
      c.lineWidth=.022*a;c.strokeStyle='#fffff4';c.stroke()
      star(c,x+.05*a,y+.76*d,a*.056,'#fff')
      star(c,x+.94*a,y+.07*d,a*.037,'#fff')
    }else if(key==='post'){
      c.strokeStyle='#efdfc3';c.lineWidth=.062*a;c.stroke()
      c.setLineDash([a*.0001,a*.046]);c.lineCap='round'
      c.strokeStyle='#fff';c.lineWidth=.074*a;c.stroke()
      c.setLineDash([]);c.strokeStyle='#754335';c.lineWidth=.004*a;c.stroke()
    }else if(key==='diary'){
      c.lineWidth=.041*a;c.strokeStyle='#fff';c.stroke()
      c.translate(x+.5*a,y);c.rotate(idx%2?-.07:.08)
      c.fillStyle='#ffe0bcca';c.fillRect(-.16*a,-.038*a,.32*a,.076*a)
    }else if(key==='film'){
      c.strokeStyle='#0a0909';c.stroke()
      label(String(idx+1).padStart(2,'0')+'  ▶',.041*w,y+d*.49,.021,'#ffc156',mono,.065)
    }else if(key==='chrome'){
      c.strokeStyle='#fff';c.lineWidth=.01*a;c.stroke()
      const s=a*.2
      c.drawImage(assets.get('/star.webp')!,x+(idx%2?0:a)-s*.5,y+d-s*.55,s,s)
    }else if(key==='frost'){
      c.lineWidth=.027*a;c.strokeStyle='white';c.stroke()
      for(const [px,py] of [[x,y],[x+a,y+d]]){
        c.save();c.translate(px,py);c.lineWidth=.006*a;c.strokeStyle='#7aaddb'
        for(let j=0;j<6;j++){
          c.beginPath();c.moveTo(0,0);c.lineTo(0,.076*a)
          c.moveTo(-.023*a,.059*a);c.lineTo(0,.039*a);c.lineTo(.023*a,.059*a)
          c.stroke();c.rotate(Math.PI/3)
        }
        c.restore()
      }
    }else if(['cream','lucky','pass','instant','booth'].includes(key)){
      c.strokeStyle=key==='instant'?'#ccc6b4':ink;c.stroke()
    }
    c.restore()
  }
  if(key==='film'){
    c.fillStyle='#f9e6cf'
    for(let y=w*.02;y<h-w*.035;y+=w*.059)for(const x of [w*.016,w*.951]){
      if(cells.some(b=>Math.abs(y+w*.015-b.y-b.h*.49)<.048*w))continue
      c.beginPath();c.roundRect(x,y,w*.033,w*.032,w*.006);c.fill()
    }
  }
  if(key==='pass'){
    const b=cells[0],start=b.x+b.w+w*f.gap/100,area=w-b.x-start
    const center=start+area/2
    label('PHOTO CLUB',w*.328,b.y-.061*w,.075,'#18406e','900 Arial',.43)
    label('MEMBER PASS',w*.772,b.y-.06*w,.032,'#18406e',mono,.255)
    if(cells.length===1){
      label('★  VIP  ★',center,b.y+.19*b.h,.059,'#20558a',mono,area*.88/w)
      label('ALL ACCESS',center,b.y+.41*b.h,.044,'#20558a',mono,area*.88/w)
    }
    label('NO.  00'+cells.length+'  /  FOREVER',center,b.y+b.h*.68,.032,'#154576',mono,area*.9/w)
    c.fillStyle='#163352'
    for(let j=0;j<79;j+=2)c.fillRect(start+area*(.06+.011*j),b.y+b.h*.81,area*(j%3?.006:.014),b.h*.18)
  }
  if(key==='press')label('THE  EDIT',w/2,cells[0].y-.073*w,.175,ink,'bold Georgia',.92)
  if(key==='lucky')label('★    GOOD FORTUNE    ★',w/2,cells[0].y-.05*w,.046,ink,mono)
  if(key==='post'){
    const t=w*.014
    for(let i=0;i<w;i+=t*2){
      c.fillStyle=Math.round(i/(t*2))%2?'#c9404b':'#245989'
      c.fillRect(i,0,t,t);c.fillRect(i,h-t,t,t)
    }
  }
  if(themeMark(c,key,cells,cy)){c.restore();return}
  if(key==='duet'){
    c.strokeStyle='#772945';c.lineWidth=w*.002;c.setLineDash([.014*w,.01*w])
    c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke()
    if(f.watermark)for(const x of [.25,.75])label('muah.cam',w*x,cy,.064,cream,script)
  }else if(key==='cream'||key==='love'||key==='chrome'||key==='kisses'){
    const phrase=key==='love'?'with love':key==='chrome'?'Superstar':key==='kisses'?'xoxo':f.watermark?'muah.cam':''
    const size=(key==='cream'?.113:.135)*w
    c.font='italic bold '+size+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle'
    c.lineJoin='round';c.lineWidth=.016*w;c.strokeStyle=key==='chrome'?'#603e81':key==='love'?pink:'#fff'
    c.strokeText(phrase,w/2,cy,.76*w)
    c.fillStyle=key==='cream'?'#e99dbd':key==='kisses'?'#ac114a':'white';c.fillText(phrase,w/2,cy,.76*w)
    if(phrase){star(c,w*.13,cy,.042*w,'#fff');star(c,w*.87,cy,.042*w,'#fff')}
  }else if(key==='lucky'){
    label('777',w/2,cy-.02*w,.17,'#423452',script)
    label('MAKE  A  WISH',w/2,cy+.071*w,.023,'#423452',mono)
  }else if(key==='pass'){
    if(f.watermark)label('M U A H  •  C A M',w/2,cy,.02,'#18406e',mono)
  }else if(key==='press'){
    label('VOLUME  01     /     '+cells.length+'  FRAMES     /     PHOTO JOURNAL',w/2,cy,.027,ink,mono)
  }else if(key==='club'||key==='wide'||key==='film'||key==='post'){
    const text={club:'★   AFTER HOURS   ★',wide:'C I N E M A S C O P E',film:'35 MM    ◆    COLOR 400',post:'P A R   A V I O N'}[key]!
    label(text,w*.5,cy,Math.min(.046,foot/w*.45),key==='film'?'#ffc156':key==='post'?'#245989':cream,mono)
  }else if(key==='frost'||key==='diary'||key==='oval'){
    label(key==='frost'?'First snow':key==='diary'?'Dear diary...':'Mon amour',w/2,cy,.094,key==='frost'?'#44719b':key==='diary'?'#c2466b':cream,script)
  }else if(f.watermark){
    label('muah.cam',w/2,cy,key==='instant'?.113:.067,key==='black'?'white':ink,script)
  }
  c.restore()
}
