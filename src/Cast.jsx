import React,{memo} from 'react'
import {Artwork} from './Artwork'
import {groups} from './content'
import {useRail,wrap} from './rail'
import {asset} from './common'
import {companion} from './poses'
import './cast.css'

const pairs=groups.flat().map(([name,color],i)=>({name,color,art:companion(i)}))
const Drawing=memo(function Drawing({entry}){
  return <Artwork art={entry.art} label={entry.name+' и питомец'} part="lineup"/>
})

export function Cast(){
  const {index,offset,by,choose,bind}=useRail(pairs.length,
    el=>el.querySelector('.pair').getBoundingClientRect().width)
  return <>
    <div className="roster" role="region" aria-label="Спутники и питомцы" aria-roledescription="Карусель">
      <button className="previous" aria-label="Предыдущий спутник" onClick={()=>by(-1)}><img src={asset('arrow-left.svg')} alt=""/></button>
      <div className="lineups" tabIndex={0} {...bind}>
        {pairs.map((entry,i)=>{
          const pos=offset(i)
          const slot=wrap(i-index,pairs.length)
          return <div key={entry.name} className="pair" style={{'--slot':pos,'--color':entry.color}}>
            <div className={'tag tag-'+slot}><i/>{entry.name}</div>
            {Math.abs(pos)<3.5&&<Drawing entry={entry}/>}
          </div>
        })}
      </div>
      <button className="next" aria-label="Следующий спутник" onClick={()=>by(1)}><img src={asset('arrow-right.svg')} alt=""/></button>
    </div>
    <div className="pages" role="group" aria-label="Выбери спутника">
      {pairs.map(({name},i)=><button key={name} aria-label={name} aria-pressed={index===i} onClick={()=>choose(i)}/>)}
    </div>
  </>
}
