import {sprout,prism,scales} from './science.js'
import {book,telescope,painter} from './arts.js'
import {chart,code,search} from './tech.js'

const rows=[[sprout,prism,scales],[book,telescope,painter],[chart,code,search]]
const cycle=5200
export function castPose(row) {
  return {
    file:'group'+row+'.webp',w:1086,h:362,
    make(cut){
      const pairs=rows[row].map(factory=>factory(cut))
      const focus=[1,1,1]
      const edges=[[0,353,695,1086],[0,329,702,1086],[0,344,682,1086]][row]
      return (c,ms,selected,dt=0)=>{
        pairs.forEach((draw,i)=>{
          const opacity=selected&&i!==selected-1?.39:1
          focus[i]+=(opacity-focus[i])*(dt ? 1-Math.exp(-dt/105) : 1)
          // Stagger the action, keeping each response on its partner's clock.
          const local=Math.max(0,ms-i*820)%cycle
          draw(c,local)
        })
        // Dim the composited pair once. Separately fading each part would
        // reveal the hidden outline of the body through the moving sleeve.
        c.save()
        c.globalCompositeOperation='source-atop'
        c.fillStyle='#fff'
        focus.forEach((value,i)=>{
          if(value>.999)return
          c.globalAlpha=1-value
          c.fillRect(edges[i],0,edges[i+1]-edges[i],362)
        })
        c.restore()
      }
    }
  }
}
