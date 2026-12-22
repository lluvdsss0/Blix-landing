import {beat,blink,ease,glint,joint,line,mix,oval,rad,shadow} from './rig.js'

const ink='#683a24'
const loop=5200

// An endpoint, rather than a loose second animation, determines where a
// sleeve meets the paw. The elbow bows a little on the way into contact.
function sleeve(c,ax,ay,bx,by,bend,width,color='#ffead8'){
  const dx=bx-ax,dy=by-ay,k=bend/Math.max(1,Math.hypot(dx,dy))
  const elbow=[(ax+bx)/2-dy*k,(ay+by)/2+dx*k]
  const d='M'+ax+' '+ay+'Q'+elbow+' '+bx+' '+by
  line(c,d,null,ink,width+3.6)
  line(c,d,null,color,width)
}

// The axolotl reaches for the last box, then ticks it in two strokes.
export function checkPose(t){
  const progress=ease(t,1960,2140)*.35+ease(t,2140,2570)*.65
  const corner=progress<.35
  const tip=corner?[178+4*progress/.35,280+5*progress/.35]:
    [182+13*(progress-.35)/.65,285-9*(progress-.35)/.65]
  const reach=beat(t,1160,1960,2630,3510)
  return {progress,tip:[mix(203,tip[0],reach),mix(248,tip[1],reach)],reach}
}
// Keep the hood, straps, pointing hand and board in the same drawing.
// Only remove the old writing hand, following both rings and the cheek.
function checklist(cut){
  const writing='M201 177H216Q223 196 244 205L237 212L238 219Q232 218 231 221L218 219Q214 208 206 216L194 215V192Z'
  const rays='M180 45H246V67L231 96H201L180 78Z'
  const marks='M41 151L69 161 77 179 66 199H41Z'
  const scene=cut([24,76,383,368],null,[writing,rays,marks],c=>{
    line(c,'M215 223Q224 208 246 205L251 218 238 232Z','#fae2cc',ink,1.9)
  })
  const flash=cut([180,45,246,96],rays)
  const spark=cut([41,151,77,199],marks)
  return (c,t)=>{
    const {progress,tip,reach}=checkPose(t)
    const lean=beat(t,640,1870,2630,3570)
    const happy=beat(t,2490,2820,2950,3610)
    joint(c,201,355,-.65*lean+.42*happy,0,-1.6*happy)
    scene(c)
    c.save()
    c.globalAlpha=beat(t,2460,2680,3260,3750)
    flash(c,217,83,4*happy,0,6-9*happy)
    c.globalAlpha=beat(t,300,630,1170,1570)
    spark(c,73,183,0,4*c.globalAlpha-4,0)
    c.restore()
    blink(c,t,3560,[[233.5,170,10.9,16.6,'#ffb9b3'],[287,185.5,16.6,17.4,'#ffb9b3']])

    // Project both the pencil tip and the ink onto the original paper.
    const x=182+(tip[0]-178)*.81,y=282+(tip[1]-280)*.84+3*(1-reach)
    if(progress>0){
      c.save();c.globalAlpha=1-ease(t,4260,4890)
      line(c,'M182 282'+(progress>=.35?'L185.24 286.2':'')+'L'+(reach===1?x+' '+y:'195.77 278.64'),null,'#659737',2.9)
      c.restore()
    }
    const turn=-.12+.09*reach
    const px=x+30*Math.cos(turn)+28*Math.sin(turn),py=y+30*Math.sin(turn)-28*Math.cos(turn)
    sleeve(c,236,218,px,py,-5,15,'#fbe5cf')
    c.save();c.translate(x,y);c.rotate(turn)
    line(c,'M0 0L6 -13 38 -43Q47 -45 48 -34L13 -5Z','#ffc34b',ink,1.85)
    line(c,'M0 0L6 -13 13 -5Z','#ffe2ad',ink,1.4)
    line(c,'M0 0L3 -6 6 -2Z',ink)
    line(c,'M34 -39L44 -30',null,'#52b3a0',3)
    oval(c,30,-28,13.7,13.1,'#ffb7b2','#8a3d32',2.1,-19)
    c.restore()
    c.restore()
  }
}

