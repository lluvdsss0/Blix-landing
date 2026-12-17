import React,{useLayoutEffect,useRef} from 'react'
import {asset,Pointer,noMotion,useVisible} from './common'

// Keep the exported lettering. Each crop gets its own pivot and flight path.
function Cut({src,x,y,w,h}){
  return <div className="piece result-cut" style={{left:x,top:y,width:w,height:h}}>
    <img alt="" src={asset('result'+src+'.svg')} style={{left:-x,top:-y}}/>
  </div>
}
function Counter({n,suffix=''}){
  return <div className="piece counter" data-total={n}>
    <div>{Array.from({length:n+1},(_,i)=><span key={i}>{i}{suffix}</span>)}</div>
  </div>
}
const flights=[
  [0,143,-7],[-88,50,-12],[-170,-21,-19],[-52,110,15],[0,92,-7],
  [137,-57,20],[81,37,8],[42,-29,-14],[-93,56,-23],[117,45,7],
  [-148,50,-6],[213,55,13],[-167,61,-14]
]
const duration=6600
export function Result(){
  const target=useRef(null),visible=useVisible(target)
  useLayoutEffect(()=>{
    if(!visible)return
    const node=target.current
    const animations=[]
    function play(element,frames){
      // Hold the first and last poses between beats, including the loop boundary.
      if(frames[0].offset>0)frames.unshift({...frames[0],offset:0})
      frames.push({...frames[frames.length-1],offset:1})
      animations.push(element.animate(frames,{duration,iterations:Infinity,fill:'both'}))
    }
    function clear(){animations.splice(0).forEach(a=>a.cancel())}
    function start(){
      clear()
      if(noMotion.matches)return
      node.querySelectorAll('.piece').forEach((el,i)=>{
        const [x,y,a]=flights[i]
        const enter=i*.033,exit=.879-i*.0145
        const home={transform:'none',opacity:1}
        play(el,[
          {offset:enter,opacity:0,transform:'translate('+x+'px,'+y+'px) rotate('+a+'deg) scale(.5)',easing:'cubic-bezier(.15,.83,.3,1)'},
          {offset:enter+.055,opacity:1,transform:'translate('+-x*.035+'px,'+-y*.04+'px) scale(1.045)',easing:'ease-out'},
          {offset:enter+.087,...home},
          {offset:exit,...home,easing:'ease-in'},
          {offset:exit+.025,opacity:1,transform:'scale(1.06)',easing:'cubic-bezier(.52,.01,.83,.47)'},
          {offset:exit+.116,opacity:0,transform:'translate('+(x*1.65)+'px,'+(i%2?-1:1)*(y+158)+'px) rotate('+(a*2.7)+'deg) scale(.58)'}
        ])
      })
      for(const counter of node.querySelectorAll('.counter')){
        const total=+counter.dataset.total
        play(counter.firstChild,[
          {offset:.25,transform:'translateY(0)',easing:'steps('+total+', end)'},
          {offset:.405,transform:'translateY(-'+100*total/(total+1)+'%)'}
        ])
      }
      play(node.querySelector('.meter-value'),[{offset:.25,strokeDashoffset:'0.44'},{offset:.405,strokeDashoffset:'0'}])
    }
    start()
    noMotion.addEventListener('change',start)
    return ()=>{clear();noMotion.removeEventListener('change',start)}
  },[visible])
  return <div ref={target} className={'result'+(visible?' counting':'')} role="img" aria-label="Результат теста. Освоено 4 темы из 9, 44 процента. Повтори типы ценовой эластичности и факторы эластичности.">
    <div className="piece black-panel"/>
    <div className="piece scorecard"/>
    <Cut src={1} x={36} y={28} w={130} h={25}/>
    <Counter n={4}/>
    <Cut src={1} x={57} y={58} w={36} h={40}/>
    <Cut src={1} x={93} y={58} w={78} h={40}/>
    <svg className="piece meter" viewBox="0 0 64 64" fill="none" strokeWidth="5">
      <circle cx="32" cy="32" r="28.8" stroke="#e9e9e9"/>
      <circle className="meter-value" cx="32" cy="32" r="28.8" stroke="#ffdc00" pathLength="1" transform="rotate(-158.4 32 32)" strokeDasharray=".44 1"/>
    </svg>
    <Counter n={44} suffix="%"/>
    <Cut src={2} x={36} y={107} w={32} h={36}/>
    <Cut src={2} x={69} y={106} w={216} h={37}/>
    <Cut src={2} x={18} y={160} w={275} h={27}/>
    <Cut src={3} x={18} y={191} w={221} h={31}/>
    <Cut src={4} x={18} y={223} w={185} h={29}/>
    <Pointer index={2} part="demo-hand"/>
  </div>
}
