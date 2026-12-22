import React,{useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {asset} from './common'
import {games,social} from './content'
import {Field} from './Field'
import {Bloom} from './Bloom'
import {DragonArena} from './play/DragonArena'
import {resolveAttack} from './play/attack'
import {Candles} from './play/Candles'
import './playground.css'

const directions=['left','up','right']
const keys={ArrowLeft:0,KeyA:0,ArrowDown:0,Space:1,ArrowUp:1,ArrowRight:2,KeyD:2}
const choiceText={
  stock:['Цена вниз','Случайное направление','Цена вверх'],
  duel:['Отступить','Прыгнуть','Прикрыться щитом'],
  plant:['Левый кристалл','Средний кристалл','Правый кристалл']
}
const random=n=>Math.floor(Math.random()*n)

function Table({game}){
  const [aim,setAim]=useState(null)
  const [move,setMove]=useState(null)
  const [progress,setProgress]=useState(0)
  const [orders,setOrders]=useState([])
  const lock=useRef(false),swipe=useRef(null),serial=useRef(0)
  const complete=useCallback(()=>{
    setMove(null)
    lock.current=false
  },[])
  // No study session or uploads: every move is resolved locally.
  const play=useCallback(choice=>{
    if(lock.current)return
    lock.current=true
    setAim(null)
    const id=++serial.current
    if(game==='duel'){
      const result=resolveAttack(directions[choice],choice!==random(3),progress)
      setMove({choice,result,id})
    }else if(game==='stock'){
      const up=choice===1?random(2)===1:choice===2
      setOrders(prev=>[...prev,{id:'order'+id,correct:up}])
      setMove({choice,success:up,id})
    }else{
      const success=choice<3&&choice!==random(3)
      setProgress(level=>Math.max(0,(level===5?0:level)+(success?1:-1)))
      setMove({id,choice,success})
    }
  },[game,progress])
  const endBattle=useCallback(()=>{
    if(move?.result?.correct)setProgress(value=>(value+1)%5)
    complete()
  },[move,complete])
  useEffect(()=>{
    if(!move||game==='duel')return
    const timer=setTimeout(complete,game==='plant'?progress===5?1320:570:395)
    return ()=>clearTimeout(timer)
  },[game,move,progress,complete])
  useEffect(()=>{
    const down=e=>{
      if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||!(e.code in keys))return
      if(e.code==='Space'&&e.target.closest('button,a'))return
      e.preventDefault()
      if(!e.repeat)play(keys[e.code])
    }
    window.addEventListener('keydown',down)
    return ()=>window.removeEventListener('keydown',down)
  },[play])
  const aimAt=e=>{
    const rect=e.currentTarget.getBoundingClientRect()
    const dx=e.clientX-swipe.current.x,dy=e.clientY-swipe.current.y
    if(Math.hypot(dx,dy)<13){
      if(game==='stock')return e.clientY<rect.top+rect.height*.5?2:0
      return Math.max(0,Math.min(2,Math.floor(3*(e.clientX-rect.left)/rect.width)))
    }
    if(Math.abs(dx)>Math.abs(dy))return dx<0?0:2
    if(game==='stock')return dy<0?2:0
    return 1
  }
  const start=e=>{
    if(e.button!==0||!e.isPrimary||lock.current||e.target.closest('[data-crystal]'))return
    e.currentTarget.setPointerCapture(e.pointerId)
    swipe.current={x:e.clientX,y:e.clientY,id:e.pointerId}
    setAim(aimAt(e))
  }
  function stop(){swipe.current=null;setAim(null)}
  return <>
    <div className={'play-frame '+game} aria-label={games.find(g=>g.id===game).title} role="group"
      onPointerDown={start} onPointerMove={e=>{if(e.pointerId===swipe.current?.id)setAim(aimAt(e))}}
      onPointerUp={e=>{if(e.pointerId===swipe.current?.id){const pick=aimAt(e);stop();play(pick)}}}
      onPointerCancel={stop} onLostPointerCapture={e=>{if(e.currentTarget===e.target)stop()}} onContextMenu={e=>e.preventDefault()}>
      {game==='duel'&&<DragonArena result={move?.result} aim={directions[aim]}
        streak={progress} complete={endBattle}/>}
      {game==='stock'&&<div className="exchange-demo" data-rise={move?.success}>
        <Candles round="landing" outcomes={orders} animate/>
      </div>}
      {game==='plant'&&<Bloom level={progress} move={move} onPick={play}/>}
    </div>
    <div className="key-row" role="group" aria-label="Управление игрой">
      {directions.map((direction,i)=><button key={direction}
        className="game-key" data-active={aim===i||move?.choice===i}
        onPointerDown={()=>{if(!lock.current)setAim(i)}} onPointerLeave={()=>setAim(null)}
        onPointerCancel={stop} onPointerUp={()=>setAim(null)}
        onClick={()=>play(i)} aria-label={choiceText[game][i]} title={choiceText[game][i]}
        aria-keyshortcuts={['ArrowLeft','Space','ArrowRight'][i]}>
        {i===1?'Пробел':<svg width="19" height="22" viewBox="0 0 19 22" aria-hidden="true">
          <path fill="currentColor" d={i?'M2 1Q1 1 1 3V19Q1 21 3 20L18 12Q20 11 18 10Z':'M17 1Q18 1 18 3V19Q18 21 16 20L1 12Q-1 11 1 10Z'}/>
        </svg>}
      </button>)}
    </div>
  </>
}

