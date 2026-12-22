import {clamp,smooth} from './common'
import {launchAt,routes} from './flight'

// Distances and time are in stage pixels. Each stop describes a contact,
// never a viewport lane. Reading the same scroll position in either
// direction reconstructs the same grip, pressure and approach.
const hands = [
  // pace, arc, tilt at rest, stagger, braking bias
  [.91,  .13, -5, .08,  .28],
  [1.06,-.11,  3, .26, -.12],
  [1.09,-.17,  4, .18, -.21],
  [ .88, .09, -3, .02,  .36],
  [ .97, .21, -6, .32,  .12],
  [1.02,-.24,  7, .12, -.04]
]
const mix=(a,b,t)=>a+(b-a)*t
const beat=(v,a,b)=>smooth((v-a)/(b-a))
const bell=t=>16*t*t*(1-t)*(1-t)
const owner=[0,3,2,4,1]
const helper=[1,4,5,5,2]

// Last free frame before follow() starts docking. The original pose is
// the moving endpoint, so its velocity is inherited as the blend ends.
function boundary(view,i){
  const {height,small,anchors}=view
  const span=Math.min(small?260:405,Math.max(small?140:225,height*.37))
  const first=anchors[3][1],last=anchors[5][1],y=anchors[i][1]
  const lead=Math.max(0,launchAt(view)+span+45+height-first)
  return y-height+lead*(last-y)/Math.max(1,last-first)+.055*Math.min(height,small?900:1160)
}

function tip(i,p,weight,tilt,scale,compact){
  const angle=tilt*Math.PI/180
  // The actual point in the 17 × 19 SVG is (1,1), inside an 18 × 20 box.
  // Mirror the local offset before rotating the badge around its centre.
  const dx=-routes[i].side*(60*(1-compact)+7.5*20/19)
  const dy=-19*(1-compact)-8.5*20/19
  scale*=1-.15*weight
  return {
    x:p.x-scale*(dx*Math.cos(angle)-dy*Math.sin(angle)),
    y:p.y-scale*(dx*Math.sin(angle)+dy*Math.cos(angle)),
    tilt,scale,compact
  }
}

function approach(from,to,t,arc){
  const dx=to.x-from.x,dy=to.y-from.y
  const distance=Math.hypot(dx,dy)
  const bend=arc*Math.min(1,270/Math.max(1,distance))*bell(t)
  return {
    x:from.x+dx*t-dy*bend,
    y:from.y+dy*t+dx*bend,
    scale:mix(from.scale,to.scale,t),
    compact:mix(from.compact,to.compact,t)
  }
}

