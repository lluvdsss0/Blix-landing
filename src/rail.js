import {useEffect, useRef, useState} from 'react'
import {noMotion} from './common'

export const wrap=(i,n)=>((i%n)+n)%n
export const distance=(i,phase,n)=>wrap(i-phase+n/2,n)-n/2

// Phase is continuous, including across the seam from the last slide to the first.
// One physical gesture can advance by at most one item. Vertical motion stays native.
export function useRail(count,measure,initial=0){
  const [phase,render]=useState(initial)
  const state=useRef({x:initial,goal:initial,frame:0,drag:null,ignore:0}).current
  const paint=x=>{state.x=x;render(x)}
  function settle(goal){
    cancelAnimationFrame(state.frame)
    state.goal=goal
    const start=state.x,t0=performance.now()
    const duration=180+Math.min(1,Math.abs(goal-start))*210
    if(noMotion.matches||start===goal)return paint(goal)
    function advance(now){
      const t=Math.max(0,Math.min(1,(now-t0)/duration))
      paint(t===1?goal:goal+(start-goal)*(1-t)**3)
      if(t<1)state.frame=requestAnimationFrame(advance)
    }
    state.frame=requestAnimationFrame(advance)
  }
  useEffect(()=>()=>cancelAnimationFrame(state.frame),[state])
  const by=d=>settle(state.goal+d)
  const choose=i=>settle(state.goal+distance(i,state.goal,count))
  const begin=e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('input,textarea,select,[data-static]'))return
    const span=measure(e.currentTarget)
    if(!span)return
    state.ignore=0
    state.drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,span,dx:0,held:false}
  }
  const move=e=>{
    const d=state.drag
    if(!d||d.id!==e.pointerId)return
    const dx=d.x-e.clientX,dy=d.y-e.clientY
    if(!d.held){
      if(Math.max(Math.abs(dx),Math.abs(dy))<5)return
      if(Math.abs(dy)>Math.abs(dx)){state.drag=null;return}
      cancelAnimationFrame(state.frame)
      d.base=state.x
      d.start=Math.round(state.x)
      d.held=true
      e.currentTarget.setPointerCapture(d.id)
      e.currentTarget.dataset.grab='true'
    }
    d.v=(dx-d.dx)/Math.max(1,e.timeStamp-d.t)
    d.t=e.timeStamp;d.dx=dx
    paint(d.start+Math.max(-1,Math.min(1,d.base-d.start+dx/d.span)))
  }
  function end(e){
    const d=state.drag
    if(!d||d.id!==e.pointerId)return
    if(e.type==='lostpointercapture'&&e.target!==e.currentTarget)return
    state.drag=null
    if(!d.held)return
    delete e.currentTarget.dataset.grab
    state.ignore=performance.now()+350
    const flick=e.timeStamp-d.t<94&&Math.abs(d.v)>.36&&Math.abs(d.dx)>14
    const commit=e.type==='pointerup'&&(Math.abs(d.dx)>d.span*.18||flick)
    settle(d.start+(commit?Math.sign(d.dx):0))
  }
  const bind={
    onPointerDown:begin,onPointerMove:move,onPointerUp:end,onPointerCancel:end,onLostPointerCapture:end,
    onDragStart:e=>e.preventDefault(),
    onClickCapture:e=>{
      if(e.detail&&performance.now()<state.ignore){e.preventDefault();e.stopPropagation()}
    },
    onKeyDown:e=>{
      if(e.target.matches('input,textarea,select'))return
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();by(e.key==='ArrowRight'?1:-1)
      }
    }
  }
  return {phase,bind,by,choose,index:wrap(Math.round(phase),count),offset:i=>distance(i,phase,count)}
}
