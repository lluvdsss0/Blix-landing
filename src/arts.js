import {beat,blink,ease,glint,joint,line,oval} from './rig.js'

export function book(cut) {
  const author=cut([12,11,196,352],'M18 10H196V221L188 256 193 350H18Z')
  const face='M201 127H326V215Q295 252 211 221L201 207Z'
  const owl=cut([190,192,329,350],null,[face],c=>{
    line(c,'M210 213Q268 219 301 214L302 238 217 239Z','#8d2439','#462012',2.4)
  })
  const head=cut([201,127,326,240],face)
  return (c,t)=>{
    const lean=beat(t,250,1090,2820,3680)
    const listen=beat(t,770,1360,2510,3250)
    const glance=beat(t,1610,2180,2320,2840)
    const turn=ease(t,1070,2200)
    const bow=Math.sin(turn*Math.PI)
    joint(c,105,334,1.9*lean)
    author(c)
    blink(c,t,3070,[[105.8,156.4,6.8,11.3,'#facdb8'],[152.1,147,6.1,10.6,'#faceb8']])
    if(bow>.01){
      // A stiff page turns about the book spine. Both corners follow
      // the same arc; only the outer paper edge bends.
      const x=155+34*Math.cos(turn*Math.PI),y=188-25*bow
      const shade=turn<.5?'#ffebc6':'#fff3d8'
      line(c,'M155 204Q'+(.52*x+74)+' '+(179-21*bow)+' '+x+' '+y+'l-3 7Q'+(.5*x+78)+' '+(182-16*bow)+' 155 208Z',shade,'#61331f',1.8)
    }
    c.restore()
    owl(c)
    joint(c,260,226,-5.7*listen+5*glance,0,1.6*glance)
    head(c)
    blink(c,t,1740,[[222.7,188,10.6,12.4,'#ffe0bd'],[263,198,14.4,13.8,'#ffe0bd']])
    c.restore()
  }
}

export function telescope(cut){
  const scope='M443 198L467 176 521 135 541 141V181L493 198Q479 194 469 208L446 208Z'
  const base=cut([330,30,541,354],'M330 30H541V187L518 205V354H330Z',[scope],c=>{
    line(c,'M438 196L460 184 467 199 466 212 444 213Z','#29406c')
  })
  const tube=cut([436,133,541,219],scope)
  const head='M556 126H671V206L642 237Q621 252 577 243L537 226V180H548Z'
  const tail='M647 220H701V328H644Q655 298 646 280Z'
  const catHead=cut([536,126,684,251],head)
  const catTail=cut([640,214,701,332],tail)
  const cat=cut([537,200,704,354],'M550 221H665L701 238V354H546Z',[head,tail],c=>{
    line(c,'M565 227L622 225 627 251 569 253Z','#725489','#38233b',2.1)
  })
  return (c,t)=>{
    const point=beat(t,360,1270,2380,3610)
    const sight=beat(t,980,1730,2630,3350)
    const wag=beat(t,1010,1820,3320,4200)*Math.sin((t-1140)*.006)
    const tap=beat(t,2040,2300,2410,2750)
    joint(c,426,337,-1.7*point)
    base(c)
    joint(c,451,202,-6*point+2*tap)
    tube(c)
    glint(c,519+8*ease(t,1110,1740),160,10,57,beat(t,1110,1390,1480,1740))
    c.restore()
    oval(c,484,212-3*point,14.4,16.3,'#83cea5','#1e3827',2.45,17)
    oval(c,453,224,15.8,17.1,'#85d2a9','#1e3827',2.5,35)
    c.restore()
    catTail(c,647,313,7*wag,-3)
    cat(c)
    joint(c,599,244,7*sight-3.5*tap,0,-1.5*sight)
    catHead(c)
    blink(c,t,2740,[[570,187.5,11.8,11.5,'#ae93c1'],[612,203,15.3,14,'#b299c4']])
    c.restore()
  }
}

export function painter(cut) {
  const brush='M819 215L859 160 879 161V181L849 202 830 221Z'
  const artist=cut([703,29,910,354],null,[brush],c=>{
    line(c,'M829 217Q851 194 882 200V226H829Z','#ffc571','#492319',2.5)
    line(c,'M801 191Q821 179 834 202L827 217 804 217Z','#fbebd9','#492319',2.4)
  })
  const stick=c=>{
    const ink='#482414'
    line(c,'M817 221L845 189 851 196 826 228Z','#a86735',ink,2.4)
    line(c,'M841 193L851 181 857 186 847 198Z','#cdbbad',ink,2.1)
    line(c,'M850 183Q848 171 870 165Q872 185 856 188Z','#fd8a32',ink,2.3)
    line(c,'M851 183L860 176 857 181 863 179 856 186Z','#ffcb86')
  }
  const tail='M1044 247H1086V341H1029Q1046 312 1038 291Z'
  const head='M911 137H1064V248L1021 242Q948 262 912 229Z'
  const puppy=cut([911,219,1085,350],'M926 248L966 240 1017 243 1085 265V350H924Z',[tail,head],c=>{
    line(c,'M942 242Q974 229 1006 241L1021 254 953 268Z','#fc973b','#4a2515',2.4)
  })
  const ears=cut([911,137,1064,253],head)
  const wag=cut([1026,245,1086,342],tail)
  return (c,t)=>{
    const tilt=beat(t,370,1160,2580,3630)
    const wave=beat(t,810,1260,2670,3190)*Math.sin((t-880)*.0067)
    const answer=beat(t,1100,1810,2610,3480)
    const tailBeat=Math.sin(t*.012)*beat(t,790,1540,3060,3860)
    const angle=-3*beat(t,410,690,780,1090)+11*tilt+10*wave
    joint(c,793,340,1.2*tilt)
    artist(c)
    joint(c,821,226,angle)
    stick(c)
    c.restore()
    oval(c,815,232,18.3,15.6,'#debae8','#402124',2.3,-29)
    c.restore()
    wag(c,1038,310,12*tailBeat,-4)
    puppy(c)
    line(c,"M1037 288Q1045 306 1032 327",null,"#482414",2.5)
    joint(c,982,240,-4*answer+5.4*wave,0,2*answer)
    ears(c)
    blink(c,t,3120,[[946,191,8.6,9.3,'#fbe7d0',14],[980,206,15.7,14,'#fbe7d0']])
    c.restore()
  }
}
