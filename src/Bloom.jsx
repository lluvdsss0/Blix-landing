import React,{useId,useRef} from 'react'
import {asset,useVisible} from './common'
import './bloom.css'

// In source-art coordinates. Keep the rock, leaf bases and corolla pivot
// independent, so each part can overshoot and settle on its own hinge.
const parts=[
  ['bed', 'M373 370L393 343L421 332L456 313L474 308L494 313L507 339L518 343L532 370Z'],
  ['left-leaf', 'M428 335C415 278 341 299 329 232C358 267 430 206 450 303L436 330Z'],
  ['low-leaf', 'M452 307C506 245 562 246 561 316C540 271 487 289 452 307Z'],
  ['high-leaf', 'M474 281C510 160 534 186 587 163Q600 157 604 149Q604 185 578 211C552 215 510 263 474 281Z'],
  ['corolla', 'M476 218C464 208 439 210 409 188Q364 169 350 206C352 171 375 129 423 172C408 125 391 132 382 139Q401 99 453 144L450 120L433 120L430 112L440 108L456 129L453 108L444 98L444 87L455 87L468 118L475 101L481 109L474 128Q525 89 490 65C536 64 560 139 514 168Q478 176 476 218Z']
]
function Crystal({x,y,angle=0,amber=false,order,onPick}){
  const [a,b,c,d]=amber?['#ffdb84','#ffa942','#cf672b','#f78d30']:['#c6ffad','#64d991','#188570','#33ae80']
  return <g transform={'translate('+x+' '+y+') rotate('+angle+')'} data-crystal={onPick&&order}
    onClick={onPick?()=>onPick(order):undefined}>
    {onPick&&<circle r="32" fill="transparent"/>}
    <g className={'gem gem-'+order}>
      <path d="M0-21L12-5 9 10-3 20-11 9-10-6Z" fill={b}/>
      <path d="M0-21L2 0-10-6Z" fill={a}/>
      <path d="M0-21L12-5 2 0Z" fill={b}/>
      <path d="M2 0L12-5 9 10-3 20Z" fill={c}/>
      <path d="M-3 20L-11 9 2 0Z" fill={d}/>
      <path d="M-10-6L2 0-11 9Z" fill={a} opacity=".35"/>
      <path className="facet" d="M0-21L12-5 9 10-3 20-11 9-10-6Z" fill="white" opacity="0"/>
    </g>
  </g>
}
const beam='M87 247L165 289L232 253L276 278L344 325L427 335'
export function Bloom({active,level,move,onPick}){
  const ref=useRef(null),visible=useVisible(ref),id='bloom'+useId().replace(/:/g,'')
  const url=key=>'url(#'+id+key+')'
  const part=key=><g className={key} clipPath={url(key)}><use href={'#'+id+'art'}/></g>
  const playing=level!==undefined
  return <div ref={ref} className={'botany'+(playing?' garden':active&&visible?' growing':'')}
    data-growth={level} data-choice={move?.choice} data-success={move?.success}
    style={playing?{'--growth':level,'--bloom':level===5?1:0}:undefined}>
    <svg viewBox="0 0 680 454" preserveAspectRatio={playing?'xMidYMid meet':'xMidYMid slice'} role="img" aria-label="Кристаллы соединяются, и из скалы вырастает цветок">
      <defs>
        <image id={id+'art'} width="680" height="454" preserveAspectRatio="none" href={asset('bloom.webp')}/>
        {parts.map(([key,d])=><clipPath id={id+key} key={key}><path d={d}/></clipPath>)}
        <pattern id={id+'tile'} width="45" height="44.6" x="18" y="24" patternUnits="userSpaceOnUse">
          <path d="M45 0H0V45" fill="none" stroke="#84778e" strokeWidth="1.6" opacity=".27"/>
        </pattern>
        <linearGradient id={id+'stem'} x1="0" x2="1" y1="1" y2="0">
          <stop stopColor="#92df75"/><stop offset="1" stopColor="#236c53"/>
        </linearGradient>
        <radialGradient id={id+'light'}>
          <stop stopColor="#fffccc" stopOpacity=".85"/><stop stopColor="#ff9e38" stopOpacity="0" offset="1"/>
        </radialGradient>
      </defs>
      <rect width="680" height="360" fill={url('tile')}/>
      <g stroke="#534961" strokeWidth="2" fill="none" opacity=".68">
        <path d="M0 361H680M0 389H680M0 369L44 361M239 389L265 361M49 415L102 389M348 389L372 430M600 389L680 417"/>
        <path d="M19 372h130m29-3h125m-84 33h73m236 0h41m22-27h42" strokeWidth="3"/>
      </g>
      <ellipse cx="451" cy="371" rx="109" ry="7" fill="#141220"/>
      {part('bed')}
      <g fill="none" stroke="#8ffedc" strokeLinecap="round">
        <path className="charge" pathLength="1" d={beam} opacity=".18" strokeWidth="7"/>
        <path className="charge" pathLength="1" d={beam} strokeWidth="2.3"/>
      </g>
      {[ [87,247,6],[165,289,3],[232,253,4],[140,205,28],[96,320,23] ].map(([x,y,angle],order)=>
        <Crystal key={order} {...{x,y,angle,order}} amber={order>2} onPick={onPick}/>)}
      <g className="sprout">
        {part('left-leaf')}{part('low-leaf')}{part('high-leaf')}
        <path d="M422 340Q429 317 457 285C479 257 482 226 461 215C441 204 424 208 420 224Q424 242 439 226Q435 245 419 238C397 226 422 184 473 212L491 177C482 221 515 234 463 293L430 344Z" fill={url('stem')}/>
        <path d="M424 340Q435 314 459 287T481 238" fill="none" stroke="#a1e06b" strokeWidth="5"/>
        {part('corolla')}
      </g>
      {playing&&move&&<g key={move.id} className="spark-trail" fill="none" strokeWidth={3}
        stroke={move.success?'#abffb0':'#ff946a'}>
        <circle r={21} cx={[87,165,232,140,96][move.choice]} cy={[247,289,253,205,320][move.choice]}/>
        <path pathLength={1} d={'M'+[87,165,232,140,96][move.choice]+' '+[247,289,253,205,320][move.choice]+' Q315 175 430 337'}/>
      </g>}
      <circle className="flash" cx="458" cy="199" r="152" fill={url('light')}/>
      {Array.from({length:22},(_,i)=>{
        const angle=i*2.4,r=86+i%7*17
        return <g key={i} transform="translate(458 193)">
          <path className="ember" opacity="0" fill={['#ffd167','#ffffcb','#8affcd'][i%3]}
            style={{'--x':Math.round(Math.cos(angle)*r)+'px','--y':Math.round(Math.sin(angle)*r-27)+'px','--wait':(i%5*35)+'ms'}}
            d={i%3?'M-3-3H3V3H-3Z':'M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11Z'}/>
        </g>
      })}
    </svg>
  </div>
}
