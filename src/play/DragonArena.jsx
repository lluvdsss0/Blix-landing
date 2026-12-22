import React,{useEffect,useRef} from 'react'
import {animateBattle} from './motion'
import './dragon.css'
import { AmbientSparks, BattleEffects, Ground } from "./BattleEffects";
import { HeroSprite } from "./HeroSprite";
import { DragonSprite } from "./DragonSprite";

export function DragonArena({result,streak,aim,complete}){
  const arena=useRef(null)
  useEffect(()=>{
    if(result&&arena.current)return animateBattle(arena.current,result,complete)
  },[result,complete])
  return (
    <div
      ref={arena}
      className="db-arena"
      data-aim={aim}
      data-attack={result?.attack}
      data-outcome={result ? (!result.correct ? "damage" : result.final ? "finish" : "safe") : undefined}
      data-stage={streak === 4 ? "boss" : streak >= 2 ? "tired" : "fresh"}
    >
      <div className="db-grid" />
      <div className="db-warning" />
      <svg className="db-scene" viewBox="-12 -5 388 228" aria-hidden>
        <defs>
          <linearGradient id="db-floor" x2="0" y2="1">
            <stop stopColor="#383644" />
            <stop offset=".25" stopColor="#211f2b" />
            <stop offset=".65" stopColor="#181a23" />
          </linearGradient>
        </defs>
        <Ground />
        <DragonSprite />
        <HeroSprite />
        <AmbientSparks />
        {result && <BattleEffects result={result} />}
      </svg>
      {streak === 4 && (
        <div className="db-boss">
          БОСС
          <i />
        </div>
      )}
      <div className="db-edge" />
      <div className="db-rim" />

    </div>
  );
}