export function greeting(t){
  const first=beat(t,650,1540,1640,2210)
  const second=beat(t,810,1540,1640,2370)
  return {
    left:[mix(182,191,first),mix(151,145,first)],
    right:[mix(242,221,second),mix(138,145,second)],
    first,second
  }
}
function arc(t,from,to){
  const f=Math.max(0,Math.min(1,(t-from)/(to-from)))
  return 4*f*(1-f)
}
function scouts(cut) {
  const guy=cut([9,82,204,372],'M10 85H151L158 110 170 130 166.5 161C161 181 158 187 145 199Q152 202 154 215L161 226 168 233 203 232V370H10Z')
  const pal=cut([207,92,401,372],'M209 92H301L330 119Q340 137 339.5 165Q340 184 331.5 198Q342 205 349 218L392 231 399 372H209Z')
  const glass=cut([307,53,403,175],'M309 78L323 58 338 53H403V175H381L376 165 370 153Q353 145 357 132L349 127 328 118 313 103Z')
  return(c,t)=>{
    const {left,right,second}=greeting(t)
    const a=arc(t,1880,2640),b=arc(t,2100,2830)
    const cheer=beat(t,1750,2020,2460,2960)
    shadow(c,112,362,59,a);shadow(c,307,363,57,b)
    joint(c,113,340,-1.7*a,-3*a,-19*a)
    sleeve(c,142,205,left[0]-5,left[1]+11,4,26)
    oval(c,...left,14.2,15,'#ffe4d2',ink,1.65,-22)
    line(c,'M'+(left[0]-6)+' '+(left[1]-3)+'q-1 6 6 7',null,'#dba387',1.5)
    guy(c)
    c.restore()
    joint(c,299,345,1.5*b,2*b,-15*b)
    sleeve(c,279,201,right[0]+5,right[1]+10,-8,26)
    c.save()
    // Face inward, keeping text, badges and the other explorer independent.
    c.translate(609,0);c.scale(-1,1)
    pal(c)
    c.restore()
    joint(c,372,138,-9*second+7*cheer,right[0]-372,right[1]-138)
    c.translate(744,0);c.scale(-1,1)
    glass(c)
    const sweep=ease(t,1730,2350)
    glint(c,336+16*sweep,86+9*sweep,20,-42,beat(t,1730,1920,2010,2350))
    c.restore()
    c.restore()
  }
}

// A different time of take-off and landing for each runner. The arc
// preserves gravity at the apex. No scaling, bending or bouncing podium.
export function jumps(t){
  return [arc(t,480,1270)+.38*arc(t,2510,2980),arc(t,1090,1920)+.28*arc(t,2200,2660)]
}
function podium(cut){
  const winner='M193 129L208 127 205 94 231 58 299 32 341 36 360 52 365 98 344 119 349 182 344 210 275 209L267 218C259 230 244 231 242 217L242 202L224 189 223 168 192 162Z'
  const runner='M18 230L40 191 68 152 140 148 140 192 164 195 175 211 166 239 136 262 151 275 150.5 302Q147 320 132 320.5Q119 323 118 311L111 315 89 315L74 329Q68 340 60 339Q48 339 51 317L47 316 19 316Z'
  const stand=cut([9,206,403,400],
    'M8 351L41 348 52 342 92 332 120 322 151.1 321 151.2 290 154 277 217 269 222 237 238 231 265 229 278 211 381 208 402 387 400 399H8Z')
  const rival=cut([20,147,180,343],runner,[],c=>{
    line(c,'M72 332Q76 326 80 320L69 322Z','#e7bfa6','#5f311f',1.5)
  })
  const champ=cut([190,32,368,230],winner)
  return (c,t)=>{
    const [rise,gold]=jumps(t)
    const cheer=beat(t,770,1390,2090,2700)
    stand(c)
    // Restore the two surfaces behind the lifted feet.
    line(c,'M223 238C225 220 262 216 306 215L306 226Q279 230 251 234Q246 235 243 240Q241 233 224 236Z','#fff0ac')
    line(c,'M222.6 240C224 220 262 216 306 214.7',null,'#935728',1.95)
    line(c,'M41.5 349C44 328 124 318 151 318.5L151 326Q72 337 60 349Q54 342 42 346Z','#dfd8f7')
    line(c,'M41.5 349C44 328 124 318 151 318.5',null,'#49456a',1.95)
    shadow(c,74,336,24,rise)
    shadow(c,268,221,29,gold)
    joint(c,73,333,-5*beat(t,170,400,445,620)+6*rise-3*beat(t,1170,1350,1400,1750),22*rise,-49*rise)
    rival(c)
    c.restore()
    joint(c,253,223,2.4*beat(t,710,1000,1050,1240)-5*gold+2.7*beat(t,1810,1950,2010,2340),5*gold,-27*gold)
    champ(c)
    glint(c,316+22*ease(t,1450,2060),68,16,-53,cheer*beat(t,1450,1640,1780,2060))
    c.restore()
  }
}

