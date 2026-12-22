import React, {useEffect, useRef, useState} from 'react'
import footerWordmark from './ui/footer-wordmark.svg'
import {appURL,features,games,reviews,social,fieldColor} from './content'
import {asset,Heading,Lines,Sprite,Upload,useVisible} from './common'
import {FriendsArt} from './FriendsArt'
import {useRail,wrap} from './rail'
import {Playground} from './Playground'
import {Cast} from './Cast'
import {Bloom} from './Bloom'
import {Battle,Chart,Steps} from './Demos'
import {Field,Portal,Trails,useStory} from './motion'



function Hero({onSelect}){
  return <section className="hero" id="home">
    <Field name="hero"/>
    <header>
      <a href="#home" aria-label="Blix" className="logo"><img alt="blix" src={asset('blix.svg')}/></a>
      <nav aria-label="Меню"><a href="#contacts">Контакты</a><a href={appURL}>Приложение</a></nav>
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

function Games({selection}){
  const rail=useRail(3,el=>el.querySelector('.game-card').getBoundingClientRect().width*.90,selection.index)
  const last=useRef(selection)
  useEffect(()=>{
    if(selection!==last.current){last.current=selection;rail.choose(selection.index)}
  },[selection])
  return <section className="games" id="games">
    <Portal index={0}/>
    <Heading>{['Мы хотим, чтобы твое «еще пять','минуточек» относилось и к учебе']}</Heading>
    <p className="lead">Выбирай мини-игру и усваивай<br/> материал в интерактиве</p>
    <div className="game-nav" role="group" aria-label="Выбор мини-игры" onKeyDown={e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      const next=wrap(rail.index+(e.key==='ArrowRight'?1:-1),3)
      rail.choose(next); e.currentTarget.children[next].focus()
    }}>
      {games.map((g,i)=><button key={g.id} aria-pressed={i===rail.index} aria-label={g.title} onClick={()=>rail.choose(i)}>
        <img src={asset(g.id+'.svg')} alt=""/>
      </button>)}
    </div>
    <div className="deck" {...rail.bind} role="region" aria-label="Мини-игры">
      {games.map(({id,title,copy},i)=>{
        const offset=rail.offset(i),away=Math.abs(offset)
        const current=i===rail.index
        const depth=Math.min(1,away)
        const pose={
          '--dx':offset,'--depth':depth,'--angle':Math.max(-1,Math.min(1,offset)),
          opacity:Math.min(1,Math.max(0,(1.5-away)*2.35)),zIndex:current?3:0
        }
        return <article key={id} style={pose} className={'game-card '+id+' '+(current?'current':offset<0?'before':'after')}
          aria-label={title} aria-current={current?'true':undefined}>
          <div className="game-top"><span className="game-symbol"><img src={asset(id+'-dark.svg')} alt=""/></span><h3>{title}</h3></div>
          <div className="game-media">
            {i===0?<Chart active={current}/>:i===1?<Battle active={current}/>:<Bloom active={current}/>}
          </div>
          <p><Lines lines={copy}/></p>
          <a className="button small" href={'#play/'+id} tabIndex={current?0:-1}>Загрузить статью</a>
          {!current && <button className="pick-card" tabIndex={-1} aria-label={'Выбрать «'+title+'»'} onClick={()=>rail.choose(i)}/>}
        </article>
      })}
      <div className="deck-mask" style={{opacity:Math.cos(Math.PI*rail.phase)**2}} aria-hidden="true"/>
    </div>
  </section>
}
function Characters(){
  return <section className="characters" id="characters">
    <Portal index={2}/>
    <Heading>{['Новая тема','Новый образ спутника']}</Heading>
    <p className="lead">У каждого в нашем комьюнити Blix свой<br/> персонаж. Твой спутник — отражение твоих<br/> знаний: он меняется по мере твоего прогресса!</p>
    <Cast/>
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
          onFocus={()=>setActive(i)} aria-pressed={active===i}><Lines lines={lines}/></button>)}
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
  const rail=useRail(reviews.length,el=>el.getBoundingClientRect().width)
  const {index}=rail
  const locked=useRef(false)
  const choose=useRef(rail.choose)
  choose.current=rail.choose
  useEffect(()=>{
    const el=ref.current
    let last=0,frame
    function update(){
      const b=el.getBoundingClientRect()
      if(b.top>innerHeight||b.bottom<0){locked.current=false;return}
      if(locked.current)return
      const span=Math.min(.28*innerHeight,b.height*.48)
      const n=Math.max(0,Math.min(2,Math.round((innerHeight*.5-b.top-b.height*.5)/span+1)))
      if(last!==n){choose.current(n);last=n}
    }
    const change=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
    window.addEventListener('scroll',change,{passive:true})
    update()
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',change)}
  },[])
  return <section className="reviews" id="reviews" aria-label="Отзывы">
    <Portal index={1}/>
    <div className="review-stack" ref={ref} {...rail.bind} onPointerDownCapture={()=>{locked.current=true}} role="group" aria-roledescription="Карусель" tabIndex={0}
      aria-label={'Отзыв '+(index+1)+' из 3. Используй стрелки для переключения.'}
      onKeyDown={e=>{
        locked.current=true
        if(e.key==='Enter'||e.key===' '){e.preventDefault();rail.by(1)}
        else rail.bind.onKeyDown(e)
      }}
      onClick={()=>rail.by(1)}>
      <div className="back-two"/><div className="back-one"/>
      {reviews.map((item,i)=><article key={i}
        className="review" aria-hidden={i!==index}
        style={{'--shift':rail.offset(i),'--away':Math.min(1,Math.abs(rail.offset(i))),zIndex:i===index?2:1}}>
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
      <a href="#socials">Контакты</a><a href={appURL}>Приложение</a>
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
      <img alt="" src={footerWordmark}/><Field name="footer"/>
    </a>
  </footer>
}
export function App(){
  const [game,setGame]=useState({index:0})
  useStory()
  return <><div className="stage">
    <main>
      <Hero onSelect={index=>setGame({index})}/>
      <section id="how" className="how">
        <Heading>{['Прочитал и все забыл...','Мы поможем тебе запомнить!']}</Heading>
        <Steps/>
      </section>
      <Games selection={game}/>
      <Characters/>
      <Friends/>
      <Reviews/>
      <Closing/>
    </main>
    <Footer/>
    <Trails/>
  </div><Playground/></>
}
