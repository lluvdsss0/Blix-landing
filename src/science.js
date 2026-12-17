import {beat,blink,circle,ease,glint,joint,line,mix,oval,rad} from './rig.js'

// The glass travels with the wrist. The plant is in front of both heads.
export function sprout(cut) {
  const lens='M77 189Q90 187 108 208L129 198 142 201 147 197C131 177 161 152 179 169Q194 196 161 207L155 206Q155 222 136 231L139 237Q95 273 68 238Q50 210 77 189Z'
  const head='M18 28H190V125L180 158 169 170Q133 203 83 185L56 172 23 161Z'
  const body=cut([6,153,179,347],'M6 181L95 181 156 185V346H6Z',[head,lens],c=>{
    line(c,'M59 199Q75 158 101 200L94 265 52 244Z','#b0ad71','#674729',2.2)
    line(c,'M91 189L122 181 149 219 141 250 92 259Z','#fbeadb')
  })
  const hood=cut([17,26,191,202],head,[lens],c=>{
    line(c,'M119 179Q152 174 158 151L170 150Q157 184 117 189Z','#ead4bc')
  })
  const arm=c=>{
    const ink='#684628'
    line(c,'M107 209C93 189 80 181 69 200C48 236 84 272 137 237L124 203Q119 202 107 209Z','#fbe8d9',ink,2.7)
    line(c,'M96 211L109 207',null,ink,1.9)
    line(c,'M124 202Q138 192 148 201C159 212 151 226 135 230Q129 219 124 202Z','#fcebdc',ink,2.5)
    line(c,'M140 203L148 193 155 197 148 207Z','#946d50',ink,2.1)
    oval(c,161,185,16,22,'#97755d','#513629',2.4,39)
    oval(c,161,185,12,17,'#d7dae3','#60483c',1.8,39)
    oval(c,162,179,3,7,'#fffdf4',null,0,45)
  }
  const leaves='M179 192L196 192 205 198Q226 188 227 201L222 211 210 215 210 226 203 226 202 216 179 211Z'
  const face='M203 93H354V220H310Q276 225 237 215L215 206 184 187 181 165 188 146 192 115Z'
  const tail='M295 263Q309 278 346 264L353 284V337L297 334 297 326Q306 322 299 304Z'
  const pet=cut([176,186,354,348],'M178 187H354V348H178Z',[face,leaves,tail],c=>{
    line(c,'M235 205H273L278 228 239 232Z','#fdd1bf','#623933',2.5)
    line(c,'M204 224L206 210 210 207 215 224Z','#faf6ef')
  })
  const cheeks=cut([179,92,354,224],face,[leaves],c=>{
    line(c,'M205 189Q215 211 242 213L234 184Z','#ffb8b2','#8e403e',2.4)
  })
  const fins=cut([287,261,356,334],tail)
  const plant=cut([179,189,233,226],leaves)
  return (c,t)=>{
    const lean=beat(t,280,1130,2450,3630)
    const reach=beat(t,540,1410,2240,3370)
    const look=beat(t,1070,1780,2760,3590)
    const nod=beat(t,2380,2600,2670,3090)
    const wiggle=beat(t,1580,1920,3010,3620)*Math.sin((t-1580)*.0106)
    body(c)
    joint(c,108,186,2.7*lean,1.3*lean,2*lean)
    hood(c)
    line(c,'M144 177Q157 172 162 163',null,'#67472d',2.5)
    line(c,'M122 189Q153 188 170 162',null,'#67472d',2.5)
    c.restore()
    fins(c,295,308,-9*wiggle,-4,0)
    pet(c)
    joint(c,256,217,-3.6*look+3*nod,0,look*2+2*nod)
    cheeks(c)
    blink(c,t,2920,[[216.4,173.7,10.4,13,'#fdc0b9'],[270.3,186,16.9,14.5,'#fdc0b9']])
    c.restore()
    plant(c,206,224,4.4*wiggle-3*look)
    joint(c,74,214,10*reach-2*beat(t,330,500,580,960),4*reach,-1*reach)
    arm(c)
    glint(c,mix(155,164,ease(t,1390,1910)),mix(183,192,ease(t,1390,1910)),13,-48,beat(t,1390,1540,1700,1910))
    c.restore()
  }
}

