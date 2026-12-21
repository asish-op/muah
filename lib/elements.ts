// Original print decorations. Each has a square, transparent scalable view box.
type Decoration={name:string,group:string,url:string,size:number,y:number,ratio:number}
export const collections=['Journal','Party kit','Digital']
export const elements:Decoration[]=[]
const add=(group:number,name:string,body:string)=>{
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100"><defs><linearGradient id="foil" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="#5576b6"/><stop offset=".28" stop-color="#ffffff"/><stop offset=".49" stop-color="#9fabd1"/><stop offset=".5" stop-color="#3e355b"/><stop offset=".76" stop-color="#fff"/><stop offset="1" stop-color="#6d7589"/></linearGradient></defs><g stroke="#332338" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>'
  elements.push({name,group:collections[group],url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),size:28,y:.69,ratio:1})
}
const pink='#fd7bb3',gold='#ffe36c',silver='url(#foil)',blue='#90ceff',white='#fffbed',red='#ec3957'
const path=(d:string,f='none',s='#332338',w=2.4)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const box=(x:number,y:number,w:number,h:number,f:string,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>'
const circle=(x:number,y:number,r:number,f:string)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
const word=(s:string,x:number,y:number,size:number,f='#302238')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="'+size+'" fill="'+f+'" stroke="none">'+s+'</text>'
const repeat=(n:number,item:(i:number)=>string)=>Array.from({length:n},(_,i)=>item(i)).join('')
const turn=(angle:number,s:string)=>'<g transform="rotate('+angle+' 50 50)">'+s+'</g>'
const heart=(x:number,y:number,k:number,f:string)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+path('M0 30C-57 -6 -22 -44 0 -18C22 -44 57 -6 0 30Z',f)+'</g>'
add(0,'Sticky note',turn(-9,path('M12 15H88V66L66 88H12Z',gold)+path('M66 88V66H88','#ffb457')+box(35,9,30,12,'#ffdbee')+word('xo',47,60,31)))
add(0,'Washi tape',turn(-17,path('M6 35L14 40L7 46L12 53L6 63L90 65L94 59L88 52L94 43L89 35Z','#ffc4d9')+repeat(6,i=>path('M'+(18+i*12)+' 38v23','none','#e872a2',5))))
add(0,'Paper clip',turn(25,path('M32 66V24C32 0 69 0 69 24V73C69 100 23 100 23 73V31M42 31V70C42 81 57 81 57 70V28','none','#403148',7)+path('M32 66V24C32 0 69 0 69 24V73C69 100 23 100 23 73V31M42 31V70C42 81 57 81 57 70V28','none','#d2dbed',4)))
add(0,'Photo corners',path('M7 40V7H40ZM93 60V93H60Z',silver)+path('M60 7H93V40ZM7 60V93H40Z',pink))
add(0,'Pressed tulip',path('M49 48Q43 66 55 94M52 85Q23 84 14 57Q40 60 52 85M53 80Q53 52 83 46Q80 77 53 80','#a0c376')+path('M25 11L39 24L51 5L62 24L77 10Q80 51 50 51Q23 51 25 11',pink))
add(0,'Coffee cup',path('M72 43C105 27 100 75 70 70','none','#5d382b',8)+path('M10 38H80L72 77Q48 95 18 77Z',white)+path('M31 30Q20 20 31 9M48 29Q39 20 49 5M62 30Q54 20 64 12','none','#89665f',4)+heart(45,60,.43,red))
add(0,'Sealed with love',circle(50,50,41,'#c3224b')+circle(50,50,32,'#f1526d')+heart(50,50,.66,'#ffadbd'))
add(0,'Hand drawn arrow',path('M8 83Q85 66 43 41Q15 32 28 59Q45 97 88 13M55 22L90 10L87 45','none','#ef4978',6))
add(1,'Heart balloons',path('M31 41Q56 65 45 94M70 55Q49 60 45 94')+heart(34,30,.83,pink)+heart(69,42,.76,red)+path('M42 83L24 74L29 88L45 84L61 87L64 72Z',gold))
add(1,'Birthday slice',path('M7 46L72 27Q96 36 92 50L89 84L7 79Z',gold)+path('M7 50L92 52L92 65Q81 81 76 64Q59 80 57 64Q37 78 36 62Q20 78 7 62Z',pink)+box(51,19,9,25,blue)+path('M55 19Q44 13 56 3Q67 12 55 19','#ff944e'))
add(1,'Disco dice',turn(-15,box(10,11,80,78,pink,14)+repeat(5,i=>circle([29,70,50,29,70][i],[30,30,50,70,70][i],7,white))))
add(1,'Prize ribbon',path('M29 58L19 96L39 84L48 96L53 57L68 95L75 83L91 87L70 50',pink)+circle(50,38,33,gold)+circle(50,38,24,'#fff2bd')+word('01',50,47,24))
add(1,'Dance floor',repeat(16,i=>box(10+(i%4)*20,10+Math.floor(i/4)*20,20,20,[pink,gold,'#a2eed0','#c9a9f6',blue][i%5],0))+heart(50,50,.9,white))
add(1,'VIP wristband',turn(-19,box(5,32,90,36,'#b3f68f',8)+path('M24 32V68M76 32V68')+word('VIP',50,57,22)))
add(1,'Bunting',path('M5 21Q50 47 95 21')+repeat(4,i=>{const x=6+i*22,y=i===0||i===3?24:33;return path('M'+x+' '+y+'l20 2 -12 38Z',[pink,blue,gold,red][i])}))
add(1,'Spark shower',repeat(12,i=>turn(i*30,path('M50 7V'+(i%2?25:17),'none',[red,blue,pink][i%3],5)))+path('M50 19L56 41L79 45L59 55L65 78L50 64L33 78L41 56L19 46L43 40Z',gold))
add(2,'Chat pop',path('M10 19H90V72H54L31 90V72H10Z',white)+repeat(3,i=>circle(29+i*21,46,6,pink)))
add(2,'MP3 player',turn(9,box(24,7,52,86,silver,9)+box(29,14,42,29,blue)+circle(50,66,18,white)+circle(50,66,6,silver)+word('PLAY',50,33,11)))
add(2,'Mix tape',turn(-6,box(6,23,88,55,'#514a67',6)+box(11,29,78,32,pink)+box(20,37,60,15,white,7)+circle(30,45,7,silver)+circle(70,45,7,silver)+path('M20 78L26 66H74L80 78Z',silver)))
add(2,'Loading bar',box(7,32,86,30,white,4)+repeat(6,i=>box(13+i*10,38,7,18,pink,1))+word('LOADING...',50,81,13))
add(2,'Pixel cursor',path('M13 7H26V18H38V29H50V39H62V50H74V62H55V74H66V86H46V75H35V63H26V74H13Z',white,'#271d37',5))
add(2,'Orbit',circle(50,50,31,silver)+turn(-25,'<ellipse cx="50" cy="50" rx="47" ry="14" fill="none" stroke="#ec60a4" stroke-width="5"/>')+circle(72,12,7,gold))
add(2,'Removable disk',box(12,9,76,81,blue,6)+box(26,10,48,32,silver)+box(54,14,12,22,'#4a4967')+box(23,52,54,38,white)+heart(50,71,.46,pink))
add(2,'On air',box(4,25,92,50,'#292537',9)+box(10,31,80,38,red,4)+word('ON AIR',50,56,18,white))