export function greetingPet(t){
  const pat=beat(t,500,980,1100,1540)+.72*beat(t,1540,1980,2090,2630)
  const nuzzle=beat(t,1050,1550,2340,3290)
  const angle=-4*nuzzle+2*pat
  const dx=-3*nuzzle,dy=3*pat-3*nuzzle
  // Palm centre in pet-head coordinates. Rotate the contact with the head.
  const a=rad(angle)
  const x=231+dx-8*Math.cos(a)+55*Math.sin(a)-5*nuzzle
  const y=281+dy-8*Math.sin(a)-55*Math.cos(a)-8.8
  return {pat,nuzzle,dx,dy,angle,x,y}
}
function training(cut) {
  // The hand, sleeve, and pet's head move on one layer. The shoulder
  // sits beneath the original hood, and the collar covers the neckline.
  const explorer=cut([6,104,210,354],
    'M8 105H110L181 125 203 160 204 197C202 216 185 233 167 241Q171 251 171 263L171 277 179 279 185 284 189 292 189 321 184 352H6Z')
  const body=cut([185,279,323,351],
    'M186 321L198 303 199 281 230 274 256 291 266 299 282 286 317 282 321 349H186Z',
    ['M189 266H261V288L245 289Q238 286 221 289L206 287 191 284Z'],c=>{
      line(c,'M200 292Q197 279 212 279H231Q245 277 244 292L216 298Z','#58537b','#4a2631',1.8)
    })
  const contact='M171 243Q187 232 199 211L209 206 230 206 245 213 287 213 298 224 301 243 295 258 297 276 280 286 266 286 260 279Q252 287 243 287Q227 286 220 288L208 286 191 278 173 279 171 261 172 255Z'
  const pet=cut([157,197,302,291],contact,[],c=>{
    line(c,'M166 257L155 236 192 211 204 209 190 245 176 256Z','#eed2be')
  })
  const rays=cut([206,178,246,207],'M206 178H246V207L228 205 207 204Z')
  const badge=cut([195,280,232,310],'M201 292L208 289Q215 277 220 288L229 295 219 302 211 307 201 303Z')
  return (c,t)=>{
    const {pat,nuzzle}=greetingPet(t)
    const lean=beat(t,230,1100,2190,3300)
    joint(c,157,344,.85*lean-.42*nuzzle)
    body(c)
    pet(c,170,235,1.35*pat-1.4*nuzzle,0,.8*pat)
    line(c,'M169 256L177 252.5',null,'#633824',1.75)
    line(c,'M167 241Q171 250 170 261',null,'#633824',1.65)
    explorer(c)
    badge(c)
    c.save()
    c.globalAlpha=beat(t,610,970,1150,1450)+beat(t,1640,1930,2350,2810)
    rays(c,222,207,3*pat,0,-4*pat)
    c.restore()
    glint(c,214,294,12,-50,beat(t,1950,2180,2280,2520))
    c.restore()
  }
}

const frames=[
  [checklist,202,219,.93],
  [scouts,204,211,.87],
  [podium,205,202,.815],
  [training,165,231,1.08]
]
export function friendPose(i) {
  const [prepare,x,y,scale]=frames[i]
  return {file:'friends'+i+'.webp',w:412,h:412,width:583,height:428,
    make(cut) {
      const draw=prepare(cut)
      return (c,ms)=>{
        c.save()
        c.translate(291.5,214)
        c.scale(scale,scale)
        c.translate(-x,-y)
        draw(c,ms%loop)
        c.restore()
      }
    }
  }
}
