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
    [2,tx('An anchor in the sand','Un ancla en la arena'),tx('An anchor rests just above the shells. A few lines in the water catch the last light of the day.','Un ancla descansa junto a las conchas. Unos trazos sobre el agua captan la última luz del día.')],
    [3,tx('Above the pines','Sobre los pinos'),tx('The wings of an eagle cross a line of pines. Both stand out against the grain of Oxford Gray granite.','Las alas de un águila se cruzan con una hilera de pinos. Ambas figuras resaltan en el granito Oxford Gray.')],
    [12,tx('A pair of swallows','Dos golondrinas'),tx('Two swallows face each other across the name. The tips of their wings follow the border.','Dos golondrinas se miran a ambos lados del nombre. Las puntas de sus alas siguen el borde.')]
  ].map(([id,title,caption])=>{
    const frame=q('[data-frame="'+id+'"]',grid);
    return {id,title,caption,frame,trigger:frame.closest('button')};
  });
  // Direct links use the gallery photo ID so they survive a change in reading order.
  const requested=Number(new URLSearchParams(location.search).get('detail'));
  const openingStory=Math.max(0,stories.findIndex(s=>s.id===requested));
  const positionLabel=i=>(i+1)+' '+tx('of','de')+' '+stories.length;
  // The caption travels in the same figure as its photograph, even mid-swipe.
  const openLabel=tx('View full stone','Ver lápida completa');
  closeup.innerHTML=`<div class="story-page">
    <div class="story-intro">
      <div class="story-folio" aria-hidden="true">
        <span class="eyebrow">${tx('In detail','En detalle')}</span>
        <span class="story-rule"></span>
        <span class="story-count"><b>01</b> / ${two(stories.length)}</span>
      </div>
      <h2 id="details-title"><span class="sr-only">${tx('In detail','En detalle')}. </span>${tx('The things we<br><em>remember.</em>','Lo que<br><em>recordamos.</em>')}</h2>
    </div>
    <div class="study" role="group" aria-label="${tx('Engravings','Grabados')}" aria-roledescription="${tx('carousel','carrusel')}">
      ${stories.map((s,i)=>`<figure class="story-slide" role="group" aria-label="${positionLabel(i)}">
        <button type="button" class="study-open" aria-haspopup="dialog" aria-label="${openLabel} — ${s.title}">
          <span class="study-photo"></span>
          <span class="study-line">
            <span class="swipe-hint" aria-hidden="true"><svg width="28" height="12" viewBox="0 0 28 12" fill="none" stroke="currentColor"><path d="M6 1 1 6l5 5M1 6h26m-5-5 5 5-5 5"/></svg>${tx('Swipe','Deslice')}</span>
            <span class="expand">${openLabel} ${arrow}</span>
          </span>
        </button>
        <figcaption><h3>${s.title}</h3><p>${s.caption}</p></figcaption>
      </figure>`).join('')}
    </div>
    <div class="story-options">
      <div class="story-list" role="group" aria-label="${tx('Choose an engraving','Elegir un grabado')}">
        <button class="story-prev" type="button" aria-label="${tx('Previous photograph','Fotografía anterior')}">${arrow}</button>
        <div class="story-strip">
          ${stories.map((s,i)=>`<button class="story-thumb" type="button" aria-label="${s.title}, ${positionLabel(i)}"></button>`).join('')}
        </div>
        <button class="story-next" type="button" aria-label="${tx('Next photograph','Fotografía siguiente')}">${arrow}</button>
      </div>
      <span class="sr-only" role="status" aria-atomic="true"></span>
      <a class="all-stones" href="#gallery">${tx('Browse all '+total+' memorials','Ver las '+total+' obras')} ${arrow}</a>
    </div>
  </div>`;
  cover.after(closeup);

  const rail=q('.study',closeup), slides=qa('.story-slide',rail);
  const thumbs=qa('.story-thumb',closeup), count=q('.story-count b',closeup);
  const prevPhoto=q('.story-prev',closeup), nextPhoto=q('.story-next',closeup);
  const status=q('[role=status]',closeup), rule=q('.story-rule',closeup);
  const strip=q('.story-strip',closeup);
  const last=stories.length-1;
  // Keep the same photograph when the reader switches languages.
  qa('a[hreflang]').forEach(link=>link.addEventListener('click',()=>{
    const url=new URL(link.href);
    url.searchParams.set('detail',stories[active].id);
    link.href=url.href;
  }));
  let active=-1, announceTimer;
  slides.forEach((slide,i)=>{
    const stone=stories[i].frame.cloneNode(true);
    const img=q('img',stone);
    img.alt='';
    img.draggable=false;
    img.loading=Math.abs(i-openingStory)<=1?'eager':'lazy';
    q('.study-photo',slide).append(stone);
    thumbs[i].append(stone.cloneNode(true));
    const open=q('.study-open',slide);
    open.onclick=()=>{
      viewer.addEventListener('close',()=>{
        if(location.hash!=='#contact-form')open.focus({preventScroll:true});
      },{once:true});
      stories[i].trigger.click();
    };
    thumbs[i].onclick=()=>goToStory(i);
  });

  const stride=()=>(rail.scrollWidth-rail.clientWidth)/(last||1);
  function revealThumb(instant){
    // Align to whole photos even when the strip fits an even number of them.
    const pitch=thumbs[1]?.offsetLeft || strip.clientWidth;
    const slots=Math.round(strip.clientWidth/(pitch||1));
    const left=thumbs[Math.max(0,active-Math.floor(slots/2))].offsetLeft;
    strip.scrollTo({left,behavior:instant||reduce.matches?'instant':'smooth'});
  }
  function syncStory(){
    const position=bounded(rail.scrollLeft/(stride()||1),0,last);
    rule.style.setProperty('--progress',(position+1)/stories.length);
    const index=Math.round(position);
    if(index===active)return;
    const moveFocus=rail.contains(document.activeElement) && document.activeElement!==rail;
    const initial=active<0;
    const jump=Math.abs(index-active)>1;
    active=index;
    count.textContent=two(index+1);
    slides[index].inert=false;
    slides[index].removeAttribute('aria-hidden');
    if(moveFocus)q('.study-open',slides[index]).focus({preventScroll:true});
    slides.forEach((slide,i)=>{
      if(i!==index){
        slide.inert=true;
        slide.setAttribute('aria-hidden','true');
      }
      thumbs[i].setAttribute('aria-pressed',i===index);
      thumbs[i].tabIndex=i===index?0:-1;
    });
    revealThumb(initial||jump);
    prevPhoto.setAttribute('aria-disabled',index===0);
    nextPhoto.setAttribute('aria-disabled',index===last);
    clearTimeout(announceTimer);
    if(!initial)announceTimer=setTimeout(()=>{
      status.textContent=positionLabel(index)+'. '+stories[index].title+'. '+stories[index].caption;
    },250);
  }
  function goToStory(index,instant=false){
    const target=bounded(index,0,last);
    const jump=instant||reduce.matches||Math.abs(target-active)>1;
    if(target===active)revealThumb(jump);
    rail.scrollTo({left:target*stride(),behavior:jump?'instant':'smooth'});
  }
  prevPhoto.onclick=()=>{if(active>0)goToStory(active-1);};
  nextPhoto.onclick=()=>{if(active<last)goToStory(active+1);};
  closeup.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('a'))return;
    const keys={ArrowLeft:active-1,ArrowRight:active+1,Home:0,End:last};
    if(!Object.hasOwn(keys,e.key))return;
    e.preventDefault();
    const dest=bounded(keys[e.key],0,last);
    if(e.target.closest('.story-thumb'))thumbs[dest].focus({preventScroll:true});
    goToStory(dest);
  });
  rail.addEventListener('scroll',syncStory,{passive:true});
  goToStory(openingStory,true);
  syncStory();
  let width=rail.clientWidth;
  new ResizeObserver(()=>{
    if(width===rail.clientWidth)return;
    width=rail.clientWidth;
    goToStory(active,true);
  }).observe(rail);

  // Let iOS handle swipes, page scrolling and pinch zoom. Only emulate dragging for a mouse.
  let drag=null, dragged=false;
  rail.addEventListener('pointerdown',e=>{
    dragged=false;
    if(e.pointerType==='mouse' && e.button===0)
      drag={id:e.pointerId,x:e.clientX,left:rail.scrollLeft,index:active};
  });
  rail.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=drag.x-e.clientX;
    if(!dragged){
      if(Math.abs(dx)<7)return;
      dragged=true;
      rail.setPointerCapture(e.pointerId);
      rail.classList.add('dragging');
    }
    rail.scrollLeft=drag.left+dx;
  });
  function endDrag(e){
    if(!drag||e.pointerId!==drag.id)return;
    const {x,index}=drag;
    drag=null;
    if(!dragged)return;
    const dx=x-e.clientX;
    rail.classList.remove('dragging');
    goToStory(index+(Math.abs(dx)>Math.min(60,stride()*.15)?Math.sign(dx):0));
  }
  rail.addEventListener('pointerup',endDrag);
  rail.addEventListener('pointercancel',endDrag);
  rail.addEventListener('lostpointercapture',endDrag);
  rail.addEventListener('click',e=>{
    if(dragged && e.detail){e.preventDefault();e.stopPropagation();}
  },true);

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
