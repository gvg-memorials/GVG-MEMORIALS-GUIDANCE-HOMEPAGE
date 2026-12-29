(() => {
  'use strict';
  const q=(selector,scope=document)=>scope.querySelector(selector);
  const qa=(selector,scope=document)=>Array.from(scope.querySelectorAll(selector));
  const es=document.documentElement.lang==='es', tx=(en,spa)=>es?spa:en;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const two=n=>('0'+n).slice(-2);
  const bounded=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
  const cover=q('#cover'), collection=q('#gallery'), heading=q('.section-head',collection);
  const grid=q('.completed-gallery-grid',collection);
  const arrow=q('.next svg',cover).outerHTML;
  const viewer=q('.memorial-viewer');
  const closeup=document.createElement('section');
  closeup.id='details';
  closeup.setAttribute('aria-labelledby','details-title');
  const total=qa('.completed-card',grid).length;
  const stories=[
    [2,.261,.742,tx('An anchor in the sand','Un ancla en la arena'),tx('An anchor rests just above the shells. A few lines in the water catch the last light of the day.','Un ancla descansa junto a las conchas. Unos trazos sobre el agua captan la última luz del día.')],
    [3,.184,.297,tx('Above the pines','Sobre los pinos'),tx('The wings of an eagle cross a line of pines. Both stand out against the grain of Oxford Gray granite.','Las alas de un águila se cruzan con una hilera de pinos. Ambas figuras resaltan en el granito Oxford Gray.')],
    [12,.858,.215,tx('A pair of swallows','Dos golondrinas'),tx('Two swallows face each other across the name. The tips of their wings follow the border.','Dos golondrinas se miran a ambos lados del nombre. Las puntas de sus alas siguen el borde.')]
  ].map(([id,x,y,title,caption])=>{
    const frame=q('[data-frame="'+id+'"]',grid);
    return {id,x,y,title,caption,frame,source:q('img',frame),trigger:frame.closest('button')};
  });
  closeup.innerHTML=`<div class="story-page">
    <div class="story-intro">
      <p class="eyebrow">01 &nbsp;/&nbsp; ${tx('In detail','En detalle')}</p>
      <h2 id="details-title">${tx('The things we<br><em>remember.</em>','Lo que<br><em>recordamos.</em>')}</h2>
    </div>
    <div class="story-options">
      <div class="story-list" role="group" aria-label="${tx('Choose an engraving','Elegir un grabado')}">
        ${stories.map((s,i)=>`<div class="story-item">
          <button type="button" aria-pressed="false"><small>${two(i+1)}</small>${s.title}${arrow}</button>
          <div class="fold"><p>${s.caption}</p></div>
        </div>`).join('')}
      </div>
      <a class="all-stones" href="#gallery">${tx('Browse all '+total+' memorials','Ver las '+total+' obras')} ${arrow}</a>
    </div>
    <figure class="study">
      <button type="button" class="lens-target" aria-haspopup="dialog">
        <span class="polaroid"></span><span class="magnifier" aria-hidden="true"></span>
      </button>
      <figcaption><span>${tx('Move over the stone to magnify','Pase el cursor para ampliar')}</span>
      <button class="expand" type="button" aria-haspopup="dialog">${tx('View full stone','Ver lápida completa')} ${arrow}</button></figcaption>
    </figure>
  </div>`;
  cover.after(closeup);
  const sheet=q('.story-page'), lens=q('.magnifier'), target=q('.lens-target');
  const storyButtons=qa('.story-item button');
  const full=q('.expand',sheet);
  let active=-1, dragging=null, suppress=false;
  function placeLens(x,y) {
    const bounds=target.getBoundingClientRect();
    const r=lens.offsetWidth/2;
    if(!bounds.width||!r)return;
    const u=bounded(x*bounds.width,r,bounds.width-r);
    const v=bounded(y*bounds.height,r,bounds.height-r);
    lens.style.transform='translate3d('+(u-r)+'px,'+(v-r)+'px,0)';
    const inset=q('.stone-aperture',lens);
    if(inset){
      inset.style.width=bounds.width+'px';
      inset.style.height=bounds.height+'px';
      inset.style.transform='translate3d('+(r-u*1.95)+'px,'+(r-v*1.95)+'px,0) scale(1.95)';
    }
  }
  function settle(){
    const s=stories[active];
    if(s)placeLens(s.x,s.y);
  }
  function pick(index){
    if(active===index)return;
    active=index;
    const s=stories[index];
    storyButtons.forEach((el,i)=>{
      el.setAttribute('aria-pressed',i===index);
      el.nextElementSibling.setAttribute('aria-hidden',i!==index);
    });
    target.setAttribute('aria-label',tx('Enlarge engraving. ','Ampliar grabado. ')+s.title);
    target.style.aspectRatio=s.frame.style.getPropertyValue('--ratio');
    const stone=s.frame.cloneNode(true);
    q('img',stone).loading='eager';
    q('img',stone).alt='';
    q('.polaroid').replaceChildren(stone);
    lens.replaceChildren(stone.cloneNode(true));
    settle();
    if (!reduce.matches) {
      stone.animate([{clipPath:'inset(0 0 100% 0)',opacity:.6},{clipPath:'inset(0)',opacity:1}],{duration:550,easing:'cubic-bezier(.2,.74,.3,1)'});
      lens.animate([{opacity:0,scale:.66},{opacity:1,scale:1}],{delay:300,duration:480,fill:'backwards',easing:'cubic-bezier(.2,.74,.3,1)'});
    }
  }
  function revealStone(from){
    const s=stories[active];
    viewer.addEventListener('close',()=>{if(location.hash!=='#contact-form')from.focus({preventScroll:true});},{once:true});
    s.trigger.click();
  }
  target.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    suppress=false;dragging=[e.clientX,e.clientY];
    target.setPointerCapture(e.pointerId);
  });
  target.addEventListener('pointermove',e=>{
    if(!e.isPrimary||(e.pointerType!=='mouse'&&!dragging))return;
    if(dragging&&Math.hypot(e.clientX-dragging[0],e.clientY-dragging[1])>6)suppress=true;
    const r=target.getBoundingClientRect();
    placeLens((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  });
  target.onpointerleave=e=>{if(e.pointerType==='mouse')settle();};
  target.onpointerup=target.onpointercancel=()=>dragging=null;
  target.onclick=e=>{if(!suppress||!e.detail)revealStone(target);};
  full.onclick=()=>revealStone(full);
  pick(0);
  new ResizeObserver(settle).observe(target);
  // Scroll selects a detail on wide screens. A manual choice takes priority.
  const sticky=matchMedia('(min-width:960px) and (min-height:730px) and (prefers-reduced-motion:no-preference)');
  let locked=false, pending=false;
  storyButtons.forEach((el,i)=>el.onclick=()=>{locked=true;pick(i);});
  function trackStory(){
    pending=false;
    if(!sticky.matches||viewer.open)return;
    const rect=closeup.getBoundingClientRect();
    if(rect.bottom<=0||rect.top>=innerHeight){locked=false;return;}
    const progress=bounded((76-rect.top)/Math.max(1,rect.height-sheet.offsetHeight));
    if(!locked)pick(Math.min(2,Math.floor(progress*3)));
  }
  function requestTrack(){if(!pending){pending=true;requestAnimationFrame(trackStory);}}
  window.addEventListener('scroll',requestTrack,{passive:true});
  window.addEventListener('resize',requestTrack);
  requestTrack();

  // Switch one accessible set of photographs between two reading densities.
  const title=q('h2',heading);
  title.insertAdjacentHTML('beforebegin',`<p class="eyebrow">02 &nbsp;/&nbsp; ${tx('Completed memorials','Obras terminadas')}</p>`);
  title.insertAdjacentHTML('afterend',`<div class="density" role="group" aria-label="${tx('Gallery layout','Vista de la galería')}">
    <button type="button" aria-pressed="true"><svg aria-hidden="true" viewBox="0 0 24 18"><path d="M1 1h12v16H1zM17 5h6v12h-6z"/></svg>${tx('Gallery','Galería')}</button>
    <button type="button" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 18"><path d="M1 1h9v6H1zM14 1h9v6h-9zM1 11h9v6H1zM14 11h9v6h-9z"/></svg>${tx('Grid','Cuadrícula')}</button></div>`);
  const density=qa('.density button',heading);
  density.forEach((el,i)=>el.onclick=()=>{
    if(el.getAttribute('aria-pressed')==='true')return;
    const cards=qa('figure:not([hidden])',grid);
    const old=cards.map(c=>c.getBoundingClientRect());
    density.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    grid.classList.toggle('compact',!!i);
    if(reduce.matches)return;
    const rects=cards.map(c=>c.getBoundingClientRect());
    cards.forEach((c,j)=>{
      const b=rects[j],a=old[j];
      if(b.top>innerHeight||b.bottom<0)return;
      const from=a.top>innerHeight?{opacity:0,transform:'translateY(30px)'}:
        {opacity:.75,transform:'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px) scale('+(a.width/b.width)+')'};
      c.animate([from,{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.75,.25,1)'});
    });
  });
  qa('.completed-card',grid).forEach(c=>{
    const ratio=q('.stone-aperture',c).style.getPropertyValue('--ratio');
    q('button',c).style.setProperty('--shape',Math.max(.98,ratio));
  });
  // Keep the finished designs and the sample album visually distinct.
  const album=q('#granite'), list=q('.plates',album);
  const bookHead=q('.album-head',album);
  bookHead.insertAdjacentHTML('beforeend',`<div class="turn-page">
    <button aria-label="${tx('Previous designs','Diseños anteriores')}">${arrow}</button>
    <button aria-label="${tx('Next designs','Diseños siguientes')}">${arrow}</button></div>`);
  const [back,next]=qa('.turn-page button',album);
  const art=document.createElement('dialog');
  art.className='sample-dialog';
  art.innerHTML=`<button type="button" aria-label="${tx('Close design','Cerrar diseño')}">×</button><img alt=""><p id="art-title"></p>`;
  art.setAttribute('aria-labelledby','art-title');
  document.body.append(art);
  q('button',art).onclick=()=>art.close();
  art.onclick=e=>{if(e.target===art)art.close();};
  qa('li',list).forEach((item,i)=>{
    const photo=q('img',item), label=q('span',item);
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label',tx('View sample. ','Ver diseño. ')+label.textContent);
    item.prepend(button);button.append(photo,label);
    label.dataset.number=two(i+1);
    button.onclick=()=>{
      q('img',art).src=photo.src;q('img',art).alt=photo.alt;
      q('p',art).textContent=label.textContent;art.showModal();
    };
  });
  const syncAlbum=()=>{
    back.disabled=list.scrollLeft<3;
    next.disabled=list.scrollWidth-list.scrollLeft<=list.clientWidth+3;
  };
  [back,next].forEach((el,i)=>el.onclick=()=>list.scrollBy({left:(i?1:-1)*(list.children[1].offsetLeft-list.children[0].offsetLeft),behavior:reduce.matches?'instant':'smooth'}));
  list.addEventListener('scroll',syncAlbum,{passive:true});
  new ResizeObserver(syncAlbum).observe(list);
  syncAlbum();
  q('.intro-body').insertAdjacentHTML('beforebegin',`<div class="letter"><p class="eyebrow">${tx('A note from Jerry','Una nota de Jerry')}</p><h2>${tx('From our family <em>to yours.</em>','De nuestra familia <em>a la suya.</em>')}</h2></div>`);
  // Each chapter is independently readable, including when motion is disabled.
  if(!reduce.matches){
    const enter=new IntersectionObserver(entries=>{
      entries.forEach(({target:el,isIntersecting})=>{
        if(!isIntersecting)return;
        enter.unobserve(el);
        if(reduce.matches)return;
        el.animate([{opacity:.1,transform:'translateY(26px)'},{opacity:1,transform:'none'}],
          {duration:720,easing:'cubic-bezier(.2,.74,.3,1)'});
      });
    },{rootMargin:'0px 0px 60px'});
    [q('.story-intro'),q('.study'),q('.story-list'),q('.letter'),...qa('.completed-card',grid)].forEach(el=>enter.observe(el));
  }
})();
