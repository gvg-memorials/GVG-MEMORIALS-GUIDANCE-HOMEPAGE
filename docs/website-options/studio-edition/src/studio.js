(() => {
  'use strict';
  const $ = (s,scope=document) => scope.querySelector(s);
  const all = (s,scope=document) => Array.from(scope.querySelectorAll(s));
  const es = document.documentElement.lang === 'es';
  const t = (en,esp) => es ? esp : en;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const two = n => String(n).padStart(2,'0');
  if (location.hash) document.documentElement.classList.add('initial-anchor-navigation');

  // Build a single row from the shop's live navigation, retaining keyboard and mobile behavior.
  const head = $('.site-header');
  const nav = $('.desktop-nav');
  all('.header-mini').forEach(el=>el.remove());
  head.insertBefore($('.lang-link',nav),$('.header-action'));
  $('a[href="#questions"]',nav).remove();
  nav.insertBefore($('a[href="#stone"]',nav), $('a[href="#steps"]',nav));
  all('[hreflang]').forEach(link=>{
    link.addEventListener('click',()=>{
      link.hash = location.hash;
    });
  });
  const mobile=$('.mobile-nav');
  mobile.insertBefore($('a[href="#stone"]',mobile),$('a[href="#steps"]',mobile));
  $('a[href="#steps"]',mobile).textContent=t('Our process','Nuestro proceso');
  $('a[href="#stone"]',mobile).textContent=t('Design studio','Estudio de diseño');
  const intro = $('.intro');
  $('#steps').after(intro);
  $('#stone').after($('#granite'));
  const cards = all('.completed-card');
  const card = i => cards[i-1];
  // Keep the gallery focused on headstones, excluding the separate civic installation scene.
  cards.splice(18,0,null);
  cards.forEach((item,i)=>{if(i!==18)frameStone($('img',item),i+1);});
  const gallery = $('.completed-gallery-grid');
  const labels = [
    t('Doves in Blue Pearl','Palomas en Blue Pearl'),
    t('A sunset by the sea','Atardecer junto al mar'),
    t('Flowers in bronze','Flores en bronce'),
    t('A portrait in rose granite','Un retrato en granito rosa')
  ];
  const scenes = [
    {src:asset('assets/completed-memorials/gvg-doves-blue-pearl-detail-1200.webp'),alt:t('Two doves carved into a polished Blue Pearl granite memorial','Dos palomas talladas en granito Blue Pearl pulido')},
    ...[9,18,1].map(i=>{const img=$('img',card(i));return {src:img.src,alt:img.alt,id:i};})
  ];
  const texts = [
    [t('Their story,','Su historia,'), t('carved in stone.','en cada detalle.')],
    [t('A place','Un lugar'), t('they loved.','que amaba.')],
    [t('A garden','Un jardín'), t('in bronze.','en bronce.')],
    [t('A smile','Una sonrisa'), t('you remember.','inolvidable.')]
  ];
  const cover=$('#cover');
  const albumName=t('Featured memorials','Lápidas destacadas');
  const frame = (s,i) => `<img loading="eager" alt="" draggable="false" fetchpriority="${i?'low':'high'}" src="${s.src}" class="crop-${i}">`;
  const arrow=(angle=0)=>`<svg aria-hidden="true" width="25" height="18" style="transform:rotate(${angle}deg)" viewBox="0 0 26 18" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 9h23M16.5 1.5 24 9l-7.5 7.5"/></svg>`;
  const nextIcon=arrow(), backIcon=arrow(180);
  const shortNav=es?['Galería','Diseño','Proceso','Contacto']:['Our work','Design studio','Our process','Contact'];
  all('a',nav).forEach((a,i)=>a.textContent=shortNav[i]);
  $('.header-action').insertAdjacentHTML('afterbegin','<svg width="15" height="15" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4.8 2h3L10 7.5l-2.1 2.2c.9 2.5 4.1 5.7 6.4 6.4l2.2-2.1 5.5 2.3v3A2.8 2.8 0 0 1 19 22C10 21 3 14 2 5a2.8 2.8 0 0 1 2.8-3Z"/></svg>');
  const stories=[
    t('Tell us about them. Our family in Oxnard will help you choose the words, artwork and stone.','Cuéntenos sobre su ser querido. Nuestra familia en Oxnard le ayudará a elegir las palabras, el diseño y la piedra.'),
    t('A sunset, a stretch of coast, a pair of birds. We can draw the place that takes you back.','Una puesta de sol, la costa, dos aves. Podemos dibujar ese lugar que le trae tantos recuerdos.'),
    t('A border of roses can bring a little of a favorite garden to a memorial.','Un marco de rosas puede llevar un pedacito de su jardín favorito a la lápida.'),
    t('Bring the photograph you love. We’ll help you choose a portrait and a place for it on the stone.','Traiga su foto favorita. Le ayudaremos a elegir el retrato y su lugar en la lápida.')
  ];
  cover.innerHTML=`
    <div class="overture">
      <p class="origin"><i></i>${t('Family owned','Negocio familiar')}<b></b>${t('Since 1998','Desde 1998')}</p>
      <h1 id="hero-title" aria-label="${t('Their story, carved in stone.','Su historia, en cada detalle.')}">
        <span class="line-one" aria-hidden="true">${texts[0][0]}</span>
        <em class="line-two" aria-hidden="true">${texts[0][1]}</em>
      </h1>
      <p class="deck">${stories[0]}</p>
      <div class="paths">
        <a class="primary-path" href="#gallery">${t('View gallery','Ver galería')} ${arrow(90)}</a>
        <a class="note-link" href="#stone">${t('Design a stone','Probar un diseño')} ${arrow(-42)}</a>
      </div>
    </div>
    <div class="folio" role="region" aria-roledescription="${t('Slideshow','Presentación')}" aria-label="${albumName}">
      <div class="scene-stack" aria-hidden="true">
        ${scenes.map((s,i)=>`<div class="chapter${i===0?' chosen':''}"><div class="drift">${frame(s,i)}</div></div>`).join('')}
      </div>
      <button type="button" class="show-photo" aria-haspopup="dialog"><span class="loupe" aria-hidden="true">+</span></button>
      <div class="cinema">
        <button class="listen" type="button" aria-pressed="false"><span class="levels" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="sound-label">${t('Sound off','Sin sonido')}</span></button>
        <div class="photo-meta" aria-atomic="true"><span></span><em></em></div>
        <div class="frames" role="group" aria-label="${t('Choose a detail','Elegir un detalle')}">
          ${scenes.map((s,i)=>`<button type="button" aria-label="${labels[i]}" aria-pressed="${!i}"><span>${frame(s,i)}</span><i></i></button>`).join('')}
        </div>
        <div class="transport">
          <button type="button" class="prev" aria-label="${t('Previous photo','Foto anterior')}">${backIcon}</button>
          <button type="button" class="auto"><i aria-hidden="true"></i></button>
          <button type="button" class="next" aria-label="${t('Next photo','Foto siguiente')}">${nextIcon}</button>
        </div>
      </div>
    </div>
    <dialog class="detail" aria-label="${labels[0]}"><button type="button" aria-label="${t('Close photo','Cerrar foto')}">×</button><img alt="${scenes[0].alt}" src="${scenes[0].src}"></dialog>`;
  const folio=$('.folio'), thumb=all('.frames button'), slides=all('.chapter');
  const show=$('.show-photo'), detail=$('.detail'), toggle=$('.auto'), stack=$('.scene-stack');
  // The coast is a corner detail. The bronze is a complete plaque.
  // Use each original at its own ratio, clipped to the actual stone boundary.
  for(const i of [1,2]){
    const id=scenes[i].id;
    const img=$('.drift img',slides[i]);
    frameStone(img,id);
    const aperture=img.closest('.stone-aperture');
    slides[i].classList.add(i===1?'coast':'bronze');
    const mini=$('img',thumb[i]);
    mini.style.clipPath=aperture.style.getPropertyValue('--edge-mask');
  }
  // A phone's remaining space varies with language, text zoom and screen height.
  const fitCover=new ResizeObserver(()=>{
    const space=$('.origin',cover).getBoundingClientRect().top-cover.getBoundingClientRect().top;
    folio.style.setProperty('--copy-top',Math.round(space)+'px');
  });
  [cover,$('.overture',cover)].forEach(el=>fitCover.observe(el));
  const meta=$('.photo-meta'), titleLines=all('#hero-title > *');
  const cycle=7100, smooth='cubic-bezier(.18,.77,.25,1)';
  let active=0, down=null, ignoreClick=false, visible=false, running=!calm.matches;
  let timer=null, glide=null, epoch=0;
  const localDialog=()=>!!document.querySelector('dialog[open]');
  const updateTransport=()=>{
    toggle.setAttribute('aria-label',running?t('Pause slideshow','Pausar presentación'):t('Play slideshow','Reproducir presentación'));
    toggle.classList.toggle('paused',!running);
    meta.setAttribute('aria-live',running?'off':'polite');
    $('.frames').classList.toggle('stopped',!running);
    const go=running&&visible&&!document.hidden&&!localDialog()&&!down;
    [timer,glide].forEach(animation=>{
      if(!animation)return;
      if(go&&animation.playState!=='finished')animation.play();
      else if(!go&&animation.playState!=='finished')animation.pause();
    });
  };
  const easeIn=(el,frames,ms,delay=0)=>{
    if(calm.matches)return;
    el.getAnimations().forEach(a=>a.cancel());
    el.animate(frames,{duration:ms,delay,easing:smooth,fill:'backwards'});
  };
  const select=(j,byHand=false)=>{
    if(byHand)running=false;
    const prev=active, token=++epoch;
    const dir=j<active?-1:1;
    active=(j+slides.length)%slides.length;
    const fresh=slides[active];
    const still=active===1 || active===2;
    folio.classList.toggle('wide-view',still);
    folio.classList.toggle('plate-view',active===2);
    $('#hero-title').setAttribute('aria-label', texts[active].join(' '));
    timer?.cancel();glide?.cancel();
    slides.forEach((el,i)=>{
      el.getAnimations().forEach(a=>a.cancel());
      el.classList.toggle('chosen',i===active);
      thumb[i].setAttribute('aria-pressed',i===active);
    });
    if(prev!==active&&!calm.matches) {
      const outgoing=slides[prev];
      outgoing.animate([{opacity:1},{opacity:0,transform:`translateX(${-dir*3}%)`}],
        {duration:920,easing:smooth});
      easeIn(fresh,[
        {opacity:.3,clipPath:dir>0?'inset(0 0 0 95%)':'inset(0 95% 0 0)',transform:`translateX(${dir*5}%)`},
        {opacity:1,clipPath:'inset(0 0 0 0)',transform:'translateX(0)'}
      ],byHand?660:980);
    }
    const phrase=texts[active];
    const copy=$('.deck',cover);
    copy.textContent=stories[active];
    easeIn(copy,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],540,170);
    titleLines.forEach((line,i)=>{
      line.textContent=phrase[i];
      easeIn(line,[{opacity:0,transform:'translateY(.36em)',clipPath:'inset(0 -10% 85% -10%)'},{opacity:1,transform:'none',clipPath:'inset(-15% -10% -24% -10%)'}],690,i*82);
    });
    $('span',meta).textContent=two(active+1)+'  /  '+two(scenes.length);
    $('em',meta).textContent=labels[active];
    easeIn(meta,[{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],570,80);
    show.setAttribute('aria-label',t('Enlarge photo. ','Ampliar foto. ')+scenes[active].alt);
    const end=active%2?'scale(1.03) translateX(-1%)':'scale(1.105) translateX(1.65%)';
    const start=active%2?'scale(1.13) translateX(1.4%)':'scale(1.02) translateX(0)';
    glide=calm.matches||still?null:$('.drift',fresh).animate([{transform:start},{transform:end}],{duration:cycle+500,fill:'both',easing:'linear'});
    timer=$('i',thumb[active]).animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:cycle,fill:'both'});
    timer.onfinish=()=>{if(epoch===token&&running)select(active+1);};
    updateTransport();
  };
  // A direct photo link stays on the chosen slide until Play is pressed.
  const opening=new URLSearchParams(location.search).get('slide');
  const direct=/^[1-9]$/.test(opening) && Number(opening)<=slides.length;
  select(direct ? Number(opening)-1 : 0,direct);
  thumb.forEach((el,i)=>el.onclick=()=>select(i,true));
  $('.prev').onclick=()=>select(active-1,true);
  $('.next').onclick=()=>select(active+1,true);
  toggle.onclick=()=>{
    running=!running;
    if(running && timer.playState==='finished')select(active+1);
    else updateTransport();
  };
  cover.addEventListener('keydown',e=>{
    if(!e.target.closest('.folio,.frames')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    select(active+(e.key==='ArrowRight'?1:-1),true);
    if(e.target.closest('.frames'))thumb[active].focus({preventScroll:true});
  });
  cover.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible')&&e.target.closest('.folio,.frames')&&!e.target.closest('.auto')){
      running=false;updateTransport();
    }
  });
  calm.addEventListener('change',()=>{running=false;select(active);});
  document.addEventListener('visibilitychange',updateTransport);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;updateTransport();},{threshold:.15}).observe(folio);
  new MutationObserver(updateTransport).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
  show.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    down=[e.clientX,e.clientY];ignoreClick=false;show.setPointerCapture(e.pointerId);
    folio.classList.add('dragging');updateTransport();
  });
  const release=()=>{
    down=null;
    folio.classList.remove('dragging');
    stack.style.removeProperty('--drag');
    updateTransport();
  };
  show.addEventListener('pointercancel',release);
  show.addEventListener('pointerup',e=>{
    if(!down)return;
    const x=e.clientX-down[0], y=e.clientY-down[1];
    ignoreClick=Math.abs(x)>35&&Math.abs(x)>Math.abs(y);
    if(ignoreClick)select(active+(x<0?1:-1),true);
    release();
  });
  show.onclick=e=>{
    if(e.detail&&ignoreClick){ignoreClick=false;return;}
    if(active===0)detail.showModal();
    else {
      const viewer=$('.memorial-viewer');
      viewer.addEventListener('close',()=>{
        if (location.hash!=='#contact-form')show.focus({preventScroll:true});
      },{once:true});
      $('.completed-card-trigger',card(scenes[active].id)).click();
    }
  };
  detail.onclick=e=>{if(e.target===detail||e.target.tagName==='BUTTON')detail.close();};
  show.addEventListener('pointermove',e=>{
    if(calm.matches)return;
    if(down){
      stack.style.setProperty('--drag',Math.max(-15,Math.min(15,(e.clientX-down[0])*.24))+'px');
      return;
    }
    if(e.pointerType!=='mouse')return;
    const rect=show.getBoundingClientRect();
    show.style.setProperty('--px',(e.clientX-rect.left)+'px');
    show.style.setProperty('--py',(e.clientY-rect.top)+'px');
    stack.style.setProperty('--dx',((.5-(e.clientX-rect.left)/rect.width)*23)+'px');
    stack.style.setProperty('--dy',((.5-(e.clientY-rect.top)/rect.height)*18)+'px');
  });
  show.onpointerleave=()=>{stack.style.removeProperty('--dx');stack.style.removeProperty('--dy');};

  // A subtle reading line and a little vertical depth. Only draw on actual scroll.
  const reading=document.createElement('span');
  reading.className='reading-line';reading.setAttribute('aria-hidden','true');head.append(reading);
  let pending=false;
  function track(){
    pending=false;
    const total=document.documentElement.scrollHeight-innerHeight;
    reading.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,total)))+')';
    if(visible&&!calm.matches) {
      const y=Math.max(0,-cover.getBoundingClientRect().top);
      stack.style.setProperty('--lift',Math.min(innerHeight*.16,y*.21)+'px');
    }
  }
  window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(track);}},{passive:true});
  window.addEventListener('resize',track);
  track();

  // A quiet, opt-in natural ambience. Stop it on leaving the page or the cover.
  const listen=$('.listen'), sound=document.createElement('audio');
  sound.loop=true;
  sound.preload='none';
  sound.volume=.5;
  const updateSound = () => {
    listen.setAttribute('aria-pressed',String(!sound.paused));
    $('.sound-label').textContent=sound.paused?t('Sound off','Sin sonido'):t('Sound on','Con sonido');
  };
  sound.onpause=sound.onplaying=updateSound;
  listen.onclick=async()=>{
    if(!sound.paused) return sound.pause();
    if(!sound.src) sound.src=asset('assets/garden.wav');
    try { await sound.play(); updateSound(); }
    catch { $('.sound-label').textContent=t('Sound unavailable','Audio no disponible'); }
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.pause();});
  window.addEventListener('pagehide',()=>sound.pause());
  if ('IntersectionObserver' in window) new IntersectionObserver(([e])=>{if(!e.isIntersecting)sound.pause();}).observe(folio);

  // The gallery and the viewer share a single set of the shop's original captions.
  const galleryHeading=$('#gallery .section-head');
  galleryHeading.innerHTML=`<h2 class="section-title" id="completed-gallery-title">${t('Finished <em>memorials</em>','Obras <em>terminadas</em>')}</h2><div class="filters" role="group" aria-label="${t('Filter memorials','Filtrar lápidas')}"></div>`;
  const latest=cards.map((el,i)=>el?.classList.contains('recent-work') ? i+1:0).filter(Boolean);
  const groups=[
    [t('All work','Todo'),null],
    [t('Latest','Recientes')+' ('+latest.length+')',latest],
    [t('Granite','Granito'),[...latest,1,2,3,4,6,7,8,9,10,12,13,14,16,17,20]],
    [t('Bronze','Bronce'),[15,18]],
    [t('Uprights','Verticales'),[5,11]],
    [t('Companion','Dobles'),[2,7,8,15,18,22,25,31,34,35]],
    [t('Saved','Guardados'),null]
  ];
  const savedIndex=groups.length-1;
  const savedKey='gvg_edition_favourites_v1';
  let saved=new Set(), mode=0, expanded=false;
  try{saved=new Set(JSON.parse(localStorage.getItem(savedKey)||'[]').filter(i=>card(i)?.isConnected));}catch{}
  const filters = groups.map(([name],i)=>{
    const btn=document.createElement('button');
    btn.type='button';btn.textContent=name;
    btn.onclick=()=>{
      mode=(i===mode && (i===savedIndex || i===1))?0:i;
      expanded=false;
      renderGallery(true);
    };
    $('.filters').append(btn);
    return btn;
  });
  const selectWrap=document.createElement('label');
  selectWrap.className='kind-picker';
  const kinds=document.createElement('select');
  kinds.setAttribute('aria-label',t('Filter by type','Filtrar por tipo'));
  groups.forEach(([caption],i)=>{
    if(i!==1 && i!==savedIndex) kinds.add(new Option(caption,String(i)));
  });
  kinds.onchange=()=>filters[+kinds.value].click();
  selectWrap.append(kinds);
  $('.filters').prepend(selectWrap);
  filters[1].classList.add('fresh');
  filters[1].hidden=!latest.length;
  filters[savedIndex].classList.add('favorites');
  const more=$('[data-gallery-more]');
  const toolbar=document.createElement('div');
  toolbar.className='workline';
  toolbar.innerHTML=`<p class="work-summary" role="status"></p>
    <button class="compare-open note-link" type="button" aria-haspopup="dialog">${t('Compare saved photos','Comparar fotos guardadas')} ↗</button>`;
  gallery.before(toolbar);
  const comparison=document.createElement('dialog');
  comparison.className='comparison';
  comparison.setAttribute('aria-labelledby','compare-title');
  comparison.innerHTML=`<header><h2 id="compare-title">${t('Compare designs','Comparar diseños')}</h2><button class="close-compare" type="button" aria-label="${t('Close comparison','Cerrar comparación')}">×</button></header>
    <div class="two-up">${[1,2].map(i=>`<div>
        <img alt="">
        <select aria-label="${t('Photo','Foto')} ${i}"></select>
        <button type="button" class="note-link">${t('View details','Ver detalles')} ↗</button>
    </div>`).join('')}</div>`;
  document.body.append(comparison);
  const sides=all('.two-up>div',comparison);
  const compareBtn=$('.compare-open');
  $('.close-compare',comparison).onclick=()=>comparison.close();
  comparison.onclick=e=>{if (e.target===comparison)comparison.close();};
  let pair=[];
  function updatePair(){
    sides.forEach((side,i)=>{
      const id=pair[i], el=card(id), image=$('img',el);
      const sel=$('select',side);
      sel.replaceChildren(...[...saved].map(n=>new Option($('strong',card(n)).textContent,n,false,n===id)));
      frameStone($('img',side),null,image);
      $('img',side).src=image.src;
      $('img',side).alt=image.alt;
      sel.onchange=()=>{
        const selected=Number(sel.value);
        if(pair[1-i]===selected)pair[1-i]=pair[i];
        pair[i]=selected;
        updatePair();
      };
      $('button',side).onclick=()=>{
        comparison.close();
        // Keep a comparison inside the saved group, even under a different filter.
        const chosen = [...saved].map(n=>$('.completed-card-trigger',card(n)));
        document.dispatchEvent(new CustomEvent('gvg:view-saved',{detail:{
          selected:$('.completed-card-trigger',el), chosen, returnTo:compareBtn
        }}));
      };
    });
  }
  compareBtn.onclick=()=>{
    pair=[...saved].slice(0,2);
    updatePair();
    comparison.showModal();
  };
  const empty=document.createElement('p');
  empty.className='empty';
  empty.textContent=t('Use the heart on a photo to save it here on this device.','Toque el corazón de una foto para guardarla aquí en este dispositivo.');
  gallery.after(empty);
  const order=[21,22,23,24,25,26,9,5,18,27,28,29,1,2,12,30,31,32,7,3,11,33,34,35,17,15,8,6,4,10,13,16,14,20].filter(id=>card(id));
  order.forEach(id=>{
    const item=card(id);
    item.classList.remove('is-extra','completed-card--portrait');
    const save=document.createElement('button');
    save.type='button';save.className='keep';
    save.setAttribute('aria-label',t('Save photo. ','Guardar foto. ')+$('strong',item).textContent.trim());
    save.onclick=()=>{
      saved.has(id)?saved.delete(id):saved.add(id);
      try{localStorage.setItem(savedKey,JSON.stringify([...saved]));}catch{}
      renderGallery(false);
      if (mode===savedIndex && !document.querySelector('.memorial-viewer[open]')) filters[mode].focus({preventScroll:true});
    };
    item.append(save);
    gallery.append(item);
  });
  function renderGallery(animate){
    let n=0;
    const move=animate&&!calm.matches;
    const before=new Map();
    if(move) {
      order.forEach(id=>{
        const item=card(id);
        if(!item.hidden)before.set(item,item.getBoundingClientRect());
        item.getAnimations().forEach(a=>a.cancel());
      });
    }
    kinds.value=String(mode===1||mode===savedIndex?0:mode);
    selectWrap.classList.toggle('on',mode!==1&&mode!==savedIndex);
    // The compact picker must let visitors explicitly return to the full collection.
    if(mode===1||mode===savedIndex) {
      if (!kinds.querySelector('[value="-1"]')) {
        const placeholder=new Option(t('Filter','Filtrar'),'-1');
        placeholder.disabled=true;
        kinds.add(placeholder,0);
      }
      kinds.value='-1';
    } else kinds.querySelector('[value="-1"]')?.remove();
    filters.forEach((btn,i)=>btn.setAttribute('aria-pressed',mode===i));
    filters[savedIndex].textContent=groups[savedIndex][0]+' ('+saved.size+')';
    order.forEach(id=>{
      const item=card(id);
      const keep=$('.keep',item), picked=saved.has(id);
      keep.setAttribute('aria-pressed',picked);
      if(!keep.firstChild)keep.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" stroke-width="1.45" stroke="currentColor" fill="none" stroke-linejoin="round"><path d="M12 21S2 14.9 2 8.35C2 2.5 9 1.2 12 6c3-4.8 10-3.5 10 2.35C22 14.9 12 21 12 21Z"/></svg>';
      const included=mode===savedIndex?picked:!mode||groups[mode][1].includes(id);
      item.classList.toggle('excluded',!included);
      const hide=!included || (++n>6&&!expanded&&mode!==1&&mode!==savedIndex);
      item.hidden=hide;
      if(!hide) {
        item.dataset.spread=(n-1)%4;
        item.dataset.folio=two(n);
      }
    });
    empty.hidden=n!==0;
    compareBtn.hidden=saved.size<2;
    const help=t('Save two to compare.','Guarde dos para comparar.');
    const summary=mode===1?t(n+' finished memorials, newest first',n+' lápidas terminadas, las más recientes primero'):
      mode===savedIndex?t('Saved on this device','Guardadas en este dispositivo'):
      t(n+' memorials',n+' obras');
    $('.work-summary').textContent=summary+(saved.size<2&&n?'  ·  '+help:'');
    more.parentNode.hidden=n<=6||mode===1||mode===savedIndex;
    more.setAttribute('aria-expanded',expanded);
    more.textContent=expanded?t('Show fewer ↑','Ver menos ↑'):t('View all '+n+' memorials ↓','Ver las '+n+' obras ↓');
    if(move){
      const visible=order.map(card).filter(item=>!item.hidden).map(item=>[item,item.getBoundingClientRect()]);
      let index=0;
      visible.forEach(([item,box])=>{
        if(box.bottom<0||box.top>innerHeight+60)return;
        const old=before.get(item);
        const dx=old?old.x-box.x:0,dy=old?old.y-box.y:0;
        if(old&&Math.hypot(dx,dy)<2)return;
        const nearby=old&&Math.hypot(dx,dy)<1.3*box.width;
        item.animate([
          nearby ? {transform:'translate('+dx+'px,'+dy+'px)',opacity:.72}
                 : {transform:'translateY(22px) scale(.98)',opacity:0},
          {transform:'none',opacity:1}
        ],{duration:440,delay:Math.min(4,index++)*34,easing:smooth,fill:'backwards'});
      });
    }
  }
  more.onclick=()=>{
    expanded=!expanded;
    renderGallery(true);
    if (!expanded) $('#gallery').scrollIntoView();
    else all('.completed-card:not([hidden]) .completed-card-trigger')[6]?.focus({preventScroll:true});
  };
  renderGallery(false);

  window.initStone(es?'es':'en');
  const handoff=document.createElement('a');
  handoff.href='#contact-form';
  handoff.dataset.guidanceStartingPoint='Choosing a memorial style';
  handoff.hidden=true;
  $('#stone').append(handoff);
  window.addEventListener('gvg:stone',({detail:{color,reference,layout}})=>{
    handoff.dataset.guidanceItem=t(color+' granite','Granito '+color);
    handoff.dataset.guidanceOpenDetails='true';
    handoff.dataset.guidanceMessage=t('I’d like to discuss a flat marker in '+color+' granite.','Me gustaría consultar sobre una lápida plana de granito '+color+'.');
    if(reference) handoff.dataset.guidanceMessage+=t(' The gallery photo I like is “',' La foto de la galería que me gusta es “')+reference+'”.';
    if(layout) handoff.dataset.guidanceMessage+='\n\n'+layout;
    handoff.click();
  });

  // Keep the live form's validation, language and review behavior, with a private local draft.
  const draft=document.createElement('dialog');
  draft.className='request';
  draft.setAttribute('aria-labelledby','draft-title');
  draft.innerHTML=`<h2 id="draft-title">${t('Your draft','Su borrador')}</h2>
    <p>${t('Nothing has been sent. This copy stays on your device.','No se ha enviado nada. Esta copia se guarda en su dispositivo.')}</p>
    <pre></pre><div class="paths"><a download="GVG-Memorials.txt" class="primary-path">${t('Save draft','Guardar borrador')} ↓</a><button class="note-link" type="button">${t('Keep editing','Seguir editando')}</button></div>`;
  document.body.append(draft);
  $('button',draft).onclick=()=>draft.close();
  draft.onclose=()=>URL.revokeObjectURL($('a',draft).href);
  window.previewRequest=form=>{
    const text=Array.from(form.elements).filter(f=>f.name==='guidance_item'||(f.name&&f.type!=='hidden'&&f.name!=='bot-field')).map(f=>{
      if(f.type==='file')return f.files.length?t('Reference file name only','Solo el nombre del archivo')+' — '+f.files[0].name:'';
      if(!f.value.trim())return '';
      const label=f.name==='guidance_item'?t('Interest','Interés'):$('.field-label',f.closest('.field')||form)?.firstChild?.textContent.trim();
      return (label||'')+' — '+(f.tagName==='SELECT'?f.selectedOptions[0].textContent:f.value);
    }).filter(Boolean).join('\n\n');
    $('pre',draft).textContent=text;
    $('a',draft).href=URL.createObjectURL(new Blob(['GVG Memorials\n\n'+text],{type:'text/plain;charset=utf-8'}));
    draft.showModal();
  };
  if(!calm.matches&&'IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      entry.target.classList.add('is-in');
      reveal.unobserve(entry.target);
    }),{rootMargin:'0px 0px 80px'});
    all('[data-reveal]').forEach(el=>{
      if(el.getBoundingClientRect().top<innerHeight)return;
      el.classList.add('reveal-wait');reveal.observe(el);
    });
  }
})();
