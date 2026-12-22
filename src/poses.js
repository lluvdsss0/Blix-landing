import {sprout,prism,scales} from './science.js'
import {book,telescope,painter} from './arts.js'
import {chart,code,search} from './tech.js'

const rows=[[sprout,prism,scales],[book,telescope,painter],[chart,code,search]]
const cycle=5200

// Leave room for the moving hands and tails. Draw each profession and pet
// from the same rig, so a slide never crops an adjoining character.
const centers=[[181,522,889],[172,516,893],[179,515,878]]
export function companion(index){
  const row=Math.floor(index/3),pair=index%3
  return {
    file:'group'+row+'.webp',w:1086,h:362,width:400,height:362,
    make(cut){
      const draw=rows[row][pair](cut)
      return (ctx,time)=>{
        ctx.save()
        ctx.translate(200-centers[row][pair],0)
        draw(ctx,(time+cycle-pair*820)%cycle)
        ctx.restore()
      }
    }
  }
}