export function choreography(stage,view,zoom){
  const {small,width,height,base}=view
  const root=stage.getBoundingClientRect()
  const at=launchAt(view)
  const unit=Math.min(height,small?740:1000)
  const all=s=>[...stage.querySelectorAll(s)]
  const get=s=>stage.querySelector(s)
  const box=el=>{
    const b=el.getBoundingClientRect()
    return {el,x:(b.left-root.left)/zoom,y:(b.top-root.top)/zoom,w:b.width/zoom,h:b.height/zoom}
  }
  const point=(b,x=.5,y=.5,opts={})=>({
    x:b.x+b.w*x,y:b.y+b.h*y,compact:1,scale:small?.82:1,...opts
  })
  const mark=(el,x,y,options)=>point(box(el),x,y,options)
  const tap=(el,x=.5,y=.68)=>{
    const b=box(el)
    return point(b,x,y,{button:el,dx:(x-.5)*b.w,dy:(y-.5)*b.h})
  }
  const word=(el,x=.7,label=false)=>mark(el,x,.91,{word:el,compact:label&&!small?0:1})
  const tracks=hands.map((hand,i)=>({
    hand,i,end:boundary(view,i),keys:[{start:at,land:at,point:{
      x:base[0]+(routes[i].icon-1)*(small?34:45.84),
      y:base[1],scale:.18,compact:1
    }}]
  }))
  const props=new Map(), seats=[], accents=new Map()
  // Calendar is shared, but individual grips overlap. Compress only the
  // lead-in when more than one section is visible on a tall display.
  function cue(i,target,start,duration,delay=hands[i][3]){
    const {keys,end}=tracks[i]
    const prev=keys[keys.length-1]
    const depart=Math.max(prev.land+(keys.length===1?0:unit*.042),start+delay*duration)
    const land=depart+duration*hands[i][0]
    if(depart>=end-unit*.145 || land>end-unit*.062)return
    const key={start:depart,land,point:target}
    keys.push(key)
    if(target.button)props.set(target.button,0)
    return key
  }
  function seat(b,key,x,y,ratio=1){
    if(!key)return
    const obj={...b,x0:x,y0:y,ratio,begin:key.land,duration:unit*.111,dx:0,dy:0}
    seats.push(obj)
    return obj
  }
  // Both ends of a held object and its live demo guide share this offset.
  function place(obj,scroll){
    const t=clamp((scroll-obj.begin)/obj.duration)
    const shift=1-beat(t,.08,.8)+.055*bell(clamp(t/.21))-.061*bell(clamp((t-.52)/.48))
    obj.dx=obj.x0*shift
    obj.dy=obj.y0*shift
  }
  const intro=all('.how h2 .word')
  const introY=box(get('.how h2')).y
  const entry=Math.max(.13*unit,Math.min((small?.195:.29)*unit,introY-at-.52*height))
  ;[0,4,3,2,5,7].forEach((w,i)=>{
    cue(i,word(intro[w],routes[i].side<0?.29:.75,w>=4),at,entry)
  })

  // Layout determines the number of columns. Keep one demonstrator per
  // task and give the other available hands a grip on the same board.
  const rows=[]
  const steps=all('.step')
  steps.forEach((el,n)=>{
    if(small&&n>0)return
    const b=box(el)
    if(small)b.x=(width-b.w)/2
    if(!rows.length||Math.abs(rows[rows.length-1][0].y-b.y)>2)rows.push([])
    rows[rows.length-1].push({...b,n})
  })
  const rowDuration=Math.min(unit*(small?.162:.235),rows[0][0].h*.46)
  const compactLayout=width<666
  const startOf=(b,first)=>first
    ?Math.max(at+entry*1.35,b.y-height*.78)
    :b.y-Math.min(height*.49,b.h*.79)
  const details=[
    [[.24,.666],[.77,.613]], [[.237,.396],[.754,.858]],
    [[.19,.55],[.708,.818]], [[.246,.39],[.248,.848]], [[.254,.58],[.571,.728]]
  ]
  const last=rows[rows.length-1][0]
  const next=last.y+last.h-Math.min(.40*height,last.h*.745)
  rows.forEach((row,r)=>{
    const start=startOf(row[0],r===0)
    const until=rows[r+1]?startOf(rows[r+1][0],false):next
    const occupied=new Set(row.map(b=>owner[b.n]))
    const boards=row.map(b=>{
      const n=b.n,k=b.w/463
      const lead=owner[n]
      const partner=occupied.has(helper[n])?1:helper[n]
      occupied.add(partner)
      const left=routes[partner].side<0
      const grip=point(b,left?.084:.916,.103)
      const placed=cue(partner,grip,start,rowDuration*.84,.045*(n%3))
      const mount=small||!n?null:seat(b,placed,(left?-6:6)*k,12*k,k)
      grip.mount=mount
      if(small)grip.board=partner
      const guide=point(b,.5,.61,{mount,guide:b.el,scale:.82})
      if(small)guide.board=lead
      cue(lead,guide,start,rowDuration,.26+.085*(n%3))
      // Once the board is seated its second hand points out the relevant
      // detail. If the demonstrator has to dock, take over its live grip.
      const transfer=tracks[lead].end-unit*.157
      if(!small&&placed&&until-placed.land>unit*.29){
        const pass=transfer<until-unit*.14
        const detail=row.length===1?[left?.194:.806,.718]:details[n][left?0:1]
        const reach=pass?guide:point(b,...detail,{mount,scale:small?.72:.91})
        const move=pass?transfer:Math.min(b.y-height*.23,until-unit*.26)
        cue(partner,reach,Math.max(move,placed.land+unit*.125),unit*.138,0)
      }
      return {b,mount,partner}
    })
    // On stacked layouts the spare collaborators bracket the title,
    // support the opposite corner and indicate the relevant controls.
    let slot=0
    tracks.forEach(({i})=>{
      if(occupied.has(i))return
      const {b,mount,partner}=boards[slot%boards.length]
      const n=b.n
      const positions=[[.5,.105],[routes[partner].side<0?.90:.10,.904],...details[n]]
      const [x,y]=positions[Math.floor(slot/boards.length)]
      const target=point(b,x,y,{mount,scale:compactLayout?.68:.84})
      const titleGrip=slot<boards.length
      if(small)target.board=i
      if(!small&&titleGrip){
        const title=b.el.querySelector('h3')
        const text=document.createRange()
        text.selectNodeContents(title)
        const range=box(text)
        Object.assign(target,point(range,.86,1),{button:title,dx:.36*range.w,dy:range.h*.5,scale:small?.68:.84})
      }
      const joined=cue(i,target,start,rowDuration,.15+.15*slot++)
      if(!small&&titleGrip&&joined&&until-joined.land>unit*.26)
        cue(i,point(b,.5,.234,{mount,scale:.72}),until-unit*.22,unit*.127,0)
    })
  })

  const games=all('.games h2 .word')
  const nav=all('.game-nav button')
  const deck=box(get('.deck'))
  const gameY=box(get('.games h2')).y
  const gameDur=Math.max(unit*.15,Math.min(unit*.221,(gameY-last.y-last.h)*.92))
  // The next movement begins in the last card, never in the gutter.
  const cast=[1,4,2,5]
  cast.forEach((i,j)=>{
    const w=[0,6,5,games.length-1][j]
    cue(i,word(games[w],.6,j===1||j===3),next,gameDur,[.22,0,.085,.165][j])
  })
  ;[1,4,2].forEach((i,j)=>{
    cue(i,tap(nav[j],.53,.65),Math.max(next+gameDur*1.2,box(nav[j]).y-height*.54),unit*.144,[.02,.35,.68][j])
  })
  const middle=deck.x+deck.w*.5
  // Use the slot width rather than a rotating card's temporary bounds.
  const k=deck.h/602
  const slot={x:middle-231.5*k,y:deck.y,w:463*k,h:deck.h}
  const land=Math.max(next+gameDur*1.5,deck.y-height*.51)
  const handle=point(slot,.925,.066,{compact:small?1:0})
  const anchor=cue(5,handle,land-unit*.09,.213*unit)
  const rack=seat(deck,anchor,0,20*k,k)
  handle.mount=rack
  cue(1,point(slot,.085,.07,{mount:rack,compact:small?1:0}),land,unit*.173)
  cue(4,point(slot,.92,.162,{mount:rack}),land,unit*.19)
  const media=deck.y+deck.h*.5-height*.48
  cue(1,point(slot,.083,.58,{mount:rack}),media,unit*.19)
  cue(5,point(slot,.91,.59,{mount:rack}),media,unit*.165)
  cue(4,point(slot,.635,.88,{mount:rack,control:'.game-card.current .button'}),media+unit*.065,unit*.22)

  const characterWords=all('.characters h2 .word')
  const roster=box(get('.roster'))
  const pages=all('.pages button')
  const left=get('.roster .previous'),right=get('.roster .next')
  const arrive=box(get('.characters h2')).y-height*.68
  ;[1,4,5].forEach((i,j)=>{
    cue(i,word(characterWords[[0,2,4][j]],.7,j!==0),arrive,unit*.198)
    const tag='.roster .tag-'+(small?0:j)
    const contact=small&&j!==1?
      point(roster,j?.74:.28,.42):mark(get(tag),.5,.75,{control:tag,compact:small?1:0})
    cue(i,contact,roster.y-height*.52-unit*(i===4?.094:0),unit*.18)
    const nav=small?pages[[1,4,7][j]]:[left,pages[4],right][j]
    cue(i,tap(nav,.51,.57),box(nav).y-height*(small?.59:.48),unit*.185)
  })

  const together=all('.friends h2 .word')
  const invite=get('.friends .try')
  const friends=all('.friend-nav button')
  const art=box(get('.friend-picture'))
  ;[1,5].forEach((i,j)=>{
    const headline=together[j?3:0]
    cue(i,word(headline,.55,!!j),box(headline).y-height*.68,unit*.18)
    if(j===0)cue(i,tap(invite,.15,.68),box(invite).y-height*.58,unit*.14)
    for(const n of [j,j+2]){
      const button=friends[n]
      const contact=tap(button,j?.77:.23,.76)
      contact.compact=small?1:0
      cue(i,contact,box(button).y-height*.615,unit*(n===1?.235:.153))
    }
    if(small||i===5)
      cue(i,point(art,j?.68:.31,.69,{compact:small?1:0}),art.y+art.h*.45-height*.45,unit*.185)
  })
  const stack=box(get('.review-stack'))
  const reviewAt=stack.y-height*.65
  const corner=point(stack,.87,.084,{compact:small?1:0})
  const reach=cue(5,corner,reviewAt,unit*.195)
  corner.mount=seat(stack,reach,small?4:9,small?7:12)
  cue(5,point(stack,small?.78:.225,small?.296:.867,{mount:corner.mount}),
    stack.y+.5*stack.h-height*.50,unit*.16)

  // Guide elements run on the original demo clock. Read the contact only
  // for the active pair of keys; no per-frame search through offscreen DOM.
  let mobileBoards
  function onBoard(i,real){
    // Interpolate the two visible cards' own contact points while dragging.
    // No stale offscreen target and no jump at the midpoint of a swipe.
    if(!mobileBoards){
      mobileBoards=steps.map((el,n)=>{
        const b=el.getBoundingClientRect()
        const weight=1-Math.abs((b.left+b.width/2-width/2)/(b.width*1.046))
        return {el,n,b,weight}
      }).filter(a=>a.weight>0)
    }
    let x=0,y=0,scale=0,total=0
    for(const {el,n,b,weight} of mobileBoards){
      const transfer=beat(scrollPosition,tracks[owner[n]].end-unit*.14,tracks[owner[n]].end)
      const contact=el.querySelector('.demo-hand').getBoundingClientRect()
      const marks=[[.10,.12],[.9,.12],[.16,.80],[.85,.82],[.21,.4],[.78,.41]]
      const [rx,ry]=marks[i]
      const active=contact.width?(owner[n]===i?1:helper[n]===i?transfer:0):0
      x+=weight*(mix(b.left+b.width*rx,contact.left,active))
      y+=weight*(real+(mix(b.top+b.height*ry,contact.top,active)))
      scale+=weight*(mix(.72,contact.width/12*1.35,active))
      total+=weight
    }
    return total?{x:x/total,y:y/total,scale:scale/total,compact:1}:null
  }
  let scrollPosition=0
  function sample(p,real){
    if(p.board!==undefined)return onBoard(p.board,real)||p
    if(!p.mount&&!p.guide&&!p.control)return p
    const {mount}=p
    let x=p.x,y=p.y,scale=p.scale
    if(p.guide){
      const guide=p.guide.querySelector('.demo-hand')
      if(guide){
        const b=guide.getBoundingClientRect()
        if(b.width>0){
          x=(b.left-root.left)/zoom-(mount?.lastX||0)
          y=b.top/zoom+real-(mount?.lastY||0)
          scale=b.width/zoom/12*1.35
        }
      }
    }
    if(p.control&&!p.mount){
      const label=get(p.control)
      if(label){
        const b=label.getBoundingClientRect()
        x=(b.left-root.left+b.width*.5)/zoom-(mount?.lastX||0)
        y=(b.top+b.height*.75)/zoom+real-(mount?.lastY||0)
      }
    }
    return {x:x+(mount?.dx||0),y:y+(mount?.dy||0),scale,compact:p.compact}
  }
  function direct(track,pose,scroll,real){
    const {i,hand,keys,end}=track
    if(scroll>=end||!pose.alpha)return pose
    let n=keys.length-1
    while(n>0&&keys[n].start>scroll)n--
    const key=keys[n]
    const [pace,arc,tilt,,bias]=hand
    const f=n?clamp((scroll-key.start)/(key.land-key.start)):1
    const t=smooth(f+bias*f*(1-f))
    const current=sample(key.point,real)
    const before=t===1?current:sample(keys[n-1].point,real)
    const p=approach(before,current,t,arc*(n%2?1:-.82))
    const free=(keys[n+1]?.start??end)-key.land
    const pulse=n?(scroll-key.land)/Math.max(1,Math.min(unit*.098*pace,free)):-1
    const touch=bell(clamp(pulse*1.55))
    const release=bell(clamp((pulse-.47)*1.8))
    if(key.point.button){
      const amount=.062*touch-.017*release
      props.set(key.point.button,amount)
      p.x-=amount*key.point.dx
      p.y-=amount*key.point.dy
    }
    if(key.point.control){
      const control=get(key.point.control)
      if(control)props.set(control,.08*touch-.022*release)
    }
    if(key.point.word){
      const hit=beat(f,.72,1)*(1-beat(pulse,.28,1))
      accents.set(key.point.word,hit)
      p.y-=2.5*hit
    }
    // Suppress labels over tight text, never fade the arrow. A dip and
    // rebound happen at the tip, not around the ticket's centre.
    const compact=small?1:p.compact
    const angle=tilt+arc*48*bell(t)+routes[i].side*(2*release-4*touch)
    const contact=tip(i,p,touch,angle,p.scale*(1+.042*release),compact)
    const blend=beat(scroll,end-unit*(small?.19:.205)*pace,end)
    if(blend>0){
      const curve=bell(blend)*arc*unit*.115
      for(const field of ['x','y','tilt','scale','compact'])
        contact[field]=mix(contact[field],pose[field],blend)
      contact.y+=curve
    }
    return {...pose,...contact}
  }
  function draw(scroll,real,poses){
    accents.clear()
    mobileBoards=null;scrollPosition=scroll
    for(const el of props.keys())props.set(el,0)
    for(const obj of seats)place(obj,scroll)
    const result=tracks.map((track,i)=>direct(track,poses[i],scroll,real))
    // Commit all writes after geometry sampling. CSS translate/scale do
    // not compete with hover transforms, video playback or portal styles.
    for(const obj of seats){
      if(obj.dx===obj.lastX&&obj.dy===obj.lastY)continue
      obj.el.style.translate=obj.dx||obj.dy?
        obj.dx/obj.ratio+'px '+obj.dy/obj.ratio+'px':''
      obj.lastX=obj.dx;obj.lastY=obj.dy
    }
    for(const [el,amount] of props){
      if(!el.isConnected){props.delete(el);continue}
      const value=amount?String(1-amount):''
      if(el.style.scale!==value)el.style.scale=value
    }
    return result
  }
  function reset(){
    for(const obj of seats)obj.el.style.translate=''
    for(const el of props.keys())el.style.scale=''
  }
  return {draw,reset,accents}
}
