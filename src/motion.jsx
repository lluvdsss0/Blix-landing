import React,{useEffect,useLayoutEffect,useRef} from 'react'
import dots from './dots.json'
import {Pointer,asset,clamp,smooth,mobile,noMotion,useVisible} from './common'

// The source art supplies each centre, radius, colour and layer opacity.
// Only centre positions are displaced by the velocity field.
export function Field({name}){
  const ref=useRef(null)
  const visible=useVisible(ref,'60px')
  useEffect(()=>{
    const canvas=ref.current, ctx=canvas.getContext('2d')
    const h={hero:1260,end:623,footer:282}[name]
    let raf=0, x=-400,y=-400,px=-400,py=-400,last=-99,density=1
    const points=dots[name]
    function layout(){
      density=Math.min(2,Math.max(1,window.devicePixelRatio*canvas.getBoundingClientRect().width/1728))
      canvas.width=Math.round(1728*density)
      canvas.height=Math.round(h*density)
      ctx.setTransform(density,0,0,density,0,0)
    }
    const point=e=>{
      const r=canvas.getBoundingClientRect()
      px=(e.clientX-r.left)*1728/r.width
      py=(e.clientY-r.top)*h/r.height
    }
    const leave=()=>{px=-400;py=-400}
    function frame(ms){
      if(visible&&!noMotion.matches)raf=requestAnimationFrame(frame)
      if(ms-last<27)return
      last=ms
      ctx.clearRect(0,0,1728,h)
      x+=(px-x)*.24;y+=(py-y)*.24
      const t=ms/1000, move=!noMotion.matches
      let fill='',alpha=1
      for(let j=0;j<points.length;j++){
        const [cx,cy,color,opacity,radius]=points[j]
        const dx=cx-x,dy=cy-y
        const reach=Math.max(0,1-Math.hypot(dx,dy)/200)
        const driftX=move?Math.sin(t*.78+cx*.014+cy*.008)*5.8+Math.cos(t*1.12+j*4.8)*1.8:0
        const driftY=move?Math.cos(t*.65+cx*.01-cy*.012)*5+Math.sin(t*.96+j*3.1)*2.1:0
        if(color!==fill||opacity!==alpha){
          if(fill)ctx.fill()
          ctx.beginPath();fill=color;alpha=opacity;ctx.fillStyle=color;ctx.globalAlpha=opacity
        }
        const u=cx+driftX+dx*reach*reach*1.26,v=cy+driftY+dy*reach*reach*1.26
        ctx.moveTo(u+radius,v);ctx.arc(u,v,radius,0,2*Math.PI)
      }
      ctx.fill()
    }
    function reset(){cancelAnimationFrame(raf);last=-99;layout();frame(performance.now())}
    if(!visible){reset();return}
    window.addEventListener('pointermove',point,{passive:true})
    document.documentElement.addEventListener('pointerleave',leave)
    window.addEventListener('resize',reset)
    noMotion.addEventListener('change',reset)
    reset()
    return ()=>{
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove',point)
      document.documentElement.removeEventListener('pointerleave',leave)
      window.removeEventListener('resize',reset);noMotion.removeEventListener('change',reset)
    }
  },[visible,name])
  return <canvas aria-hidden="true" ref={ref} className={'field '+name+'-field'}/>
}
export function Portal({index}){
  return <div aria-hidden="true" className={'portal portal-'+index} data-portal={index}>
    <img alt="" src={asset('portal'+[1,0,2][index]+'.webp')}/>
  </div>
}
export function Trails(){
  return <div aria-hidden="true" className="trails">{[0,1,2].map(n=>
    <div key={n} className="trail"><Pointer index={n}/></div>)}</div>
}

