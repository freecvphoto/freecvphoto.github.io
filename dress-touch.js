/* Direct touch manipulation of the coat overlay.
   Drag coat = move, pinch = shrink/expand, corner handles = resize,
   side (shoulder) handles = shoulder width. Sliders stay in sync
   because everything writes back into the same range inputs. */
(function(){
"use strict";
function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
var css=document.createElement('style');
css.textContent=
'.coat-touch{position:absolute;inset:0;z-index:2;touch-action:none}'+
'.coat-handle{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;'+
'background:rgba(255,255,255,.92);border:3px solid #0b6e4f;box-shadow:0 1px 6px rgba(0,0,0,.35);'+
'touch-action:none;cursor:grab;display:none;align-items:center;justify-content:center;'+
'font-size:15px;font-weight:700;color:#0b6e4f;line-height:1;user-select:none;-webkit-user-select:none}'+
'.coat-touch.on .coat-handle{display:flex}'+
'.coat-frame{position:absolute;border:2px dashed rgba(11,110,79,.75);border-radius:10px;'+
'pointer-events:none;display:none}'+
'.coat-touch.on .coat-frame{display:block}';
document.head.appendChild(css);

window.FCP_COAT_TOUCH=function(opts){
  var cv=opts.canvas, stage=cv.parentElement;
  var layer=document.createElement('div');
  layer.className='coat-touch';
  layer.setAttribute('aria-label','কোট টেনে সরান, দুই আঙুলে বড়-ছোট করুন');
  var frame=document.createElement('div');frame.className='coat-frame';layer.appendChild(frame);
  var handles={};
  [['tl','↖'],['tr','↗'],['bl','↙'],['br','↘'],['ml','↔'],['mr','↔']].forEach(function(h){
    var el=document.createElement('div');
    el.className='coat-handle';el.dataset.handle=h[0];el.textContent=h[1];
    layer.appendChild(el);handles[h[0]]=el;
  });
  stage.appendChild(layer);

  function val(id){return Number(document.getElementById(id).value);}
  function set(id,v){
    var el=document.getElementById(id);
    el.value=clamp(v,Number(el.min),Number(el.max));
  }
  /* Coat bounds in canvas pixels. */
  function bounds(){
    var W=cv.width,H=cv.height;
    var sw=W*opts.widthFactor*val('size')/100;
    var sh=sw*(opts.aspect?opts.aspect():1.2);
    var cx=W*val('x')/100, top=H*val('y')/100;
    return {x:cx-sw/2,y:top,w:sw,h:sh,cx:cx,cy:top+sh/2};
  }
  function layout(){
    var on=opts.enabled();
    layer.classList.toggle('on',!!on);
    if(!on)return;
    var r=cv.getBoundingClientRect(), sr=stage.getBoundingClientRect();
    var sx=r.width/cv.width, sy=r.height/cv.height;
    var ox=r.left-sr.left, oy=r.top-sr.top;
    var b=bounds();
    var L=ox+b.x*sx,T=oy+b.y*sy,Wd=b.w*sx,Ht=b.h*sy;
    frame.style.left=L+'px';frame.style.top=T+'px';
    frame.style.width=Wd+'px';frame.style.height=Ht+'px';
    var pos={tl:[L,T],tr:[L+Wd,T],bl:[L,T+Ht],br:[L+Wd,T+Ht],
             ml:[L,T+Ht*0.18],mr:[L+Wd,T+Ht*0.18]};
    Object.keys(pos).forEach(function(k){
      /* Keep handles reachable even when the coat is wider than
         the preview: clamp inside the stage. */
      handles[k].style.left=clamp(pos[k][0],18,sr.width-18)+'px';
      handles[k].style.top=clamp(pos[k][1],18,sr.height-18)+'px';
    });
  }
  var pointers=new Map(), gesture=null;
  function snapshot(){
    return {x:val('x'),y:val('y'),size:val('size'),shoulder:val('shoulder')};
  }
  function begin(){
    var pts=[...pointers.values()];
    gesture={start:snapshot(),pts:pts,
      dist:pts.length>1?Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y):0,
      mid:pts.length>1?{x:(pts[0].x+pts[1].x)/2,y:(pts[0].y+pts[1].y)/2}:pts[0],
      center:(function(){var b=bounds(),r=cv.getBoundingClientRect();
        return {x:r.left+b.cx*(r.width/cv.width),y:r.top+b.cy*(r.height/cv.height)};})()};
  }
  layer.addEventListener('pointerdown',function(e){
    if(!opts.enabled())return;
    e.preventDefault();
    if(opts.onStart)opts.onStart();
    layer.setPointerCapture(e.pointerId);
    var handle=e.target.dataset?e.target.dataset.handle:null;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,handle:handle});
    begin();
  });
  layer.addEventListener('pointermove',function(e){
    if(!pointers.has(e.pointerId)||!gesture)return;
    e.preventDefault();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,
      handle:pointers.get(e.pointerId).handle});
    var pts=[...pointers.values()], r=cv.getBoundingClientRect();
    var s=gesture.start;
    if(pts.length>1){
      /* Pinch: distance -> size, midpoint travel -> position. */
      var d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
      var mid={x:(pts[0].x+pts[1].x)/2,y:(pts[0].y+pts[1].y)/2};
      if(gesture.dist>10)set('size',s.size*Math.pow(d/gesture.dist,0.65));
      set('x',s.x+(mid.x-gesture.mid.x)/r.width*100);
      set('y',s.y+(mid.y-gesture.mid.y)/r.height*100);
    }else{
      var p=pts[0], p0=gesture.pts[0];
      var dx=p.x-p0.x, dy=p.y-p0.y;
      if(p.handle==='ml'||p.handle==='mr'){
        /* Shoulder handle: pull out = wider shoulders. */
        var dir=p.handle==='mr'?1:-1;
        set('shoulder',s.shoulder+dir*dx/r.width*160);
      }else if(p.handle){
        /* Corner handle: pull outward = bigger, inward = smaller. */
        var sx2=(p.handle==='tr'||p.handle==='br')?1:-1;
        var sy2=(p.handle==='bl'||p.handle==='br')?1:-1;
        set('size',s.size*(1+(dx*sx2+dy*sy2)/260));
      }else{
        /* Drag coat body: move up/down/left/right.
           On passport-pro, dragging outside the coat moves the photo. */
        var b2=bounds();
        var px=(p0.x-r.left)/r.width*cv.width, py=(p0.y-r.top)/r.height*cv.height;
        var inCoat=px>=b2.x&&px<=b2.x+b2.w&&py>=b2.y&&py<=b2.y+b2.h;
        if(inCoat||!opts.onDragOutside){
          set('x',s.x+dx/r.width*100);
          set('y',s.y+dy/r.height*100);
        }else{
          opts.onDragOutside(dx,dy,r,gesture);
        }
      }
    }
    opts.onChange();
    layout();
  });
  ['pointerup','pointercancel'].forEach(function(ev){
    layer.addEventListener(ev,function(e){
      pointers.delete(e.pointerId);
      if(pointers.size)begin();else gesture=null;
      layout();
    });
  });
  window.addEventListener('resize',layout);
  return {layout:layout};
};
})();
