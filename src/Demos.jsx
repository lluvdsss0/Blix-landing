import React,{useEffect,useRef,useState} from 'react'
import uploadBackground from './ui/upload-background.svg'
import {asset,Lines,typeset,useVisible,noMotion,mobile} from './common'
import {steps,questions,copyPrompt,appURL} from './content'
import {useRail} from './rail'
import {Portal} from './Portal'
import {Result} from './Result'
import candles from './candles.json'

export function Battle({active=true}){
  const media=useRef(null)
  const visible=useVisible(media,'120px')
  const [unavailable,setUnavailable]=useState(false)
  useEffect(()=>{
    const video=media.current
    const replay=video.closest('.replay')
    const rate=1.17
    video.playbackRate=rate
    // Keep the tap and both answers on the movie clock through buffering,
    // loop boundaries, background tabs and delayed mobile playback.
    const sync=()=>{
      if(!replay||noMotion.matches||!Number.isFinite(video.duration))return
      replay.style.setProperty('--duel',video.duration/rate+'s')
      const timestamp=video.currentTime*1000/rate
      const paused=video.paused||video.readyState<3
      for(const node of replay.querySelectorAll('.answer,.demo-hand')){
        node.style.animationPlayState=paused?'paused':'running'
        for(const animation of node.getAnimations()){
          if(animation.animationName && Math.abs(animation.currentTime-timestamp)>40)
            animation.currentTime=timestamp
        }
      }
    }
    const events=['playing','pause','waiting','timeupdate','loadedmetadata','seeked']
    if(replay)for(const event of events)video.addEventListener(event,sync)
    const update=()=>{
      if(active && visible && !noMotion.matches)video.play().catch(e=>{if(e.name!=='AbortError')setUnavailable(true)})
      else video.pause()
    }
    update()
    noMotion.addEventListener('change',update)
    return ()=>{
      for(const event of events)video.removeEventListener(event,sync)
      video.pause()
      noMotion.removeEventListener('change',update)
    }
  },[visible,active])
  return <div className={'battle'+(unavailable?' still':'')}>
    <video muted playsInline loop preload="none" disablePictureInPicture aria-hidden="true" poster={asset('duel.webp')} ref={media} src={asset('dragon.mp4')} onPlaying={()=>setUnavailable(false)} />
  </div>
}
const movements=[[0,0,0,0,0,0,0,0,0,0,0,0],[12,4,0,8,-9,-18,-21,-8,2,23,-22,-73],[0,-4,10,-4,-10,-15,-9,24,24,50,67,48],[9,12,22,17,5,-12,-15,-28,-5,20,7,-46]]
export function Chart({round,active=true}){
  const target=useRef(null),visible=useVisible(target)
  const [phase, setPhase]=useState(0)
  useEffect(()=>{
    if(round!==undefined||!visible||!active||noMotion.matches)return
    const id=setInterval(()=>setPhase(n=>(n+1)%4),1740)
    return ()=>clearInterval(id)
  },[visible,active,round])
  const position=round??phase
  const up=position%2===1
  return <div className={'chart '+(up?'positive':'negative')} ref={target} aria-hidden="true">
    {candles.map(([body,wick],i)=><div className="candle" key={i} style={{transform:'translateY('+movements[position][i]/2.92+'%)',transitionDelay:i*13+'ms'}}>
      {[wick,body].map(([x,y,w,h,r],idx)=><i key={idx} style={{left:x/4.08+'%',top:y/2.92+'%',width:w/4.08+'%',height:h/2.92+'%',borderRadius:r/w*100+'% / '+r/h*100+'%'}}/>)}
    </div>)}
    <img alt="" className="chart-grid" src={asset('grid.svg')}/>
    <img alt="" className="chart-glow" src={asset('chart-glow.svg')}/>
  </div>
}
function Quiz(){
  const target=useRef(null)
  const visible=useVisible(target)
  const [state,setState]=useState({index:0,round:0,step:'rest'})
  useEffect(()=>{
    if(!visible)return
    // The swipe, the arrow and the answer all use the same local clock.
    // No chain of timeouts to drift during pauses or a fast scroll back.
    const hand=target.current.querySelector('.demo-hand')
    let frame,last=''
    function update(){
      const animation=hand.getAnimations()[0]
      if(animation){
        const {currentIteration,progress}=animation.effect.getComputedTiming()
        const index=(currentIteration||0)%questions.length
        const step=progress<.397?'rest':progress<.508?'swipe':progress<.895?'score':'slide'
        const round=index+(progress>=.508?1:0)
        if(last!==index+step){
          last=index+step
          setState({index,round,step})
        }
      }
      frame=requestAnimationFrame(update)
    }
    const resume=()=>{
      cancelAnimationFrame(frame)
      if(!noMotion.matches)update()
    }
    noMotion.addEventListener('change',resume)
    resume()
    return ()=>{
      cancelAnimationFrame(frame)
      noMotion.removeEventListener('change',resume)
    }
  },[visible])
  const {index,round,step}=state
  const [q,a,b,direction,correct]=questions[index]
  return <div ref={target} className={'quiz '+(visible?'playing ':'')+step+' '+(direction===0?'upper':'lower')+' '+(correct?'right':'wrong')}>
    <div key={index} className="quiz-copy">
      <span className="question">{typeset(q)}</span>
      <span className="answer up-answer">{typeset(a)}</span>
      <span className="answer down-answer">{typeset(b)}</span>
    </div>
    <Chart round={round}/>
    <i aria-hidden="true" className="demo-hand"/>
  </div>
}
function UploadStory(){
  const [mode,setMode]=useState(null)
  const [file,setFile]=useState('')
  const [note,setNote]=useState('')
  const [error,setError]=useState('')
  const target=useRef(null)
  const opener=useRef(null)
  const select=files=>{
    const f=files?.[0]
    if(!f)return
    setMode('file')
    if(!/\.(pdf|docx?)$/i.test(f.name)){
      setFile('')
      setError('Выбери PDF, DOC или\u00a0DOCX')
    }else{
      setFile(f.name)
      setError('')
    }
  }
  const exit=()=>{
    setMode(null);setFile('');setError('');setNote('')
    if(target.current)target.current.value=''
    opener.current?.focus({preventScroll:true})
  }
  return <div className={'upload-story'+(mode?' interactive':'')} aria-label="Пример загрузки статьи в Blix"
    onKeyDown={e=>{if(e.key==='Escape')exit()}}>
    <a className="glass" ref={opener} href={appURL}>
      <img src={uploadBackground} alt=""/><span>Загрузить статью</span>
    </a>
    <div className="upload-dialog" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();select(e.dataTransfer.files)}}>
      <strong>Добавить материал</strong>
      <div className="file-format">
        <button aria-pressed={mode!=='text'} onClick={()=>setMode('file')}>Файл</button>
        <button aria-pressed={mode==='text'} onClick={()=>setMode('text')}>Текст</button>
      </div>
      {mode==='text'
        ?<textarea aria-label="Текст статьи" autoFocus placeholder="Вставь текст статьи" value={note} onChange={e=>setNote(e.target.value)}/>
        :<label className="file-drop">
          <input ref={target} type="file" accept=".pdf,.doc,.docx" aria-label="Выбрать PDF, DOC или DOCX"
            onClick={()=>setMode('file')} onChange={e=>select(e.target.files)}/>
          {mode ? <span className="filename">{file||error||'Выбери PDF, DOC или\u00a0DOCX'}</span>
            : <><span className="placeholder"><img alt="" src={asset('up.svg')}/>PDF, DOC, DOCX</span>
              <span className="picked-file">Микроэкономика.pdf</span></>}
        </label>}
      {mode ? <>
        <span className="local-hint">Пробный режим. Материал остаётся на&nbsp;устройстве.</span>
        <div className="sample-actions">
          <button onClick={exit}>Закрыть</button><a href={appURL}>Открыть Blix</a>
        </div></>
        :<><div className="demo-progress"><i/></div>
          <span className="uploaded" aria-hidden="true">Файл загружен</span></>}
    </div>
    <div className="file-token" aria-hidden="true">PDF</div>
    <i aria-hidden="true" className="demo-hand"/>
  </div>
}
function CopyStory(){
  const [actual,setActual]=useState('')
  const timeout=useRef()
  useEffect(()=>()=>clearTimeout(timeout.current),[])
  const copy=async()=>{
    let ok=false
    try{
      await navigator.clipboard.writeText(copyPrompt)
      ok=true
    }catch{
      const field=document.createElement('textarea')
      field.value=copyPrompt;field.style.cssText='position:fixed;left:-2000px;top:0'
      document.body.appendChild(field);field.select()
      try{ok=document.execCommand('copy')}catch{}
      field.remove()
    }
    setActual(ok?'Скопировано':'Выдели и\u00a0скопируй текст')
    clearTimeout(timeout.current)
    timeout.current=setTimeout(()=>setActual(''),ok?5000:14000)
  }
  return <div className={'copy-story '+(actual?'manual':'')}>
    <div className="callout">Промпт по&nbsp;ошибкам</div>
    <div className="prompt-text"><strong>Промпт по&nbsp;ошибкам</strong>{typeset(copyPrompt)}</div>
    <button className="copy-icon" onClick={copy} aria-label="Скопировать промпт">
      <img alt="" src={asset('copy.svg')}/>
    </button>
    <div className="toast" aria-hidden={!actual} role="status">{actual||'Скопировано'}</div>
    <i aria-hidden="true" className="demo-hand"/>
  </div>
}
function Replay(){
  return <div className="replay">
    <span className="answer">Цена и&nbsp;объём вырастут</span>
    <Battle/>
    <span className="answer">Цена и&nbsp;объём снизятся</span>
    <i aria-hidden="true" className="demo-hand"/>
  </div>
}
const demos = [UploadStory, Quiz, Result, Replay, CopyStory]
function Step({index,parts,offset}){
  const Story=demos[index],ref=useRef(null)
  const visible=useVisible(ref,'30px')
  return <article ref={ref} style={{'--slot':offset}} className={'step step-'+index+(visible?' running':'')}>
    <span className="step-no" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
    <h3>{typeset(parts[0])}</h3><p><Lines lines={parts.slice(1)}/></p>
    <Story/>
  </article>
}
export function Steps(){
  const rail=useRail(steps.length,el=>mobile.matches?el.querySelector('.step').getBoundingClientRect().width*1.046:0)
  return <div className="steps" {...rail.bind} role="region" aria-label="Как работает Blix">
    {steps.map((s,i)=><Step key={i} index={i} parts={s} offset={rail.offset(i)}/>)}
    <Portal index={3}/>
  </div>
}
