import assert from 'node:assert/strict'
import test from 'node:test'
import {follow, launchAt, routes} from '../src/flight.js'
import {checkPose, greeting, greetingPet, jumps} from '../src/friends.js'

const near = (a,b) => assert.ok(Math.abs(a-b) < .001, a+' != '+b)
const order=[3,0,2,4,1,5]
function layout(w,h) {
  const small=w<900
  const width=small?w:1728, height=h*width/w
  const hero=small?Math.min(740,Math.max(w>534?624:535,.76*h)):912
  const anchors = small ?
    [[74,3172],[51,5690],[width-78,4148],[78,2490],[width-82,4838],[width-78,6292]] :
    [[220,2440],[171,5635],[1491,3676],[243,2048],[1466,4776],[1496,6174]]
  return {small,width,height,hero,base:[width/2,hero-(small?139.5:114)],
    anchors:anchors.map(pt=>[...pt,small?.59:1])}
}

for(const dims of [[320,568],[390,844],[768,1024],[844,390],[900,1400],[1366,768],[1920,1080],[2560,1080]]) {
  test('six reversible paths, one launch, six distinct portals at '+dims.join(' × '),()=>{
    const v=layout(...dims), launch=launchAt(v)
    const start=routes.map(({icon},i)=>{
      const p=follow(i,v,0,launch)
      assert.equal(p.alpha,0)
      near(p.x,v.base[0]+(icon-1)*(v.small?34:45.84))
      near(p.y,v.base[1])
      assert.ok(follow(i,v,0,launch+.1).alpha>0)
      assert.equal(follow(i,v,0,launch-1).alpha,0)
      return icon
    })
    assert.deepEqual(start.sort(),[0,0,1,1,2,2])
    const opened=[]
    const previous=routes.map(()=>0)
    const end=(v.small?7020:7037)-v.height
    for(let s=launch+1;s<=end;s+=8){
      let morphing=0
      for(const i of order){
        const p=follow(i,v,s/550,s,0,Math.sin(s/180),Math.cos(s/100))
        const back=follow(i,v,4,s)
        assert.ok(Object.values(p).every(Number.isFinite))
        assert.ok(p.open>=previous[i] && p.open<=1)
        assert.equal(p.open,back.open)
        if(s>launch+90)assert.equal(p.alpha,1)
        if(p.open<1){
          assert.ok(p.x>0&&p.x<v.width)
          assert.ok(p.y-s>0&&p.y-s<v.height,'arrow '+i+' left at '+s)
          if(p.open>0)morphing++
        } else {
          near(p.x,v.anchors[i][0])
          near(p.y,v.anchors[i][1])
          near(p.scale,v.anchors[i][2])
          if(!previous[i]||previous[i]<1)opened.push(i)
        }
        previous[i]=p.open
      }
      assert.ok(morphing<=1)
    }
    assert.deepEqual(opened,order)
  })
}

test('the first line of text stays clear while the pointers fan out',()=>{
  const v=layout(1333,936)
  for(let scroll=launchAt(v); scroll<580; scroll+=4)for(const i of order){
    const p=follow(i,v,1,scroll)
    if(p.x>277 && p.x<1451)assert.ok(p.y+22<976,'cursor '+i+' crossed heading')
  }
})

test('the explorers hold the fist bump for 100 ms',()=>{
  for(let t=1540;t<=1640;t+=5) {
    const {left,right}=greeting(t)
    near(right[0]-left[0],30)
    near(left[1],right[1])
  }
  assert.ok(greeting(1100).first<1 && greeting(1900).second<1)
  assert.deepEqual(greeting(0),greeting(5200))
})

test('the pencil and the check mark share all three points',()=>{
  for(const [t,x,y] of [[1960,178,280],[2140,182,285],[2570,195,276]]){
    const {tip,reach}=checkPose(t)
    assert.equal(reach,1)
    near(tip[0],x)
    near(tip[1],y)
  }
  assert.deepEqual(checkPose(0).tip,checkPose(5200).tip)
})

test('the palm tracks the head through both pats and the nuzzle',()=>{
  for(let t=0;t<=5200;t+=10) {
    const {x,y,angle,nuzzle,dx,dy}=greetingPet(t)
    const a=angle*Math.PI/180
    near(y+8.8,281+dy-8*Math.sin(a)-55*Math.cos(a))
    near(x+5*nuzzle,231+dx-8*Math.cos(a)+55*Math.sin(a))
  }
  assert.deepEqual(greetingPet(0),greetingPet(5200))
})

test('the two jumps have separate peaks and land on the podium',()=>{
  near(jumps(875)[0],1)
  near(jumps(1505)[1],1)
  for(let t=0;t<=5200;t+=10)for(const lift of jumps(t))assert.ok(lift>=0&&lift<=1)
  assert.deepEqual(jumps(0),[0,0])
  assert.deepEqual(jumps(5200),[0,0])
})
