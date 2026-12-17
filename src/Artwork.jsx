import React,{useEffect,useRef} from 'react'
import {asset,noMotion,useVisible} from './common'
import {atlas} from './rig'

const images=new Map()
function load(file){
  if(!images.has(file)){
    const image=new Image()
    image.src=asset(file)
    images.set(file,image.decode().then(()=>image).catch(e=>{images.delete(file);throw e}))
  }
  return images.get(file)
}
function canvas(w,h){
  const node=document.createElement('canvas')
  node.width=w;node.height=h
  return node
}
export function Artwork({art,label,part,selected=0,playing=true}){
  const ref=useRef(null),active=useVisible(ref,'140px')
  const picked=useRef(selected),clock=useRef(0),repaint=useRef(null)
  useEffect(()=>{
    picked.current=selected
    if(noMotion.matches)repaint.current?.()
  },[selected])
  useEffect(()=>{
    if(!active)return
    if(!playing){
      // Warm the next illustration, but keep the last rendered frame in
      // place for the short dissolve. Inactive scenes have no frame loop.
      load(art.file).catch(()=>{})
      return
    }
    let disposed=false,frame=0,last=null
    const el=ref.current.firstElementChild, ctx=el.getContext('2d')
    const {w,h,width=w,height=h}=art
    let render
    const next=ms=>{
      if(!render||disposed||document.hidden)return
      if(!noMotion.matches)frame=requestAnimationFrame(next)
      if(last!==null && ms-last<14)return
      const dt=last===null?0:Math.min(65,ms-last)
      last=ms
      clock.current+=dt*(part==='lineup'?1.17:1.205)
      ctx.setTransform(el.width/width,0,0,el.height/height,0,0)
      ctx.clearRect(0,0,width,height)
      render(ctx,noMotion.matches?0:clock.current,picked.current,dt)
    }
    const resume=()=>{
      cancelAnimationFrame(frame);last=null
      next(performance.now())
    }
    load(art.file).then(image=>{
      if(disposed)return
      render=art.make(atlas(image,w,h,canvas))
      repaint.current=resume
      resume()
    }).catch(err=>{
      if(disposed)return
      console.warn('Blix illustration',art.file,err)
      // A plain, proportionally fitted illustration is still useful if
      // decoding or canvas allocation fails on a constrained device.
      el.style.background='center / contain no-repeat url("'+asset(art.file)+'")'
    })
    document.addEventListener('visibilitychange',resume)
    noMotion.addEventListener('change',resume)
    return ()=>{
      disposed=true;repaint.current=null;cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',resume)
      noMotion.removeEventListener('change',resume)
    }
  },[active,art,playing,part])
  const width=art.width||art.w,height=art.height||art.h
  return <div ref={ref} className={'illustration '+part} role="img" aria-label={label}
    style={{aspectRatio:width+'/'+height}}>
    <canvas width={width*2} height={height*2}/>
  </div>
}
