// The bridge of each pair of glasses sits on the same center point.
// All artwork has a transparent viewport so the live camera shows through.
type Prop={name:string,group:string,url:string,size:number,y:number,ratio:number}
export const props:Prop[]=[]
const pink='url(#pink)',silver='url(#silver)',gold='url(#gold)',night='url(#night)'
const defs='<defs>'+Object.entries({
  silver:['#535168','#fff','#aaaec1','#333240','#fff','#8d8c9b'],
  pink:['#ffdeef','#ff8bc8','#ef146e','#990f57','#ff90c7'],
  gold:['#ffe391','#fff9d4','#df8917','#ffea5d','#a65d08'],
  night:['#8f759c','#301e40','#0f1019','#52425e'],
  glass:['#ffffffe0','#ffffff15','#a7c3ff45','#ffe4f477'],
  sunset:['#ffcd67','#fa3c94','#8233c6','#68d0f2'],
  blue:['#d0fbff','#52e5ff','#6849fd','#de98ff']
}).map(([k,v])=>'<linearGradient id="'+k+'" x1="0" x2=".2" y1="0" y2="1">'+v.map((c,i)=>'<stop offset="'+i/(v.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('')+'</defs>'
function add(group:string,name:string,body:string,h=140,size=37,y=.44){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="720" height="'+h*2+'" viewBox="0 0 360 '+h+'">'+defs+'<g stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>'
  props.push({group,name,url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),size,y,ratio:360/h})
}
const path=(d:string,fill='none',stroke='none',sw=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
const dot=(x:number,y:number,r:number,fill:string,stroke='none',sw=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
const twin=(art:string)=>art+'<g transform="translate(360) scale(-1 1)">'+art+'</g>'
const glint=(x:number,y:number,r:number,fill='white')=>'<g transform="translate('+x+' '+y+') scale('+r/20+')">'+path('M0 -20Q2 -2 16 0Q2 2 0 20Q-2 2 -16 0Q-2 -2 0 -20',fill)+'</g>'
const heart='M91 126C71 108 14 77 20 42C26 3 68 4 91 34C113 4 156 3 162 42C168 77 111 108 91 126Z'
const star='M91 8L112 48L161 51L126 83L135 128L91 106L47 128L56 83L21 51L70 48Z'
const shapes={
  heart,star,
  round:'M151 70A59 59 0 1 1 33 70A59 59 0 1 1 151 70',
  cat:'M12 22Q75 23 149 48Q167 54 158 82Q146 121 80 109Q34 97 12 22Z',
  narrow:'M23 65Q27 34 94 38Q161 40 161 68Q155 98 85 99Q17 96 23 65Z',
  box:'M24 37Q28 27 52 27L135 27Q163 27 161 50L152 94Q150 111 131 112H54Q29 112 28 94Z',
  aviator:'M23 51Q23 25 66 23L128 24Q168 26 157 70C153 108 70 148 42 104Q20 81 23 51Z',
  pixel:'M18 38H162V82H148V97H135V109H55V96H39V81H29V65H18Z'
}
function specs(name:string,k:keyof typeof shapes,rim:string,shade:string,sw=9,extra=''){
  const outline=shapes[k]
  const bridge=k==='aviator'?'M132 32H228M151 62Q180 42 209 62':'M141 63Q180 40 219 63'
  const frame=twin(path(outline,shade,'#22162f',sw+2)+path(outline,'none',rim,sw))
  const gleam=k==='pixel'?'':twin(path(k==='star'?'M75 66L86 50M84 73L96 55':'M48 66L60 51M57 72L74 51','none','#ffffffaa',4))
  add('Eyewear',name,path(bridge,'none','#26192f',sw+3)+path(bridge,'none',rim,sw)+frame+gleam+extra)
}
specs('Cherry hearts','heart',pink,'#ff287843',11,glint(48,22,18))
specs('Wire eyeglasses','round',silver,'url(#glass)',5)
specs('Midnight cat eye','cat','#141119',night,12,glint(27,25,15))
specs('Candy stars','star',pink,'#ff4d9a73',11)
specs('Black eyeglasses','box','#16131f','url(#glass)',11)
specs('Lemon retro','narrow',gold,'#ffcb2a91')
specs('Frosted cats','cat','#fff8f0','url(#blue)',12)
specs('Sky aviators','aviator',silver,'url(#blue)',5)
specs('Sunset hearts','heart',gold,'url(#sunset)',8)
specs('Rose wire','round',gold,'#ff42874f',5)
specs('After dark','narrow',silver,night,6)
specs('Superstar','star',silver,night,9,glint(300,49,19))
specs('Poolside','box','#fcfcff','url(#sunset)',13)
specs('Pixel shades','pixel','#101019','#15151b',5,twin(path('M46 49h13v13H46ZM59 62h13v13H59ZM72 75h13v13H72ZM72 49h13v13H72ZM85 62h13v13H85Z','white')))
specs('Disco shutters','box',pink,'#4d114238',10,twin(path('M33 49H153M36 67H151M39 86H148','none',pink,8)))
specs('Butterfly lilac','cat','#d197ff','#a65fee68',10,twin(glint(34,40,17)+glint(52,33,7)))
add('Eyewear','Chrome visor',path('M12 32Q180 6 348 32L327 94Q307 130 219 102L180 76L143 102Q55 130 33 94Z','url(#blue)',silver,13)+path('M42 43L144 32M51 56L90 52','none','#ffffffcc',6))
const head=(name:string,art:string,h=180,size=40)=>add('Headwear',name,art,h,size,.20)
const ear=path('M15 151Q4 61 30 16L128 101Z','#21192c','#0c0812',6)+path('M33 122L38 44L99 100Z',pink)
head('Kitty ears',twin(ear)+path('M22 156Q180 31 338 156','none','#21192c',13))
head('Bunny ears',twin(path('M104 261C13 149 80 -85 139 61Q180 183 148 257Z','#fff7f9','#633a55',6)+path('M115 245Q61 31 111 54Q151 105 132 249Z',pink))+path('M63 268Q180 215 297 268','none','#fff8fa',15),290)
head('Devil horns',twin(path('M10 8Q16 115 125 99L80 161Q9 137 10 8Z',pink,'#9e113c',5)+path('M21 60Q38 112 82 114','none','#ffb4ca',6)))
head('Teddy ears',twin(dot(71,85,65,'#925030','#341723',5)+dot(71,85,40,'#f9b299')))
head('Angel halo','<ellipse cx="180" cy="48" rx="147" ry="28" stroke="#fff49966" stroke-width="32" fill="none"/><ellipse cx="180" cy="48" rx="147" ry="28" stroke="'+gold+'" stroke-width="13" fill="none"/>'+glint(76,28,26)+glint(268,74,18),100,34)
head('Birthday crown',path('M30 42L104 86L180 15L256 86L330 42L308 148Q180 104 52 148Z',gold,'#89400a',4)+twin(dot(30,42,14,pink)+dot(100,106,11,pink))+dot(180,18,14,pink)+dot(180,84,22,pink)+glint(172,74,12))
head('Crystal tiara',path('M17 143Q180 75 343 143M42 132Q26 23 112 104Q180 -68 248 104Q334 23 318 132','none',silver,14)+twin(dot(85,88,13,'url(#blue)')+glint(82,80,13))+dot(180,66,26,pink)+glint(173,55,20))
head('Party hat',path('M65 222L180 20L295 222Q180 175 65 222Z','url(#sunset)','#4c2552',6)+path('M113 140L234 120M139 95L209 83M93 182L258 160','none','#ffed97',18)+dot(180,26,24,gold),240,24)
head('Pink beanie',path('M31 144Q24 27 180 17Q336 27 329 144Z',pink,'#77083b',4)+path('M18 109Q180 76 342 109V169Q180 140 18 169Z',pink,'#710b40',5)+glint(210,126,22))
head('Studio headphones',path('M31 212V146C29 -27 331 -27 329 146V212','none','#20182b',23)+path('M31 192V146C29 -27 331 -27 329 146V192','none',silver,12)+twin('<rect x="6" y="145" width="54" height="121" rx="26" fill="url(#silver)" stroke="#241628" stroke-width="6"/>'+dot(33,204,18,pink)),280,52)
head('Daisy chain',Array.from({length:7},(_,i)=>flower(35+48*i,33+Math.pow(i-3,2)*3,30,i%2?'#ff6ca6':'#fff')).join(''),100)
function flower(x:number,y:number,r:number,color:string){
  return Array.from({length:6},(_,i)=>dot(x+Math.sin(i*1.047)*r*.58,y+Math.cos(i*1.047)*r*.58,r*.43,color)).join('')+dot(x,y,r*.37,gold)
}
const face=(name:string,art:string,h=124,w=32,y=.56)=>add('Face',name,art,h,w,y)
face('Cat whiskers',twin(path('M90 45L23 25M92 59L9 63M101 72L37 99','none','#221825',6))+path('M159 21Q180 11 201 21L180 39Z',pink,'#392234',4)+path('M180 40Q180 71 147 58M180 40Q180 71 213 58','none','#261928',5))
face('Rosy cheeks',twin('<ellipse cx="45" cy="57" rx="44" ry="25" fill="#ff478b66"/>'+path('M24 63L34 49M40 63L50 49M56 63L66 49','none','#ed2b6c',5)))
face('Freckles',twin(Array.from({length:19},(_,i)=>dot(22+(i*49)%140,38+(i*27)%41,2+i%3,'#633113a3')).join('')))
face('Starlight blush',twin(glint(51,60,31,gold)+glint(92,48,18)+glint(84,87,13,pink)))
face('Heart cheeks',twin('<g transform="translate(19 33) scale(.42)">'+path(heart,pink)+'</g>'))
face('Lashes',twin(path('M104 71Q43 77 12 38Q59 62 111 42L141 57Z','#180e1d')+path('M47 61L23 27M70 59L52 22M91 53L85 18M112 54L117 23','none','#180e1d',7)),96,30,.416)
face('Handlebar',twin(path('M180 59C171 -7 80 97 18 24Q26 106 127 94Q180 92 180 59Z','#231422')),115,20,.599)
face('Cherry nose',dot(180,63,55,pink,'#7d152e',3)+dot(161,39,12,'#fff8'),126,20,.52)
face('Bubblegum','<circle cx="180" cy="142" r="134" fill="url(#pink)" opacity=".87"/>'+path('M91 117Q99 80 138 65','none','#fffc',15)+glint(240,191,33),288,26,.67)
face('Bandage','<rect x="14" y="13" width="332" height="90" rx="44" fill="#ffcdb2" stroke="#834642" stroke-width="4"/><rect x="130" y="17" width="100" height="82" rx="8" fill="#f99699"/><g transform="translate(143 29) scale(.4)">'+path(heart,pink)+'</g>'+twin(dot(64,45,5,'#9a5055')+dot(89,71,5,'#9a5055')),115,13)
face('Lip ring',path('M150 30C105 169 255 169 210 30','none',silver,18)+dot(150,30,14,silver)+dot(210,30,14,silver),150,13,.65)
face('Tears',twin(path('M31 16Q84 110 31 110Q-18 110 31 16','url(#blue)')+glint(24,82,12)),124,24,.53)
const charm=(name:string,art:string,h=150,w=22)=>add('Charms',name,art,h,w,.65)
charm('Pearl necklace',Array.from({length:25},(_,i)=>dot(20+i*13.3,20+93*Math.sin(i*Math.PI/24),10,silver)).join('')+dot(180,125,19,pink),150,37)
charm('Hoop earrings',twin('<ellipse cx="37" cy="65" rx="28" ry="49" fill="none" stroke="url(#gold)" stroke-width="10"/>'+glint(24,34,18)),128,46)
charm('Diamond drops',twin(dot(36,19,15,silver)+path('M36 32V62M36 62L9 90L36 137L63 90Z','url(#blue)',silver,5)+glint(22,85,15)),147,45)
charm('Cherries',path('M115 112Q183 91 207 19Q249 54 241 114','none','#304f33',8)+path('M208 22Q136 2 121 52Q154 66 208 22','#78bf73')+dot(111,135,51,pink)+dot(244,135,51,pink)+twin(glint(100,119,20)),194)
charm('Disco ball',dot(180,149,136,silver)+Array.from({length:9},(_,i)=>path('M'+(180+(i-4)*15)+' 36Q'+(180+(i-4)*50)+' 149 '+(180+(i-4)*15)+' 262','none','#4e4a7055',3)).join('')+Array.from({length:7},(_,i)=>path('M68 '+(60+i*29)+'Q180 '+(120+i*22)+' 292 '+(60+i*29),'none','#4e4a7055',3)).join('')+glint(127,76,53)+glint(260,182,34),300)
charm('Daisy',flower(180,140,128,'#fffaf2'),280)
charm('Lightning',path('M178 6L77 143H167L136 262L289 87H209L254 6Z',gold,'#392740',6)+glint(199,37,21),275)
charm('Moon',path('M221 14C13 55 104 358 302 210C145 241 149 82 221 14Z',gold)+glint(258,83,46,pink)+glint(236,151,23,silver),260)
charm('Pink ribbon',twin(path('M179 94Q-13 -39 27 86Q22 171 176 115L72 222L145 205L195 94Z',pink,'#962354',5))+dot(180,96,28,pink),240)
for(const [i,text] of ['XOXO','BESTIES','Y2K','KISS ME','BFF','ICON','SLAY','PARTY','CUTIE','OMG!','LOVE','2004'].entries()){
  const color=[pink,silver,gold,'url(#blue)'][i%4]
  add('Words',text,'<text x="180" y="100" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-style="italic" font-size="'+Math.min(108,475/text.length)+'" stroke="#291727" stroke-width="8" paint-order="stroke" fill="'+color+'">'+text+'</text>'+glint(39,39,19)+glint(310,92,14),135,30,.72)
}
export const groups=['Eyewear','Headwear','Face','Charms','Words']
export const propByName=new Map(props.map(p=>[p.name,p]))
