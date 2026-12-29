(() => {
  'use strict';

  // Display names and sample files match the shop's printed color guide on the website.
  const granite = [
    ['Black', 'assets/folder/granite/01_Black_Granite.webp'],
    ['Oxford Gray', 'assets/folder/granite/11_Oxford_Gray_Granite.webp'],
    ['Blue Pearl', 'assets/folder/granite/02_Blue_Pearl_Granite.webp'],
    ['Cats Eye', 'assets/folder/granite/03_Cats_Eye_Granite.webp'],
    ['Rose Pink', 'assets/folder/granite/04_China_Pink_Granite.webp', true],
    ['Emerald Pearl', 'assets/folder/granite/05_Emerald_Pearl_Granite.webp'],
    ['Galaxy Black', 'assets/folder/granite/06_Galaxy_Black_Granite.webp'],
    ['Paradiso', 'assets/folder/granite/08_Paradiso_Granite.webp'],
    ['Puritan Rose', 'assets/folder/granite/09_Puritan_Rose_Granite.webp'],
    ['Red Multicolor', 'assets/folder/granite/10_Red_Multicolor_Granite.webp', true],
    ['Sage Green', 'assets/folder/granite/12_Sage_Green_Granite.webp'],
    ['Sea Wave', 'assets/folder/granite/13_Sea_Wave_Granite.webp', true],
    ['Sentinel Red', 'assets/folder/granite/14_Sentinel_Red_Granite.webp'],
    ['Silver Bronze', 'assets/folder/granite/15_Silver_Bronze_Granite.webp'],
    ['Southern White', 'assets/folder/granite/16_Southern_White_Granite.webp', true],
    ['Tan Brown', 'assets/folder/granite/17_Tan_Brown_Granite.webp'],
    ['Tropical Green', 'assets/folder/granite/18_Tropical_Green_Granite.webp']
  ];
  const home = { turn: -.177, tilt: .656 };
  const faceView={turn:0,tilt:0};
  const state = {
    ...home, color: 2, name: '', phrase:'', reference:0, style: 0, border: 0,
    motif: 0, alignment: 1, introduced: false
  };
  // Transfer a studio sketch only for an explicit language change, never in a URL.
  // Read it once in this tab, validate each choice and immediately remove it.
  const transferKey='gvg_edition_transfer';
  try {
    const raw=sessionStorage.getItem(transferKey);
    sessionStorage.removeItem(transferKey);
    const saved=raw && JSON.parse(raw);
    if (saved && saved.lang===document.documentElement.lang && Date.now()-saved.time<30000) {
      for(const [key,max] of Object.entries({color:granite.length,style:3,border:3,motif:4,alignment:3})) {
        if(Number.isInteger(saved[key]) && saved[key]>=0 && saved[key]<max)state[key]=saved[key];
      }
      if (typeof saved.phrase==='string') state.phrase=saved.phrase.slice(0,54);
      if (Number.isInteger(saved.reference)) state.reference=saved.reference;
      if(typeof saved.name==='string')state.name=saved.name.slice(0,40);
    }
  } catch { /* Browser storage is optional for a local file. */ }
  document.addEventListener('click',event=>{
    const lang=event.target.closest('a[hreflang]')?.hreflang;
    if(!lang || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    const {color,style,border,motif,alignment,name,phrase,reference}=state;
    try {sessionStorage.setItem(transferKey,JSON.stringify({lang,time:Date.now(),color,style,border,motif,alignment,name,phrase,reference}));}
    catch { /* Continue to the other language even if storage is disabled. */ }
  });
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const coords = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  const sheet = (w, h) => Object.assign(document.createElement('canvas'), {width:w, height:h});
  const W = 1440, H = W / 2;

  // One drawing for each motif, shared by the engraving and its selector.
  const motifs = [
    'M8 89Q55 68 73 27 M69 35Q67 16 92 5Q91 24 69 35Z M69 35L83 17 '+
    'M56 54Q39 36 52 11Q66 29 56 54Z M56 53L52 26 '+
    'M54 56Q72 37 95 44Q81 63 54 56Z M56 55L81 48 '+
    'M35 73Q10 57 18 32Q39 40 35 73Z M35 72Q32 55 23 44 '+
    'M34 74Q55 62 78 78Q58 92 34 74Z M35 74L64 78',
    'M7 64H93 M24 74H75 M36 84H62 M23 64 A27 27 0 0 1 77 64 '+
    'M50 7V26 M32 16L37 28 M13 25L24 36 M5 45L16 49 '+
    'M68 16L63 28 M87 25L76 36 M95 45L84 49',
    'M43 6H57L55 31L82 29V43L55 41L57 94H43L45 41L18 43V29L45 31Z '+
    'M50 27L55 36L50 45L45 36Z',
    ''
  ];
  const motifCuts = motifs.map(d => d && new Path2D(d));

  // Stagger and overlap neighboring cuts so a small photograph never forms a visible grid.
  function material(photo) {
    const texture = sheet(W, H);
    const ctx = texture.getContext('2d');
    const tile = sheet(300, 300);
    const tc = tile.getContext('2d');
    const edges = [[0,0,26,0],[0,0,0,26]].map(points => {
      const mask = tc.createLinearGradient(...points);
      mask.addColorStop(0, 'transparent');
      mask.addColorStop(1, '#000');
      return mask;
    });
    let seed = 71;
    const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    for (let y=-70; y<H; y+=270) {
      for (let x=-32-Math.floor(random()*196); x<W; x+=270) {
        tc.clearRect(0,0,300,300);
        tc.save();
        tc.translate(150,150);
        tc.rotate(Math.floor(random()*4) * Math.PI/2);
        tc.drawImage(photo, -150,-150,300,300);
        tc.restore();
        tc.globalCompositeOperation = 'destination-in';
        edges.forEach(mask => { tc.fillStyle = mask; tc.fillRect(0,0,300,300); });
        tc.globalCompositeOperation = 'source-over';
        ctx.drawImage(tile,x,y);
      }
    }
    return texture;
  }

  function engrave(surface, texture, isLight, es) {
    const ctx = surface.getContext('2d');
    ctx.drawImage(texture, 0,0);
    ctx.fillStyle = isLight ? 'rgba(255,248,235,.16)' : 'rgba(7,9,12,.22)';
    ctx.fillRect(0,0,W,H);
    const pigment = isLight ? '#201b18' : '#f2eee1';
    // Layer the shaded and sunlit edges of each recessed cut.
    function cut(shape) {
      ctx.save();
      for (const [off, ink] of [[2.8,'rgba(255,255,240,.60)'],[-2.7,'rgba(0,0,0,.90)'],[0,pigment]]) {
        ctx.save();
        ctx.translate(0,off);
        ctx.fillStyle = ctx.strokeStyle = ink;
        shape();
        ctx.restore();
      }
      ctx.restore();
    }
    const classic=state.style===0, italic=state.style===1;
    const centered=state.alignment===1, left=state.alignment===0;
    const ornament=motifCuts[state.motif];
    const topMotif=centered && ornament;
    ctx.globalAlpha = .86;
    if (state.border!==2) cut(() => {
      ctx.lineWidth = state.border===0 ? 6 : 4;
      ctx.strokeRect(52,52,W-104,H-104);
      if (state.border===0) {
        ctx.lineWidth = 2.4;
        ctx.strokeRect(70,70,W-140,H-140);
      }
    });
    ctx.globalAlpha = 1;
    ctx.textAlign = ['left','center','right'][state.alignment];
    ctx.textBaseline = 'middle';
    const name = state.name.trim().replace(/\s+/g,' ');
    const x = centered ? W/2 : left ? 132 : W-132;
    const lineWidth=(!centered && ornament) ? 872 : W-264;
    if (ornament) cut(() => {
      const size=centered ? (name ? 112 : 164) : 244;
      const cx=centered ? W/2 : left ? W-255 : 255;
      const cy=centered ? (name ? 154 : 192) : H/2;
      ctx.translate(cx,cy);
      ctx.scale(size/100,size/100);
      ctx.translate(-50,-50);
      ctx.lineWidth=centered ? 3.1 : 2.2;
      ctx.lineCap=ctx.lineJoin='round';
      ctx.stroke(ornament);
    });
    const heading = name ? (es ? 'En memoria de' : 'In loving memory of') : '';
    const title = name || (es ? 'En su memoria' : 'In Loving Memory');
    const message = state.phrase.trim() || (es ? 'Siempre en nuestros corazones' : 'Always in our hearts');
    function line(text, size, y, slant, tracking, sans=false) {
      const face = scale => (slant ? 'italic ' : '') + scale + (sans ?
        'px "Helvetica Neue", Arial, sans-serif' : 'px "Alegreya", Georgia, serif');
      ctx.font = face(size);
      if ('letterSpacing' in ctx) ctx.letterSpacing = tracking+'px';
      const fit = Math.min(1,lineWidth / Math.max(1,ctx.measureText(text).width));
      ctx.font = face(size*fit);
      if ('letterSpacing' in ctx) ctx.letterSpacing = tracking*fit+'px';
      cut(() => ctx.fillText(text,x,y,lineWidth));
    }
    const inscription = classic ? title.toLocaleUpperCase(es ? 'es' : 'en') : title;
    const split = inscription.length > (lineWidth<900 ? 17 : 22) ? Array.from(inscription.matchAll(/ /g),m=>m.index)
      .sort((a,b)=>Math.abs(a-title.length/2)-Math.abs(b-title.length/2))[0] : null;
    if (name) line(italic ? heading.toUpperCase() : heading, italic ? 47 : 57,
      topMotif ? 247 : split ? 155 : 193,!italic,italic ? 6 : 1);
    const modern=!classic && !italic;
    if (split) {
      const y=topMotif ? 342 : 283;
      line(inscription.slice(0,split),98,y,italic,classic ? 3 : 1,modern);
      line(inscription.slice(split+1),98,y+112,italic,classic ? 3 : 1,modern);
    } else {
      line(inscription,classic ? 141 : 150,topMotif ? 386 : name ? 350 : 292,italic,classic ? 5 : 0,modern);
    }
    const messageY=topMotif ? (split ? 566 : 539) : name ? 528 : 460;
    line(message,italic ? 64 : 66,messageY,!italic,italic ? 3 : 1);
  }

  // Orthographic projection of a solid 2:1 marker. Top, bevels, sides and cast
  // shadow share the same corners and light direction at every viewing angle.
  function render(canvas, texture, surface, previous, blend=1, glint=0) {
    const ctx = canvas.getContext('2d');
    const w=canvas.width, h=canvas.height;
    const { turn, tilt } = state;
    const c=Math.cos(turn), s=Math.sin(turn), ct=Math.cos(tilt), st=Math.sin(tilt);
    const depth=.204, bevel=.022;
    const scale = Math.min(w*.431, h*.856/((Math.abs(s)*2+c)*ct+depth*st));
    const project = ([x,y,z]) => [
      w/2 + scale*(x*c-y*s),
      h*.482 + scale*((x*s+y*c)*ct-(z-depth/2)*st)
    ];
    const ring = (z, cut=0) => [[-1,-.5],[1,-.5],[1,.5],[-1,.5]].map(([x,y]) =>
      project([x-Math.sign(x)*cut,y-Math.sign(y)*cut,z]));
    const base = ring(0), rim = ring(depth-bevel), top = ring(depth,bevel);
    const path = points => {
      ctx.beginPath();
      points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
    };
    ctx.clearRect(0,0,w,h);
    ctx.save();
    // A broad pool of reflected shade and a much tighter contact shadow.
    for (const [blur, dx, dy, alpha] of [[.083,.045,.054,.28],[.027,.008,.015,.35],[.007,0,.003,.47]]) {
      ctx.shadowBlur=scale*blur;
      ctx.shadowColor='rgba(0,0,0,'+alpha+')';
      ctx.shadowOffsetX=scale*dx; ctx.shadowOffsetY=scale*dy;
      ctx.fillStyle='#0e0e0b';
      path(base); ctx.fill();
    }
    ctx.restore();
    function face(points, source, height, shade, length=W) {
      const [a,b,,d] = points;
      ctx.save();
      path(points);
      ctx.lineWidth=1.1;
      ctx.strokeStyle='#433e36';
      ctx.stroke(); ctx.clip();
      ctx.transform((b[0]-a[0])/length,(b[1]-a[1])/length,(d[0]-a[0])/height,(d[1]-a[1])/height,a[0],a[1]);
      ctx.drawImage(source,0,0);
      if (previous && blend<1) {
        ctx.globalAlpha=1-blend;
        ctx.drawImage(source===surface ? previous.surface : previous.texture,0,0);
        ctx.globalAlpha=1;
      }
      ctx.fillStyle=shade;
      ctx.fillRect(0,0,length,height);
      ctx.restore();
    }
    const sides = [[0,-1],[1,0],[0,1],[-1,0]];
    for (const [i,[x,y]] of sides.entries()) {
      const facing = x*s+y*c;
      if (facing<=0) continue;
      const j=(i+1)%4, length= i%2 ? H : W;
      const light = -x*c+y*s;
      face([rim[i],rim[j],base[j],base[i]], texture, (depth-bevel)*H,
        'rgba(14,11,10,'+(.42-light*.23)+')', length);
    }
    for (const [i,[x,y]] of sides.entries()) {
      if ((x*s+y*c)*st+ct<=0) continue;
      const j=(i+1)%4;
      const exposure = .16+(-x*c+y*s)*.24-(x*s+y*c)*.20;
      const shade = exposure>0 ? 'rgba(255,250,238,'+exposure+')' : 'rgba(0,0,0,'+(-exposure)+')';
      face([rim[i],rim[j],top[j],top[i]], texture, bevel*H, shade, i%2 ? H : W);
    }
    // A soft reflected band travels over the polished face as the stone turns.
    const edge = .38 + turn*.76 + (tilt-.7)*.49 + glint;
    const [ux,uy]=coords(W,turn+.37);
    const spec = ctx.createLinearGradient(W*edge-ux*.5, -uy*.5, W*edge+ux*.5,uy*.5);
    [[0,.02],[.24,.09],[.38,.17],[.42,.20],[.45,.12],[.59,.045],[.69,.02],[1,0]].forEach(([at,opacity]) =>
      spec.addColorStop(at,'rgba(255,253,249,'+opacity+')'));
    face(top,surface,H,spec);
    path(top);
    ctx.lineWidth=Math.max(1,scale*.002);
    ctx.strokeStyle='rgba(255,250,235,.50)';
    ctx.stroke();
  }

  let dispose = () => {};
  window.initStone = function initStone(lang='en') {
    const root = document.getElementById('stone');
    if (!root) return;
    dispose();
    const es = lang==='es';
    const words = (english,spanish) => es ? spanish : english;

    const styles=es ? ['Clásica','Cursiva','Moderna'] : ['Classic','Italic','Modern'];
    const borders=es ? ['Doble','Sencillo','Sin borde'] : ['Double','Single','None'];
    const symbols=es ? ['Rama','Sol','Cruz','Ninguno'] : ['Sprig','Sun','Cross','None'];
    const alignments=es ? ['Izquierda','Centro','Derecha'] : ['Left','Center','Right'];
    const icon=(d,box=24)=>`<svg viewBox="0 0 ${box} ${box}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="${box===24 ? 1.35 : 4.5}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    function group(key, label, options, draw) {
      return `<div class="stone-row stone-${key}s" role="group" aria-label="${label}">
        <span aria-hidden="true">${label}</span>
        ${options.map((option,i)=>`<button type="button" aria-label="${option}" aria-pressed="${i===state[key]}">
          ${draw ? draw(i) : ''}<span>${option}</span>
        </button>`).join('')}
      </div>`;
    }
    root.innerHTML = `
      <div class="stone-layout">
        <div class="stone-display">
          <div class="stone-intro">
            <p class="stone-kicker" id="stone-kicker">${words('Design studio','Estudio de diseño')}</p>
            <h2 id="stone-title" aria-live="polite" aria-atomic="true"></h2>
            <button class="compare-granite" type="button" aria-haspopup="dialog">
              ${icon('M3 4H21V20H3Z M12 2V22 M6 8H9 M6 12H9 M6 16H9')}
              ${words('Compare colors','Comparar colores')}
            </button>
          </div>
          <figure>
            <div class="ref-tools" hidden>
              <button class="ref-open" type="button" aria-haspopup="dialog"><span class="ref-thumb"></span>${words('Compare with photo','Comparar con la foto')}</button>
              <button class="ref-clear" type="button">${words('Remove','Quitar')}</button>
            </div>
            <div class="daylight"><canvas width="900" height="567" tabindex="0" role="img" aria-describedby="stone-help"></canvas></div>
            <figcaption>
              <button type="button" class="stone-spin"></button>
              <span id="stone-help">${words('Drag to turn','Arrastre para girar')}</span>
              <button type="button" class="stone-reset">${words('Front view','De frente')}</button>
            </figcaption>
          </figure>
        </div>
        <div class="stone-controls">
          <label class="stone-name">
            <span>${words('Name on the stone','Nombre en la lápida')} <small>${words('Optional','Opcional')}</small></span>
            <input type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="${words('Their name','Su nombre')}">
          </label>

          <div class="studio-tabs" role="tablist" aria-label="${words('Design options','Opciones de diseño')}">
            ${[words('Granite','Granito'),words('Lettering','Texto'),words('Artwork','Detalles')].map((tab,i)=>`<button type="button" id="studio-tab-${i}" role="tab" aria-selected="${i===0}" aria-controls="studio-panel-${i}" tabindex="${i===0?0:-1}">${tab}</button>`).join('')}
          </div>
          <div class="control-section" id="studio-panel-0">
          <div class="stone-chosen">
            <span class="sample-caption">${words('Granite color','Color del granito')}</span>
            <button type="button" class="stone-palette" aria-controls="studio-colors" aria-expanded="false">${words('See all','Ver todos')}</button>
            <div>
              <button type="button" class="stone-prev" aria-label="${words('Previous color','Color anterior')}">${icon('M21 12H3L10 5M3 12L10 19')}</button>
              <span class="stone-count" aria-hidden="true"></span>
              <button type="button" class="stone-next" aria-label="${words('Next color','Color siguiente')}">${icon('M3 12H21L14 5M21 12L14 19')}</button>
            </div>
          </div>
          <div id="studio-colors" class="stone-options" role="radiogroup" aria-label="${words('Granite color','Color del granito')}">
            ${granite.map(([color,url],i) => `
              <label class="stone-option">
                <input type="radio" name="stone-color" value="${i}" aria-label="${color}">
                <img src="${window.asset(url)}" alt="" width="220" height="220" loading="lazy" decoding="async">
              </label>`).join('')}
          </div>
          </div>
          <div class="control-section" id="studio-panel-1">
          <label class="stone-name engraving">
            <span>${words('A few words','Una frase')} <small>${words('Optional','Opcional')}</small></span>
            <input type="text" maxlength="54" autocomplete="off" placeholder="${words('Always in our hearts','Siempre en nuestros corazones')}">
          </label>
          ${group('style',words('Lettering','Letra'),styles)}
          </div>
          <div class="control-section" id="studio-panel-2">
          ${group('border',words('Border','Borde'),borders)}
          ${group('motif',words('Motif','Motivo'),symbols,i=>icon(motifs[i] || 'M18 82L82 18',100))}
          ${group('alignment',words('Position','Posición'),alignments,i=>icon(`M3 5H21 M${3+i*4} 12h10 M3 19H21`))}
          </div>
          <div class="design-actions"><button type="button" class="proof-open" aria-haspopup="dialog" disabled>${words('Save design','Guardar diseño')}</button>
          <button type="button" class="stone-use"></button></div>
          <p class="stone-note">${words('Illustration only. Natural granite varies in color and grain.','Vista ilustrativa. El color y la veta del granito natural varían.')}</p>
        </div>
      </div>`;
    root.setAttribute('aria-labelledby','stone-kicker stone-title');
    const get = selector => root.querySelector(selector);
    const canvas=get('canvas'), name=get('.stone-name input'), use=get('.stone-use');
    const phrase=get('.engraving input');
    const radios=Array.from(root.querySelectorAll('.stone-option input'));
    const photos=Array.from(root.querySelectorAll('.stone-option img'));
    const spin=get('.stone-spin');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const surface=sheet(W,H);
    let texture, frame=0, dirty=true, pointer=null, alive=true, renderedColor=-1;
    let inView=!('IntersectionObserver' in window), lastPaint=0, flight=null, fade=null;

    // One frame loop for dragging, light, material changes and the turntable.
    // The model stays still while hidden and when idle.
    function schedule() {
      if (alive && inView && !document.hidden && !frame) frame=requestAnimationFrame(draw);
    }
    const view=get('.stone-reset');
    let faceOn=false;
    function setView(isFront){
      faceOn=isFront;
      view.textContent=isFront?words('Angled view','En ángulo'):words('Front view','De frente');
    }
    function updateSpin() {
      const playing=flight?.kind==='spin';
      spin.textContent=reduced.matches ? words('Change angle','Cambiar ángulo') :
        playing ? words('Stop turning','Detener giro') : words('Turn stone','Girar lápida');
      spin.classList.toggle('is-turning',playing);
    }
    function stopFlight() {
      if (flight?.kind==='front') Object.assign(state,faceView);
      state.introduced=true;
      flight=null;
      updateSpin();
      schedule();
    }
    function startFlight(kind) {
      state.introduced=true;
      setView(kind==='front');
      flight={kind,start:performance.now(),turn:state.turn,tilt:state.tilt};
      updateSpin();
      schedule();
    }
    function draw(now) {
      frame=0;
      if (!alive || !texture || !inView || document.hidden) return;
      // Bound the cost of continuous rasterization on high-DPI phones.
      if (flight && !dirty && !fade && now-lastPaint<1000/34) {schedule(); return;}
      lastPaint=now;
      if (!state.introduced) {
        state.introduced=true;
        if (!reduced.matches) {
          state.turn=.34; state.tilt=.96;
          startFlight('reveal');
        }
      }
      if (dirty) {
        engrave(surface,texture,granite[renderedColor][2],es);
        dirty=false;
      }
      let glint=0, blend=1;
      if (flight) {
        const {kind,start,turn,tilt}=flight;
        const t=Math.max(0,now-start);
        const phase=t/1850-.48;
        const to=kind==='spin' ?
          {turn:Math.sin(phase)*.43,tilt:.54+Math.sin(phase)**2*.29} : kind==='front' ? faceView : home;
        const progress=Math.min(1,t/(kind==='reveal' ? 1380 : kind==='spin' ? 760 : 450));
        const k=1-(1-progress)**3;
        state.turn=turn+(to.turn-turn)*k;
        state.tilt=tilt+(to.tilt-tilt)*k;
        if (kind==='reveal') glint=(1-k)*.52;
        if (kind==='spin') glint=Math.sin(phase)*.18*k;
        if (kind!=='spin' && progress===1) flight=null;
      }
      if (fade) {
        const p=clamp((now-fade.start)/320,0,1);
        blend=1-(1-p)**3;
        glint+=Math.sin(p*Math.PI)*.13;
        if (p===1) fade=null;
      }
      render(canvas,texture,surface,fade,blend,glint);
      if (flight || fade) schedule();
    }
    function blendFromCurrent() {
      if (!texture || dirty || !inView || reduced.matches) { fade=null; return; }
      const old=fade?.surface || sheet(W,H);
      old.getContext('2d').drawImage(surface,0,0);
      fade={texture, surface:old, start:performance.now()};
    }
    function resize() {
      const ratio=Math.min(window.devicePixelRatio || 1,2,1440/Math.max(1,canvas.clientWidth));
      const width=Math.max(1,Math.round(canvas.clientWidth*ratio));
      if (canvas.width===width) return;
      canvas.width=width; canvas.height=Math.round(width*.63);
      schedule();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const visible='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      inView=entry.isIntersecting && entry.intersectionRatio>=(state.introduced ? .01 : .28);
      visibility();
    },{threshold:[0,.01,.28]}) : null;
    visible?.observe(canvas);
    function visibility() {
      if (!document.hidden && inView) { schedule(); return; }
      if (flight) {
        if (flight.kind!=='spin') Object.assign(state,flight.kind==='front' ? faceView : home);
        stopFlight();
      }
      fade=null;
      cancelAnimationFrame(frame); frame=0;
    }
    function changeMotion() {
      if(flight && flight.kind!=='spin')Object.assign(state,faceOn ? faceView : home);
      fade=null;
      stopFlight();
    }
    reduced.addEventListener?.('change',changeMotion);
    document.addEventListener('visibilitychange',visibility);
    dispose=()=>{
      teardownStudio();
      alive=false; observer.disconnect(); visible?.disconnect(); sizes.disconnect(); cancelAnimationFrame(frame);
      reduced.removeEventListener?.('change',changeMotion);
      document.removeEventListener('visibilitychange',visibility);
    };
    function labelImage() {
      const description=words('Illustration of a flat marker in ','Ilustración de una lápida plana de granito ');
      canvas.setAttribute('aria-label', [
        description+granite[state.color][0],
        state.name.trim() || words('In Loving Memory','En su memoria'),
        state.phrase.trim() || words('Always in our hearts','Siempre en nuestros corazones'),
        words('Lettering ','Letra ')+styles[state.style],
        words('Border ','Borde ')+borders[state.border],
        words('Motif ','Motivo ')+symbols[state.motif],
        words('Position ','Posición ')+alignments[state.alignment]
      ].join(', '));
    }
    async function loadPhoto(i) {
      const photo=photos[i];
      if (!alive || state.color!==i || renderedColor===i || !photo.complete || !photo.naturalWidth) return;
      // A cached thumbnail can report its dimensions before the bitmap is ready for canvas.
      if (photo.decode) {
        try { await photo.decode(); } catch { if (!photo.complete || !photo.naturalWidth) return; }
      }
      if (!alive || state.color!==i || renderedColor===i) return;
      blendFromCurrent();
      texture=material(photo);
      // Let the selected stone reflect a little color onto the ivory work surface.
      const sample=sheet(1,1).getContext('2d');
      sample.drawImage(photo,0,0,1,1);
      const [r,g,b]=sample.getImageData(0,0,1,1).data;
      const mean=(r+g+b)/3;
      const rgb=[r,g,b].map(x=>Math.round(clamp(mean+(x-mean)*1.65,0,255)));
      root.style.setProperty('--reflection', 'rgb('+rgb.join(' ')+')');
      renderedColor=i;
      get('.proof-open').disabled=false;
      get('.ref-open').disabled=false;
      dirty=true;
      schedule();
    }
    const swatches=get('.stone-options'), palette=get('.stone-palette');
    const narrow=matchMedia('(max-width: 995px)');
    function showChoice(animate=false){
      if (!narrow.matches || swatches.classList.contains('show-all')) return;
      const chip=radios[state.color].parentNode;
      const left=chip.offsetLeft+(chip.offsetWidth-swatches.clientWidth)/2;
      swatches.scrollTo({left,behavior:animate&&!reduced.matches?'smooth':'instant'});
    }
    palette.onclick=()=>{
      const expanded=swatches.classList.toggle('show-all');
      palette.setAttribute('aria-expanded',String(expanded));
      palette.textContent=expanded?words('One row','Una fila'):words('See all','Ver todos');
      if (!expanded) showChoice();
    };
    const sizes=new ResizeObserver(()=>showChoice());
    sizes.observe(swatches);
    function choose(i,animate=true) {
      state.color=(i+granite.length)%granite.length;
      const color=granite[state.color][0];
      radios[state.color].checked=true;
      showChoice(animate);
      const title=get('#stone-title');
      const tokens=color.split(' ');
      const last=document.createElement('em');
      last.textContent=tokens.pop();
      title.replaceChildren(tokens.length?tokens.join(' ')+' ':'',last);
      title.classList.toggle('long-name',color.length>12);
      if(animate&&!reduced.matches){
        title.getAnimations().forEach(a=>a.cancel());
        title.animate([{opacity:.32,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
      }
      get('.stone-count').textContent=String(state.color+1).padStart(2,'0')+' / '+granite.length;
      use.textContent=words('Ask about this stone','Consultar diseño');
      get('.proof-open').disabled=get('.ref-open').disabled=renderedColor!==state.color;
      labelImage();
      photos[state.color].loading='eager';
      loadPhoto(state.color);
    }
    radios.forEach((radio,i)=>{
      radio.addEventListener('change',()=>{if(radio.checked) choose(i);});
      photos[i].addEventListener('load',()=>loadPhoto(i));
    });
    get('.stone-prev').onclick=()=>choose(state.color-1);
    get('.stone-next').onclick=()=>choose(state.color+1);
    use.onclick=()=>{
      // Describe the layout in the draft without copying the family's inscription.
      const layout=[
        words('Lettering','Letra')+' — '+styles[state.style],
        words('Border','Borde')+' — '+borders[state.border],
        words('Motif','Motivo')+' — '+symbols[state.motif],
        words('Position','Posición')+' — '+alignments[state.alignment]
      ].join('\n');
      window.dispatchEvent(new CustomEvent('gvg:stone',{detail:{color:granite[state.color][0],reference:referenceText(),layout}}));
    };
    phrase.value=state.phrase;
    phrase.addEventListener('input',()=>{
      state.phrase=phrase.value; fade=null; dirty=true; labelImage(); schedule();
    });
    name.value=state.name;
    name.addEventListener('input',()=>{
      state.name=name.value; fade=null; dirty=true; labelImage(); schedule();
    });
    ['style','border','motif','alignment'].forEach(key=>{
      const choices=Array.from(root.querySelectorAll('.stone-'+key+'s button'));
      choices.forEach((button,i)=>button.onclick=()=>{
        if (state[key]===i) return;
        blendFromCurrent();
        state[key]=i;
        choices.forEach((other,n)=>other.setAttribute('aria-pressed',String(n===i)));
        labelImage(); dirty=true; schedule();
      });
    });
    if (document.fonts) {
      Promise.all(['400 110px Alegreya','italic 400 63px Alegreya'].map(font=>document.fonts.load(font)))
        .then(()=>{dirty=true; schedule();}).catch(()=>{});
    }

    const move=(turn,tilt)=>{
      state.turn=clamp(turn,-1.26,1.26);
      state.tilt=clamp(tilt,0,1.24);
      schedule();
    };
    function reset() {
      stopFlight();
      setView(false);
      if (reduced.matches) move(home.turn,home.tilt);
      else startFlight('reset');
    }
    updateSpin();
    spin.onclick=()=>{
      setView(false);
      if (reduced.matches) {
        stopFlight();
        const angle=state.turn<-.1 ? 0 : state.turn<.1 ? .33 : -.33;
        return move(angle,angle===0 ? .05 : .8);
      }
      if (flight?.kind==='spin') stopFlight();
      else startFlight('spin');
    };
    view.onclick=()=>{
      if(faceOn)return reset();
      stopFlight();setView(true);
      if(reduced.matches)move(0,0);
      else startFlight('front');
    };
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0) return;
      stopFlight();
      canvas.setPointerCapture(e.pointerId);
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,turn:state.turn,tilt:state.tilt};
      canvas.classList.add('stone-dragging');
    });
    canvas.addEventListener('pointermove',e=>{
      if (!pointer || e.pointerId!==pointer.id) return;
      if(faceOn)setView(false);
      const d=2.5/canvas.clientWidth;
      move(pointer.turn+(e.clientX-pointer.x)*d,pointer.tilt+(e.clientY-pointer.y)*d);
    });
    canvas.addEventListener('lostpointercapture',()=>{
      pointer=null; canvas.classList.remove('stone-dragging');
    });
    canvas.addEventListener('keydown',e=>{
      const offset={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];
      if (!offset && e.key!=='Home') return;
      e.preventDefault();
      stopFlight();
      setView(false);
      if (offset) move(state.turn+offset[0],state.tilt+offset[1]);
      else reset();
    });
    // The phone editor keeps each choice next to the live stone.
    const tabs=Array.from(root.querySelectorAll('.studio-tabs button'));
    const panels=Array.from(root.querySelectorAll('.control-section'));
    let panel=0;
    function activate(index, focus=false){
      panel=index;
      tabs.forEach((tab,i)=>{
        tab.setAttribute('aria-selected',String(i===index));
        tab.tabIndex=i===index?0:-1;
        panels[i].hidden=narrow.matches && i!==index;
        if(narrow.matches){
          panels[i].setAttribute('role','tabpanel');
          panels[i].setAttribute('aria-labelledby',tab.id);
        } else {
          panels[i].removeAttribute('role');
          panels[i].removeAttribute('aria-labelledby');
        }
      });
      if(focus) tabs[index].focus({preventScroll:true});
      if(index===0) showChoice();
    }
    const reflow=()=>activate(panel);
    narrow.addEventListener('change',reflow);
    tabs.forEach((tab,i)=>{
      tab.onclick=()=>activate(i);
      tab.onkeydown=e=>{
        const to={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
        if(to!==undefined){e.preventDefault();activate(to,true);}
      };
    });
    reflow();

    const tools=get('.ref-tools');
    // Only these three captions explicitly identify a material in the swatch guide.
    const materialByFrame={1:'Puritan Rose',3:'Oxford Gray',14:'Blue Pearl'};
    const findPhoto=id=>document.querySelector('#gallery .completed-card .stone-aperture[data-frame="'+id+'"]');
    const referenceText=()=>findPhoto(state.reference)?.closest('.completed-card').querySelector('strong').textContent||'';
    function copyPhoto(dest){
      const photo=findPhoto(state.reference)?.cloneNode(true);
      if (!photo) {dest.replaceChildren();return;}
      const img=photo.querySelector('img');
      img.loading='eager';
      img.alt=dest.classList.contains('ref-thumb')?'':referenceText();
      dest.replaceChildren(photo);
    }
    function selectReference(id,selectColor){
      state.reference=findPhoto(id)?id:0;
      tools.hidden=!state.reference;
      copyPhoto(get('.ref-thumb'));
      if (!selectColor) return;
      activate(0);
      const index=granite.findIndex(([name])=>name===materialByFrame[id]);
      if(index>=0) choose(index,false);
    }
    const receive=e=>selectReference(e.detail.id,true);
    window.addEventListener('gvg:reference',receive);
    selectReference(state.reference,false);
    get('.ref-clear').onclick=()=>{selectReference(0,false);spin.focus({preventScroll:true});};

    // Render the design locally. Gallery photos never enter the downloadable sheet.
    const review=document.createElement('dialog');
    review.className='family-review';
    review.setAttribute('aria-labelledby','family-heading');
    review.innerHTML=`
      <div class="review-head"><h2 id="family-heading"></h2>
        <button type="button" class="review-close" aria-label="${words('Close preview','Cerrar vista previa')}">×</button></div>
      <div class="review-pair">
        <div class="ref-example"><h3>${words('Gallery reference','Foto de referencia')}</h3><div class="ref-source"></div></div>
        <div class="ref-design"><h3></h3><img alt=""></div>
      </div>
      <p class="review-note"></p>
      <div class="proof-actions">
        <button type="button" class="edit-proof">${words('Keep editing','Seguir editando')}</button>
        <a class="download-proof" download="GVG-Memorials.png">${words('Download image','Descargar imagen')}</a>
      </div>`;
    document.body.append(review);
    const inside=selector=>review.querySelector(selector);
    const proof=inside('.ref-design img'), download=inside('.download-proof');
    let currentURL='',generation=0;
    function clearReview(){
      generation++;
      if(currentURL)URL.revokeObjectURL(currentURL);
      currentURL='';
      proof.removeAttribute('src');
      download.removeAttribute('href');
      inside('.ref-source').replaceChildren();
    }
    review.addEventListener('close',clearReview);
    inside('.review-close').onclick=inside('.edit-proof').onclick=()=>review.close();
    review.onclick=e=>{if(e.target===review)review.close();};
    function paper(face){
      const page=sheet(1600,1280), g=page.getContext('2d');
      g.fillStyle='#fffdf7';g.fillRect(0,0,page.width,page.height);
      g.fillStyle='#b9a681';g.fillRect(80,192,1440,2);g.fillRect(80,1053,1440,2);
      const mark=document.querySelector('.site-header .brand img');
      if(mark?.naturalWidth)g.drawImage(mark,80,53,94,94);
      g.fillStyle='#29241e';g.font='500 66px Cormorant, Georgia, serif';
      g.fillText('GVG Memorials',198,123);
      g.textAlign='right';g.font='500 32px DM, sans-serif';g.fillStyle='#705330';
      g.fillText(words('Design preview','Vista previa del diseño'),1520,114);
      g.save();g.shadowColor='#4a372a29';g.shadowOffsetY=15;g.shadowBlur=26;
      g.drawImage(face,80,263);g.restore();
      g.textAlign='left';g.fillStyle='#29241e';g.font='500 58px Cormorant, Georgia, serif';
      g.fillText(granite[state.color][0],80,1145);
      g.font='400 30px DM, sans-serif';g.fillStyle='#51483d';
      g.textAlign='right';g.fillText('gvgmemorials.com',1520,1139);
      g.textAlign='left';
      g.fillText(words('For illustration only. Natural granite varies in color and grain.','Vista ilustrativa. El color y la veta del granito natural varían.'),80,1210,1440);
      return page;
    }
    function openReview(compare){
      if(!texture || renderedColor!==state.color)return;
      stopFlight();clearReview();
      const key=generation;
      review.classList.toggle('compare-photo',compare);
      inside('#family-heading').textContent=compare?words('Compare designs','Comparar diseños'):words('Your design','Su diseño');
      inside('.ref-example').hidden=!compare;
      inside('.ref-design h3').hidden=!compare;
      inside('.ref-design h3').textContent=words('Your design · ','Su diseño · ')+granite[state.color][0];
      if(compare) copyPhoto(inside('.ref-source'));
      download.hidden=true;
      const note=inside('.review-note');
      note.textContent=compare?words('Your preview shows a flat granite marker.','Su diseño muestra una lápida plana de granito.'):words('This image is created on your device.','La imagen se crea en su dispositivo.');
      const face=sheet(W,H);
      engrave(face,texture,granite[state.color][2],es);
      proof.alt=canvas.getAttribute('aria-label');
      review.showModal();
      (compare?face:paper(face)).toBlob(blob=>{
        if(!review.open || key!==generation)return;
        if(!blob){note.textContent=words('Could not create the image. Please try again.','No se pudo crear la imagen. Inténtelo de nuevo.');return;}
        currentURL=URL.createObjectURL(blob);
        proof.src=currentURL;
        if(!compare){download.href=currentURL;download.hidden=false;}
      },'image/png');
    }
    get('.proof-open').onclick=()=>openReview(false);
    get('.ref-open').onclick=()=>openReview(true);
    const removeComparison=window.initGraniteComparison({
      trigger:get('.compare-granite'),granite,photos,words,current:()=>state.color,
      draw:(dest,i)=>engrave(dest,i===renderedColor ? texture : material(photos[i]),granite[i][2],es),
      choose:i=>{if(i!==state.color)choose(i);}
    });
    function teardownStudio(){
      removeComparison();
      narrow.removeEventListener('change',reflow);
      window.removeEventListener('gvg:reference',receive);
      clearReview();review.remove();
    }

    choose(state.color,false);
    resize();
  };
})();
