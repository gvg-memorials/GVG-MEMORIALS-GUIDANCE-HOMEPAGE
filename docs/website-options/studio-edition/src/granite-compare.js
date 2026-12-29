// This dialog works on separate canvases. Only an explicit choice changes the design.
window.initGraniteComparison=function({ trigger, granite, photos, words, current, draw, choose }){
  const dialog=document.createElement('dialog');
  dialog.className='granite-comparison';
  dialog.setAttribute('aria-labelledby','comparison-title');
  const chooseText=words('Choose','Elegir');
  const sides=[words('Left granite','Granito izquierdo'),words('Right granite','Granito derecho')];
  dialog.innerHTML=`
    <header>
      <p>${words('Design studio','Estudio de diseño')}</p>
      <button type="button" autofocus class="dismiss" aria-label="${words('Close comparison','Cerrar comparación')}">×</button>
    </header>
    <h2 id="comparison-title">${words('One design, <em>two stones.</em>','Un diseño, <em>dos granitos.</em>')}</h2>
    <div class="granite-picks">
      ${sides.map(label=>`<label><span aria-hidden="true"></span>
        <select aria-label="${label}">${granite.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select>
        <svg viewBox="0 0 14 8" aria-hidden="true"><path fill="none" stroke="currentColor" d="M1 1l6 6 6-6"/></svg></label>`).join('')}
    </div>
    <div class="split-granite">
      <canvas width="1440" height="720" aria-hidden="true"></canvas>
      <canvas width="1440" height="720" aria-hidden="true"></canvas>
      <span class="split-mark" aria-hidden="true"><i></i></span>
      <input type="range" aria-label="${words('Compare granite colors','Comparar colores de granito')}" aria-describedby="comparison-hint" min="0" max="100" value="50">
    </div>
    <p id="comparison-hint">${words('Drag the line to compare the lettering.','Deslice la línea para comparar las letras.')}</p>
    <div class="keep-granite">${sides.map(()=>'<button type="button" disabled></button>').join('')}</div>
    <p class="comparison-disclaimer" role="status"></p>`;
  document.body.append(dialog);
  const q=s=>dialog.querySelector(s);
  const all=s=>[...dialog.querySelectorAll(s)];
  const selectors=all('select'), canvases=all('canvas'), buttons=all('.keep-granite button');
  const range=q('input'), note=q('.comparison-disclaimer');
  const chosen=side=>Number(selectors[side].value);
  const pending=[0,0];
  let lastOther=granite.findIndex(([name])=>name==="Southern White");
  function move(){
    const value=range.valueAsNumber;
    q('.split-granite').style.setProperty('--split',value+'%');
    range.setAttribute('aria-valuetext',granite[chosen(0)][0]+' '+value+'%, '+granite[chosen(1)][0]+' '+(100-value)+'%');
  }
  range.oninput=move;
  async function paint(side) {
    const other=1-side;
    const i=chosen(side), img=photos[i], name=granite[i][0];
    const version=++pending[side];
    [...selectors[other].options].forEach(option=>option.disabled=Number(option.value)===i);
    const btn=buttons[side];
    btn.disabled=true;
    btn.textContent=chooseText+' '+name;
    selectors[side].previousElementSibling.style.backgroundImage='url("'+img.src+'")';
    move();
    img.loading='eager';
    canvases[side].style.visibility='hidden';
    try {
      if(img.decode)await img.decode();
      else if(!img.complete)await new Promise((ok,no)=>{
        img.addEventListener('load',ok,{once:true});
        img.addEventListener('error',no,{once:true});
      });
      if(!dialog.open||version!==pending[side])return;
      if(!img.naturalWidth)throw Error('missing sample');
      draw(canvases[side],i);
      canvases[side].style.visibility='';
      btn.disabled=false;
      if(buttons.every(button=>!button.disabled))note.textContent=words('Natural granite varies in color and grain.','El tono y la veta del granito natural pueden variar.');
    } catch {
      if(version===pending[side])note.textContent=words('This sample is unavailable. Choose another color.','Esta muestra no está disponible. Elija otro color.');
    }
  }
  selectors.forEach((selector,side)=>{
    selector.onchange=()=>paint(side);
    buttons[side].onclick=()=>{
      lastOther=chosen(1-side);
      const pick=chosen(side);
      dialog.close();
      choose(pick);
    };
  });
  trigger.onclick=()=>{
    const id=current();
    selectors[0].value=String(id);
    selectors[1].value=String(id===lastOther ? (id===0 ? 2 : 0) : lastOther);
    note.textContent='';
    range.value='50';
    dialog.showModal();
    paint(0);paint(1);
  };
  q('.dismiss').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{
    canvases.forEach((c,i)=>{pending[i]++;c.getContext('2d').clearRect(0,0,c.width,c.height);});
  });
  return ()=>dialog.remove();
};