const fromHash=()=>games.find(item=>location.hash==='#play/'+item.id)?.id
export function Playground(){
  const ref=useRef(null)
  const [game,select]=useState(fromHash)
  const source=useRef(null)
  useEffect(()=>{
    function sync(){
      const next=fromHash()
      if(next&&!ref.current.open)source.current=document.activeElement
      select(next)
    }
    window.addEventListener('hashchange',sync)
    return ()=>window.removeEventListener('hashchange',sync)
  },[])
  useLayoutEffect(()=>{
    const dialog=ref.current
    if(game){
      if(!dialog.open){
        dialog.showModal()
        dialog.scrollTop=0
        dialog.focus({preventScroll:true})
      }
    }else if(dialog.open){
      dialog.close()
      const locationTarget=document.getElementById(location.hash.slice(1))
      if(locationTarget)locationTarget.scrollIntoView()
      else source.current?.focus({preventScroll:true})
    }
  },[game])
  function choose(id){
    if(id===game)return
    select(id)
    // A local HTML preview can restrict History API writes. Gameplay is local.
    const hash='#play/'+id
    try{history.replaceState(history.state,'',hash)}
    catch{location.hash=hash}
  }
  function switchWithKeys(e){
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return
    e.preventDefault()
    const step=e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1
    const next=(games.findIndex(g=>g.id===game)+step+games.length)%games.length
    choose(games[next].id)
    e.currentTarget.children[next].focus({preventScroll:true})
  }
  function exit(e){
    e.preventDefault()
    if(source.current)history.back()
    else{
      history.replaceState(history.state,'',location.pathname+location.search)
      select(undefined)
    }
  }
  return <dialog className="playground" ref={ref} aria-labelledby="developing" onCancel={exit}>
    {game&&<section className="play-page">
      <Field name="play"/>
      <header>
        <a href="#home" aria-label="На главную" className="logo"><img alt="Blix" src={asset('blix.svg')}/></a>
        <nav aria-label="Меню"><a href="#contacts">Контакты</a>
          <a href={'#play/'+game} aria-current="page" onClick={e=>e.preventDefault()}>Приложение</a>
        </nav>
      </header>
      <div className="play-intro">
        <h1 id="developing">Сервис пока в разработке...</h1>
        <p>Но мы делаем всё, чтобы ты смог<br/> скорее им воспользоваться!</p>
        <a className="button" href={social.telegram} target="_blank" rel="noopener noreferrer">Узнавать об анонсах</a>
      </div>
      <button type="button" className="peek-back" aria-label="Вернуться на лендинг" onClick={exit}>
        <img src={asset('portal1.webp')} alt=""/>
      </button>
      <div className="play-desk">
        <div className="play-tabs" role="group" aria-label="Выбор игры" onKeyDown={switchWithKeys}>
          {games.map(item=><button type="button" key={item.id} aria-label={item.title} title={item.title}
            aria-pressed={item.id===game} onClick={e=>{
              choose(item.id)
              if(e.detail)ref.current.focus({preventScroll:true})
            }}>
            <img alt="" draggable="false" src={asset(item.id+'.svg')}/>
          </button>)}
        </div>
        <Table key={game} game={game}/>
      </div>
    </section>}
  </dialog>
}
