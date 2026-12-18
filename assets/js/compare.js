(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const media='media/', motion=matchMedia('(prefers-reduced-motion: reduce)');
const arrow='<i class="arrow" aria-hidden="true"></i>';
const jump='<span class="down" aria-hidden="true">↓</span>';
const cars=[
 {make:'Ram 1500',title:'TRX SRT',short:'Ram',id:'srt-trx-62',file:'trx-srt.html',record:duelSounds.scenes.pull.keys[0],year:2027},
 {make:'Ford F-150',title:'Raptor R',short:'Ford',id:'raptor-r-52',file:'raptor-r.html',record:duelSounds.scenes.pull.keys[1],year:2024}
];
for(const c of cars){
 c.row=benchmark.rows.find(x=>x.id===c.id);
 c.kg=Math.round(c.row.lb*.45359237);
 c.offer=benchmark.market[c.id].find(x=>x.status==='Под заказ');
}
const rub=n=>Math.round(n).toLocaleString('ru-RU')+' ₽';
const usd=n=>n.toLocaleString('ru-RU')+' $';
const mn=n=>(n/1e6).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2});
const range=c=>mn(c.offer.low)+'–'+mn(c.offer.high)+' млн ₽';
const link=(path,txt,cl='action')=>`<a class="${cl}" href="${path}">${txt} ${arrow}</a>`;
let comparisonContext='';
const priceURL=c=>'calculator.html?engine='+c.id+'&mode='+mode+'&'+comparisonContext;
const mainPictures=['trx/charge.webp','raptor/turn.webp'];
const sides=(fn)=>cars.map(fn).join('');
const configs={
 motor:{
  name:'Двигатель',photos:['trx/hemi.jpg','raptor/motor.webp'],
  names:['Механический нагнетатель HEMI V8','Под капотом Ford F-150 Raptor R'],
  marker:[[60.8,47.5],[40.5,39.5]],values:['777','720'],units:['hp','hp'],
  captions:['6,2 л · HEMI V8','5,2 л · V8'],
  insight:'У Ram на литр больше рабочего объёма и на 57 hp больше мощности. На разгоне в салоне TRX слышен свист нагнетателя.',
  compare:'Сравнить моторы',rows:[
   ['Рабочий объём','6,2 л','5,2 л'],['Мощность', '777 hp','720 hp'],['Крутящий момент','680 lb-ft','640 lb-ft'],['Цилиндры','V8','V8'],['Наддув','Компрессор','Компрессор'],['Ступени автомата','8','10']
  ]
 },
 chassis:{
  name:'Шасси',photos:['trx/bilstein.jpg','raptor/fox.webp'],
  names:['Амортизатор Bilstein на TRX','Амортизатор FOX за колесом Ford'],
  marker:[[54.4,67.6],[57.3,63.3]],values:['35','37'],units:['″','″'],captions:['Bilstein Black Hawk e²','FOX Dual Live Valve'],
  insight:'Номинальный диаметр шин у Raptor R на два дюйма больше. Это около 51 мм. По радиусу разница вдвое меньше, а просвет ещё зависит от мостов и защиты.',
  compare:'Рассмотреть подвеску',rows:[
   ['Диаметр шин','35″','37″'],['Амортизаторы','Bilstein','FOX'],['Серия','Black Hawk e²','Dual Live Valve'],['Привод','Полный','Полный']
  ]
 },
 cabin:{
  name:'Салон',photos:['trx/road.webp','raptor/wheel.webp'],
  names:['Руль и центральная консоль TRX SRT','Вид с заднего ряда на переднюю панель Raptor R'],
  marker:[[42.3,47.6],[55,32.8]],values:['14,5″','Work Surface'],units:['',''],captions:['Вертикальный экран','Откидной стол'],
  insight:'У Ram под правой рукой привычный рычаг автомата. У Ford его можно опустить в консоль. С опцией Work Surface над ней раскладывается стол.',
  compare:'Заглянуть в салоны',rows:[
   ['Коробка','Автомат','Автомат'],['Селектор','На тоннеле','Складной рычаг'],['Экран на фото','Вертикальный','Горизонтальный']
  ]
 }
};
const parts=Object.keys(configs);
const groups={
 main:{name:'Главное',photos:mainPictures,names:['Красный TRX SRT в пыли','Raptor R на песке'],rows:[
  ['Мощность', '777 hp','720 hp'],['Крутящий момент','680 lb-ft','640 lb-ft'],['Объём V8','6,2 л','5,2 л'],['Ступени автомата','8','10'],['Привод','Полный','Полный'],['Диаметр шин','35″','37″'],['Полная масса',...cars.map(c=>c.kg.toLocaleString('ru-RU')+' кг')]
 ],insight:'Оба пикапа оснащены компрессорным V8. Мощность указана в американских hp. Полная масса включает людей и груз.'},
 ...configs,
 price:{name:'Ввоз',photos:['trx/dusk.jpg','raptor/flight.webp'],names:['TRX SRT Bloodshot в сумерках','Raptor R в прыжке'],
  insight:'В примере считаем новую машину, условную перевозку за 5 600 $ и оформление в России по коду 8704. Расходы до выдачи учтены не полностью. Сравниваем по два московских объявления на каждую модель. Комплектации и условия различаются.'}
};
const modes=[['self','Личный ввоз'],['general','Общий порядок']];
let topic='main',currentPart='motor',scenario='city',mode='self',onlyDiff=false;
const presets={'trx/charge.webp':'width="2048" height="1366"','raptor/turn.webp':'width="1920" height="1258"'};
const photo=(src,alt,focal='50% 50%')=>`<img ${presets[src]||''} src="${media+src}" alt="${alt}" draggable="false" style="object-position:${focal}">`;
const brand=(i,year=2027)=>`<span class="tag">${cars[i].make} <i></i> ${year}</span>`;
const ear=i=>`<button type="button" class="ear" data-listen="${i}" aria-pressed="false" aria-label="Слушать V8 · разгон ${cars[i].title}, запись ${cars[i].year} года"><span class="ears" aria-hidden="true"><svg width="24" height="20" viewBox="0 0 24 20" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M2 8v4 M7 5v10 M12 1v18 M17 6v8 M22 8v4"/></svg><span></span></span><span class="earText">Слушать V8</span></button>`;
const op=$('#opening'),status=$('#status');
function estimates(){
 return cars.map(c=>importRules.calculate(c.row,importRules.params(c.row,mode)));
}
function priceRows(){
 const totals=estimates();
 const row=(title,key)=>[title,...totals.map(t=>rub(t[key]))];
 return [
  ['Основа цены США','Старт заказов','Лист опций 803A'],['Модельный год',...cars.map(c=>String(c.row.my))],['Цена в США',...cars.map(c=>usd(c.row.usd))],
  row('Покупка','purchase'),row('Перевозка','shipping'),row('Пошлина','duty'),row('НДС','vat'),row('Сбор за оформление','clearance'),row('Утильсбор','util'),
  row('Частичная смета','total'),['Объявления под заказ в Москве',...cars.map(range)]
 ];
}
function face(){
 const g=groups[topic];
 op.innerHTML=`<div class="pair" data-pair="${topic}">${sides((c,i)=>`<article class="duelist side${i}">
   <div class="frame">${photo(g.photos[i],g.names[i])}</div>
   <div class="carTitle">${brand(i,topic==='price'?c.row.my:2027)}<a href="${c.file}" aria-label="Читать обзор ${c.title}">${c.title}${arrow}</a></div>
   ${ear(i)}
   <div class="marks">${parts.map(key=>`<button type="button" data-pin="${key}" data-detail="${key}" aria-label="${configs[key].name} · ${c.title}. Сравнить крупным планом" aria-haspopup="dialog"><i aria-hidden="true"></i><span>${key==='chassis'?'Подвеска':configs[key].name}</span></button>`).join('')}</div>
   <div class="detailFrame"></div>
   </article>`)}
   <div class="seam" aria-hidden="true"><span>VS</span></div>
   <button type="button" class="backPair" data-topic="main" hidden>← К машинам</button></div>`;
}
function renderTopics(){
 $('#topics').innerHTML=Object.entries(groups).map(([key,c])=>`<button type="button" data-topic="${key}" aria-pressed="${key===topic}">${c.name}</button>`).join('');
}
function formatCell(txt){
 const match=txt.match(/^([\d  .,]+)\s(hp|lb-ft|кг|л|₽|\$|ступеней|ступени)$/);
 if(match)return `<span>${match[1]}</span> <small>${match[2]}</small>`;
 return txt;
}
function sheet(){
 all('#topics [data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)));
 const g=groups[topic],money=topic==='price',rows=money?priceRows():g.rows;
 const lines=rows.filter(r=>!onlyDiff||r[1]!==r[2]);
 $('#different').setAttribute('aria-checked',String(onlyDiff));
 
 const title=c=>c.title+' · '+(money?c.row.my:2027);
 $('#matrix').innerHTML=`${money?`<div class="settings"><div class="switcher" role="group" aria-label="Условия ввоза">${modes.map(([key,name])=>`<button data-mode="${key}" aria-pressed="${mode===key}">${name}</button>`).join('')}</div><span>Расчёт на ${calculationDate} · без расходов до выдачи</span></div>`:''}
  <table class="measure"><caption class="sr">${g.name} · сравнение версий</caption>
  <thead><tr><th scope="col"><span class="sr">Показатель</span></th>${sides(c=>`<th scope="col">${title(c)}</th>`)}</tr></thead>
  <tbody>${lines.map(([label,a,b])=>{
    const long=Math.max(a.length,b.length)>9;
    return `<tr class="${long?'long':''} ${label==='Частичная смета'?'sum':''}"><th scope="row">${label}</th><td>${formatCell(a)}</td><td>${formatCell(b)}</td></tr>`;
   }).join('')}</tbody></table>${money?'<small class="supplier-note">'+supplierNotice+'</small>':''}`;
 $('#notes').innerHTML=`<div class="explain"><p>${g.insight}</p>${money?`<p>Цены в Москве на ${marketDate}. Курс на ${calculationDate} — ${benchmark.rates.USD.toLocaleString('ru-RU',{minimumFractionDigits:4,maximumFractionDigits:4})} ₽ за доллар. Проверяй условия поставки и документы до покупки.</p>`:''}</div>
 ${money?`<div class="twolinks">${sides(c=>link(priceURL(c),'Рассчитать '+c.title))}</div>`:parts.includes(topic)?`<button class="action" type="button" data-detail="${topic}">${g.compare} <span class="plus">+</span></button>`:'<button type="button" data-table="price" class="action more">Сравнить расходы на ввоз '+jump+'</button>'}`;
 $('#further').innerHTML=sides(c=>`<div class="furtherItem">${link(c.file,c.title,'action review')}${link(priceURL(c),'Рассчитать ввоз<span class="sr"> '+c.title+'</span>')}</div>`);
}

// All points are offsets in the original frame. Account for the actual crop,
// natural proportions, focal point and CSS scale of each individual photo.
function locate(){
 if(!featured)return;
 all('.duelist').forEach((seat,i)=>{
   const img=seat.querySelector('.frame img');
   if(!img.naturalWidth)return;
   const image=img.getBoundingClientRect(),box=seat.getBoundingClientRect();
   const [fx,fy]=getComputedStyle(img).objectPosition.split(' ').map(t=>parseFloat(t)/100);
   const scale=Math.max(image.width/img.naturalWidth,image.height/img.naturalHeight);
   const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
   for(const pin of seat.querySelectorAll('[data-pin]')){
     const [x,y]=configs[pin.dataset.pin].marker[i];
     pin.style.left=(image.left-box.left+(image.width-w)*fx+w*x/100)+'px';
     pin.style.top=(image.top-box.top+(image.height-h)*fy+h*y/100)+'px';
   }
   seat.querySelector('.marks').classList.add('located');
 });
}
function trackPictures(){
 const observer=new ResizeObserver(locate);
 for(const img of all('.frame img')){
   observer.observe(img);
   img.addEventListener('load',locate);
   img.addEventListener('transitionend',locate);
 }
 addEventListener('resize',locate,{passive:true});
 locate();
}
let request=0;
async function changeScene(){
 const key=topic,pair=$('.pair'),turn=++request;
 const g=groups[key],home=key==='main';
 if(pair.dataset.pair===key)return;
 const images=home?[]:await Promise.all(g.photos.map(async(src,i)=>{
   const pic=new Image();
   pic.alt=g.names[i];pic.draggable=false;pic.src=media+src;
   try{await pic.decode();return pic}catch{return null}
 }));
 if(request!==turn)return;
 if(images.some(img=>!img)){
   status.textContent='Не удалось загрузить крупный план. Характеристики доступны в таблице.';
   return;
 }
 pair.dataset.pair=key;
 $('.backPair').hidden=home;
 all('.duelist').forEach((seat,i)=>{
   seat.querySelector('.marks').inert=!home;
   seat.querySelector('.tag').outerHTML=brand(i,key==='price'?cars[i].row.my:2027);
   const layer=seat.querySelector('.detailFrame');
   const prev=layer.lastElementChild;
   if(!home){
     const pic=images[i];
     layer.append(pic);
     pic.getBoundingClientRect();
     pic.classList.add('shown');
   }
   if(prev){
     prev.classList.remove('shown');
     setTimeout(()=>prev.remove(),motion.matches?0:480);
   }
 });
}
const cases={
 city:{topic:'cabin',label:'Город',title:'На каждый день',pick:1,
  why:'В шесть утра Ford заведётся тихо, если с вечера задашь часы тишины в Quiet Start. За городом вернёшь бас V8.',
  action:'Слушать Quiet',listen:'quiet'},
 trail:{topic:'chassis',label:'Грунт',title:'В колее',pick:1,
  why:'Шины Ford на два дюйма больше, чем у Ram. Это около 25 мм по радиусу. Просвет под защитой проверь отдельно.',
  action:'Подвеска',detail:'chassis'},
 v8:{topic:'motor',label:'Ради V8',title:'Ради разгона',pick:0,
  why:'У Ram на 57 hp больше. А я бы взял его за звук. На разгоне сквозь низкий бас HEMI прорывается свист компрессора.',
  action:'Слушать TRX',listen:'0'},
 cost:{topic:'price',label:'Покупка',title:'По нашей смете',pick:0,
  why:'У Ram 2027 смета ниже на {gap} млн ₽. Самое дешёвое предложение под заказ у Ford 2026. Диапазоны цен пересекаются.',
  action:'К сметам',table:'price'}
};
const playIcon='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 4L20 12L7 20Z" fill="currentColor"/></svg>';
function selectScenario(key){
 scenario=key;
 const item=cases[key];
 let reason=item.why;
 if(key==='cost'){
   const [ram,ford]=estimates();
   reason=reason.replace('{gap}',mn(ford.total-ram.total));
 }
 all('[data-case]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.case===key)));
 const attrs=item.table?'data-table="'+item.table+'"':item.detail?'data-detail="'+item.detail+'" aria-haspopup="dialog"':'data-listen="'+item.listen+'" aria-pressed="false"';
 const icon=item.listen?playIcon:item.detail?'+':'↓';
 $('#recommendation').innerHTML=`<div class="ruling"><h2>${item.title} — <em>${cars[item.pick].title}</em></h2>
 <p>${reason}</p>${item.topic==='price'?'<small class="supplier-note">'+supplierNotice+'</small>':''}</div>
 <button type="button" class="contextAction" ${attrs}><i aria-hidden="true">${icon}</i><span class="earText">${item.action}</span></button>`;
}
const dialog=$('#detail');
const notes={
 motor:['У HEMI рабочий объём 6,2 л и восемь передач. На пике мотор выдаёт 680 lb-ft.','У Ford компрессорный V8 объёмом 5,2 л и десять передач. Пиковый момент — 640 lb-ft.'],
 chassis:['У Ram адаптивные амортизаторы Bilstein Black Hawk e². Ход задней оси — 356 мм.','У Raptor R стоят 37-дюймовые шины. Два клапана FOX раздельно регулируют сжатие и отбой.'],
 cabin:['По бокам вертикального экрана остались физические клавиши. Рычаг автомата на центральном тоннеле.','Убери рычаг в консоль, и над ней можно разложить стол. Для этого нужна опция Work Surface.']
};
const clips={
  chassis:{side:0,file:'trx/bilstein.mp4',title:'Подвеска в работе',source:'TRX SRT · 2027'},
  cabin:{side:1,file:'raptor/shifter.mp4',title:'Как раскладывается стол',source:'Пример на F-150 Limited · 2021'}
};
function clipControls(key,i){
 const c=clips[key];
 if(!c||i!==c.side)return '';
 return `<div class="clipBar">
   <button type="button" data-clip="${key}">${playIcon}<span>${c.title}</span></button>
   <button type="button" data-photo hidden>К фото</button>
 </div>`;
}
function hideClip(){
 const v=dialog.querySelector('video');
 if(!v)return;
 v.pause();v.removeAttribute('src');v.load();v.remove();
 dialog.querySelector('.clipSource')?.remove();
 const b=dialog.querySelector('[data-clip]');
 if(!b)return;
 b.querySelector('span').textContent=clips[b.dataset.clip].title;
 b.setAttribute('aria-pressed','false');
 dialog.querySelector('[data-photo]').hidden=true;
}
async function playClip(b){
 const clip=clips[b.dataset.clip],frame=b.closest('.crop');
 let v=frame.querySelector('video');
 if(!v){
   v=document.createElement('video');
   v.muted=true;v.playsInline=true;
   v.setAttribute('aria-label',clip.title+'. '+clip.source);
   v.src=media+clip.file;
   const caption=document.createElement('span');
   caption.className='clipSource';caption.textContent=clip.source;
   frame.append(v,caption);
   frame.querySelector('[data-photo]').hidden=false;
   const sync=()=>{
    if(!v.isConnected)return;
    b.setAttribute('aria-pressed',String(!v.paused));
    b.querySelector('span').textContent=v.ended?'Повторить':v.paused?'Продолжить':'Пауза';
   };
   for(const event of ['playing','pause','ended'])v.addEventListener(event,sync);
 }
 if(!v.paused){v.pause();return}
 if(v.ended)v.currentTime=0;
 try{await v.play()}catch{
   if(!v.isConnected)return;
   hideClip();b.querySelector('span').textContent='Загрузить ещё раз';
 }
}
dialog.addEventListener('close',hideClip);
function describe(k){
 stopSound();hideClip();
 currentPart=k;
 const g=configs[k];
 all('[data-part]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.part===k)));
 $('#detailBody').innerHTML=sides((c,i)=>`<article class="closeup">
   <div class="crop">${photo(g.photos[i],g.names[i])}${clipControls(k,i)}</div>
   <h3>${c.title} <span>${g.values[i]}${g.units[i]==='hp'?' ':''}${g.units[i]}</span></h3>
   <p>${notes[k][i]}</p>
  </article>`);
 $('#detailNote').textContent='На фото Ram 2027 и Ford '+(k==='chassis'?'2026':'2024')+' года';
 $('.dialogFoot button').dataset.table=k;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function initViews(){
 $('#scenarios').innerHTML=Object.entries(cases).map(([id,t])=>`<button type="button" data-case="${id}" aria-controls="recommendation">${t.label}</button>`).join('');
 $('#detailTabs').innerHTML=parts.map(k=>`<button type="button" data-part="${k}" aria-controls="detailBody">${k==='chassis'?'Подвеска':configs[k].name}</button>`).join('');
 face();trackPictures();renderTopics();sheet();selectScenario(scenario);
}

const audio=$('#audio');
let playing=null,attempt=0;
function stopSound(){
 ++attempt;
 audio.pause();
 if(!playing)return;
 const {button,label,aria}=playing;
 button.setAttribute('aria-pressed','false');
 if(aria)button.setAttribute('aria-label',aria);else button.removeAttribute('aria-label');
 button.querySelector('.earText').textContent=label;
 button.style.removeProperty('--progress');
 playing=null;
}
async function play(button){
 const again=playing?.button===button;
 stopSound();if(again)return;
 const quiet=button.dataset.listen==='quiet',car=cars[quiet?1:+button.dataset.listen];
 const label=button.querySelector('.earText'),id=attempt;
 playing={button,label:label.textContent,aria:button.getAttribute('aria-label')};
 audio.src=media+(quiet?'raptor/quiet.m4a':'duel/'+car.record+'.m4a');
 button.setAttribute('aria-pressed','true');
 label.textContent=quiet?'Quiet · 2023':'Разгон · '+car.year;
 button.setAttribute('aria-label',label.textContent+'. Остановить запись '+car.title);
 try{
   await audio.play();
   if(attempt===id)status.textContent=quiet?'Raptor R, режим Quiet, запись 2023 года.':car.title+'. Разгон из салона, запись '+car.year+' года.';
 }catch{
   if(attempt!==id)return;
   stopSound();label.textContent='Повторить';
   status.textContent='Не удалось загрузить звук. Попробуй ещё раз.';
 }
}
audio.addEventListener('timeupdate',()=>{
 if(playing&&audio.duration>0)playing.button.style.setProperty('--progress',100*audio.currentTime/audio.duration+'%');
});
audio.addEventListener('ended',stopSound);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSound();dialog.querySelector('video')?.pause()}});
addEventListener('pagehide',()=>{stopSound();hideClip()});
function activate(key){
 if(key===topic)return;
 topic=key;
 if(parts.includes(key))currentPart=key;
 const related=Object.keys(cases).find(k=>cases[k].topic===key);
 if(related&&related!==scenario){
   if(playing?.button.closest('#choice'))stopSound();
   selectScenario(related);
 }
 sheet();changeScene();
 status.textContent=groups[key].name+'. '+groups[key].insight;
}
function jumpTo(id){
 const target=$('#'+id);
 target.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
 const focus=id==='spec'?$('#topics [aria-pressed=true]'):id==='choice'?$('#scenarios [aria-pressed=true]'):target;
 focus.focus({preventScroll:true});
}
function goTable(key){
 if(dialog.open)dialog.close();
 stopSound();activate(key);jumpTo('spec');
}
function syncNav(){
 if(!featured)return;
 const limit=$('.head').offsetHeight+Math.min(95,innerHeight*.14);
 const active=$('#spec').getBoundingClientRect().top<=limit?'spec':$('#choice').getBoundingClientRect().top<=limit?'choice':'content';
 for(const el of all('[data-nav]')){
  if(el.dataset.nav===active)el.setAttribute('aria-current','location');
  else el.removeAttribute('aria-current');
 }
}
document.addEventListener('click',event=>{
 const button=event.target.closest('button,a');
 if(!button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const d=button.dataset;
 if(d.clip)return playClip(button);
 if(d.photo!=null){hideClip();dialog.querySelector('[data-clip]').focus({preventScroll:true});return}
 if(d.listen!=null)return play(button);
 if(d.case){
  if(scenario!==d.case){stopSound();selectScenario(d.case);if(topic!=='main')activate(cases[d.case].topic)}
  return;
 }
 if(d.detail||d.part)return describe(d.part||(d.detail==='current'?currentPart:d.detail));
 if(d.table)return goTable(d.table);
 if(d.topic){
   const back=button.classList.contains('backPair');
   activate(d.topic);
   if(back)$('.ear').focus({preventScroll:true});
   return;
 }
 if(d.mode){
   if(mode===d.mode)return;
   mode=d.mode;sheet();if(scenario==='cost')selectScenario('cost');$('[data-mode="'+mode+'"]').focus({preventScroll:true});
   status.textContent='Расходы пересчитаны. '+button.textContent;return;
 }
 if(button.id==='different'){
   onlyDiff=!onlyDiff;sheet();status.textContent=onlyDiff?'Совпадения скрыты':'Показаны все данные';return;
 }
 if(button.id==='close'){dialog.close();return}
 if(d.nav||button.id==='top'){
   event.preventDefault();stopSound();
   if(featured&&(d.nav==='content'||button.id==='top'))activate('main');
   jumpTo(d.nav||'content');
 }
});
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){stopSound();return}
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const group=e.target.closest('[role=group]')||(dialog.open?$('#detailTabs'):null);
 if(!featured||chooser.open||!group||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 const buttons=Array.from(group.querySelectorAll('button'));
 const ix=buttons.indexOf(e.target.closest('button[aria-pressed]')||group.querySelector('[aria-pressed=true]'));
 if(ix<0)return;
 e.preventDefault();
 const next=e.key==='Home'?buttons[0]:e.key==='End'?buttons.at(-1):buttons[(ix+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length];
 next.focus({preventScroll:true});next.click();
});
let pending=false;
function afterMove(){
 if(pending)return;
 pending=true;
 requestAnimationFrame(()=>{
   pending=false;syncNav();
   if(playing){
     const rect=playing.button.closest('.pair,.choice').getBoundingClientRect();
     if(rect.bottom<=$('.head').offsetHeight||rect.top>=innerHeight)stopSound();
   }
 });
}
addEventListener('scroll',afterMove,{passive:true});
addEventListener('resize',afterMove,{passive:true});
// Один и тот же выбор пары доступен и в развороте, и в справочнике.
const chooser=$('#pairDialog'),picker=$('#picker');
let featured=false,initialized=false;
$('#swap').addEventListener('click',()=>{
 stopSound();
 chooser.showModal();
 chooser.scrollTop=0;
});
$('#cancelPair').addEventListener('click',()=>chooser.close());
chooser.addEventListener('click',e=>{
 if(e.target!==chooser)return;
 const r=chooser.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)chooser.close();
});
$('#compare-root').addEventListener('compare:change',({detail})=>{
 const changed=featured!==detail.featured;
 featured=detail.featured;
 comparisonContext=detail.context;
 $('#comparisonTitle').textContent=detail.title;
 document.title=detail.title+' · Полтонны';
 if(!changed&&!detail.first){
   if(featured)sheet();
   return;
 }
 stopSound();
 if(dialog.open)dialog.close();
 for(const id of ['showdown','duelNav','swap','sources'])$('#'+id).hidden=!featured;
 for(const id of ['standard','modelNav','toPicker'])$('#'+id).hidden=featured;
 $('#reference').open=!featured||(detail.first&&location.hash==='#reference');
 $('#reference > summary').hidden=!featured;
 $('#pickerTitle').textContent=featured?'Сменить пару':'Лоб в лоб';
 if(featured){
   chooser.append(picker);
   if(!initialized){
     if(detail.priceTab){
       mode=detail.priceTab;
       scenario='cost';
     }
     initViews();
     if(detail.priceTab)activate('price');
     trackPins();
     initialized=true;
   }else{
     if(topic==='main')sheet();
     else activate('main');
     locate();
   }
   syncNav();
 }else if(picker.parentElement===chooser){
   $('#standard').append(picker);
 }
 if(!detail.first){
   window.scrollTo({top:0,behavior:'instant'});
   $('#content').focus({preventScroll:true});
 }
});
function trackPins(){
 for(const pin of all('[data-pin]')){
  const on=()=>{$('.pair').dataset.match=pin.dataset.pin};
  const off=()=>{delete $('.pair').dataset.match};
  pin.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')on()});
  pin.addEventListener('pointerleave',off);
  pin.addEventListener('focus',on);
  pin.addEventListener('blur',off);
 }
}
})();
