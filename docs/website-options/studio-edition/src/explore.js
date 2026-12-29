// Scale the already framed stone. The original photograph always stays inside its own mask.
(() => {
  'use strict';
  const view = document.querySelector('.memorial-viewer');
  const panel = view.querySelector('.memorial-viewer-panel');
  const wrap = view.querySelector('.memorial-viewer-image-wrap');
  const es = document.documentElement.lang === 'es';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const zoom = document.createElement('button');
  zoom.type = 'button';
  zoom.className = 'inspect';
  zoom.innerHTML = '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6 M6 10h8"/><path class="bar" d="M10 6v8"/></svg><span></span>';
  panel.prepend(zoom);
  const clamp = n => Math.min(1,Math.max(0,n));
  const factor = 2.25;
  let on = false, x = .5, y = .5, drag = null, moved = false;
  function aim(u,v) {
    x=clamp(u);
    y=clamp(v);
    wrap.style.setProperty('--inspect-at', (x*100)+'% '+(y*100)+'%');
  }
  function setZoom(enabled,at) {
    if(enabled) aim(...(at||[.5,.5]));
    on=enabled;
    drag=null;
    view.classList.toggle('magnified',on);
    zoom.querySelector('span').textContent = on ? (es?'Ver completa':'Fit') : (es?'Ampliar':'Zoom');
  }
  wrap.style.setProperty('--inspect-scale',factor);
  zoom.onclick=()=>setZoom(!on);
  function position(e) {
    const box=wrap.querySelector('.stone-aperture').getBoundingClientRect();
    const edge=wrap.querySelector('.stone-edge');
    return [.5+(e.clientX-box.left-box.width/2)/edge.offsetWidth,
            .5+(e.clientY-box.top-box.height/2)/edge.offsetHeight];
  }
  wrap.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.stone-aperture')||!e.isPrimary||e.button!==0)return;
    moved=false;
    if(e.pointerType==='mouse'||!on)return;
    drag={from:position(e),x,y};
    e.target.closest('.stone-aperture').setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove',e=>{
    if(!on||!e.isPrimary||!e.target.closest('.stone-aperture'))return;
    const [u,v]=position(e);
    if(drag) {
      const du=drag.from[0]-u,dv=drag.from[1]-v;
      if(Math.hypot(du,dv)>.014)moved=true;
      if(moved)aim(drag.x+du/(factor-1),drag.y+dv/(factor-1));
    } else if(e.pointerType==='mouse') aim(u,v);
  });
  wrap.addEventListener('pointerup',()=>drag=null);
  wrap.addEventListener('pointercancel',()=>{drag=null;moved=true;});
  wrap.addEventListener('click',e=>{
    if(!moved && e.target.closest('.stone-aperture'))setZoom(!on,position(e));
  });
  view.addEventListener('keydown',e=>{
    if(on && e.key==='Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      setZoom(false);
    } else if(on && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      aim(x+.16*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y+.16*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
    }
  },true);
  const change = direction=>{
    setZoom(false);
    const frame=wrap.querySelector('.stone-aperture');
    if(!frame || !view.open)return;
    frame.getAnimations().forEach(a=>a.cancel());
    frame.querySelector('.stone-edge').getAnimations().forEach(a=>a.cancel());
    if(reduce.matches)return;
    const from=direction ? 'translateX('+(direction.includes('previous')?-7:7)+'%)' : 'scale(.955)';
    frame.animate([{opacity:0,transform:from},{opacity:1,transform:'none'}],
      {duration:380,easing:'cubic-bezier(.16,.75,.24,1)'});
  };
  new MutationObserver(()=>change()).observe(view,{attributes:true,attributeFilter:['open']});
  window.addEventListener('gvg:gallery-navigate',e=>change(e.detail.navigation));
  setZoom(false);
})();
