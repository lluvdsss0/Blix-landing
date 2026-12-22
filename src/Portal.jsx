import React, {useId,useLayoutEffect,useRef} from 'react'
import {asset,pointers,mobile} from './common'
import {routes} from './flight'
import './portal.css'

// Empty slot measured in the section's own layout, including mobile reflow.
// Each traveller, label, rim and guest stays in one continuous moving element.
export function Portal({index}) {
  return <div aria-hidden="true" className={'port-anchor anchor-'+index} data-dock={index}/>
}

// Windows on the original art. The inside edge of each portal hides the
// bottom of the coat (or the back of a sideways visitor) as they peek out.
const portraits=[
  ['portal1',465,449,'74 61 360 364','M113 61H311L367 76 351 111Q383 132 391 157L448 207V438H45V186L149 179Q117 157 113 128Z'],
  ['portal0',465,510,'86 44 380 436','M213 100L224 83 263 41 294 24H463V499H244L228 431Q194 458 154 452L125 436Q131 406 138 386Q108 386 87 359Q52 355 52 327Q50 306 72 293L73 282Q104 269 134 296Q108 263 108 208Q118 117 213 100Z'],
  ['portal2',465,434,'69 46 336 371','M76 370Q80 342 111 324L135 283 116 265 83 203 75 62H303L319 110 328 138 342 173 357 196 416 199 389 269 374 287 360 295 360 316 346 343 304 381 220 385 163 387 103 382Z'],
  ['group1',1086,362,'331 8 211 247','M332 0H542V210L530 262H332Z'],
  ['group2',1086,362,'678 -4 210 246','M683 0H883V255H683Z'],
  ['group1',1086,362,'699 17 211 247','M703 0H909V270H703Z']
]

// The rim remains anchored. Once lifted, a visitor has its own document
// coordinates, even if its original portal winds back into a cursor.
function useLift(){
  const node=useRef(null)
  useLayoutEffect(()=>{
    const source=node.current,layer=source.closest('.trails')
    let free,drag,raf
    function reset(){
      drag=null;cancelAnimationFrame(raf)
      free?.remove();free=null
      source.removeAttribute('data-lifted')
    }
    const clamp=(a,b)=>Math.max(0,Math.min(a,b))
    function moveToFinger(){
      const rect=layer.getBoundingClientRect()
      free.style.left=clamp(drag.x-rect.left-drag.dx,rect.width-free.offsetWidth)+'px'
      free.style.top=clamp(drag.y-rect.top-drag.dy,rect.height-free.offsetHeight)+'px'
    }
    function coast(){
      if(!drag?.moved)return
      const zone=Math.min(86,innerHeight*.145)
      const speed=12*(Math.max(0,drag.y-(innerHeight-zone))-Math.max(0,zone-drag.y))/zone
      if(speed){
        window.scrollBy({top:speed,behavior:'instant'})
        moveToFinger()
      }
      raf=requestAnimationFrame(coast)
    }
    function down(e){
      if(!mobile.matches||drag||!e.isPrimary||e.button!==0)return
      const target=e.currentTarget
      if(!free&&!source.closest('.open'))return
      const rect=target.getBoundingClientRect()
      drag={target,id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-rect.left,dy:e.clientY-rect.top,rect}
      target.setPointerCapture(e.pointerId)
    }
    function move(e){
      if(!drag||drag.id!==e.pointerId)return
      if(!drag.moved){
        if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<4)return
        drag.moved=true
        if(!free){
          free=source.cloneNode(true)
          free.className='free-visitor'
          const clip=free.querySelector('clipPath')
          clip.id+='-free'
          free.querySelector('image').setAttribute('clip-path','url(#'+clip.id+')')
          free.style.width=drag.rect.width+'px'
          free.style.height=drag.rect.height+'px'
          layer.append(free)
          source.dataset.lifted='true'
          connect(free)
        }
        free.dataset.held='true'
        raf=requestAnimationFrame(coast)
      }
      drag.x=e.clientX;drag.y=e.clientY
      moveToFinger()
    }
    function end(e){
      if(!drag||drag.id!==e.pointerId)return
      if(e.type==='lostpointercapture'&&e.target!==e.currentTarget)return
      if(!drag.moved&&free&&e.type==='pointerup')return reset()
      if(free)delete free.dataset.held
      drag=null;cancelAnimationFrame(raf)
    }
    function connect(el){
      el.addEventListener('pointerdown',down)
      el.addEventListener('pointermove',move)
      el.addEventListener('pointerup',end)
      el.addEventListener('pointercancel',end)
      el.addEventListener('lostpointercapture',end)
    }
    connect(source)
    mobile.addEventListener('change',reset)
    window.addEventListener('orientationchange',reset)
    return ()=>{
      reset()
      source.removeEventListener('pointerdown',down)
      source.removeEventListener('pointermove',move)
      source.removeEventListener('pointerup',end)
      source.removeEventListener('pointercancel',end)
      source.removeEventListener('lostpointercapture',end)
      mobile.removeEventListener('change',reset)
      window.removeEventListener('orientationchange',reset)
    }
  },[])
  return node
}

export function Traveler({index:i}){
  const visitor=useLift()
  const [tone,name]=pointers[i], [file,w,h,box,clip]=portraits[i]
  const id='window'+useId().replace(/:/g,'')
  const direction=i===0?'down':i===1?'side':'up'
  return <div className={'trail '+tone+' '+direction+(routes[i].side<0?' left-bank':' right-bank')}>
    <div className="ticket"><span>{name}</span></div>
    <svg className="tip" viewBox="0 0 17 19" fill="var(--tone)">
      <path d="M1 1L16 7.5 9.2 10.1 6 17Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" paintOrder="stroke"/>
    </svg>
    <div ref={visitor} className="port-window">
      <svg className="visitor" viewBox={box} preserveAspectRatio="xMidYMax meet">
        <defs><clipPath id={id}><path d={clip}/></clipPath></defs>
        <image width={w} height={h} href={asset(file+'.webp')} clipPath={'url(#'+id+')'}/>
      </svg>
    </div>
  </div>
}