export function prism(cut) {
  const hood='M354 48H509V175L471 186 450 211 438 203Q395 203 354 177Z'
  const head=cut([348,46,511,210],hood)
  const torso=cut([354,165,512,350],'M354 180L432 168 473 184 492 211 516 214V351H354Z',[hood],c=>{
    line(c,'M400 199Q428 205 462 191L455 218 437 221Q435 208 400 202Z','#435cc8')
  })
  const cheeks='M526 101H684V212L644 223Q616 224 574 224L526 216Z'
  const paws='M548 231Q555 196 578 209Q611 194 620 233L608 242 588 247 562 245Z'
  const tail='M646 282L679 245 695 254V340H644L637 327Q648 309 645 298Z'
  const pet=cut([530,193,694,350],null,[cheeks,paws,tail],c=>{
    line(c,'M557 209L630 207 636 242 591 256 545 237Z','#793f50','#441e28',2.3)
  })
  const otter=cut([534,100,683,226],cheeks,[paws,'M526 154L545 155 545 166Q534 180 541 201L543 218H525Z'],c=>{
    line(c,'M549 191L616 192 612 222 572 223Q546 217 544 199Z','#fbe4cf','#40231a',2.2)
  })
  const tailpiece=cut([635,251,696,341],tail)
  const colors=['#ff694e','#ffb43e','#ffe85c','#92cc55','#53a9ec']
  return (c,t)=>{
    const focus=beat(t,260,1020,2640,3590)
    const shine=beat(t,660,1480,2390,3300)
    const answer=beat(t,1280,1730,2540,3230)
    const pawsUp=beat(t,1340,1680,1760,2130)+.72*beat(t,2090,2350,2420,2850)
    const wag=beat(t,1370,1710,2790,3390)*Math.sin((t-1370)*.009)
    const ray=ease(t,600,1380)
    joint(c,428,197,4.2*focus,0,focus*2)
    head(c)
    blink(c,t,3650,[[427.6,169,6.6,11.1,'#ffcfb3',-6],[472.1,158.4,6.5,10.6,'#ffceae',0]])
    c.restore()
    const offset=-7*answer
    // Each ray shares its origin with the glass facet. The far end follows
    // the otter. All five bands stop at the silhouette, behind the whiskers.
    c.save()
    c.globalAlpha=.48+.52*shine
    for(let i=0;i<5;i++){
      const left=484
      const x=551, top=172+offset, gap=9.4
      line(c,'M'+left+' 201L'+x+' '+(top+i*gap)+'L'+x+' '+(top+(i+1)*gap+.5)+'L'+left+' 208Z',colors[i])
    }
    c.restore()
    torso(c)
    glint(c,461+12*ray,211-10*ray,14,-48,beat(t,690,895,1120,1380))
    tailpiece(c,643,309,-10*wag,-4)
    pet(c)
    joint(c,598,219,-4.2*answer,2*answer,-2*answer)
    otter(c)
    c.restore()
    // The cuffs are attached to a shared wrist, so the paws can lift
    // to the cheeks without pulling the outline of the face.
    for(const side of [-1,1]){
      const x=579+side*(16+3*pawsUp), y=218-10*pawsUp
      joint(c,x,y,-side*(11+7*pawsUp))
      line(c,'M'+(x-12)+' '+(y+14)+'q-4 19 10 20q17 1 14 -20','#7d4352','#482126',2.2)
      oval(c,x,y,11.5,11.7,'#996242','#44251b',2.25)
      line(c,'M'+(x-12)+' '+(y+5)+'q12 6 24 0l2 13q-14 8 -28 0Z','#7e4055','#432028',2.3)
      line(c,'M'+(x-5)+' '+(y+8)+'l-1 13m11 -13l1 13',null,'#492333',1.45)
      c.restore()
    }
  }
}

export function scales(cut) {
  const head='M687 42H840V142L829 151Q811 182 790 191L786 204 745 199 687 177Z'
  const face=cut([683,40,849,205],head)
  const tray='M815 146H905V205H864V208H856V205H815Z'
  const coat=cut([684,157,895,350],'M699 186L776 177 831 190 868 199H887V350H699Z',[head,tray],c=>{
    line(c,'M752 190L789 181 797 201 787 219Z','#ff9559','#69301b')
  })
  const neck='M863 33H1053V124L1023 151Q993 156 968 169L955 184 941 154 930 145 896 142 863 110Z'
  const alligator=cut([862,33,1055,188],neck)
  const vest=cut([892,121,1086,350],'M916 146L1027 120H1086V350H892V215L909 185Z',[neck],c=>{
    line(c,'M941 148Q979 164 1033 135L1034 155 958 184 944 176Z','#d4ce8d')
  })
  return (c,t)=>{
    const lean=beat(t,350,1050,2300,3230)
    const think=beat(t,970,1620,2700,3570)
    const nod=beat(t,2650,2890,2960,3320)
    const swing=beat(t,600,1190,1310,2050)-.58*beat(t,1370,2010,2110,2730)+.21*beat(t,2270,2730,2810,3440)
    coat(c)
    joint(c,766,192,3.8*lean)
    face(c)
    blink(c,t,3330,[[766.4,154,7,11,'#fac7a9',-12],[813,138.9,6.6,11,'#fac7a9',-12]])
    c.restore()
    vest(c)
    joint(c,975,158,-4.8*think-2.8*nod,0,2*nod)
    alligator(c)
    blink(c,t,2170,[[990,86,20,10,'#d7cf8e',-5]])
    c.restore()
    const dark='#683909',gold='#ecaa2b'
    const angle=10*swing
    // The bar tips on its pivot. The cords and pans stay vertical.
    line(c,'M856 207V164H863V207Z',gold,dark,2.1)
    joint(c,859.5,165,angle)
    line(c,'M834 164Q859 159 886 164V168H834Z',gold,dark,2.25)
    c.restore()
    for(const side of [-1,1]){
      const x=859.5+25.8*side*Math.cos(rad(angle)),y=166+25.8*side*Math.sin(rad(angle))
      circle(c,x,y,4.2,dark);circle(c,x,y,2.1,'#ffd56d')
      line(c,'M'+(x-12)+' '+(y+25)+'l12 -24 12 24',null,dark,2.2)
      line(c,'M'+(x-15)+' '+(y+25)+'h30c-1 17 -29 17 -30 0Z',gold,dark,2.2)
      line(c,'M'+(x-10)+' '+(y+27)+'h16',null,'#ffda67',1.8)
    }
    line(c,'M859.5 165V156',null,dark,5)
    for(const y of [156,165]){
      circle(c,859.5,y,5.1,dark);circle(c,859.5,y,3,'#fabc39')
    }
  }
}
