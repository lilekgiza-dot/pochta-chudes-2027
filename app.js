'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
document.addEventListener('keydown',e=>{if(['Tab','Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))document.documentElement.classList.add('keyboard-navigation')});
document.addEventListener('pointerdown',()=>document.documentElement.classList.remove('keyboard-navigation'));
const state={step:0,name:'',gender:'female',birth:'',birthText:'',dream:null,ornament:null,result:null};
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),5000)}
$('#music').addEventListener('click',()=>{const on=!cardSound.enabled;setMusic(on);cardSound.setEnabled(on).then(()=>setMusic(cardSound.enabled)).catch(()=>{setMusic(cardSound.enabled);toast('Музыка недоступна. Проверь, что папка assets находится рядом с сайтом.');})});
function setMusic(on){$('#music').setAttribute('aria-pressed',String(on));$('#music').classList.toggle('sound-muted',cardSound.muted);$('#music-label').textContent=on?'Выключить музыку':'Включить музыку'}
cardSound.onError=()=>{setMusic(false);toast('Музыка недоступна. Проверь, что папка assets находится рядом с сайтом.');};
$('#open-envelope').addEventListener('click',()=>{const button=$('#open-envelope');if(button.disabled)return;cardSound.playEffect('envelope');button.disabled=true;button.classList.add('opening');setTimeout(()=>{state.step=1;render()},matchMedia('(prefers-reduced-motion: reduce)').matches?50:1150)});
$('#back').addEventListener('click',()=>{if(state.step===1){state.step=0;render()}else{state.step--;render()}});
function render(){const intro=state.step===0;cardSound.setReading(state.step===4);document.body.classList.toggle('intro-view',intro);document.body.classList.toggle('letter-view',state.step===4);$('#journey').classList.toggle('letter-step',state.step===4);$('#intro').hidden=!intro;$('#scene-note').hidden=!intro;$('#journey').hidden=intro;$('#journey').classList.toggle('tree-step',state.step===3);if(intro){$('#open-envelope').classList.remove('opening');$('#open-envelope').disabled=false;$('#open-envelope').focus();return}$('#step-count').textContent=`0${state.step} / 04`;$$('.progress i').forEach((e,i)=>e.classList.toggle('active',i<state.step));const box=$('#step-content');
if(state.step===1){box.innerHTML=`<span class="step-eyebrow">Давай познакомимся</span><h2 tabindex="-1">Кому адресовано чудо?</h2><p class="subcopy">Всего несколько деталей, чтобы письмо стало твоим.</p><form id="details"><div class="fields"><div class="name-details"><label class="field">Твоё имя<input id="name" name="name" autocomplete="given-name" placeholder="Как к тебе обращаться?" maxlength="50" required value="${escapeHTML(state.name)}"></label><fieldset class="gender-choice"><legend>Как начать твоё письмо?</legend><div class="gender-options"><label><input type="radio" name="gender" value="male" ${state.gender==='male'?'checked':''} required><span>💌 Дорогой мой…</span></label><label><input type="radio" name="gender" value="female" ${state.gender==='female'?'checked':''} required><span>💌 Дорогая моя…</span></label></div></fieldset></div><label class="field">Дата рождения<input id="birth" name="birthday" type="text" inputmode="numeric" autocomplete="off" placeholder="ДД.ММ.ГГГГ" maxlength="10" aria-describedby="error" required value="${escapeHTML(state.birthText||birthDisplay(state.birth))}"></label></div><p class="error" id="error" role="alert"></p><button class="primary" type="submit">Продолжить <span class="arrow">→</span></button></form><p class="privacy">♧ Только между нами. Данные остаются в этой вкладке и исчезнут после её закрытия.</p>`;setupBirthInput($('#birth'));$('#details').addEventListener('input',()=>{state.name=$('#name').value;state.birthText=$('#birth').value;state.birth=birthISO(state.birthText);state.gender=$('#details input[name="gender"]:checked').value});$('#details').addEventListener('submit',e=>{e.preventDefault();state.name=normalizeName($('#name').value);$('#name').value=state.name;state.birthText=$('#birth').value;state.birth=birthISO(state.birthText);state.gender=$('#details input[name="gender"]:checked').value;if(!state.name){$('#error').textContent='Напиши, как к тебе обращаться.';return}if(!validBirth(state.birth)){$('#birth').setAttribute('aria-invalid','true');$('#error').textContent='Введи настоящую дату рождения в формате ДД.ММ.ГГГГ — не позднее сегодняшнего дня.';return}state.step=2;render()})}
if(state.step===2){box.innerHTML=`<span class="step-eyebrow">Прислушайся к себе</span><h2 tabindex="-1">О чём мечтает твоё сердце?</h2><p class="subcopy">Выбери то, чему хочется дать больше места в новом году.</p><div class="choices" role="group" aria-label="Твоя мечта">${Dreams.map(d=>`<button class="choice ${state.dream===d.id?'selected':''}" data-dream="${d.id}" aria-pressed="${state.dream===d.id}"><span class="choice-icon" aria-hidden="true">${d.icon}</span>${d.title}</button>`).join('')}</div><button id="next" class="primary" ${state.dream?'':'disabled'}>К ёлке желаний <span class="arrow">→</span></button>`;$$('[data-dream]').forEach(b=>b.addEventListener('click',()=>{state.dream=b.dataset.dream;$$('[data-dream]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});$('#next').disabled=false}));$('#next').onclick=()=>{state.step=3;render()}}
if(state.step===3){const pos=[[50,29],[32,44],[66,48],[24,65],[50,71],[76,78]];box.innerHTML=`<span class="step-eyebrow">На ветвях прячутся подсказки</span><h2 tabindex="-1">Выбери свою игрушку</h2><p class="subcopy">Не ищи правильную. Просто ту, к которой тянется рука.</p><div class="tree-layout"><div><div class="tree" role="group" aria-label="Игрушки на ёлке"><img class="tree-art" src="assets/tree-winter.jpg" alt="Пышная заснеженная ёлка с золотой звездой и тёплыми огоньками в ночном зимнем лесу" draggable="false"><div class="tree-lights" aria-hidden="true">${[[50,11],[43,25],[57,30],[33,38],[60,40],[45,47],[28,53],[64,57],[39,61],[75,68],[30,75],[56,80],[19,83],[67,87]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--delay:${i*.37}s"></i>`).join('')}</div>${Ornaments.map((o,i)=>`<button class="ornament ornament-${o.id} ${state.ornament===o.id?'selected':''}" data-ornament="${o.id}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" aria-label="${o.name}" aria-pressed="${state.ornament===o.id}"><span class="glass-ball">${ornamentIcon(o.id)}</span></button>`).join('')}</div><p class="tree-caption">Шесть маленьких символов. Один — твой.</p></div><div class="ornament-info"><span class="step-eyebrow">Твой маленький знак</span><h3 id="ornament-title">Что откликается тебе?</h3><p id="ornament-hint">Коснись любой игрушки на ёлке.</p><button id="reveal" class="primary" ${state.ornament?'':'disabled'}>Получить письмо <span class="arrow">→</span></button></div></div>`;const update=()=>{const o=Ornaments.find(x=>x.id===state.ornament);if(o){$('#ornament-title').textContent=o.name;$('#ornament-hint').textContent=o.hint;$('#reveal').disabled=false}};update();$$('[data-ornament]').forEach(b=>b.onclick=()=>{state.ornament=b.dataset.ornament;cardSound.playEffect('ornament');$$('[data-ornament]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});update()});$('#reveal').onclick=()=>{cardSound.playEffect('letter');state.result=makeLetter(state.name,state.birth,state.dream,state.ornament,state.gender);state.step=4;render()}}
if(state.step===4){const r=state.result;box.innerHTML=`<article class="letter">${LetterPaper.decoration()}<div class="letter-head"><span>ПОЧТА ЧУДЕС · ЛИЧНОЕ</span><span>31 ДЕКАБРЯ 2027</span></div><h2 tabindex="-1">${escapeHTML(r.salutation)}</h2>${r.paragraphs.map(p=>`<p>${escapeHTML(p)}</p>`).join('')}<p class="signature">${escapeHTML(r.signature)}</p><div class="result-grid"><div class="result-box"><small>Число твоего года</small><strong>${r.number} · ${r.forecast.title}</strong></div><div class="result-box"><small>Талисман</small><strong>${r.ornament.talisman}</strong></div><div class="result-box"><small>Слово года</small><strong>${r.ornament.word}</strong></div></div></article><div class="actions"><button id="save" class="primary">↓ Сохранить открытку</button><button id="share" class="secondary">↗ Поделиться</button></div><p class="privacy">PNG с полным письмом. Дата рождения в открытку не попадёт.</p><button id="restart" class="text-button restart">↻ Создать ещё одно письмо</button>`;$('#save').onclick=()=>exportCard(false);$('#share').onclick=()=>exportCard(true);$('#restart').onclick=()=>{state.step=1;state.dream=null;state.ornament=null;state.result=null;render()}}
box.querySelector('h2').focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'})}

function ornamentIcon(id){
 const paths={
 star:'<path d="m16 3 3.7 8.2 8.8 1-6.6 6 1.8 8.8-7.7-4.5-7.7 4.5 1.8-8.8-6.6-6 8.8-1Z"/>',
 heart:'<path d="M16 26S4 19 4 11a6.5 6.5 0 0 1 12-3 6.5 6.5 0 0 1 12 3c0 8-12 15-12 15Z"/>',
 moon:'<path d="M23.5 23.5A12 12 0 0 1 11 4a11.5 11.5 0 0 0 15 15.5 12 12 0 0 1-2.5 4Z"/><path d="M23 5v5m-2.5-2.5h5"/>',
 key:'<circle cx="12" cy="10" r="6"/><path d="m12 16 0 12m0-6h6v4m-6-8h4"/>',
 snow:'<path d="M16 3v26M4.7 9.5l22.6 13M4.7 22.5l22.6-13M12 6l4 4 4-4M12 26l4-4 4 4M5.3 14l5.5-1.5L9.3 7M22.7 25l-1.5-5.5 5.5-1.5M5.3 18l5.5 1.5L9.3 25M22.7 7l-1.5 5.5 5.5 1.5"/>',
 bell:'<path d="M6 22h20c-3-3-3-5-3-10a7 7 0 0 0-14 0c0 5 0 7-3 10ZM13 26a3.5 3.5 0 0 0 6 0M16 3v2"/>'
 };
 return `<svg class="ornament-symbol" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id]||paths.star}</svg>`;
}

// Display dates as DD.MM.YYYY; preserve the existing ISO value for validation and letter selection.
function birthDisplay(value){return value?value.split('-').reverse().join('.'):''}
function birthISO(value){const match=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value);return match?`${match[3]}-${match[2]}-${match[1]}`:''}
function formatBirthDigits(value){const digits=value.replace(/\D/g,'').slice(0,8);return [digits.slice(0,2),digits.slice(2,4),digits.slice(4,8)].filter(Boolean).join('.')}
function setupBirthInput(input){
 let previous=input.value;
 input.addEventListener('input',event=>{
  const raw=input.value,position=input.selectionStart??raw.length;
  let digits=raw.replace(/\D/g,'').slice(0,8),before=raw.slice(0,position).replace(/\D/g,'').length;
  // Deleting an automatic dot also deletes the adjacent digit, so Backspace/Delete never gets stuck.
  if(previous.length===raw.length+1&&raw!==previous&&formatBirthDigits(raw)===previous){
   const backward=event.inputType==='deleteContentBackward',forward=event.inputType==='deleteContentForward';
   const index=backward?before-1:before;
   if((backward||forward)&&index>=0&&index<digits.length){digits=digits.slice(0,index)+digits.slice(index+1);if(backward)before--}
  }
  input.value=formatBirthDigits(digits);previous=input.value;
  let caret=0,count=0;
  while(caret<input.value.length&&count<before){if(/\d/.test(input.value[caret]))count++;caret++}
  input.setSelectionRange(caret,caret);
  input.removeAttribute('aria-invalid');$('#error').textContent='';
 });
}

function localDate(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function wrapText(ctx,text,maxWidth){const words=text.split(/\s+/),lines=[];let line='';for(const word of words){if(ctx.measureText((line?line+' ':'')+word).width>maxWidth&&line){lines.push(line);line=''}if(ctx.measureText(word).width>maxWidth){for(const char of word){if(ctx.measureText(line+char).width>maxWidth){lines.push(line);line=''}line+=char}}else{line+=(line?' ':'')+word}}if(line)lines.push(line);return lines}
function makeCardCanvas(r){
 const c=document.createElement('canvas'),ctx=c.getContext('2d');if(!ctx)throw new Error('Canvas недоступен');
 const width=1000,pad=125,textWidth=750;
 ctx.font='29px Georgia';const blocks=r.paragraphs.map(p=>wrapText(ctx,p,textWidth));
 ctx.font='italic 28px Georgia';const signature=wrapText(ctx,r.signature,textWidth);
 ctx.font='48px Georgia';const title=wrapText(ctx,r.salutation,textWidth);
 const bodyStart=295+title.length*60+20;
 let contentEnd=bodyStart;for(const lines of blocks)contentEnd+=lines.length*48+17;
 const signatureY=contentEnd+4,metadataY=signatureY+(signature.length-1)*42+80;
 const paperBottom=metadataY+45+100,height=paperBottom+115;
 c.width=width;c.height=height;LetterPaper.paintBackdrop(ctx,width,height);LetterPaper.paint(ctx,65,160,870,paperBottom-160);
 ctx.textAlign='center';ctx.fillStyle='#dfbf83';ctx.font='22px Georgia';ctx.fillText('✧  П О Ч Т А  Ч У Д Е С  ✧',500,75);
 ctx.fillStyle='#e5eee8';ctx.font='17px sans-serif';ctx.fillText('ТЕБЕ ПИСЬМО ИЗ БУДУЩЕГО…',500,115);
 ctx.textAlign='left';ctx.fillStyle='#8b724b';ctx.font='17px sans-serif';ctx.fillText('31 ДЕКАБРЯ 2027 ГОДА · ЛИЧНОЕ',pad,220);
 let y=295;ctx.fillStyle='#0d5b49';ctx.font='48px Georgia';for(const line of title){ctx.fillText(line,pad,y);y+=60}
 y=bodyStart;ctx.fillStyle='#354c43';ctx.font='29px Georgia';for(const lines of blocks){for(const line of lines){ctx.fillText(line,pad,y);y+=48}y+=17}
 ctx.font='italic 28px Georgia';ctx.fillStyle='#8b724b';signature.forEach((line,i)=>ctx.fillText(line,pad,signatureY+i*42));
 ctx.strokeStyle='#b69a6655';ctx.beginPath();ctx.moveTo(pad,metadataY-25);ctx.lineTo(pad+textWidth,metadataY-25);ctx.stroke();
 const columns=[['ЧИСЛО ГОДА',`${r.number} · ${r.forecast.title}`],['ТАЛИСМАН',r.ornament.talisman],['СЛОВО ГОДА',r.ornament.word]];
 columns.forEach(([label,value],i)=>{const x=pad+i*250;ctx.fillStyle='#89734e';ctx.font='15px sans-serif';ctx.fillText(label,x,metadataY);ctx.fillStyle='#225848';ctx.font='29px Georgia';ctx.fillText(value,x,metadataY+45)});
 ctx.textAlign='center';ctx.fillStyle='#d5e4e2';ctx.font='19px Georgia';ctx.fillText('Создано с любовью Лилией Гизатуллиной',500,height-50);
 return c;
}
async function exportCard(share){const button=share?$('#share'):$('#save');button.disabled=true;try{await LetterPaper.ready;const canvas=makeCardCanvas(state.result);const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Не удалось создать PNG')),'image/png'));if(share&&navigator.share&&navigator.canShare){const file=new File([blob],'Письмо-из-будущего-2027.png',{type:'image/png'});if(navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Тебе письмо из будущего…'});toast('Открытка готова для отправки.');return}catch(e){if(e.name==='AbortError')return;throw e}}}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Письмо-из-будущего-2027.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);toast(share?'Открытка сохранена. Прикрепи PNG к сообщению в любимом мессенджере.':'Открытка сохранена в PNG. Пусть тёплые слова будут рядом.')}catch(e){toast('Не удалось сохранить открытку. Попробуй открыть сайт в другом современном браузере.');console.error(e)}finally{button.disabled=false}}
// Snow stays entirely on this device. Pause work when the tab is hidden.
(()=>{const c=$('#snow'),ctx=c.getContext('2d');if(!ctx||matchMedia('(prefers-reduced-motion: reduce)').matches)return;let w,h,flakes=[],frame;function resize(){w=innerWidth;h=innerHeight;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);flakes=Array.from({length:w<600?42:90},()=>({x:Math.random()*w,y:Math.random()*h,r:.5+Math.random()*1.7,s:.2+Math.random()*.55,p:Math.random()*6}))}function draw(){ctx.clearRect(0,0,w,h);ctx.fillStyle='#eef2e7';flakes.forEach(f=>{f.y+=f.s;f.x+=Math.sin(f.p+=.005)*.16;if(f.y>h){f.y=-5;f.x=Math.random()*w}ctx.globalAlpha=.25+f.r*.2;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()});frame=requestAnimationFrame(draw)}addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(frame);else draw()});resize();draw()})();
