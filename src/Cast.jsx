import React from 'react'
import {groups} from './content'
import {Artwork} from './Artwork'
import {castPose} from './poses'
import './cast.css'

const sheets=groups.map((_,i)=>castPose(i))
export function Cast({row,selected=0}){
  return <div className={'cast selection-'+selected}>
    <Artwork key={row} part="lineup" art={sheets[row]} selected={selected}
      label={groups[row].map(([label])=>label).join(', ')+' и их питомцы'}/>
  </div>
}
