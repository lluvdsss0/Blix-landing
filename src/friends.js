import {beat,blink,circle,ease,glint,joint,line,mix,oval,rad,shadow} from './rig.js'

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

// The writer points, withdraws a little, then the axolotl uses the actual
// tip of the pencil to tick the last box on the original checklist.
export function checkPose(t){
  const progress=ease(t,1960,2140)*.35+ease(t,2140,2570)*.65
  const corner=progress<.35
  const tip=corner?[178+4*progress/.35,280+5*progress/.35]:
    [182+13*(progress-.35)/.65,285-9*(progress-.35)/.65]
  const reach=beat(t,1160,1960,2630,3510)
  return {progress,tip:[mix(203,tip[0],reach),mix(248,tip[1],reach)],reach}
}
function checklist(cut){
  const hood='M65 74H176L201 125 202 171Q201 198 162 206Q99 211 66 168Z'
  const arm='M98 206Q118 193 142 206L161 210 191 219 193 244 151 261 101 242Z'
  const cheeks='M201 92L246 84H283L301 113H376V224L308 220Q248 215 225 190L220 180 201 177Z'
  const pencil='M183 167L212 178 234 201 242 222 219 221 202 218 192 208Z'
  const base=cut([23,75,378,367],'M74 193L174 191 189 220 202 198 240 195 257 185 322 224 377 246 378 365H25V235L62 206Z',
    [hood,arm,cheeks,pencil],c=>{
      line(c,'M93 204Q131 179 158 216L151 257 110 256 96 233Z','#f8e4cb','#7b4f33',1.8)
      line(c,'M245 207L297 201 307 227 240 229Z','#464767')
      line(c,'M110 232Q116 231 128 238 146 245 151 256L114 249Z','#f8e4cb')
    })
  const head=cut([65,74,203,210],hood)
  const pet=cut([201,83,378,225],cheeks)
  return (c,t)=>{
    const point=beat(t,350,1120,1300,1980)
    const lean=beat(t,260,1160,2620,3780)
    const nod=beat(t,1330,2110,2580,3040)-.7*beat(t,2950,3200,3260,3690)
    const {progress,tip:[x,y],reach}=checkPose(t)
    base(c)
    line(c,'M121 210Q136 219 152 234L152 209 141 194H99Z','#fde6d1')
    line(c,'M117 197L143 193Q163 205 151 242L149 253H125L105 213Z','#fbe6d1',ink,1.9)
    line(c,'M148 204Q157 211 150 245L129 250 111 214 130 199Z','#fbe6d1')
    head(c,142,201,4.3*lean,-lean,1.3*lean)
    joint(c,277,214,-4.2*nod,1.2*nod,nod)
    pet(c)
    blink(c,t,3100,[[233.5,170,10.8,16.3,'#ffb9b3'],[287,185.5,16.6,17.4,'#ffb9b3']])
    c.restore()
    // The top corner under the finger and the rings are redrawn, so
    // withdrawing the pointing hand always reveals a complete board.
    line(c,'M183 232L188 219Q190 213 198 215L256 228Q267 230 261 243L236 309Q233 318 222 315L163 300Q155 298 159 288L182 235Z','#aa7047',ink,2)
    line(c,'M199 224L251 235Q257 236 254 243L229 301Q227 308 221 306L168 294Q164 293 168 286L192 227Q194 223 199 224Z','#f9e9d8','#623a25',1.5)
    for(let i=0;i<3;i++){
      const lx=195-8*i,ly=236+20*i
      line(c,'M'+lx+' '+ly+'l12 2 -5 12 -12 -3Z',null,'#8e7663',1.7)
      line(c,'M'+(lx+19)+' '+(ly+5)+'l22 5m-24 0l11 3',null,'#9b806b',2.2)
      if(i!==2)line(c,'M'+(lx+1)+' '+(ly+6)+'l3 4 12 -9',null,'#649336',2.7)
    }
    for(const k of [0,1]){
      const d='M'+(207+24*k)+' '+(230+5*k)+'q-4 -1 -1 -9t9 -2'
      line(c,d,null,ink,5.9);line(c,d,null,'#ffc554',3.3)
    }
    oval(c,257,268,18.3,17.4,'#ffb5b2','#8a3d32',2,-12)
    // Point to the empty box. The paper stays still.
    const tx=182-10*point,ty=238+38*point
    sleeve(c,116,221,tx-24,ty-6,9,29)
    c.save()
    c.translate(tx,ty);c.rotate(rad(point*14))
    line(c,'M-32 -11C-22 -20 -10 -11 0 -3C6 3 2 7 -5 5L-10 3C-10 15 -24 16 -34 9Q-36 -1 -32 -11Z','#ffe7d4',ink,2)
    c.restore()
    // Foreground paw and pencil advance together. Reuse the same contact
    // coordinates for both the stroke and the graphite point.
    if(progress>0){
      c.save();c.globalAlpha=1-ease(t,4260,4890)
      line(c,'M178 280'+(progress>=.35?'L182 285':'')+'L'+(reach===1?x+' '+y:'195 276'),null,'#548c2d',3.3)
      c.restore()
    }
    const turn=-.12+.09*reach
    const px=x+30*Math.cos(turn)+28*Math.sin(turn),py=y+30*Math.sin(turn)-28*Math.cos(turn)
    sleeve(c,277,231,px,py,8,17)
    c.save();c.translate(x,y);c.rotate(turn)
    line(c,'M0 0L6 -13 38 -43Q47 -45 48 -34L13 -5Z','#ffc34b',ink,1.85)
    line(c,'M0 0L6 -13 13 -5Z','#ffe2ad',ink,1.4)
    line(c,'M0 0L3 -6 6 -2Z',ink)
    line(c,'M34 -39L44 -30',null,'#52b3a0',3)
    oval(c,30,-28,13.7,13.1,'#ffb7b2','#8a3d32',2.1,-19)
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
  const guy=cut([9,82,204,372],'M10 85H151L158 110 171 130 166 155Q159 183 141 201L157 220 175 231 203 232V370H10Z')
  const pal=cut([207,92,401,372],'M209 92H301L332 121Q355 181 329 198L346 212 392 231 399 372H209Z')
  const glass=cut([307,53,403,175],'M309 78L323 58 338 53H403V175H378L367 150 351 143 355 128 329 116 313 103Z')
  return(c,t)=>{
    const {left,right,second}=greeting(t)
    const a=arc(t,1880,2640),b=arc(t,2100,2830)
    const cheer=beat(t,1750,2020,2460,2960)
    shadow(c,112,362,59,a);shadow(c,307,363,57,b)
    joint(c,113,340,-1.7*a,-3*a,-19*a)
    sleeve(c,143,205,left[0]-5,left[1]+13,4,26)
    oval(c,...left,14.2,15,'#ffe4d2',ink,1.65,-22)
    line(c,'M'+(left[0]-6)+' '+(left[1]-3)+'q-1 6 6 7',null,'#dba387',1.5)
    guy(c)
    c.restore()
    joint(c,299,345,1.5*b,2*b,-15*b)
    sleeve(c,276,202,right[0]+5,right[1]+10,-8,26)
    c.save()
    // Face inward, keeping text, badges and the other explorer independent.
    c.translate(609,0);c.scale(-1,1)
    pal(c)
    c.restore()
    joint(c,372,138,-9*second+7*cheer,right[0]-372,right[1]-138)
    c.translate(744,0);c.scale(-1,1)
    glass(c)
    oval(c,372,138,14.2,14.1,'#ffd9c6',ink,1.65)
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
  const winner='M193 129L208 127 205 94 231 58 299 32 341 36 360 52 365 98 344 119 349 182 344 210 282 208 262 224Q241 233 241 211L224 189 223 168 192 162Z'
  const runner='M18 230L40 191 68 152 140 148 140 192 164 195 175 211 166 239 136 262 151 275 151 312Q143 322 122 319L110 312 88 313Q61 352 49 329L47 316 19 316Z'
  const stand=cut([9,206,403,400],'M8 350L42 331 56 328 76 324 149 317 156 273 220 268 223 230 246 220 318 206 381 212 402 387 400 399H8Z',
    [winner,runner,'M256 213H292V209H250Z'],c=>{
      line(c,'M225 237Q238 215 302 215L335 241Z','#ffdc7f','#885123',2)
      line(c,'M42 366Q29 328 118 320L136 372Z','#c6bfe2','#504573',2.4)
    })
  const rival=cut([20,147,180,343],runner)
  const champ=cut([190,32,368,230],winner)
  return (c,t)=>{
    const [rise,gold]=jumps(t)
    const cheer=beat(t,770,1390,2090,2700)
    stand(c)
    // Restore the two surfaces behind the lifted feet.
    line(c,'M229 229Q245 212 298 215L299 226 263 231Z','#ffedb5')
    line(c,'M228 228Q243 215 302 215',null,'#92572b',1.8)
    line(c,'M45 338Q59 320 147 319L151 327 100 331 58 340Z','#dbd9f4')
    line(c,'M45 337Q60 320 148 319',null,'#49456a',1.85)
    shadow(c,74,332,26,rise)
    shadow(c,268,221,29,gold)
    joint(c,73,333,-5*beat(t,170,400,445,620)+6*rise-3*beat(t,1170,1350,1400,1750),22*rise,-49*rise)
    rival(c)
    c.restore()
    joint(c,253,223,2.4*beat(t,710,1000,1050,1240)-5*gold+2.7*beat(t,1810,1950,2010,2340),5*gold,-27*gold)
    champ(c)
    line(c,'M244 219Q251 233 266 217L273 205',null,'#61341a',1.9)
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
  const head='M88 205Q88 151 118 140L124 128H203V205Q180 251 139 246Q105 240 88 215Z'
  const pet='M170 254L179 233 190 238 207 227Q225 221 238 225L248 230 267 209 301 226 299 284 254 286Q218 287 203 282L170 277Z'
  const tail='M256 296L299 285 319 280V347H263Q276 318 256 296Z'
  const hand='M163 222Q193 194 241 202L248 229 207 232 192 245 169 263Z'
  const base=cut([11,104,322,355],'M10 106H104L103 168 123 206 199 216 240 218 259 221 297 220 300 267 262 299 274 352H11Z',
    [head,pet,tail,hand],c=>{
      line(c,'M112 224L158 214 178 247 161 256 120 250Z','#ffe7cf',ink,1.8)
      line(c,'M204 265H235L246 287 203 295Z','#343765','#482f4c',2)
    })
  const hood=cut([74,127,204,250],head)
  const face=cut([170,210,302,290],pet,['M203 210H243V227Q216 238 203 215Z'],c=>{
    line(c,'M201 239Q217 220 245 230L254 246 204 250Z','#ffb8b2','#73342b',1.8)
  })
  const fin=cut([251,277,322,350],tail)
  return (c,t)=>{
    const {pat,nuzzle,dx,dy,angle,x,y}=greetingPet(t)
    const lean=beat(t,230,1100,2190,3300)
    const wag=beat(t,370,940,3020,3710)*Math.sin((t-360)*.0085)
    fin(c,267,329,-10*wag,-7)
    base(c)
    line(c,"M253 297Q282 326 254 342",null,"#7f372e",2.5)
    sleeve(c,174,238,x-9,y+1,-9,21)
    hood(c,147,241,3.8*lean-2*nuzzle,0,pat+1)
    face(c,231,281,angle,dx,dy)
    oval(c,x,y,15.2,10.4,'#ffead9','#643520',1.95,angle+10-8*nuzzle)
    glint(c,214,294,12,-50,beat(t,1950,2180,2280,2520))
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
