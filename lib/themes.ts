import type {Cell} from './templates'
import {newDesigns} from './templates'
type Ctx=CanvasRenderingContext2D

// Artwork is drawn in a 1000-unit print coordinate system at every resolution.
export function themeMark(c:Ctx,key:string,cells:Cell[],center:number){
  if(!newDesigns.has(key))return false
  const scale=c.canvas.width/1000
  const mid=center/scale,top=cells[0].y/scale,h=c.canvas.height/scale
  const ink='#321d24',bone='#fff7e7'
  c.save()
  c.scale(scale,scale)
  function type(text:string,x:number,y:number,px:number,color:string,font='bold',family='Georgia',width=915){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
    c.font=font+' '+px+'px '+family
    c.fillText(text,x,y,width)
  }
  function rect(x:number,y:number,w:number,h:number,color:string,r=0){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function dot(x:number,y:number,r:number,color:string){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function line(x:number,y:number,X:number,Y:number,w:number,color:string){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
  }
  if(key==='ticket'){
    c.setLineDash([15,10]);line(0,mid-81,1000,mid-81,4,ink);c.setLineDash([])
    for(const x of [0,1000])dot(x,mid-81,24,bone)
    type('ADMIT ONE',320,mid-3,90,ink,'900','Impact, sans-serif',515)
    type('P H O T O   C L U B    •    N° 00'+cells.length,320,mid+62,21,ink,'bold','monospace',530)
    for(let i=0;i<36;i++)rect(644+i*8,mid-39,[3,7,1,5,2,6,2][i%7],79,ink)
    type('0  2  1  4  9  8',790,mid+63,20,ink,'bold','monospace')
  }else if(key==='feature'){
    type('Sunday Edition',500,top-87,139,ink,'italic bold')
    line(42,top-24,958,top-24,6,ink)
    line(42,top-14,958,top-14,2,ink)
    type('W E E K E N D    •    S P E C I A L   I S S U E',500,mid,28,ink,'bold','monospace')
  }else if(key==='arch'){
    type('summer house',500,mid,98,'#aa4a26','italic')
    for(const x of [102,898]){
      dot(x,mid,23,'#ea8126')
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        line(x+Math.cos(a)*30,mid+Math.sin(a)*30,x+Math.cos(a)*43,mid+Math.sin(a)*43,5,'#ea8126')
      }
    }
  }else if(key==='pixel'){
    const heart=['0110110','1111111','1111111','0111110','0011100','0001000']
    for(const x of [63,147,231])heart.forEach((row,i)=>[...row].forEach((p,k)=>{
      if(p==='1')rect(x+k*10,top-93+i*10,10,10,i===1&&k===1?'white':'#ff4d8c')
    }))
    type('HI-SCORE  000'+cells.length,715,top-65,43,'#7dfbff','bold','monospace',450)
    type('★  1UP  ★',507,mid+6,121,'#e6328d','bold','monospace')
    type('★  1UP  ★',500,mid,121,'#ffec87','bold','monospace')
  }else if(key==='tape'){
    rect(56,mid-107,888,214,'#252432',30)
    for(let j=0;j<3;j++)rect(59,mid-60+j*40,882,40,['#dc4b52','#ff9869','#ffe397'][j])
    rect(177,mid-87,646,174,'#171821',92)
    for(const x of [278,722]){
      dot(x,mid,67,'#cccaba');dot(x,mid,39,ink)
      for(let i=0;i<8;i++)dot(x+Math.cos(i*Math.PI/4)*37,mid+Math.sin(i*Math.PI/4)*37,8,'#cccaba')
    }
    type('SIDE  A',500,mid-15,48,bone,'bold','monospace')
    type('STEREO   •   90',500,mid+32,21,'#f69770','bold','monospace')
  }else if(key==='cafe'){
    type('café de nuit',500,mid,92,'#ffdda3','italic bold')
    for(const x of [139,861])type('♡',x,mid,64,'#fdafba','bold','Arial')
  }else if(key==='mint'){
    type('Love post',462,mid,109,'#265644','italic bold')
    c.save();c.translate(831,mid);c.rotate(-.26)
    c.lineWidth=4;c.strokeStyle='#366451'
    for(const r of [58,71]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
    type('AIR',0,0,46,'#366451','bold','monospace');c.restore()
  }else if(key==='zine'){
    type('HOT PRESS',502,top-68,149,ink,'900','Impact,sans-serif',927)
    type('HOT PRESS',496,top-74,149,'#fff8dd','900','Impact,sans-serif',927)
    type('THE   CAMERA   LOVES   YOU',500,mid,42,bone,'bold','monospace')
  }else if(key==='cinema'){
    type('★   ★   ★   ★   ★',500,mid-14,43,'#efcc7e')
    type('F E A T U R E   P R E S E N T A T I O N',500,mid+28,19,bone,'bold','monospace')
  }else if(key==='school'){
    for(let y=28;y<h;y+=62)dot(28,y,11,'#c3afae')
    for(let y=mid-46;y<h;y+=45)line(54,y,968,y,2,'#94bce7')
    line(69,mid-78,69,h,2,'#eb8b9e')
    type('notes to self',460,mid,86,'#37599d','italic','Georgia',673)
    type('♡',835,mid-2,99,'#da4252','bold','Arial')
  }else if(key==='starcut'){
    type('Starlet',502,mid+5,116,'#a451b7','italic bold')
    type('Starlet',497,mid,116,'#fff','italic bold')
    for(const x of [187,813])type('✦',x,mid,76,'#fff')
  }else if(key==='coast'){
    for(let x=0;x<1000;x+=80){rect(x,0,40,50,bone);rect(x,h-31,40,31,bone)}
    type('C Ô T E    D ’ A Z U R',500,top-50,32,bone,'bold','Georgia')
    type('Riviera',500,mid-6,113,'#fff4ae','italic bold')
    line(133,mid,274,mid,5,bone);line(726,mid,867,mid,5,bone)
  }
  c.restore()
  return true
}
