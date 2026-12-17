import React, {useEffect, useRef, useState} from 'react'
import {appURL,features,games,groups,reviews,social,fieldColor} from './content'
import {asset,Heading,Lines,Sprite,Upload,Pointer,useSwipe,useVisible} from './common'
import {FriendsArt} from './FriendsArt'
import {Cast} from './Cast'
import {Bloom} from './Bloom'
import {Battle,Chart,Steps} from './Demos'
import {Field,Portal,Trails,useStory} from './motion'

const wrap=n=>(n%3+3)%3

function Hero({onSelect}){
  return <section className="hero" id="home">
    <Field name="hero"/>
    <header>
      <a href="#home" aria-label="Blix" className="logo"><img alt="blix" src={asset('blix.svg')}/></a>
      <nav aria-label="Меню"><a href="#contacts">Контакты</a><a href={appURL}>MVP</a></nav>
      <Upload/>
    </header>
    <Heading hero>{['Играй и разбирайся','в сложном материале']}</Heading>
    <div className="actions">
      <a className="button white" href={social.telegram}>Узнавать об анонсах</a>
      <Upload/>
    </div>
    <div className="launch" aria-label="Выбери мини-игру">
      {games.map((g,i)=><a key={g.id} aria-label={'К мини-игре «'+g.title+'»'} href="#games"
        className="launch-icon" onClick={()=>onSelect(i)}>
        <img alt="" src={asset(g.id+'.svg')}/>
      </a>)}
    </div>
  </section>
}

