import React,{useEffect,useRef} from 'react'
import {smooth,noMotion,useVisible} from './common'

// Each band is a continuous lattice. Columns travel at the same speed, and
// the whole section of the wave shares one direction, spacing and colour.
export function Field({name}){
  const ref=useRef(null)
  const visible=useVisible(ref,'60px')
  const clock=useRef(0)
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas.getContext('2d')
    const footer=name==='footer', end=name==='end',play=name==='play'
    let raf,prev=0,mx,my,bounds,spots,columns,step,r,w,h,dirty=true
    function measure(){
      bounds=canvas.getBoundingClientRect()
      const host=canvas.closest('section')
      spots=host?[...host.querySelectorAll('h1,h2,.lead,.actions,.launch-icon,header,.closing>.upload,.play-intro p,.play-intro .button,.play-tabs button,.peek-back')].map(el=>{
        const rect=document.createRange()
        rect.selectNodeContents(el)
        const box=el.matches('h1,h2,.lead,.play-intro p')?rect.getBoundingClientRect():el.getBoundingClientRect()
        return [box.x+box.width*.5-bounds.x,box.y+box.height*.5-bounds.y,box.width*.5,box.height*.5]
      }):[]
      dirty=false
    }
    function draw(ms){
      const live=visible&&!noMotion.matches&&!document.hidden
      if(live)raf=requestAnimationFrame(draw)
      const elapsed=prev?Math.min(60,ms-prev):0
      if(prev&&elapsed<14)return
      prev=ms
      if(dirty)measure()
      if(live&&elapsed>0)clock.current+=elapsed*(footer?.00121:end?.00114:.00118)
      const t=noMotion.matches?0:clock.current
      const px=mx-bounds.x,py=my-bounds.y
      const repel=live&&isFinite(px),reach=Math.min(112,6*step)
      const response=1-Math.exp(-elapsed*.016)
      const mobile=w<740
      ctx.clearRect(0,0,w,h)
      for(const col of columns){
        const {lane,index,points}=col
        const phase=lane===0?1:-1
        const x=((index*step+phase*t*step*.62+col.period*10000)%col.period)-step*4
        const u=x/w
        // Smoothly open up two gaps around the text without a rectangular cutout.
        const side=Math.abs(u-.5)*2
        const wave=2*Math.PI*u+.63*lane+(end?2.3:0)
        const crest=Math.sin(wave*1.16+.48*t)+.38*Math.cos(2.2*wave-.32*t)
        const y=play?h*((mobile?.494:.406)+.078*Math.sin(2*Math.PI*u*1.84+.27*t-2.2)-.078*Math.cos(u*3.2-.21*t)):footer?h*(.47+.23*crest):h*((mobile?.232:.242)+lane*(mobile?.48:.493)
          +phase*(mobile?.069:.195)*smooth(side)*Math.sin(2.5*side+.32*t+lane)
          +(mobile?.034:.051)*crest)
        const spread=(play?.95:footer?.58:.76)+.23*Math.sin(wave*1.55-t*.45)
        const lean=.31*Math.cos(wave*1.27+t*.41)
        const leaf=Math.sin((index*step/col.period)*Math.PI*6+lane*1.6)
        const color=leaf>.18?(footer?'#b2ff48':'#83d000'):(footer?'#f7f7f7':'#333831')
        const strength=(footer?.44:(leaf>.18?.7:.44))*(.62+.38*Math.abs(leaf))
        ctx.fillStyle=color
        for(const dot of points){
          const d=dot.j*step
          const a=x+d*lean,b=y+d*spread
          let opacity=strength*dot.opacity
          if(!footer){
            opacity*=smooth((h-b)/(step*4))*smooth(b/(step*4))
            for(const [cx,cy,hw,hh] of spots){
              const outside=Math.hypot(Math.max(0,Math.abs(a-cx)-hw),Math.max(0,Math.abs(b-cy)-hh))
              opacity*=smooth(outside/(step*(mobile?2.3:3.7)))
            }
          }
          if(opacity<.012)continue
          let dx=0,dy=0
          if(repel){
            const sx=a-px,sy=b-py,dist=Math.hypot(sx,sy)
            if(dist<reach){
              const force=(1-dist/reach)**2*reach*.52/Math.max(1,dist)
              dx=force*sx;dy=force*sy
            }
          }
          dot.dx+=(dx-dot.dx)*response
          dot.dy+=(dy-dot.dy)*response
          ctx.globalAlpha=opacity
          ctx.beginPath()
          ctx.arc(a+dot.dx,b+dot.dy,r,0,Math.PI*2)
          ctx.fill()
        }
      }
    }
    function refresh(){
      cancelAnimationFrame(raf)
      prev=0
      measure()
      w=bounds.width;h=bounds.height
      if(!w||!h)return
      const ratio=Math.min(window.devicePixelRatio||1,2)
      canvas.width=Math.round(w*ratio)
      canvas.height=Math.round(h*ratio)
      ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
      step=Math.max(10,Math.min(22,w/89))
      r=Math.max(.94,Math.min(2.15,step*.092))
      const half=play?(w<740?6:11):footer?(w<690?3:6):(w<740?5:7)
      const count=Math.ceil(w/step)+8
      columns=Array.from({length:count*(footer||play?1:2)},(_,i)=>({
        lane:Math.floor(i/count),index:i%count,period:count*step,
        points:Array.from({length:half*2+1},(_,n)=>({
          j:n-half,opacity:1-.88*((n-half)/half)**2,dx:0,dy:0
        }))
      }))
      draw(performance.now())
    }
    function point(e){mx=e.clientX;my=e.clientY}
    function leave(){mx=my=undefined}
    function endTouch(e){if(e.pointerType!=='mouse')leave()}
    function scroll(){dirty=true}
    if(!visible)return
    const resize=new ResizeObserver(refresh)
    resize.observe(canvas)
    window.addEventListener('pointermove',point,{passive:true})
    window.addEventListener('pointerdown',point,{passive:true})
    window.addEventListener('pointerup',endTouch)
    window.addEventListener('pointercancel',leave)
    window.addEventListener('blur',leave)
    window.addEventListener('scroll',scroll,{passive:true})
    document.documentElement.addEventListener('pointerleave',leave)
    document.addEventListener('visibilitychange',refresh)
    noMotion.addEventListener('change',refresh)
    refresh()
    return ()=>{
      resize.disconnect();cancelAnimationFrame(raf)
      window.removeEventListener('pointermove',point)
      window.removeEventListener('pointerdown',point)
      window.removeEventListener('pointerup',endTouch)
      window.removeEventListener('pointercancel',leave)
      window.removeEventListener('blur',leave)
      window.removeEventListener('scroll',scroll)
      document.documentElement.removeEventListener('pointerleave',leave)
      document.removeEventListener('visibilitychange',refresh)
      noMotion.removeEventListener('change',refresh)
    }
  },[visible,name])
  return <canvas aria-hidden="true" ref={ref} className={'field '+name+'-field'}/>
}
