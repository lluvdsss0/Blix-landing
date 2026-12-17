import React from 'react'
import {Artwork} from './Artwork'
import {friendPose} from './friends.js'
import './friends.css'
const scenes=[0,1,2,3].map(friendPose)
export function FriendsArt({index,label,playing}){
  return <Artwork playing={playing} art={scenes[index]} label={label} part={'friends-art duo-'+index}/>
}