export function useStory(){
  useLayoutEffect(()=>{
    let scale, small, width, heroH, vh, paths=[], titles=[], spriteBase, tick=0, renderedY=null, lastPaint=0
    const stage=document.querySelector('.stage')
    const icons=[...stage.querySelectorAll('.launch-icon')]
    const travelers=[...stage.querySelectorAll('.trail')]
    const portals=[0,1,2].map(i=>stage.querySelector('[data-portal="'+i+'"]'))
    const slots=[0,1,2].map(i=>stage.querySelector('[data-landing="'+i+'"]'))
    function size(){
      const viewport=document.documentElement.clientWidth
      small=mobile.matches
      scale=small?1:viewport/1728
      width=viewport/scale
      vh=window.innerHeight/scale
      stage.style.setProperty('--unit',scale)
      stage.style.setProperty('--demo-unit',small ? (viewport<666?Math.min(.95,(width-32)/463):Math.min(.775,(width-50)/926)):1)
      stage.style.setProperty('--game-unit',Math.min(.96,(width-75)/463))
      const bounds=stage.getBoundingClientRect()
      const xy=(el,cx,cy)=>{
        const b=el.getBoundingClientRect()
        return [(b.left-bounds.left+b.width*cx)/scale,(b.top-bounds.top+b.height*cy)/scale]
      }
      heroH=stage.querySelector('.hero').getBoundingClientRect().height/scale
      spriteBase=xy(stage.querySelector('.launch'),.5,.5)
      titles=[...stage.querySelectorAll('.reveal-title')].map(el=>[xy(el,.5,.5)[1],[...el.querySelectorAll('span')]])
      paths=portals.map((el,i)=>{
        const [x,y]=xy(el,.5,.5)
        const landing=xy(slots[i],0,0)
        const start=small?[[width*.025,heroH-62],[width*.36,heroH-40],[width*.71,heroH-85]][i]:[[218,846],[747,846],[1231,778]][i]
        return {start,landing,portal:[x,y],exitAt:landing[1]-.31*vh,arriveAt:Math.max(heroH*.39,landing[1]-.76*vh)}
      })
      cancelAnimationFrame(tick)
      renderedY=null
      paint(performance.now())
    }
    function paint(time){
      tick=0
      const quiet=noMotion.matches
      const real=window.scrollY/scale
      const dt=Math.max(9,Math.min(time-lastPaint,56))
      lastPaint=time
      if(renderedY===null||Math.abs(renderedY-real)>vh*.65||quiet)renderedY=real
      renderedY+=(real-renderedY)*(1-Math.exp(-dt/69))
      if(Math.abs(real-renderedY)>.3)tick=requestAnimationFrame(paint)
      else renderedY=real
      const scroll=renderedY
      const go=clamp(scroll/(small?heroH*.37:Math.max(270,heroH*.36)))
      const converge=smooth(go/.42), grey=smooth((go-.4)/.2)
      icons.forEach((icon,i)=>{
        const side=i-1
        const x=side*(small?34:45.84)
        const s=(1-converge)
        icon.style.transform='translate3d('+(x+side*s*(small?57:130))+'px,'+
          ((side===0?-1:1)*s*(small?8:17)-s*(small?0:34))+'px,0) rotate('+(side*9*s)+'deg)'
        icon.style.filter='grayscale('+(quiet?0:grey)+')'
      })
      for(const [center,words] of titles){
        const p=quiet?1:clamp((scroll+vh-center+vh*.015)/(.4*vh))
        const seq=p*(words.length+1)
        for(let i=0;i<words.length;i++){
          const a=smooth(seq-i)
          const accent=Math.max(0,1-Math.abs(seq-i-.65)*1.65)
          const mono=Math.round(192-176*a)
          const color=accent>.03?
            'rgb('+[mono+(108-mono)*accent,mono+(184-mono)*accent,mono*(1-accent)].map(Math.round).join(',')+')':
            'rgb('+mono+','+mono+','+mono+')'
          if(words[i].dataset.tone!==color){words[i].dataset.tone=color;words[i].style.color=color}
        }
      }
      paths.forEach(({start,landing,portal,arriveAt,exitAt},i)=>{
        let x,y,opacity=1,sz=1,tilt=0
        const flight=smooth((go-.465-i*.028)/.455)
        const midway=heroH*.44
        const land=smooth((scroll-midway)/Math.max(1,arriveAt-midway))
        const approach=Math.max(exitAt+60,portal[1]-vh*.55)
        const depart=clamp((scroll-exitAt)/Math.max(1,approach-exitAt))
        slots[i].parentElement.classList.toggle('departed',!small && (land<.91 || depart>.13))
        const vanish=quiet?1:smooth((depart-.82)/.18)
        if(scroll<midway){
          const origin=spriteBase[0]+(i-1)*(small?34:45.84)
          x=origin+(start[0]-origin)*flight
          y=spriteBase[1]+(start[1]-spriteBase[1])*flight-Math.sin(Math.PI*flight)*[55,-38,75][i]
          opacity=smooth(flight*5);sz=.1+flight*.9;tilt=(i-1)*(1-flight)*28
        }else if(scroll<exitAt){
          const bend=Math.sin(Math.PI*land)
          x=start[0]+(landing[0]-start[0])*land+bend*(small?0:[-114,177,170][i])
          if(!small && i===1){
            // Pass around the headline and the top row, then turn toward the copy button.
            const across=smooth(land/.29)
            const inward=smooth((land-.72)/.28)
            x=start[0]+(1589-start[0])*across+(landing[0]-1589)*inward
          }
          y=start[1]+(landing[1]-start[1])*land
          if(i===1 && !small) y=start[1]+(landing[1]-start[1])*smooth((land-.16)/.84)
          opacity=1-smooth((land-.7)/.3)
          sz=1-land*.35
          if(small)opacity*=1-smooth((scroll-midway)/130)
        }else{
          const edge=small?(i===2?width-100:20):(i===2?1538:40)
          const t=smooth(depart/.28),p=smooth((depart-.81)/.17)
          x=landing[0]+(edge-landing[0])*t+(portal[0]-edge)*p
          y=landing[1]+(portal[1]-landing[1])*depart
          sz=(.68+.12*t)*(1-vanish*.9)
          opacity=smooth((depart-.13)/.12)*(1-vanish)
          if(small)opacity*=smooth((depart-.77)/.09)
          tilt=Math.sin(depart*6.28)*9
        }
        const node=travelers[i]
        node.style.setProperty('--morph',smooth((depart-.79)/.14))
        if(small && x>width-104)x=width-104
        node.style.opacity=quiet?0:opacity
        node.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(small?.64:1)*sz+') rotate('+tilt+'deg)'
        const shown=quiet?1:smooth((depart-.846)/.15)
        portals[i].style.setProperty('--open',shown)
        portals[i].classList.toggle('open',shown>.28)
      })
    }
    const scroll=()=>{if(!tick)tick=requestAnimationFrame(paint)}
    const ro=new ResizeObserver(size)
    ro.observe(document.documentElement);ro.observe(stage)
    window.addEventListener('scroll',scroll,{passive:true})
    window.addEventListener('resize',size)
    noMotion.addEventListener('change',size)
    size()
    return ()=>{
      ro.disconnect();cancelAnimationFrame(tick)
      window.removeEventListener('resize',size)
      window.removeEventListener('scroll',scroll)
      noMotion.removeEventListener('change',size)
    }
  },[])
}
