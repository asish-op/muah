import {fromEyes,Pose} from './face-fit'

// Offline fallback for front-facing poses. Score pairs of dark eye regions
// against their immediate surroundings at several spatial scales.
export function eyePairs(input:HTMLCanvasElement,previous?:Pose):Pose[]{
  const W=input.width,H=input.height,S=W+1
  const px=input.getContext('2d',{willReadFrequently:true})!.getImageData(0,0,W,H).data
  const sum=new Uint32Array((W+1)*(H+1))
  for(let y=0;y<H;y++){
    let row=0
    for(let x=0;x<W;x++){
      const k=(y*W+x)*4
      row+=(px[k]*3+px[k+1]*6+px[k+2])*.1
      sum[(y+1)*S+x+1]=sum[y*S+x+1]+row
    }
  }
  function avg(x:number,y:number,rx:number,ry:number){
    if(x<0||y<0||x>W||y>H)return 0
    const l=Math.max(0,Math.round(x-rx)),r=Math.min(W,Math.round(x+rx))
    const t=Math.max(0,Math.round(y-ry)),b=Math.min(H,Math.round(y+ry))
    return (sum[t*S+l]+sum[b*S+r]-sum[t*S+r]-sum[b*S+l])/Math.max(1,(b-t)*(r-l))
  }
  type Spot={x:number,y:number,score:number,dark:number}
  let best=36,result:Pose|undefined
  for(const d of [17,24,33,46,62,84,112]){
    if(d>W*.64||d>H*.62)break
    const candidates:Spot[]=[]
    const dx=Math.max(2,Math.round(.085*d)),dy=Math.max(2,Math.round(.065*d))
    for(let y=dy*3;y<H-4*dy;y+=Math.max(1,dy>>1)){
      for(let x=dx*2;x<W-2*dx;x+=Math.max(1,dx>>1)){
        const dark=avg(x,y,dx,dy),edge=avg(x,y,dx*2.6,dy*2.8)
        if(edge-dark<13)continue
        const above=avg(x,y-d*.24,dx*2,dy),below=avg(x,y+d*.21,dx*2,dy)
        const score=(edge-dark)*.72+(Math.min(above,below)-dark)*.28
        if(score<15)continue
        candidates.push({x,y,score,dark})
      }
    }
    candidates.sort((a,b)=>b.score-a.score)
    const spots:Spot[]=[]
    for(const v of candidates){
      if(spots.length===30)break
      if(!spots.some(p=>Math.abs(p.x-v.x)<2*dx&&Math.abs(p.y-v.y)<2*dy))spots.push(v)
    }
    for(let i=0;i<spots.length;i++)for(let j=0;j<i;j++){
      const a=spots[i],b=spots[j],dist=Math.hypot(b.y-a.y,b.x-a.x)
      if(dist<.8*d||dist>1.23*d||Math.abs(b.y-a.y)>.48*d)continue
      const x=(a.x+b.x)/2,y=(a.y+b.y)/2
      if(y>H*.81||dist<W*.066||y<dist*.62||y>H-dist*.89||x<dist*.65||x>W-dist*.65)continue
      const eye=(a.dark+b.dark)/2
      const bridge=avg(x,y,.14*d,.1*d),face=avg(x,y+.37*d,.58*d,.17*d)
      if(bridge<eye+10||face<eye+7)continue
      const cheeks=Math.min(avg(a.x,a.y+.35*d,dx*2,dy*2),avg(b.x,b.y+.35*d,dx*2,dy*2))
      if(cheeks<eye+4)continue
      const roll=Math.atan2(b.y-a.y,b.x-a.x)
      const ca=Math.cos(roll)*Math.sign(b.x-a.x),sa=Math.sin(roll)*Math.sign(b.x-a.x)
      const region=(u:number,v:number)=>avg(x+(ca*u-sa*v)*dist,y+(sa*u+ca*v)*dist,.12*dist,.085*dist)
      const forehead=region(0,-.55),chin=region(0,1.27)
      const mouth=Math.min(region(0,.89),region(0,1.07))
      const cheekL=region(-.58,.56),cheekR=region(.58,.56)
      const symmetry=Math.abs(cheekL-cheekR)+Math.abs(region(-.48,-.36)-region(.48,-.36))
      if(Math.min(cheekL,cheekR)<eye-6||symmetry>126)continue
      const support=Math.min(cheekL,cheekR,face)-eye
      const outer=Math.min(region(-.82,.12),region(.82,.12))
      const context=Math.min(30,(outer-eye))*.18+Math.min(100,forehead-eye)*.09+Math.min(75,support)*.21
          +Math.min(48,Math.max(-40,(face+chin)/2-mouth))*.36-symmetry*.27
          -Math.max(0,face-chin-50)*.5+Math.min(20,d*.41)
      const score=context+a.score*.65+b.score*.35+.19*(bridge-eye)+.1*(cheeks-eye)
        -Math.abs(a.dark-b.dark)*.36-Math.abs(a.score-b.score)*.23
        -Math.abs(b.y-a.y)/d*22-Math.abs(dist/d-1)*45
        +(previous?18*Math.max(0,1-Math.hypot(x/W-previous.eyes.x,y/H-previous.eyes.y)*7):0)
      if(!Number.isFinite(score)||score<=best)continue
      best=score;result=fromEyes({x:a.x/W,y:a.y/H},{x:b.x/W,y:b.y/H},W/H)
    }
  }
  return result?[result]:[]
}