function Games({index,setIndex}){
  const swipe=useSwipe(d=>setIndex(wrap(index+d)))
  return <section className="games" id="games">
    <Portal index={0}/>
    <Heading>{['Мы хотим, чтобы твое «еще пять','минуточек» относилось и к учебе']}</Heading>
    <p className="lead">Выбирай мини-игру и усваивай<br/> материал в интерактиве</p>
    <div className="game-nav" role="group" aria-label="Выбор мини-игры" onKeyDown={e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      const next=wrap(index+(e.key==='ArrowRight'?1:-1))
      setIndex(next); e.currentTarget.children[next].focus()
    }}>
      {games.map((g,i)=><button key={g.id} aria-pressed={i===index} aria-label={g.title} onClick={()=>setIndex(i)}>
        <img src={asset(g.id+'.svg')} alt=""/>
      </button>)}
    </div>
    <div className="deck" {...swipe}>
      {games.map(({id,title,copy},i)=>{
        const offset=wrap(i-index+1)-1
        const current=offset===0
        return <article key={id} className={'game-card '+id+' '+['before','current','after'][offset+1]}
          aria-label={title} aria-current={current?'true':undefined}>
          <div className="game-top"><span className="game-symbol"><img src={asset(id+'-dark.svg')} alt=""/></span><h3>{title}</h3></div>
          <div className="game-media">
            {i===0?<Chart active={current}/>:i===1?<Battle active={current}/>:<Bloom active={current}/>}
          </div>
          <p><Lines lines={copy}/></p>
          <a className="button small" href={appURL} tabIndex={current?0:-1}>Загрузить</a>
          {!current && <button className="pick-card" tabIndex={-1} aria-label={'Выбрать «'+title+'»'} onClick={()=>setIndex(i)}/>}
        </article>
      })}
      <div className="deck-mask" aria-hidden="true"/>
    </div>
  </section>
}
function Characters(){
  const [index,setIndex]=useState(0)
  const [direction,setDirection]=useState(0)
  const [zoom,setZoom]=useState(0)
  const info=useRef(null)
  const target=useRef(null),visible=useVisible(target,'50px')
  const go=d=>{if(!d)return;setDirection(d);setIndex(old=>wrap(old+d));setZoom(0)}
  const swipe=useSwipe(go)
  return <section className="characters" id="characters">
    <Portal index={2}/>
    <Heading>{['Новая тема','Новый образ спутника']}</Heading>
    <p className="lead">У каждого в нашем комьюнити Blix свой<br/> персонаж. Твой спутник — отражение твоих<br/> знаний: он меняется по мере твоего прогресса!</p>
    <div className="actions"><button className="button white" onClick={()=>info.current.showModal()}>Узнать больше</button><Upload/></div>
    <div ref={target} className={'roster'+(visible?' running':'')} {...swipe} aria-live="polite">
      <div key={index} className={'roster-inner'+(direction?' moved':'')} style={{'--direction':direction}}>
        <Cast row={index} selected={zoom}/>
        {groups[index].map(([label,color],i)=><button className={'tag tag-'+i} key={label} style={{'--color':color}}
          aria-pressed={zoom===i+1} onClick={()=>setZoom(zoom===i+1?0:i+1)}><i/>{label}</button>)}
      </div>
    </div>
    <div className="roster-nav">
      <button onClick={()=>go(-1)} aria-label="Предыдущие персонажи"><img src={asset('arrow-left.svg')} alt=""/></button>
      <div className="page-choose">
        <div className="pages">{groups.map((_,i)=><button key={i} aria-label={'Группа персонажей '+(i+1)} aria-pressed={index===i} onClick={()=>go(i-index)}/>)}</div>
        <span>Выбери свою сферу</span>
      </div>
      <button onClick={()=>go(1)} aria-label="Следующие персонажи"><img src={asset('arrow-right.svg')} alt=""/></button>
    </div>
    <dialog ref={info} onClick={e=>{if(e.target===info.current)info.current.close()}} aria-labelledby="more">
      <div className="detail">
        <h3 id="more">Как меняется спутник?</h3>
        <div className="dialog-art"><Cast row={index}/></div>
        <p>Изучай новые темы и открывай образы для своего персонажа. У физика появится призма, у биолога — лупа. Рядом с каждым спутником живёт питомец.</p>
        <div className="dialog-actions"><button className="button white" onClick={()=>info.current.close()}>Закрыть</button><Upload/></div>
      </div>
    </dialog>
  </section>
}
function Friends(){
  const [active,setActive]=useState(2)
  const target=useRef(null),onScreen=useVisible(target)
  return <section className="friends" id="friends">
    <Portal index={4}/>
    <Heading>{['Кажется, пора','позвать друзей']}</Heading>
    <a className="button try" href={appURL}>Попробовать</a>
    <div className="friend-row" ref={target}>
      <div className="friend-nav" role="group" aria-label="Играй с друзьями">
        {features.map((lines,i)=><button key={i} aria-label={lines.join(' ')} onPointerEnter={()=>setActive(i)} onClick={()=>setActive(i)}
          onFocus={()=>setActive(i)} aria-pressed={active===i}><Lines lines={lines}/>{active===i&&onScreen&&<Pointer index={5} part="demo-hand"/>}</button>)}
      </div>
      <div className={'friend-picture'+(onScreen?' running':'')}>
        {features.map((lines,i)=><div key={i} aria-hidden={i!==active}
          className={'friend-scene'+(i===active?' show':'')}>
          <FriendsArt index={i} label={lines.join(' ')} playing={i===active}/>
        </div>)}
      </div>
    </div>
  </section>
}
function Reviews(){
  const ref=useRef(null)
  const [index,setIndex]=useState(0)
  const [previous,setPrevious]=useState(-1)
  const [direction,setDirection]=useState(1)
  const position=useRef(0)
  const choose=(n,d)=>{
    if(n===position.current)return
    setPrevious(position.current)
    setDirection(d||Math.sign(n-position.current))
    position.current=n;setIndex(n)
  }
  useEffect(()=>{
    const el=ref.current
    let last=-1,raf
    const update=()=>{
      const b=el.getBoundingClientRect()
      const height=window.innerHeight
      if(b.top>height || b.bottom<0){last=-1;return}
      const span=Math.min(.29*height,b.height*.55)
      const n=Math.max(0,Math.min(2,Math.floor((height*.5-b.top-b.height*.5)/span+1.5)))
      if(last!==n){choose(n);last=n}
    }
    const change=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(update)}
    window.addEventListener('scroll',change,{passive:true});window.addEventListener('resize',change)
    update()
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('scroll',change);window.removeEventListener('resize',change)}
  },[])
  const swipe=useSwipe(d=>choose(wrap(index+d),d))
  return <section className="reviews" id="reviews" aria-label="Отзывы">
    <Portal index={1}/>
    <div className="review-stack" ref={ref} {...swipe} role="group" aria-roledescription="Карусель" tabIndex={0}
      aria-label={'Отзыв '+(index+1)+' из 3. Используй стрелки для переключения.'}
      onKeyDown={e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='Enter'||e.key===' '){
          e.preventDefault()
          const d=e.key==='ArrowLeft'?-1:1
          choose(wrap(index+d),d)
        }
      }}
      onClick={e=>{if(!window.getSelection().toString())choose(wrap(index+1),1)}}>
      <div className="back-two"/><div className="back-one"/>
      {reviews.map((item,i)=><article key={i}
        className={'review '+(i===index?'reading':i===previous?'leaving':'waiting')}
        aria-hidden={i!==index} style={{'--dir':direction}}>
        <div className="rating">
          <div className="badge" style={{'--color':fieldColor(item.field)}}><i/>{item.field}</div>
          <div className={'review-pic pic-'+i}>
            {i===0?<img src={asset('winner.svg')} alt=""/>:<Sprite row={i===1?1:0} index={i===1?0:1}/>}
          </div>
          <img className="stars" src={asset('stars.svg')} alt="5 из 5"/>
        </div>
        <blockquote>{item.lines?<Lines lines={item.lines}/>:item.text}</blockquote>
        <div className="author">{item.name}<small>{item.detail}</small></div>
      </article>)}
    </div>
  </section>
}
function Closing(){
  return <section className="closing">
    <Portal index={5}/>
    <div className="closing-bg">
      <Field name="end"/>
    </div>
    <Heading>{['Начни с любопытства.','Выйди с новым знанием.']}</Heading>
    <p className="lead">Наверняка у тебя уже есть статья, до которой всё<br/> не доходили руки. С неё и начнём.</p>
    <Upload/>
  </section>
}
function Footer(){
  
  return <footer id="contacts">
    <p>Играй и разбирайся<br/>в сложном материале</p>
    <nav aria-label="Контакты и приложение">
      <a href="#socials">Контакты</a><a href={appURL}>MVP</a>
    </nav>
    <div className="socials" id="socials">
      <span>Мы в соцсетях</span>
      <div>
        <a href={social.vk} title="Blix ВКонтакте" target="_blank" rel="noopener noreferrer">
          <img alt="" src={asset('vk.svg')}/>VK
        </a>
        <a href={social.telegram} title="Blix в Telegram" target="_blank" rel="noopener noreferrer">
          <img alt="" src={asset('telegram.svg')}/>Telegram
        </a>
      </div>
    </div>
    <a className="brand-bottom" href="#home" aria-label="В начало страницы">
      <img alt="" src={asset('logo-base.svg')}/><Field name="footer"/>
    </a>
  </footer>
}
export function App(){
  const [game,setGame]=useState(0)
  useStory()
  return <div className="stage">
    <main>
      <Hero onSelect={setGame}/>
      <section id="how" className="how">
        <Heading>{['Прочитал и все забыл...','Мы поможем тебе запомнить!']}</Heading>
        <Steps/>
      </section>
      <Games index={game} setIndex={setGame}/>
      <Characters/>
      <Friends/>
      <Reviews/>
      <Closing/>
    </main>
    <Footer/>
    <Trails/>
  </div>
}
