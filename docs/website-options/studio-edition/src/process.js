(() => {
  'use strict';

  const list = document.querySelector('#steps .steps-list');
  if (!list || list.classList.contains('process-pages')) return;
  const pages = Array.from(list.children);
  const heading = document.getElementById('steps-title');
  if (!heading || pages.length !== 5) return;
  const es = document.documentElement.lang === 'es';
  const stepName = i => (es ? 'Paso ' : 'Step ') + (i + 1) + (es ? ' de ' : ' of ') + pages.length;
  const folio = i => String(i + 1).padStart(2, '0');
  const tx = (en, spa) => es ? spa : en;
  const topics = tx(['Cemetery', 'Shape', 'Design', 'Quote', 'Proof'],
                    ['Cementerio', 'Forma', 'Diseño', 'Presupuesto', 'Aprobación']);
  const short = tx(['Place', 'Shape', 'Design', 'Quote', 'Proof'],
                   ['Lugar', 'Forma', 'Diseño', 'Costo', 'Firma']);
  const copy = [
    [
      tx('The cemetery name is enough to begin.', 'Para empezar, basta con el nombre del cementerio.'),
      tx('We’ll check the size, shape and materials the cemetery allows for your loved one’s space. If you know the section or lot number, that helps too.',
         'Averiguamos qué medidas, formas y materiales permite el cementerio en ese espacio. Si sabe la sección o el número de lote, eso también nos ayuda.'),
    ],
    [
      tx('Flat, slanted or upright.', 'Plana, inclinada o vertical.'),
      tx('Flat granite or bronze markers sit level with the ground. A slant tilts up for easy reading. An upright stands on a base. We’ll show you the options allowed for one person or two.',
         'La placa de granito o bronce queda al ras del suelo. La lápida inclinada facilita la lectura. La vertical se apoya en una base. Le mostramos las opciones permitidas para una o dos personas.'),
      ['#gallery', tx('See finished memorials', 'Ver obras terminadas')]
    ],
    [
      tx('A line they used to say. A flower they grew.', 'Una frase que decía. Una flor que cultivaba.'),
      tx('Bring us a memory and we’ll design the lettering and artwork around it. At the shop, you can feel the granite and see which portraits and emblems your cemetery allows.',
         'Comparta un recuerdo y le daremos forma con letras e imágenes. En el taller puede tocar el granito y ver qué retratos y emblemas permite su cementerio.'),
      ['#stone', tx('Try the design studio', 'Probar el estudio de diseño')]
    ],
    [
      tx('Every cost in writing, before you decide.', 'Cada costo por escrito, antes de decidir.'),
      tx('We’ll go through your choices together and give you a free, itemized quote. Take it home and talk it over with your family. There’s no obligation to order.',
         'Revisamos sus opciones y le damos un presupuesto detallado sin costo. Puede llevarlo a casa y hablarlo en familia, sin compromiso.')
    ],
    [
      tx('You have the final word.', 'Usted tiene la última palabra.'),
      tx('We’ll send a drawing to scale. Check each name and date, share it with family and ask for any changes. We wait for your signed approval before engraving.',
         'Le enviamos un dibujo a escala. Revise los nombres y las fechas, compártalo en familia y pida los cambios que desee. Esperamos su aprobación por escrito y su firma antes de grabar.'),
      ['#after', tx('What happens after approval', 'Qué sigue después de aprobar')]
    ]
  ];

  // Original miniature engravings. Combine the hatch marks in each plane to
  // keep the SVG small and let the outline appear before its finer details.
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const ink = '#35342f', gilt = '#986327', paper = '#fdfaf1';
  const path = (d, weight = 1.55, color = ink, fill = 'none', delay = 0) =>
    `<path d="${d}" pathLength="1" stroke="${color}" stroke-width="${weight}" fill="${fill}" style="--wait:${delay}ms"/>`;
  const solid = d => path(d, 1.6, ink, paper);
  const detail = d => path(d, 1.05, ink, 'none', 160);
  const hatch = d => path(d, .72, ink, 'none', 370);
  const gold = (d, weight = 1.3) => path(d, weight, gilt, 'none', 280);
  const group = (transform, drawing) => `<g transform="${transform}">${drawing}</g>`;
  const animate = (name, drawing) => `<g class="engraving-${name}">${drawing}</g>`;
  const mirror = drawing => drawing + group('translate(540 0) scale(-1 1)',drawing);
  const circle = (x,y,r) => `M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 -${r*2} 0`;
  const floor = (x,y,n) => hatch(repeat(n, i =>
    `M${x + i*7} ${y + (i%4)*2}l${9 + (i*13 % 34)} -1`));

  // A cypress-lined entrance, an open pair of iron gates and a winding path.
  function cypress(x, y, height, width) {
    const needles = repeat(32, i => {
      const h = 18 + i * 4.6, w = Math.sin(i/12 + .18) * 10 + i*.12;
      return `M1 ${h+11}q${-w*.8} -5 ${-w} ${-7-i%6}M0 ${h+7}q${w*.66} -5 ${w*.84} ${-11+i%3}`;
    });
    return group(`translate(${x} ${y-height}) scale(${width/32} ${height/200})`,
      solid('M-2 200L-2 176Q-15 170 -15 147L-17 150L-15 126L-17 128L-14 98L-16 101Q-11 76 -11 53L-10 58L-6 29L-5 34L0 0L5 34L6 30L9 65L11 60Q11 86 15 107L14 104L17 142L15 138Q16 168 2 176L3 200') +
      detail('M1 186L0 37M-3 172Q-14 121 -7 84M6 160Q14 139 10 103') + hatch(needles));
  }
  function cemetery() {
    const post = solid('M131 114H159V233H131ZM126 112L145 101L164 112V117H126ZM126 233H164V242H126ZM129 228H161V233H129Z') +
      detail('M126 112H164M130 120H160M134 124H156V224H134ZM139 105V101H151V105M145 102C128 94 143 86 145 79C147 86 162 94 145 102Z') +
      hatch('M140 95Q143 98 144 98M140 92L146 97M141 89L145 93M136 127V222H154M153 112L148 106M158 112L153 108' +
        repeat(20,i=>`M156 ${124+i*5}l3 3`));
    const gate = detail('M53 236V163H131M53 226H131M53 172H131M159 137Q185 137 213 114V218L159 232M159 144Q188 143 213 122M159 222L213 210') +
      path('M159 133Q183 133 213 109M215 104V221M48 160H131',1.8) +
      detail(repeat(9,i=>`M${56+i*8.4} 237v-82m-2 6l2 -6l2 6`) +
        repeat(7,i=>`M${163+i*7.6} ${231-i*2}V${127-i*i*.6}m-1.8 6l1.8 -6l1.8 6`)) +
      gold('M161 149Q186 148 214 127M52 178H129M162 216L212 205');
    return animate('sun', gold(circle(293,88,35),1.25)) + gold('M230 88H266M320 83H348M205 92H246M336 79H352',1.05) +
      detail('M90 151L133 140L176 155Q188 154 207 143L229 129L240 134L266 120L291 136L312 128L346 148L384 129L425 151M197 180Q236 151 262 157Q292 165 317 149T379 156M169 176Q221 166 254 182Q285 192 344 178') +
      hatch('M222 143L233 135M225 145L235 137M240 144L260 129M246 145L266 129M258 144L270 134M309 142L315 136M316 143L319 139' +
        repeat(10,i=>`M${222+i*10} ${167+i%3*4}l8 -2`)) +
      animate('birds', detail('M210 82Q220 80 224 88Q227 80 234 80M192 66Q198 65 202 71Q205 65 211 65M233 54Q237 54 239 58Q242 53 246 54')) +
      cypress(76,238,172,32) + cypress(109,236,211,36) + cypress(471,238,149,31) + cypress(438,236,195,37) +
      mirror(post + gate + solid('M219 206V203H221V193Q229 188 237 193V203H239V206ZM243 200V194Q248 190 253 194V200Z') +
        hatch('M222 202V194M225 196H233M220 204H237M235 208L247 207M240 202L255 201M183 232L217 226')) +
      detail('M18 244L193 241M358 241L515 244M24 248L86 247M386 246H491M124 253H180M365 251H428M218 214L249 211M275 208L324 210') +
      path('M260 190C311 201 168 215 222 246C249 262 247 277 166 303M263 190C329 201 208 215 271 235C332 254 366 269 318 303',1.3) +
      gold('M274 195C277 205 172 219 239 247M279 242Q357 266 303 298M125 300L174 295M354 297L398 300',1.05) +
      mirror(hatch(repeat(24,i=>`M${35+i*7.4} ${241-i%3}q${(i%7)-3} ${-4-i%4} ${i%9-5} ${-6-i%6}`)) +
        floor(55,256,15) + floor(103,269,12) + floor(154,280,3));
  }

  // A front elevation, a slant and a flat marker, with fine drafting guides.
  function shapes() {
    return animate('measure', gold('M76 89V37M253 69V37M53 47H278M69 53L83 41M247 53L261 41M82 218H33M110 73H33M44 61V232M38 79L50 67M38 224L50 212',.9)) +
      floor(60,240,31) + floor(287,255,24) + floor(103,299,29) +
      solid('M76 216V103Q102 103 115 90Q164 55 214 90Q227 103 253 103V216ZM76 103L94 89Q108 89 122 79Q177 41 230 81Q247 94 275 93L253 103Q227 103 214 90Q164 55 115 90Q102 103 76 103ZM253 103L275 93V206L253 216Z') +
      detail('M85 207V111Q105 110 120 97Q164 66 209 97Q224 110 244 111V207ZM88 204V114Q108 113 122 100Q164 70 207 100Q222 113 241 114V204Z') +
      hatch(repeat(25,i=>`M254 ${106+i*4.5}l20 -10`)) +
      solid('M56 222L70 215H76V216H253L275 205H297L282 222V239H56ZM282 239L297 226V205M56 222H282') +
      hatch(repeat(65,i=>`M${59+i*3.4} 237l2 -4`)+'M283 225L296 212M283 229L296 216M283 233L296 220') +
      gold('M108 160H220M126 173H202M144 183H184') +
      detail('M163 145Q151 132 138 133Q144 143 163 145Q176 131 190 133Q181 145 163 145ZM163 145Q151 129 163 116Q175 129 163 145Z') +
      solid('M294 234L325 147H456V235L430 248H294ZM294 234H430L456 147M430 234V248') +
      detail('M305 226L331 154H446L424 226ZM295 237H429M433 235L454 170') +
      hatch(repeat(13,i=>`M${431+i*1.86} ${240-i*.93}v${-4-i*5.4}`)) +
      animate('measure', gold('M334 185H415M340 196H403M349 205H386M469 149H490M445 249H490M482 136V260M476 155L488 143M476 255L488 243',1.05)) +
      solid('M103 284L168 251H359V265L295 298H103ZM103 284H295L359 251M295 284V298') +
      detail('M129 278L171 256H335L293 278ZM104 287H295L358 255') +
      hatch(repeat(19,i=>`M${298+i*3.2} ${286-i*1.65}v8`)) +
      gold('M191 264H278M197 270H249',1.1);
  }

  // A study for a floral engraving. Each curved leaf has a central vein,
  // alternating secondary veins and a folded outer edge.
  function leaf(x,y,angle,length,width) {
    return group(`translate(${x} ${y}) rotate(${angle}) scale(${length/100} ${width/40})`,
      solid('M0 0C24 -22 43 -29 100 0C64 -5 51 38 0 0Z') +
      detail('M0 0Q41 -9 96 0M1 0Q25 9 49 2') +
      hatch(repeat(8,i=>`M${8+i*8} -3q5 -${8-i*.56} 15 -${11-i*.7}M${10+i*7} -2q4 6 13 ${10-i*.38}`)));
  }
  function design() {
    const petals = [
      'M0 2C-53 -36 -36 -102 -56 -126C-29 -108 2 -119 16 -83C33 -43 5 -32 0 2Z',
      'M0 2C27 -24 24 -101 112 -84C99 -79 97 -47 73 -28C53 -14 20 -18 0 2Z',
      'M0 2C-29 -12 -58 -3 -80 -21C-97 -36 -102 -57 -135 -61C-75 -84 -38 -59 0 2Z',
      'M0 2C40 -20 81 -28 111 3Q119 12 137 11C94 21 75 51 0 2Z',
      'M0 2C-43 -10 -84 23 -89 55Q-92 73 -110 84C-48 85 -26 62 0 2Z',
      'M0 2C-3 39 44 105 79 110C69 94 90 61 45 26Q31 14 0 2Z'
    ];
    const veins = [
      'C-19 -47 -1 -84 -45 -113', 'Q41 -58 101 -80', 'Q-77 -61 -121 -61',
      'Q58 9 117 13', 'Q-49 27 -91 78', 'Q44 44 72 101'
    ];
    const flower = petals.map((p,i)=>animate('petal', solid(p)+detail('M0 2'+veins[i])+
      group('rotate('+[-103,-40,-154,8,141,53][i]+')',
        hatch(repeat(7,k=>`M${6+k} 0q${12+k} ${k-4} ${27+k*4} ${(k-3)*3.4}`))))).join('');
    const stamens = repeat(6,i=>{
      const x = -42 + i*15, y = -40 - (i*9)%23;
      return gold(`M0 1Q${x*.25} -30 ${x} ${y}`,1.6) +
        group(`translate(${x} ${y}) rotate(${i*23-40})`,path('M-6 0Q0 -5 6 0Q1 4 -6 0Z',1.2,gilt,gilt));
    });
    return gold('M48 186V288H195M59 228V277H141M351 43H477V166M411 54H466V103',.95) +
      detail('M93 260C183 308 289 284 393 123M96 264C179 310 309 277 395 118M277 249Q364 242 416 185M185 279Q153 245 144 219') +
      leaf(178,277,-153,97,33) + leaf(224,268,171,88,25) + leaf(266,249,13,105,37) +
      leaf(353,231,-2,98,31) + leaf(341,235,-35,123,30) + leaf(148,238,-124,117,32) +
      leaf(368,158,-86,81,28) +
      solid('M383 136C372 108 423 71 442 64C436 77 423 134 383 136Z') +
      detail('M383 136Q392 101 439 68M383 136Q415 114 437 73M383 136Q389 127 398 127M385 134Q388 122 381 117') +
      group('translate(238 152) rotate(-8) scale(.91)',flower+stamens);
  }

  // The written estimate in an open envelope, with a pressed olive sprig.
  function quote() {
    const twig = detail('M0 0Q-48 -68 -20 -204M-25 -52L-55 -88M-30 -92L-1 -134M-29 -121L-52 -166') +
      leaf(-25,-52,-137,80,21) + leaf(-31,-99,-117,83,26) +
      leaf(-28,-124,-57,92,22) + leaf(-27,-80,-48,88,22) +
      leaf(-18,-41,-28,73,21) + leaf(-24,-160,-92,68,22);
    return floor(73,295,46) + group('translate(139 279) rotate(-14) scale(.87)',twig) +
      group('translate(399 276) rotate(26) scale(.67)',twig) +
      solid('M129 137L255 36Q270 23 285 36L411 137V286H129Z') +
      detail('M131 143L255 44Q270 31 285 44L409 143') +
      hatch(repeat(17,i=>`M${135+i*2.7} ${139-i*2.1}l18 18M${405-i*2.7} ${139-i*2.1}l-18 18`)) +
      animate('letter', group('rotate(-5 270 191)',solid('M163 82H360V242H163Z')) +
      solid('M173 94H367V238H173Z') +
      gold('M210 118H252M288 118H330M270 124Q255 112 256 118Q270 132 284 118Q285 112 270 124ZM270 124Q263 115 270 108Q277 115 270 124ZM194 137H346') +
      detail('M194 150H262M304 150H346M194 161H279M318 161H346M194 172H251M304 172H346M212 183H262M302 183H329') +
      hatch('M177 97V169M180 98V156M183 98V150')) +
      solid('M129 137L270 229L411 137V286H129Z') +
      solid('M129 286L257 199Q270 191 283 199L411 286Z') +
      detail('M134 289H406M124 142V282M415 142V282') +
      gold('M141 285L258 205Q270 197 282 205L399 285M129 145L230 211M411 145L310 211',1.05) +
      hatch(repeat(32,i=>`M${134+i*3.13} ${146+i*2.04}l4 -1M${406-i*3.13} ${146+i*2.04}l-4 -1`));
  }

  // Final scale drawing and the family's signature under a fountain pen.
  function proof() {
    const pen = solid('M0 0Q6 -14 15 -15L46 -12V12L15 15Q6 14 0 0Z') +
      detail('M0 0H22M12 -9Q22 -8 27 -5M12 9Q22 8 27 5'+circle(24,0,2)) +
      gold('M21 -12Q30 -11 37 -8M21 12Q30 11 37 8') +
      solid('M40 -14H45Q50 -11 82 -17H226Q274 -16 283 0Q274 16 226 17H82Q50 11 45 14H40Z') +
      detail('M43 -13V13M48 -13V13M79 -16V16M85 -16V16M90 -16V16M215 -16V16M220 -16V16M251 -12V12M94 -10H212M224 -10H242') +
      hatch(repeat(40,i=>`M${94+i*2.95} 13l6 -8`)+repeat(6,i=>`M${223+i*3.3} 13l6 -8`)) +
      gold('M86 -16V16M89 -16V16M216 -16V16M219 -16V16M92 -6H210',1.6);
    return floor(98,298,34) +
      group('rotate(-5 203 160)',solid('M91 44H319V282H91Z')+detail('M96 47V278H317')) +
      solid('M112 33H338V293H112Z') +
      detail('M121 42H329V284H121ZM127 209H323M130 215H201M130 221H177') +
      gold('M150 66V47M299 66V47M141 54H307M146 59L154 49M295 59L303 49M148 183H128M148 82H128M134 71V198M130 87L138 77M130 188L138 178',.88) +
      path('M150 182V92Q171 92 182 81Q225 55 268 81Q279 92 299 92V182ZM142 182H307V193H142Z') +
      detail('M156 176V98Q173 98 186 86Q225 63 264 86Q277 98 293 98V176ZM183 137H266M195 148H254M210 160H239') +
      gold('M225 123Q192 119 194 98Q209 96 225 123Q242 96 256 98Q257 119 225 123ZM225 123Q209 102 225 87Q241 102 225 123Z') +
      hatch(repeat(39,i=>`M${145+i*4.1} 191l2 -4`)) +
      detail('M143 263H307M144 271H185M274 271H307') +
      animate('signature', gold('M153 253C157 241 205 229 196 246C190 256 163 272 169 258L202 230C185 258 197 262 211 244C204 258 217 247 221 245Q219 256 233 246Q241 251 249 247L272 244',1.7)) +
      animate('pen', group('translate(272 244) rotate(-41)',pen));
  }

  // Keep the original links and the guidance data used to fill an inquiry.
  const drawings = [cemetery, shapes, design, quote, proof];
  const titles = pages.map(page => page.querySelector('h3').textContent.trim());
  const arrow = '<svg aria-hidden="true" width="23" height="16" viewBox="0 0 26 18" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 9h23M16.5 1.5 24 9l-7.5 7.5"/></svg>';
  const mast = document.createElement('div');
  mast.className = 'process-mast';
  heading.before(mast);
  heading.innerHTML = tx('Our <em>process.</em>', 'Nuestro <em>proceso.</em>');
  mast.append(heading);
  mast.insertAdjacentHTML('beforeend', `<a href="#resources">${tx('What to bring','Qué traer')} ${arrow}</a>`);

  const spread = document.createElement('div');
  spread.className = 'process-spread';
  const rail = document.createElement('div');
  rail.className = 'process-rail';
  rail.setAttribute('role', 'tablist');
  rail.setAttribute('aria-labelledby', heading.id);
  list.before(spread);
  spread.append(rail, list);
  list.classList.add('process-pages');
  list.setAttribute('role', 'presentation');

  const tabs = pages.map((page, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = 'process-tab-' + (i + 1);
    page.id = 'process-page-' + (i + 1);
    page.setAttribute('role', 'tabpanel');
    page.setAttribute('aria-labelledby', tab.id);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', page.id);
    tab.innerHTML = `<span>${folio(i)}</span><span>${topics[i]}</span><span>${short[i]}</span>`;
    rail.append(tab);
    tab.addEventListener('click', () => show(i));

    const [lede, text, action] = copy[i];
    page.querySelector('.step-num').textContent = folio(i);
    page.querySelector('.step-lede').textContent = lede;
    page.querySelector('.step-body p').textContent = text;
    const body = page.querySelector('.step-body');
    let link = body.querySelector('a');
    if (action) {
      if (!link) {
        link = document.createElement('a');
        link.className = 'text-link';
        body.append(link);
      }
      link.href = action[0];
      link.textContent = action[1];
    }
    link.insertAdjacentHTML('beforeend', arrow);
    const engraving = document.createElement('div');
    engraving.className = 'process-plate';
    engraving.setAttribute('aria-hidden','true');
    engraving.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 330"
        focusable="false" stroke-linecap="round" stroke-linejoin="round">${drawings[i]()}</svg>`;
    page.append(engraving);
    return tab;
  });

  const wide = matchMedia('(min-width: 1000px)');
  const compact = matchMedia('(max-width: 709px)');
  function labelTabs() {
    rail.setAttribute('aria-orientation', wide.matches ? 'vertical' : 'horizontal');
    tabs.forEach((tab, i) => {
      const name = compact.matches ? short[i] : topics[i];
      tab.setAttribute('aria-label', folio(i) + ' ' + name + '. ' + titles[i]);
    });
  }
  labelTabs();
  [wide, compact].forEach(query => query.addEventListener('change', labelTabs));

  const controls = document.createElement('div');
  controls.className = 'process-controls';
  controls.innerHTML = `
    <button type="button">${arrow} ${tx('Previous','Anterior')}</button>
    <span class="process-counter" aria-hidden="true"></span>
    <span role="status" aria-atomic="true" class="sr-only"></span>
    <button type="button">${tx('Next','Siguiente')} ${arrow}</button>`;
  list.after(controls);
  const [previous, counter, status, next] = controls.children;
  let active = -1;
  const last = tabs.length - 1;

  function show(index, announce = false) {
    if (index === active || !pages[index]) return;
    const focusLost = pages[active]?.contains(document.activeElement);
    list.style.setProperty('--entry', index > active ? '18px' : '-18px');
    active = index;
    tabs.forEach((tab, i) => {
      const selected = i === active;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected', String(selected));
      pages[i].tabIndex = selected ? 0 : -1;
      pages[i].setAttribute('aria-hidden', String(!selected));
      pages[i].inert = !selected;
    });
    if (focusLost) pages[active].focus({preventScroll:true});
    rail.style.setProperty('--current', active);
    previous.setAttribute('aria-disabled', String(active === 0));
    next.setAttribute('aria-disabled', String(active === last));
    counter.textContent = stepName(active);
    status.textContent = announce ? stepName(active) + '. ' + titles[active] : '';
  }
  previous.addEventListener('click', () => show(active - 1, true));
  next.addEventListener('click', () => show(active + 1, true));
  rail.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const keys = {Home: 0, End: last, ArrowLeft: active === 0 ? last : active - 1,
      ArrowRight: active === last ? 0 : active + 1};
    if (wide.matches) {
      keys.ArrowUp = keys.ArrowLeft;
      keys.ArrowDown = keys.ArrowRight;
    }
    if (!Number.isInteger(keys[event.key])) return;
    event.preventDefault();
    show(keys[event.key]);
    tabs[active].focus();
  });
  show(0);

  // Keep vertical scroll, pinch zoom and links native. A swipe moves one step.
  let start;
  list.addEventListener('pointerdown', event => {
    start = null;
    if (!event.isPrimary || event.pointerType === 'mouse' || event.target.closest('a, button')) return;
    start = {x: event.clientX, y: event.clientY, id: event.pointerId};
    list.setPointerCapture(start.id);
  });
  list.addEventListener('pointerup', event => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.6)) show(active - Math.sign(dx), true);
  });
  list.addEventListener('pointercancel', () => { start = null; });
  list.addEventListener('lostpointercapture', event => {
    if (event.target === list && event.pointerId === start?.id) start = null;
  });

  // No timers or automatic step changes. The drawings are complete without motion.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      list.classList.add('process-in-view');
      observer.disconnect();
    }, { threshold: .15 });
    observer.observe(list);
  }

  document.querySelectorAll('#resources .checklist li').forEach(item => {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    label.append(box, ...item.childNodes);
    item.append(label);
    item.classList.add('process-item');
  });
})();
