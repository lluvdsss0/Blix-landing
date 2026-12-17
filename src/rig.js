// Cut each drawing into rigid layers once at the original resolution.
// Positions are always in illustration units. Portraits, sleeves, paws
// and props use only a rotation about a hinge and a translation.
export const mix = (a,b,t) => a+(b-a)*t
export function ease(t,from,to) {
  const x = Math.max(0,Math.min(1,(t-from)/(to-from)))
  return x*x*(3-2*x)
}
export const beat = (t,a,b,c,d) => ease(t,a,b)-ease(t,c,d)
export const rad = angle => angle*Math.PI/180
export function joint(c,x,y,angle=0,dx=0,dy=0) {
  c.save()
  c.translate(x+dx,y+dy)
  if(angle)c.rotate(rad(angle))
  c.translate(-x,-y)
}
export function line(c,d,fill,stroke,width=2) {
  const path=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(path)}
  if(stroke){c.lineCap='round';c.lineJoin='round';c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path)}
}
export function circle(c,x,y,r,color) {
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
export function oval(c,x,y,rx,ry,fill,stroke,width=2,angle=0) {
  c.beginPath();c.ellipse(x,y,rx,ry,rad(angle),0,2*Math.PI)
  c.fillStyle=fill;c.fill()
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
export function glint(c,x,y,length,angle,alpha) {
  if(alpha<=0)return
  joint(c,x,y,angle)
  c.globalAlpha*=alpha
  line(c,'M'+(x-length*.5)+' '+y+'h'+length,null,'#fff',2.4)
  c.restore()
}
export function shadow(c,x,y,rx,lift=0) {
  oval(c,x,y,rx*(1-lift*.38),4.3,'rgba(77,42,19,'+(.105-lift*.062)+')')
}

export function atlas(image,w,h,create) {
  const ratio=2
  return function piece([x,y,right,bottom],mask=null,holes=[],repair) {
    const sw=right-x, sh=bottom-y
    const sheet=create(sw*ratio,sh*ratio)
    const c=sheet.getContext('2d')
    c.scale(ratio,ratio)
    c.translate(-x,-y)
    c.save()
    if(mask)c.clip(new Path2D(mask))
    const page='M0 0H'+w+'V'+h+'H0Z'
    for(const hole of holes)c.clip(new Path2D(page+hole),'evenodd')
    c.drawImage(image,0,0,w,h)
    c.restore()
    // Paint the small surfaces initially hidden behind movable parts.
    // These are drawn behind the surviving outlines, never on a face.
    if(repair){
      c.save()
      c.globalCompositeOperation='destination-over'
      repair(c)
      c.restore()
    }
    return function draw(ctx,ox,oy,angle,dx,dy) {
      if(ox!==undefined)joint(ctx,ox,oy,angle,dx,dy)
      ctx.drawImage(sheet,x,y,sw,sh)
      if(ox!==undefined)ctx.restore()
    }
  }
}

// A blink swaps the eye for an inked lid for a few frames. Neither the
// eye opening nor the face is scaled. Leave smiling eyes as drawn.
export function blink(c,t,at,eyes) {
  if(t<at || t>at+128)return
  for(const [x,y,w,h,tone,a=0] of eyes){
    joint(c,x,y,a)
    oval(c,x,y,w+.7,h+.8,tone)
    line(c,'M'+(x-w*.78)+' '+(y+1)+'q'+w*.78+' '+(h*.39)+' '+w*1.56+' 0',null,'#4c2b21',2.7)
    c.restore()
  }
}
