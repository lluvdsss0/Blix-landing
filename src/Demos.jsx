import React,{useEffect,useRef,useState} from 'react'
import {asset,Lines,Pointer,Sprite,useVisible,Upload,noMotion} from './common'
import {steps,questions,copyPrompt,appURL} from './content'
import candles from './candles.json'

export function Battle({active=true}){
  const media=useRef(null)
  const visible=useVisible(media,'120px')
  const [unavailable,setUnavailable]=useState(false)
  useEffect(()=>{
    const video=media.current
    const update=()=>{
      if(active && visible && !noMotion.matches)video.play().catch(e=>{if(e.name!=='AbortError')setUnavailable(true)})
      else video.pause()
    }
    update()
    noMotion.addEventListener('change',update)
    return ()=>{video.pause();noMotion.removeEventListener('change',update)}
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
    const id=setInterval(()=>setPhase(n=>(n+1)%4),2100)
    return ()=>clearInterval(id)
  },[visible,active,round])
  const position=round??phase
  const up=position%2===1
  return <div className={'chart '+(up?'positive':'negative')} ref={target} aria-hidden="true">
    {candles.map(([body,wick],i)=><div className="candle" key={i} style={{transform:'translateY('+movements[position][i]/2.92+'%)',transitionDelay:i*16+'ms'}}>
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
    if(!visible||noMotion.matches)return
    let timer
    function step(index,round,stage){
      setState({index,round,step:stage})
      const next=(index+1)%questions.length
      if(stage==='rest')timer=setTimeout(()=>step(index,round,'swipe'),1450)
      if(stage==='swipe')timer=setTimeout(()=>step(index,index+1,'score'),350)
      if(stage==='score')timer=setTimeout(()=>step(index,round,'slide'),1390)
      if(stage==='slide')timer=setTimeout(()=>step(next,next===0?0:round,'rest'),360)
    }
    step(0,0,'rest')
    return ()=>clearTimeout(timer)
  },[visible])
  const {index,round,step}=state
  const [q,a,b,direction,correct]=questions[index]
  return <div ref={target} className={'quiz '+step+' '+(direction===0?'upper':'lower')+' '+(correct?'right':'wrong')}>
    <div key={index} className="quiz-copy">
      <span className="question">{q}</span>
      <span className="answer up-answer">{a}</span>
      <span className="answer down-answer">{b}</span>
    </div>
    <Chart round={round}/>
  </div>
}
function Result(){
  return <div className="result" aria-label="Результат теста. Освоено 4 темы из 9, 44 процента. Повтори типы ценовой эластичности и факторы эластичности.">
    {[0,1,2,3,4].map(i=><img key={i} className="result-part" style={{'--n':i}} src={asset('result'+i+'.svg')} alt=""/>)}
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
      setError('Выбери PDF, DOC или DOCX')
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
    <button className="inspect-button" ref={opener} onClick={()=>setMode('file')} aria-label="Попробовать выбрать файл или ввести текст" aria-expanded={!!mode}/>
    <div className="inspector"><Sprite index={0}/></div>
    <a className="glass" href={appURL}>
      <img src={asset('glass.svg')} alt="Загрузить"/>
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
          {mode ? <span className="filename">{file||error||'Выбери PDF, DOC или DOCX'}</span>
            : <><span className="placeholder"><img alt="" src={asset('up.svg')}/>PDF, DOC, DOCX</span>
              <span className="picked-file">Микроэкономика.pdf</span></>}
        </label>}
      {mode ? <>
        <span className="local-hint">Пробный режим. Материал остаётся на устройстве.</span>
        <div className="sample-actions">
          <button onClick={exit}>Закрыть</button><a href={appURL}>Открыть Blix</a>
        </div></>
        :<><div className="demo-progress"><i/></div>
          <span className="uploaded" aria-hidden="true">Файл загружен</span></>}
    </div>
    <div className="file-token" aria-hidden="true">PDF</div>
    <Pointer index={0} part="demo-hand"/>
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
    setActual(ok?'Скопировано':'Выдели и скопируй текст')
    clearTimeout(timeout.current)
    timeout.current=setTimeout(()=>setActual(''),ok?5000:14000)
  }
  return <div className={'copy-story '+(actual?'manual':'')}>
    <div className="physicist"><Sprite index={2}/></div>
    <div className="callout">Промпт по ошибкам</div>
    <div className="prompt-text"><strong>Промпт по ошибкам</strong>{copyPrompt}</div>
    <button className="copy-icon" onClick={copy} aria-label="Скопировать промпт">
      <img alt="" src={asset('copy.svg')}/>
    </button>
    <div className="toast" aria-hidden={!actual} role="status">{actual||'Скопировано'}</div>
    <Pointer index={1} part="demo-hand"/>
  </div>
}
function Replay(){
  return <div className="replay">
    <span className="answer">Цена и объём вырастут</span>
    <Battle/>
    <span className="answer">Цена и объём снизятся</span>
  </div>
}
const demos = [UploadStory, Quiz, Result, Replay, CopyStory]
function Step({index,parts}){
  const Story=demos[index],ref=useRef(null)
  const visible=useVisible(ref,'30px')
  const pointer=[0,null,2,null,1][index]
  return <article ref={ref} className={'step step-'+index+(visible?' running':'')}>
    <h3>{parts[0]}</h3><p><Lines lines={parts.slice(1)}/></p>
    {pointer!==null && <div className="dock" data-landing={pointer}/>}
    <Story/>
  </article>
}
export function Steps(){
  return <div className="steps">{steps.map((s,i)=><Step key={i} index={i} parts={s}/>)}</div>
}
