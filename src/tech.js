import {beat,blink,circle,ease,glint,joint,line,mix,oval} from './rig.js'

export function chart(cut) {
  const hero=cut([18,30,190,354],'M18 30H190V173H180V216H190V354H18Z',['M109 218L166 212 162 226 161 255H109Z'],c=>{
    line(c,'M104 212H167V257H104Z','#fff8ef')
  })
  const paws='M193 243Q224 230 270 243L292 256V284H191Z'
  const head='M190 123H345V238Q296 264 242 259L190 242 185 214 183 177H190Z'
  const pig=cut([191,230,336,353],null,[paws,head],c=>{
    line(c,'M204 263Q228 228 268 247L290 265 278 290 203 290Z','#fff3de','#5a2a19',2.4)
    line(c,'M203 255L229 258 224 299 196 292Z','#96a64b','#4a2d15',2)
    line(c,'M245 257L269 254 298 290 248 300Z','#89994a','#4a2d15',2)
  })
  const face=cut([184,128,345,264],head,[paws],c=>{
    line(c,'M199 218Q245 218 297 224L297 244Q279 259 241 258Q217 258 201 239Z','#ffb9ab','#6e361e',2.8)
  })
  return (c,t)=>{
    const lean=beat(t,280,1010,2670,3530)
    const point=ease(t,550,1620)*(1-ease(t,3900,4700))
    const cheer=beat(t,1300,1840,2600,3290)
    const clap=beat(t,1360,1730,1830,2110)+beat(t,2110,2370,2470,2770)
    joint(c,101,342,1.3*lean)
    hero(c)
    blink(c,t,3200,[[104.2,159.2,7.3,12.2,'#fccfb3',-4],[152,149,6.1,11.4,'#fcccb3']])
    c.save()
    c.setLineDash([76,80]);c.lineDashOffset=(1-point)*76
    line(c,'M114 250L130 232 140 242 159 221',null,'#3c9b57',5.2)
    c.restore()
    if(point>.78){
      c.save();c.globalAlpha=ease(point,.78,1)
      line(c,'M151 219L163 216 162 228Z','#3c9b57','#3c9b57',2.2);c.restore()
    }
    c.restore()
    pig(c)
    line(c,'M197 289L205 255L212 246 230 244L224 294Q204 294 197 289Z','#92a147','#532910',2.45)
    line(c,'M243 246L277 246Q285 252 300 288Q287 296 249 298Z','#899644','#532910',2.45)
    joint(c,252,257,-4*cheer,0,-3*cheer+2*clap)
    face(c)
    blink(c,t,2310,[[214.5,186.5,10,11.5,'#feb9a8'],[265.5,202,14.4,14.7,'#ffbcae']])
    c.restore()
    for(const side of [-1,1]){
      const x=238+side*mix(24,13.4,clap),y=264-9*clap
      // The visible edges of both hooves meet for exactly 100 ms.
      joint(c,x,y,-side*24*(1-clap))
      oval(c,x,y,12,17,'#ffd9bf','#4b2716',2.8)
      line(c,'M'+(x-12)+' '+(y-3)+'c0 -18 24 -18 24 0q-12 9 -24 0Z','#ad6550','#4b2716',2)
      c.restore()
    }
  }
}

export function code(cut) {
  const coder=cut([344,32,537,351])
  const head='M540 162H681V245Q635 284 565 264L539 249Z'
  const bot=cut([538,259,684,351],null,[head],c=>{
    line(c,'M564 255Q597 244 638 255L648 284 566 283Z','#f4e4db','#453126',2.5)
  })
  const screen=cut([539,161,681,277],head)
  return (c,t)=>{
    const lean=beat(t,260,1160,2510,3450)
    const read=beat(t,590,990,1350,1850)
    const reply=beat(t,1180,1630,2940,3710)
    const tilt=beat(t,1450,2070,2190,2900)
    const yes=beat(t,2190,2420,2490,2720)+.7*beat(t,2740,2970,3030,3270)
    joint(c,421,338,1.8*lean)
    coder(c)
    glint(c,487+14*ease(t,690,1160),218+4*read,11,-45,read)
    blink(c,t,3100,[[428,168,7.5,12,'#f8cbb1',-5],[476,154.6,6.2,11.5,'#f8cbb1']])
    c.restore()
    bot(c)
    line(c,"M559 266Q586 236 637 253L648 266 565 272Z","#eee1d9")
    line(c,"M557 275Q561 257 573 247M634 249L650 266",null,"#482e21",2.4)
    c.save()
    c.globalAlpha=reply
    circle(c,584,286,9,'#65fff4');circle(c,584,286,5,'#d7fffc')
    c.restore()
    joint(c,611,260,8*tilt-5*yes,0,-5*reply+5*yes)
    screen(c)
    c.restore()
  }
}

export function search(cut) {
  const hat='M682 8H881V155L843 184 822 197 805 213 748 197 682 177Z'
  const archaeologist=cut([699,180,881,354],'M732 190L820 177H881V354H699Z',[hat],c=>{
    line(c,'M756 194L800 180 822 210 818 224 766 214Z','#ebc397','#633612',2.4)
  })
  const face=cut([682,8,881,217],hat)
  const tail='M981 285L995 263 1024 239H1068V344H986Q1006 312 981 285Z'
  const ears='M887 80H1068V229L1015 245 970 263 943 269 881 243Z'
  const fox=cut([886,221,1067,354],'M902 255H973L1000 290V354H893Z',[ears,'M983 281L1003 247H1011V345H985Q1006 312 983 281Z'],c=>{
    line(c,'M922 232H962L975 277 916 277Z','#ffe3bd')
  })
  const furry=cut([886,85,1067,275],ears)
  const plume=cut([968,222,1075,352],tail)
  return (c,t)=>{
    const lean=beat(t,460,1210,2670,3540)
    const offer=beat(t,640,1430,2610,3390)
    const sniff=beat(t,1210,1860,2520,3350)
    const twitch=beat(t,1810,2080,2110,2310)+beat(t,2320,2530,2590,2850)
    joint(c,789,339,1.3*offer)
    archaeologist(c)
    joint(c,796,197,2.9*lean,0,2*lean)
    face(c)
    blink(c,t,3260,[[796.7,165.2,7.8,11.9,'#ffcaa9',-10],[843,148.8,6.3,11.4,'#ffcaa9',-6]])
    c.restore()
    c.restore()
    plume(c,982,321,7*sniff-9*twitch,-3)
    fox(c)
    line(c,"M973 281Q1009 314 980 339",null,"#55290f",3)
    joint(c,947,252,-7.2*sniff-2.3*twitch,-4*sniff-2*twitch,2*sniff-twitch)
    furry(c)
    blink(c,t,2490,[[916,209,10.3,12,'#ffd69b',10],[958,219,15.4,15,'#ffd69b']])
    c.restore()
  }
}
