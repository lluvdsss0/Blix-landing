import React, {useId,useLayoutEffect,useRef} from 'react'
import {asset,pointers,mobile} from './common'
import {routes} from './flight'
import './portal.css'

// Empty slot measured in the section's own layout, including mobile reflow.
// Each traveller, label, rim and guest stays in one continuous moving element.
export function Portal({index}) {
  return <div aria-hidden="true" className={'port-anchor anchor-'+index} data-dock={index}/>
}

// Each pose is cut from a full-length, transparent roster sheet. The path
// follows the gaps between neighbouring sprites, never the portal opening.
// In each 128 × 220 frame the face and hands extend beyond the rim; the
// window alone hides the rest. The reader leans out of a vertical opening.
const portraits=[
  {sheet:0, mask:'M698 36H850L854 135 908 148V202L888 232V354H704V269L697 229 681 207Z',
    pose:'translate(64 220) scale(.535 -.535) translate(-793 -25)'},
  {sheet:1, mask:'M13 12H198V208L190 251 179 356H13Z',
    pose:'translate(150 70) rotate(60) scale(.525) translate(-105 -110)'},
  {sheet:0, mask:'M4 30H193V118L182 157 184 189 173 211 164 352H4Z',
    pose:'translate(64 0) scale(.55) translate(-98 -22)'},
  {sheet:1, mask:'M329 26H543V183L522 202V356H329Z',
    pose:'translate(64 0) scale(.56) translate(-436 -8)'},
  {sheet:2, mask:'M683 8H883V356H683Z',
    pose:'translate(64 0) scale(.589431) translate(-783 4)'},
  {sheet:1, mask:'M702 24H910V356H702Z',
    pose:'translate(64 0) scale(.568) translate(-804 -17)'}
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
      const figure=target.querySelector('.figure')
      const rect=target.getBoundingClientRect()
      drag={target,id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-rect.left,dy:e.clientY-rect.top}
      if(!free){
        // Keep the same point under the finger when the full sprite is revealed.
        const local=new DOMPoint(e.clientX,e.clientY).matrixTransform(figure.getScreenCTM().inverse())
        const ratio=rect.width/source.offsetWidth
        drag.dx=local.x*ratio
        drag.dy=local.y*ratio
        drag.width=figure.viewBox.baseVal.width*ratio
        drag.height=figure.viewBox.baseVal.height*ratio
      }
      target.setPointerCapture(e.pointerId)
    }
    function move(e){
      if(!drag||drag.id!==e.pointerId)return
      if(!drag.moved){
        if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<4)return
        drag.moved=true
        if(!free){
          free=document.createElement('div')
          free.append(source.querySelector('.figure').cloneNode(true))
          free.className='free-visitor'
          const clip=free.querySelector('clipPath')
          clip.id+='-free'
          free.querySelector('image').setAttribute('clip-path','url(#'+clip.id+')')
          free.style.width=drag.width+'px'
          free.style.height=drag.height+'px'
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

function Portrait({index}){
  const {sheet,mask,pose}=portraits[index]
  const id='window'+useId().replace(/:/g,'')
  return <>
    <defs><clipPath id={id}><path d={mask}/></clipPath></defs>
    <g transform={pose}>
      <image width="1086" height="362" href={asset('group'+sheet+'.webp')} clipPath={'url(#'+id+')'}/>
    </g>
  </>
}

// The demo uses the same upside-down visitor, facing the announcement link.
// Only the figure moves. Keep the opening and the button's hit area still.
export function PeekVisitor(){
  const id='peek'+useId().replace(/:/g,'')
  return <svg viewBox="0 0 154 150" aria-hidden="true">
    <defs><clipPath id={id}>
      <path d="M13 21a64 14 0 0 1 128 0l13 40v89H0V61Z"/>
    </clipPath></defs>
    <ellipse cx="77" cy="21" rx="77" ry="21" fill="#fa914c"/>
    <ellipse cx="77" cy="21" rx="64" ry="14" fill="#241c31"/>
    <g clipPath={'url(#'+id+')'}>
      <g className="peek-visitor">
        <g transform="translate(141 -68) scale(-1 1)"><Portrait index={0}/></g>
      </g>
    </g>
  </svg>
}

export function Traveler({index:i}){
  const visitor=useLift()
  const [tone,name]=pointers[i]
  const direction=i===0?'down':i===1?'side':'up'
  return <div className={'trail '+tone+' '+direction+(routes[i].side<0?' left-bank':' right-bank')}>
    <div className="ticket"><span>{name}</span></div>
    <svg className="tip" viewBox="0 0 17 19" fill="var(--tone)">
      <path d="M1 1L16 7.5 9.2 10.1 6 17Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" paintOrder="stroke"/>
    </svg>
    <div ref={visitor} className="port-window">
      <div className="visitor">
        <svg className="figure" viewBox={direction==='side'?'0 0 220 160':'0 0 128 220'}>
          <Portrait index={i}/>
        </svg>
      </div>
    </div>
  </div>
}
