import React,{useLayoutEffect} from 'react'
import {pointers,clamp,smooth,mobile,noMotion} from './common'
import {follow,launchAt} from './flight'
import {choreography} from './choreography'
import {Traveler} from './Portal'
export {Field} from './Field'
export {Portal} from './Portal'

export function Trails(){
  return <div aria-hidden="true" className="trails">{pointers.map((_,n)=><Traveler key={n} index={n}/>)}</div>
}

function show(node, rim, pose, side) {
  const {x,y,tilt,scale,alpha,open,compact}=pose
  if(alpha===0 && node.style.opacity==='0')return
  node.style.opacity=alpha
  node.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+tilt+'deg) scale('+scale+')'
  if (node.motionOpen!==open) {
    node.motionOpen=open
    node.style.setProperty('--open',open)
    node.style.setProperty('--peel',smooth(open/.52))
    rim.style.width=110+((side?42:154)-110)*open+'px'
    rim.style.height=28+((side?154:42)-28)*open+'px'
    rim.style.borderRadius=(5+45*open)+'% / '+(18+32*open)+'%'
    node.classList.toggle('open',open>.94)
  }
  if(node.motionCompact!==compact){
    node.motionCompact=compact
    node.style.setProperty('--compact',compact)
  }
}

export function useStory(){
  useLayoutEffect(()=>{
    let scale, view, direction, titles=[], tick=0, renderedY=null, lastPaint=0
    let px=0, py=0, mouseX=0, mouseY=0
    const stage=document.querySelector('.stage')
    const launch=stage.querySelector('.launch')
    const icons=[...stage.querySelectorAll('.launch-icon')]
    const travelers=[...stage.querySelectorAll('.trail')].map((n,i)=>({
      node:n, rim:n.querySelector('.ticket'), anchor:stage.querySelector('[data-dock="'+i+'"]')
    }))
    function size(){
      direction?.reset()
      for(const [,words] of titles)for(const word of words)word.style.translate=''
      const viewport=document.documentElement.clientWidth
      const small=mobile.matches
      scale=small?1:viewport/1728
      const width=viewport/scale
      stage.style.setProperty('--unit',scale)
      stage.style.setProperty('--demo-unit',small ? (viewport<666?Math.min(.95,(width-32)/463):Math.min(.775,(width-50)/926)):1)
      stage.style.setProperty('--game-unit',Math.min(.96,(width-75)/463))
      const bounds=stage.getBoundingClientRect()
      const xy=(el,cx,cy)=>{
        const b=el.getBoundingClientRect()
        return [(b.left-bounds.left+b.width*cx)/scale,(b.top-bounds.top+b.height*cy)/scale,b.width/(scale*178)]
      }
      view={small,width,height:window.innerHeight/scale,
        hero:stage.querySelector('.hero').getBoundingClientRect().height/scale,
        base:xy(launch,.5,.5),
        anchors:travelers.map(({anchor},i)=>xy(anchor,i===1?.2:.5,i===0?.12:i===1?.5:.84))}
      titles=[...stage.querySelectorAll('.reveal-title')].map(el=>[xy(el,.5,.5)[1],[...el.querySelectorAll('span')]])
      direction=noMotion.matches?null:choreography(stage,view,scale)
      cancelAnimationFrame(tick)
      renderedY=null
      paint(performance.now())
    }
    function paint(time){
      tick=0
      if(document.hidden)return
      const quiet=noMotion.matches
      const real=window.scrollY/scale
      const {height:vh,small}=view
      const dt=Math.max(1,Math.min(time-lastPaint,48))
      lastPaint=time
      const ease=1-Math.exp(-dt/86)
      mouseX+=(px-mouseX)*ease
      mouseY+=(py-mouseY)*ease
      if(renderedY===null||quiet)renderedY=real
      renderedY+=(real-renderedY)*ease
      if(Math.abs(real-renderedY)<.18)renderedY=real
      // Only a short inertial tail is allowed. A page jump always resolves
      // into the visible viewport, never a long flight through other sections.
      const lag=Math.max(-vh*.12,Math.min(vh*.12,real-renderedY))
      const scroll=real-lag
      const at=launchAt(view)
      const grey=quiet?0:smooth((scroll-at)/(at*.52))
      const raw=travelers.map((_,i)=>{
        const [x,y,scale]=view.anchors[i]
        return quiet?{x,y,scale,tilt:0,alpha:1,open:1,compact:0}:
          follow(i,view,time*.001,scroll,lag,mouseX,mouseY)
      })
      const poses=quiet?raw:direction.draw(scroll,real,raw)
      icons.forEach((icon,i)=>{
        const side=i-1
        const x=side*(small?34:45.84)
        const start=[.11,.03,.19][i]
        const t=clamp((scroll/at-start)/(1-start))
        const s=quiet?0:1-smooth(t/.91)-.038*Math.sin(Math.PI*clamp((t-.72)/.28))**2
        icon.style.transform='translate3d('+(x+side*s*(small?57:130))+'px,'+
          ((side===0?-1:1)*s*(small?8:17)-s*(small?0:34))+'px,0) rotate('+(side*9*s)+'deg)'
        icon.style.filter='grayscale('+grey+')'
      })
      for(const [center,words] of titles){
        const p=quiet?1:clamp((scroll+vh-center+vh*.015)/(.334*vh))
        const seq=p*(words.length+2)
        for(let i=0;i<words.length;i++){
          const a=smooth((seq-i)/1.44)
          const hit=direction?.accents.get(words[i])||0
          const accent=Math.max(hit,1-smooth(Math.abs(seq-i-.7)/.81))
          const lift=quiet?0:((small?5:10)*(1-a)-2.5*hit)
          const shift=lift?'0 '+lift.toFixed(2)+'px':''
          if(words[i].style.translate!==shift)words[i].style.translate=shift
          const mono=Math.round(192-176*a)
          const color=accent>.03?
            'rgb('+[mono+(108-mono)*accent,mono+(184-mono)*accent,mono*(1-accent)].map(Math.round).join(',')+')':
            'rgb('+mono+','+mono+','+mono+')'
          if(words[i].dataset.tone!==color){words[i].dataset.tone=color;words[i].style.color=color}
        }
      }
      let moving=false
      travelers.forEach(({node,rim},i)=>{
        const pose=poses[i]
        if(pose.open<1 && pose.alpha>0)moving=true
        show(node,rim,pose,i===1)
      })
      if(!quiet&&(moving || real!==renderedY))tick=requestAnimationFrame(paint)
    }
    const scroll=()=>{if(!tick)tick=requestAnimationFrame(paint)}
    const point=e=>{
      if(e.pointerType!=='mouse')return
      px=clamp(e.clientX/innerWidth)*2-1;py=clamp(e.clientY/innerHeight)*2-1
    }
    const leave=()=>{px=py=0}
    const ro=new ResizeObserver(size)
    document.fonts?.addEventListener('loadingdone',size)
    ro.observe(document.documentElement);ro.observe(stage)
    window.addEventListener('scroll',scroll,{passive:true})
    window.addEventListener('pointermove',point,{passive:true})
    document.documentElement.addEventListener('pointerleave',leave)
    window.addEventListener('resize',size)
    document.addEventListener('visibilitychange',scroll)
    noMotion.addEventListener('change',size)
    size()
    return ()=>{
      ro.disconnect();cancelAnimationFrame(tick)
      direction?.reset()
      document.fonts?.removeEventListener('loadingdone',size)
      window.removeEventListener('resize',size)
      window.removeEventListener('scroll',scroll)
      window.removeEventListener('pointermove',point)
      document.documentElement.removeEventListener('pointerleave',leave)
      document.removeEventListener('visibilitychange',scroll)
      noMotion.removeEventListener('change',size)
    }
  },[])
}
