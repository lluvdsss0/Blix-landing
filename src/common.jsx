import React, {useEffect, useRef, useState} from 'react'
import {appURL} from './content'


export const asset = file => './assets/' + file
export const clamp = value => Math.max(0, Math.min(1, value))
export const smooth = value => { const t=clamp(value); return t*t*(3-2*t) }
export const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
export const mobile = window.matchMedia('(max-width: 899px)')
export function SiteHeader({game}){
  return <header className="site-header">
    <a href="#home" aria-label="Blix — на главную" className="logo">
      <img alt="Blix" src={asset('blix.svg')}/>
    </a>
    <nav aria-label="Меню">
      <a href="#contacts">Соцсети</a>
      <a href={game?'#play/'+game:appURL} aria-current={game?'page':undefined}
        onClick={game?e=>e.preventDefault():undefined}>Приложение</a>
    </nav>
  </header>
}
export function useVisible(element, margin='0px') {
  const [visible,setVisible] = useState(false)
  useEffect(()=>{
    const watcher=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:margin})
    if(element.current)watcher.observe(element.current)
    return ()=>watcher.disconnect()
  },[element,margin])
  return visible
}
// Keep short Russian function words with the following word, including
// chains like “и к учёбе”. Apply only to display copy, never the clipboard.
const joinNext=/^[«“(]?(?:а|и|но|да|или|что|чтобы|не|ни|в|во|на|у|с|со|к|ко|о|об|обо|из|из-за|из-под|за|для|по|под|от|до|без|про|при|перед|над|через|между|после|вместо)$/iu
export function typeset(text){
  return text.replace(/(\S+) /gu,(match,word)=>joinNext.test(word)?word+'\u00a0':match)
}
export function Lines({lines}) {
  return lines.map((line,i)=><React.Fragment key={i}>{i>0 && <><br/>{' '}</>}{typeset(line)}</React.Fragment>)
}
export function Upload({className='',icon=true,children}) {
  return <a className={'button upload '+className} href={appURL}>
    {icon && <img src={asset('up.svg')} alt=""/>}{children||'Загрузить статью'}
  </a>
}
export function Heading({children,hero=false}) {
  const H=hero?'h1':'h2'
  return <H className={hero?'intro-title':'reveal-title'}>
    {children.map((line,i)=><React.Fragment key={line}>
      {i>0 && <><br/>{' '}</>}
      {typeset(line).split(' ').map((group,j)=><React.Fragment key={j}>
        {j>0&&' '}<span className="word-group">{group.split('\u00a0').map((word,k)=>
          <React.Fragment key={k}>{k>0&&' '}<span className="word">{word}</span></React.Fragment>
        )}</span>
      </React.Fragment>)}
    </React.Fragment>)}
  </H>
}
export const pointers = [['blue','Экономист'],['ink','Литератор'],['lime','Биолог'],['teal','Астроном'],['coral','Историк'],['violet','Художник']]
// Coordinates on the three 2172 × 724 artwork sheets. Boundaries follow the
// transparent space between neighbours, including the prism and scales.
const partitions=[
  [[[191,0],[191,115],[178,157],[185,165],[182,189],[173,213],[173,362]],
   [[353,0],[353,362]],[[518,0],[508,143],[483,193],[484,203],[511,225],[511,362]],
   [[683,0],[683,240],[696,254],[696,362]],[[860,0],[860,120],[905,150],[905,217],[888,231],[888,362]]],
  [[[199,0],[199,213],[186,237],[195,329],[195,362]],[[329,0],[329,362]],
   [[542,0],[542,185],[532,202],[526,362]],[[702,0],[702,362]],[[910,0],[910,362]]],
  [[[190,0],[190,179],[182,217],[193,241],[193,362]],[[344,0],[344,362]],
   [[538,0],[538,362]],[[682,0],[682,362]],[[883,0],[883,362]]]
]
export const origins=[[98,262,431,600,772,966],[105,261,425,606,797,990],[106,255,427,611,792,975]]
export function spritePoints(row,index){
  const edges=partitions[row]
  return [...(edges[index-1]||[[0,0],[0,362]]),...(edges[index]||[[1086,0],[1086,362]]).slice().reverse()]
}
export function Sprite({row=0,index,className=''}) {
  const pts=spritePoints(row,index)
  const clip='polygon('+pts.map(([x,y])=>x/10.86+'% '+y/3.62+'%').join(',')+')'
  return <img draggable="false" alt="" className={'sprite '+className} src={asset('group'+row+'.webp')}
    style={{clipPath:clip,transformOrigin:origins[row][index]/10.86+'% 92%', '--delay':(-index*0.47)+'s'}}/>
}
