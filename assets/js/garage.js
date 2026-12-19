(()=>{
'use strict';
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const site='',media=site+'media/';
const cars=[
 {id:'srt-trx-62',name:'TRX SRT',make:'Ram 1500',title:'Ram 1500 TRX SRT',photo:['trx/charge.webp','trx/sand.jpg','trx/head.webp'],archive:'Серия Ram 1500 TRX SRT 2027 года.',basis:'Цена на старте заказов с доставкой до дилера в США. Опции и наценки дилера могут изменить сумму.'},
 {id:'ram-1500-57',name:'Limited Night',make:'Ram 1500',title:'Ram 1500 Limited Night Edition',photo:['season/limited.jpg','season/limited-road.jpg','season/ram-night.jpg'],archive:'Архив Ram, 2023 год. Цвет и опции машины на фото могут отличаться.',basis:'У машины из заводского примера пакеты Night Edition и Limited Level A, панорамная крыша и цвет Forged Blue Metallic.'},
 {id:'raptor-r-52',name:'Raptor R',make:'Ford F-150',title:'Ford F-150 Raptor R',photo:['raptor/turn.webp','raptor/flight.webp','raptor/ground.webp'],archive:'Архив Ford F-150 Raptor R, 2024 год. Комплектация на фото может отличаться.',basis:'Цена с опциями по заводской наклейке Raptor R с пакетом 803A за 2026 модельный год.'},
 {id:'ram-1500-64',name:'Rumble Bee 392',make:'Ram 1500',title:'Ram 1500 Rumble Bee 392',photo:Array(3).fill('trims/rumble-bee-392.jpg'),archive:'Ram 1500 Rumble Bee 392, 2027 год.',basis:'Нет подтверждённой пары цены и полной массы. Заполни оба поля по документам конкретного пикапа.'}
];

// The vehicle names and sources come from the same dataset as the full calculator.
const identity={
 'ram-1500':['Ram 1500','family/track.webp','Ram 1500'],
 'invoice':['Ram 1500','family/track.webp','Ram 1500'],
 'ram-trx':['TRX','catalog/legacy.jpg','Ram 1500'],
 'ford-f150':['F-150','catalog/platinum.jpg','Ford'],
 'ford-raptor':['Raptor','catalog/raptor.jpg','Ford F-150'],
 'chevy-silverado':['Silverado 1500','catalog/silverado.png','Chevrolet'],
 'gmc-sierra':['Sierra 1500','catalog/sierra.jpg','GMC']
};
for(const e of liveEstimate.list){
 const known=cars.find(c=>c.id===e.id);
 if(known){
  known.e=e;
  if(e.removed){
   known.title='Ram 1500 · '+e.trim+' · пример с вычетом опций';
   known.basis='';
   if(e.withoutNight){
    known.name='Limited';
    known.photo=Array(3).fill('family/limited-us-2026.jpg');
    known.archive='Limited 2026. На фото показан вариант отделки без Night Edition.';
   }
  }
  continue;
 }
 if(e.id==='sierra-62-ultimate'){
  cars.push({e,id:e.id,name:'Denali Ultimate',make:e.line,title:e.line+' · '+e.trim,
    secondary:'4×4',photo:['denali/coast.jpg','denali/lakeside.jpg','denali/vader.jpg'],
    archive:'GMC Sierra 1500 Denali Ultimate. Цвет и опции на снимке могут отличаться от машины в документе.'});
  continue;
 }
 const [family,pic,brand]=identity[e.key];
 const bee=e.id.startsWith('ram-bee-');
 const trim=e.trim.replace(' · свой счёт','').replace(' · начало линейки','');
 const name=e.key==='ram-1500'&&e.type!=='proxy'||e.key==='invoice'?trim.replace(' 4×4','').replace('392 Track Pack','Track Pack').replace('Rumble Bee Track Pack','392 Track Pack'):family;
 const make=brand;
 const title=(e.key==='invoice'?'Ram 1500':e.line.replace(/ \(.+?\)$/,''))+' · '+trim;
 const archive=bee?'На снимке Rumble Bee 392.':'Фотография семейства '+e.line.split(' (')[0].replace('invoice','')+'. Комплектация на фото может отличаться.';
 const secondary=e.key==='invoice'?'Свой счёт':e.key==='ram-1500'?(e.id==='ram-bee-track'?'Rumble Bee':''):trim;
 cars.push({e,id:e.id,name,make,title,secondary,archive,photo:Array(3).fill(bee?'trims/rumble-bee-392.jpg':pic)});
}
function carMenu(){
 const family=c=>c.e.key==='invoice'?'По комплектации':c.e.line.split(' (')[0];
 const choices=[...new Set(cars.map(family))];
 return (liveEstimate.unknown?`<p class="muted" role="alert">${liveEstimate.unknownText}</p>`:'')+`<label class="familyFilter">Семейство<select id="familyFilter"><option value="">Все пикапы · ${cars.length}</option>${choices.map(l=>`<option>${l}</option>`).join('')}</select></label>`+
 cars.map((c,i)=>`<button data-car="${i}" data-engine="${c.id}" data-line="${c.e.key}" data-family="${family(c)}" class="carPick" aria-pressed="${c===car&&!liveEstimate.unknown}"><img loading="lazy" src="${media+c.photo[0]}" alt=""><span><strong>${c.title}</strong>${c.e.my} · ${c.e.name}${c.id==='raptor-r-52'?' · 803A':''}${c.e.usd?'':' · свой счёт'}</span>${ico(c===car&&!liveEstimate.unknown?'check':'arrow')}</button>`).join('')+
 '<p class="muted">У каждой версии своя смета. Цена и масса соседней машины в неё не переносятся.</p>';
}
document.addEventListener('change',ev=>{
 if(ev.target.id!=='familyFilter')return;
 for(const b of all('#inside [data-family]'))b.hidden=!!ev.target.value&&b.dataset.family!==ev.target.value;
 $('#inside').scrollTop=0;
});
const extras=['Банк и переводы','Брокер и хранение','Лаборатория и ЭПТС','Оборудование','Доставка по России','Другие расходы'];
const fmt=(n,d=2)=>n.toLocaleString('ru-RU',{maximumFractionDigits:d,minimumFractionDigits:0});
const money=n=>Number.isFinite(n)?fmt(Math.round(n),0)+' ₽':'—';
const usd=n=>fmt(n)+' $';
const icons={
 arrow:'M4 12h16m-7-7 7 7-7 7',prev:'M20 12H4m7-7-7 7 7 7',open:'M5 19 19 5M5 5h14v14',more:'M12 4v16m-8-8h16',
 check:'m4 12 5 5L20 6',reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
 adjust:'M3 7h10m4 0h4M3 17h4m4 0h10M17 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0'
};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const button=(sheet,text,style='link',icon='open')=>`<button class="${style}" data-sheet="${sheet}" aria-haspopup="dialog">${text} ${ico(icon)}</button>`;
const routes=['','#estimate','#guide','#modes'];
const hashView=()=>Math.max(1,routes.indexOf(location.hash));
history.scrollRestoration='manual';
let view=hashView(),car=cars.find(c=>c.id===liveEstimate.current.id),stage=[0,1,2,3].includes(history.state?.stage)?history.state.stage:0;
const dialog=$('#sheet');
let draft,results,warning,announceTimer,invalidPanel;
const returnText=()=>history.state?.source==='bill'?'К смете':history.state?.source==='settings'?'К параметрам':history.state?.from===2?'К шагу «'+stops[stage][0]+'»':'К расчёту';

function setCar(c,initial=false){
 if(!initial)liveEstimate.select(c.id);
 car=c;
 const state=liveEstimate.snapshot();
 draft={...state.values,mode:state.mode,register:state.register};
}
setCar(car,true);
const fields={
 usd:['Цена в США','$',1,1000000,2], freight:['До границы ЕАЭС','$',0,100000,2],
 bank:['Курс оплаты','₽/$',1,500,4],fx:['Курс ЦБ','₽/$',1,500,4],
 kg:['Полная масса','кг',1,5000,3],cc:['Объём по документам','см³',1,12000,0],eur:['Курс ЦБ','₽/€',1,500,4],
 wheel:['Колёсная база','мм',1,12000,1],bed:['Кузов внутри','мм',1,12000,1],curb:['Снаряжённая масса','кг',1,5000,3],passengers:['Пассажирских мест','',0,15,0]
};
extras.forEach((v,i)=>fields['cost'+i]=[v,'₽',0,10000000,2]);
const options={
 age:['Возраст с даты выпуска',['lt3','Меньше 3 лет'],['eq3','Ровно 3 года'],['3to5','Свыше 3 до 5 лет'],['5to7','Свыше 5 до 7 лет'],['gt7','Больше 7 лет']],
 utilYear:['Год утильсбора',['2026','2026'],['2027','2027']],
 route:['Первое оформление',['ru','В России'],['other','В другой стране ЕАЭС']],
 position:['Таможенный код',['8704','8704 · грузовой'],['8703','8703 или неизвестен']]
};
const keyOfInput=k=>k==='usd'||k==='freight'||k==='kg'||k==='bank'||k==='fx'||(draft.age==='gt7'&&['eur','cc'].includes(k));
const normalize=v=>String(v??'').replace(/[\s\u202f]/g,'').replace(',','.');
const display=v=>{
 const x=normalize(v);
 if(!x||!/^\d+(\.\d+)?$/.test(x)||x.length>14)return x.replace('.',',');
 const [whole,dec]=x.split('.');
 return whole.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(dec?','+dec:'');
};
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
function field(k,name){
 const [label,unit,,,d]=fields[k];
 return `<label class="field"><span>${name||label}</span><span class="entry"><input data-k="${k}" type="text" inputmode="${d?'decimal':'numeric'}" maxlength="18" autocomplete="off" spellcheck="false" value="${escapeText(display(draft[k]))}" placeholder="${k==='usd'?'Из счёта':k==='kg'?'По ЭПТС':'—'}"><b>${unit}</b></span></label>`;
}
function select(k){
 const [label,...opts]=options[k];
 return `<label class="field"><span>${label}</span><select data-k="${k}">${opts.map(([id,txt])=>`<option value="${id}" ${draft[k]===id?'selected':''}>${txt}</option>`).join('')}</select></label>`;
}
const value=(k,mode='')=>`<span class="amount" data-amount="${k}" data-in="${mode}"></span>`;
const line=(title,k,cl='')=>`<div class="line ${cl}"><span>${title}</span>${value(k)}</div>`;
const modes=[['self','Личный ввоз'],['general','Общий порядок']];
const toggle=()=>`<div class="toggle" role="group" aria-label="Условия ввоза">${modes.map(([k,t])=>`<button data-mode="${k}">${t}</button>`).join('')}</div>`;
const compareLink=()=>`<button class="link compareLink" data-view="3">Сравнить режимы ${ico('open')}</button>`;
const picker=()=>`<div class="modePicker">${toggle()}<div class="modeLine"><span>Разница <strong data-delta></strong></span>${compareLink()}</div></div>`;
const stamp=()=>`<div class="stamp">США <span>${ico('arrow')}</span> Россия <i></i> ${calculationDate}</div>`;
const carInfo=()=>liveEstimate.unknown?`<div class="modelInfo"><h1>Выбери пикап</h1></div>`:`<div class="modelInfo"><p class="make">${car.make} <i></i> ${car.e.my}</p><h1>${car.name}</h1><p class="make" data-special hidden>Bloodshot Night Edition</p><p class="motor">${car.e.name.replace('Supercharged HEMI','HEMI с компрессором').replace('Supercharged','с компрессором')}${car.e.withoutNight?' · 4×4 без Night Edition':car===cars[1]?' · Night Edition 4×4':car===cars[2]?' · 803A':car.secondary?' · '+car.secondary:''}</p></div>`;
const photo=(n)=>`<div class="image" data-enter-media><img src="${media+car.photo[n]}" alt="${car.title}. ${car.archive}" fetchpriority="high"></div>`;
const subtotal=()=>`<div class="subtotal"><p class="cap">Частичная смета <span data-route-mode></span></p>${value('total')}<p class="caution" data-caution></p></div>`;
const actions=()=>`<div class="actions">${button('bill','Разобрать смету','primary','arrow')}${button('settings','Параметры','link','adjust')}</div>`;
const stickerLink=()=>`<a href="${car.e.document}" target="_blank" rel="noopener noreferrer" data-sticker aria-label="Заводская наклейка ${car.e.line}, VIN ${car.e.vin}, PDF в новой вкладке">Наклейка ${car.e.line.split(' ')[0]} <span aria-hidden="true">↗</span></a>`;
function sticker(){
 const e=car.e;
 if(!e.document||liveEstimate.unknown)return '';
 const deduction=e.removed?`<span>− ${usd(e.originalUsd-e.usd)} = ${usd(e.usd)}</span>`:'';
 const why=e.removed?`<p>В этом примере убрали ${e.removed}. Возможность заказа и полную массу нужно подтвердить.</p>`:'';
 return `<div class="sticker">${stickerLink()} <span>${usd(e.originalUsd||e.usd)}</span> ${deduction}${why}</div>`;
}
const numbers=()=>`<div class="fields essentials">${field('usd')}${field('freight')}${!car.e.lb?field('kg','Полная масса по документам'):''}</div>${sticker()}`;
const reset=()=>`<button class="reset" data-reset>${ico('reset')} Сбросить</button>`;
const shortcuts=()=>`<div class="shortcuts">${button('market',car.e.usd?'Проверить цены':'Что заполнить','link') }${reset()}</div>`;
function studio(){
 return `<div class="poster">${photo(0)}
   <div class="pager"><button class="icon" data-turn="-1" aria-label="Предыдущая машина">${ico('prev')}</button><button class="icon" data-turn="1" aria-label="Следующая машина">${ico('arrow')}</button></div>
   ${carInfo()}</div>
   <div class="console"><div class="consoleInner">
    ${stamp()}${subtotal()}${picker()}${numbers()}
    <div class="splitBar" aria-hidden="true"><b></b><b></b><b></b><b></b></div>
    <div class="ledger">${line('Машина','purchase')}${line('Перевозка','shipping')}${line('Платежи при ввозе','gov')}${line('Дополнительные расходы','extras','conditional')}</div>
    ${actions()}${shortcuts()}
   </div></div>`;
}
const stops=[['Покупка','purchase'],['Доставка','shipping'],['Таможня','gov'],['В России','extras']];
function route(){
 return `<div class="landscape">${photo(1)}<div class="routeCaption">${carInfo()}${subtotal()}</div></div>
 <div class="rail" role="group" aria-label="Этапы ввоза">${stops.map(([title,key],i)=>`<button data-stage="${i}" aria-controls="station"><span class="dot"></span><span class="stationName">${title}</span>${value(key)}</button>`).join('')}</div>
 <div id="station"></div>
 <div class="trailEnd">${stamp()}${compareLink()}${reset()}${button('bill','Разобрать смету','link','open')}</div>`;
}
const originNote=()=>car.basis||liveEstimate.source;
function vehicleNote(){
 const e=car.e;
 if(e.document){
  const weight=fmt(e.lb)+' lb ('+fmt(Math.round(e.lb*.45359237))+' кг)';
  const source=e.weightSource?
   `Для Limited с полным приводом взяли максимальную полную массу из таблицы Ram 1500 Crew Cab.<br>4×2 — 6 900 lb · <strong>4×4 — ${weight}</strong><br>Источник — ${e.weightSource}. Сверь GVWR конкретной машины на табличке в проёме двери.`:
   `Полная масса (GVWR) по наклейке — ${weight}.`;
  return `<p class="muted" data-verification>${stickerLink()} · PDF<br>VIN ${e.vin} · ${usd(e.originalUsd||e.usd)} с доставкой по США.<br>${source}</p>`;
 }
 if(car.e.id==='f150-30')return `<p class="muted" data-verification>На <a target="_blank" rel="noopener noreferrer" href="https://www.windowsticker.forddirect.com/windowsticker.pdf?vin=1FTEW2LC8VKD20460">наклейке Ford ↗</a> указано 6 700 lb (3 039 кг). В <a target="_blank" rel="noopener noreferrer" href="https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/1FTEW2LC8VKD20460?format=json&amp;modelyear=2027">базе NHTSA ↗</a> этому VIN соответствует класс 2F, от 7 001 до 8 000 lb. Диапазон пересекает границу 3,5 т. Сверь GVWR на двери и замени массу в параметрах.</p>`;
 if(car.e.id==='ram-bee-57')return `<p class="muted" data-verification>У версии 5,7 л в <a target="_blank" rel="noopener noreferrer" href="https://www.ramtrucks.com/ram-1500/rumble-bee/specs.html">каталоге Ram ↗</a> полная масса 6 700 lb (3 039 кг). Для 392, Track Pack и SRT нужны отдельные данные.</p>`;
 return '';
}
function station(){
 const chunks=[
  ['Цена машины',car.e.usd?'Впиши цену с опциями из счёта в США и курс, по которому купишь доллары. Перевозку до границы укажешь на следующем шаге.':originNote(),numbersAtPurchase(),button('market',car.e.usd?'Смотреть цены':'Что заполнить')],
  ['Доставка до ЕАЭС','Для примера мы взяли 5 600 $. Замени эту сумму ценой перевозки до границы ЕАЭС. Участок по России добавишь в конце.',field('freight','До границы ЕАЭС')+field('bank'),button('rules','Что входит в смету')],
  ['Платежи при ввозе','Укажи полную массу с заводской таблички. Возраст, код и год утильсбора проверь в параметрах. Режим ввоза уточни по документам.',field('kg')+field('fx'),button('settings','Проверить параметры')],
  ['До выдачи','Впиши расходы по России. Услуги брокера, переводы и регистрацию можно добавить отдельно. Пустые поля пропустим.',field('cost4')+field('cost3'),button('extras','Все расходы в России')]
 ];
 const [title,text,inputs,extra]=chunks[stage];
 $('#station').innerHTML=`<div class="stepText"><h2>${title}</h2><p>${text}</p>${stage===0?sticker():''}</div>
 <div class="fields">${inputs}</div><div class="stepLinks">${stage===3?`<button class="primary" data-view="1">К расчёту ${ico('arrow')}</button>`:`<button class="primary" data-step>Дальше ${ico('arrow')}</button>`}${extra}</div>`;
 all('[data-stage]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));
}
function numbersAtPurchase(){return field('usd','По счёту в США')+(car.e.lb?field('bank'):field('kg'))}
function both(){
 const pair=(k,title)=>`<div class="pair" data-pair="${k}">${value(k,'self')}<span>${title}</span>${value(k,'general')}</div>`;
 return `<div class="cross">
  <div class="grille">${photo(2)}${carInfo()}</div>
  <div class="controlRoom">${stamp()}<h2>Сравнение режимов</h2>${numbers()}<div class="twolinks">${button('settings','Параметры','link','adjust')}${button('market','Проверить цены')}</div></div>
 </div>
 <div class="duoTitle">${modes.map(([key,title])=>`<button data-mode="${key}" aria-describedby="modeInfo"><span class="modeName">${title}</span>${value('total',key)}</button>`).join('')}
 <div class="delta"><span>Разница</span><strong data-delta></strong></div></div>
 <p class="caution" data-caution></p>
 <div class="duoRows">${pair('purchase','Машина')}${pair('shipping','Доставка')}${pair('duty','Пошлина')}${pair('vat','НДС')}${pair('clearance','Таможенный сбор')}${pair('util','Утильсбор')}${pair('extras','Доп. расходы')}</div>
 <div class="duoFoot">
  <div class="modeHelp"><p id="modeInfo">Нажми на сумму, чтобы выбрать режим для сметы.</p><p data-difference></p></div>
  ${button('rules','Как считали') }
  <button class="primary" data-return>${returnText()} ${ico('arrow')}</button>
 </div>`;
}


function bill(){
 return `<h3>${car.title} · ${car.e.my}</h3>${view===3?toggle():picker()}
 <div class="breakdown">
 ${line('Покупка','purchase')}${line('Перевозка до ЕАЭС','shipping')}
 ${line('Платежи при ввозе','gov','major')}<div class="subset">
 ${line('Пошлина','duty')}${line('НДС','vat')}${line('Таможенный сбор','clearance')}${line('Утилизационный сбор','util')}</div>
 ${line('Прочие расходы','other')}${line('Регистрация','registration')}</div>
 <p class="basis" data-basis></p>${vehicleNote()}<div data-formula></div><p class="muted" data-caution></p>
 <div class="sheetControls">${button('settings','Изменить параметры')}${button('extras','Добавить расходы')}${button('market',car.e.document?'Проверить источник цены':'Сопоставить с объявлениями')}${button('rules','Как считали')}</div>`;
}
function settings(){
 return `<h3>${car.title} · ${car.e.my}</h3>${view===3?toggle():picker()}<div class="fields">${field('usd')}${field('freight')}${field('bank')}${field('fx')}${field('kg')}${select('age')}${select('position')}${select('route')}${select('utilYear')}</div>
 <div class="fields" id="older">${field('cc')}${field('eur')}</div>${vehicleNote()}
 <p class="muted">Возраст считают с даты изготовления. При выборе 2027 года меняется только коэффициент утильсбора. Курс оплаты относится к покупке и перевозке, курс ЦБ используется для таможенных платежей.</p>
 <details><summary>Признаки грузового пикапа</summary>
 <p class="muted">Данные возьми из документов. Включи 75 кг водителя в снаряжённую массу, а в число пассажиров его не включай.</p>
 <div class="fields">${['bed','wheel','curb','passengers'].map(k=>field(k)).join('')}</div><p class='muted' data-check></p></details>
 <p class="basis" data-basis></p>${button('bill','Разобрать смету')}`;
}
function additional(){
 return `<p>Укажи только расходы сверх уже учтённых сумм. Незаполненные поля пропускаем.</p>
 <div class="fields">${extras.map((_,i)=>field('cost'+i)).join('')}</div>
 <label class="register"><input type="checkbox" data-k="register" ${draft.register?'checked':''}>Новые номера и обычное СТС · 4 500 ₽</label>
 ${line('Дополнительные расходы','extras','major')}${button('bill','Разобрать смету')}`;
}
function market(){
 const e=car.e;
 // The market sample for the factory Night Edition does not describe a custom option set.
 const quotes=e.removed?[]:benchmark.quotes[e.id]||[],offers=e.removed?[]:guides(e.id);
 const storage='<p class="muted">'+liveEstimate.storageNote+'</p>';
 const quote=(price,txt)=>`<button class="quote" data-price="${price}"><span>${txt}</span><strong>${usd(price)}</strong>${ico('arrow')}</button>`;
 return `<h3>${car.title} · ${e.my}</h3><p>${escapeText(originNote())}</p>
 ${e.document?vehicleNote():''}<p class="muted" data-provenance></p>
 ${e.document?'':storage}
 ${e.usd?`<p class="muted">Нажми на цену, чтобы подставить её в расчёт. Другие параметры останутся прежними.</p>
 ${quote(e.usd,e.removed?'После вычета опций':e.document?'По наклейке':e.type==='factory'?'Стартовая цена':e.type==='used'?'Архивное объявление':'Цена с опциями')}${quotes.map(q=>quote(q.usd,'Объявление · '+q.date.split('-').reverse().join('.'))).join('')}`:button('settings','Ввести по документам')}
 ${e.id==='ram-1500-57n'?`<p class="muted">Хочешь пример с этим мотором? У короткого Rumble Bee своя цена и масса.</p><button class="link" data-example="ram-bee-57">Открыть смету Rumble Bee 5,7 ${ico('arrow')}</button>`:''}
 ${e.document?'':vehicleNote()}<h3>Объявления в Москве</h3>
 ${offers.length?offers.map(o=>`<div class="line"><span>${o.status} · ${o.count} предложения</span><b>${marketRange(o)}</b></div>`).join('')+`<p class="muted">Срез на ${marketDate}. Условия, комплектации и годы могут различаться. Наличие не подтверждено.</p>`:'<p class="muted">Для этой версии сопоставимых объявлений в нашей выборке нет.</p>'}
 <small class="supplier-note">${supplierNotice}</small>
 <h3>Об исходных данных</h3><p class="muted">${car.archive} Смета относится к выбранной версии. ${e.lb&&!e.document?'Полная масса в источнике — '+fmt(e.lb)+' lb.':''}</p>
 ${e.document?storage:''}
 ${button('rules','Условия расчёта')}`;
}
function rules(){
 return `<p>Пример на ${calculationDate} для ввоза пикапа из США с первым оформлением в России. По умолчанию используем курсы Банка России. В параметрах можно указать свой курс покупки валюты и курс для таможенных платежей.</p>
 <h3>Что меняется при переключении</h3>
 <p>В личном сценарии предполагаем, что таможня признала личное пользование. Отдельно оплаченную перевозку не включаем в базу пошлины. В общем порядке учитываем доставку до границы ЕАЭС в этой базе.</p>
 <p>Оба сценария включают оплату самой перевозки один раз. 5 600 $ — условный пример. Сценарий и код требуют подтверждения по документам.</p>
 <p data-basis class="basis"></p>
 <h3>За пределами сметы</h3><p>Возможность экспорта, законность сделки и стоимость выдачи не подтверждены. Уточни состав предложения и впиши дополнительные расходы отдельно. Разницу считаем до округления. Суммы показываем с точностью до рубля.</p>
 <a class="link" href="${site}estimates.csv" download>Скачать примеры в CSV ${ico('open')}</a>
 <details><summary>Правила и ограничения</summary>${$('#how-to').innerHTML}</details><h3>Источники</h3><div class="sources">${liveEstimate.links}</div>`;
}
const panels={cars:['Выбери пикап',carMenu],
 bill:['Состав сметы',bill],settings:['Параметры ввоза',settings],extras:['Расходы в России',additional],market:['Цены и источники',market],rules:['Как считали',rules]};
function show(key){
 if(liveEstimate.unknown)key='cars';
 const [title,make]=panels[key];
 dialog.dataset.panel=key;
 $('#sheetTitle').textContent=title;
 $('#inside').innerHTML=make();
 $('#sheetFoot').hidden=key==='cars';
 $('#sheetFoot').innerHTML=`<div><span class="cap">Частичная смета</span>${value('total')}</div><button class="primary" data-done>Готово ${ico('check')}</button><p data-warning></p>`;
 if(!dialog.open)dialog.showModal();
 $('#inside').scrollTop=0;
 $('#dismiss').focus({preventScroll:true});
 update();
}
function compute(){
 if(liveEstimate.unknown){results={};warning=liveEstimate.unknownText;invalidPanel='cars';return}
 const p={...draft,utilYear:Number(draft.utilYear)};
 const errors={};
 for(const [k,[name,unit,min,max,d]] of Object.entries(fields)){
   if(['cc','eur'].includes(k)&&draft.age!=='gt7'){p[k]=null;continue}
   const raw=normalize(draft[k]);
   if(!raw&&!keyOfInput(k)){p[k]=null;continue}
   p[k]=Number(raw);
   if(!raw||!(/^\d+(\.\d+)?$/.test(raw))||p[k]<min||p[k]>max||(raw.split('.')[1]?.length||0)>d){
     const missing={cc:'Укажи объём двигателя в см³ по документам.',usd:'Укажи цену машины по счёту в долларах.',kg:'Укажи полную массу по документам в килограммах.',freight:'Укажи стоимость перевозки до границы ЕАЭС в долларах.'};
     errors[k]=!raw?(missing[k]||'Заполни поле «'+name+'».'):name+' — от '+fmt(min)+' до '+fmt(max)+' '+unit+(d?', до '+d+' знаков после запятой.':', целое число.');
   }
 }
 all('input[data-k]').forEach(el=>el.setAttribute('aria-invalid',String(!!errors[el.dataset.k])));
 p.other=extras.reduce((v,_,i)=>v+Math.round(p['cost'+i]*100),0)/100;
 results={};warning=Object.values(errors)[0]||'';
 if(errors.usd&&errors.kg)warning='Укажи цену и полную массу из документов.';
 if(errors.usd&&liveEstimate.storageNote.includes('не перенесены'))warning=liveEstimate.storageNote;
 invalidPanel=Object.keys(errors)[0]?.startsWith('cost')?'extras':'settings';
 if(!warning)try{
   for(const [mode] of modes){
     const result=importRules.calculate(car.e,{...p,mode});
     results[mode]={...result,extras:result.registration+result.other};
   }
 }catch(e){warning=e.message;results={}}
}
function update(){
 compute();
 liveEstimate.write(draft,results[draft.mode]);
 const back=$('#back');
 if(back){back.textContent=liveEstimate.back.textContent;back.href=liveEstimate.back.href}
 const special=$('[data-special]');
 if(special)special.hidden=!liveEstimate.bloodshot;
 if($('[data-check]'))$('[data-check]').textContent=warning||liveEstimate.classification;
 const provenance=$('[data-provenance]');
 if(provenance){
  provenance.textContent=car.e.usd&&car.e.type!=='used'?liveEstimate.summary:'';
  provenance.hidden=!provenance.textContent;
 }
 if($('[data-formula]')){
   const f=$('[data-formula]'),open=f.querySelector('details')?.open;
   f.innerHTML=warning?'':liveEstimate.details;
   if(open&&f.firstElementChild)f.firstElementChild.open=true;
 }
 const z=results[draft.mode];
 const caution=warning||(z.test==='unknown'?'Код 8704 условный. ':'')+supplierNotice;
 all('[data-amount]').forEach(el=>{
  const k=el.dataset.amount,r=results[el.dataset.in||draft.mode];
  const blank=(k==='extras'||k==='other')&&extras.every((_,i)=>!draft['cost'+i])&&!(k==='extras'&&draft.register);
  const text=blank?'Не учтено':k==='registration'&&!draft.register?'Не учтена':k==='total'&&!r?'Нет расчёта':money(r?.[k]);
  if(el.textContent!==text)el.textContent=text;
  el.classList.toggle('long',text.length>12);
 });
 for(const el of all('[data-caution]')){
   el.classList.toggle('error',!!warning);
   el.textContent=warning?warning+' ':((view===3?'Частичные сметы. ':'')+caution);
   if(warning&&!el.closest('dialog'))el.insertAdjacentHTML('beforeend',`<button data-sheet="${invalidPanel}">Исправить</button>`);
 }
 for(const el of all('[data-warning]')){
   el.hidden=!warning;el.textContent=warning;
   if(warning&&dialog.dataset.panel!==invalidPanel)el.insertAdjacentHTML('beforeend',` <button data-sheet="${invalidPanel}">Исправить</button>`);
 }
 for(const el of all('[data-basis]'))el.textContent=z?`База для пошлины — ${money(z.value)}. ${z.pct===null?'Ставка по объёму двигателя.':'Ставка '+fmt(z.pct)+' %.'} Код ${z.code} ${z.test==='unknown'?'принят условно':'требует подтверждения'}. Строки округлены до рубля.`:'';
 all('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode===draft.mode)));
 all('[data-route-mode]').forEach(el=>el.textContent=view===2?'· '+modes.find(([m])=>m===draft.mode)[1]:'');
 all('[data-price]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.price)===Number(draft.usd))));
 if($('#older'))$('#older').hidden=draft.age!=='gt7';
 all('.conditional,[data-pair="extras"]').forEach(n=>n.hidden=!z?.extras);
 all('.splitBar b').forEach((el,i)=>el.style.flexGrow=z?z[['purchase','shipping','gov','extras'][i]]/z.total:0);
 all('[data-delta]').forEach(el=>el.textContent=z?money(Math.abs(results.general.total-results.self.total)):'—');
 for(const el of all('[data-difference]')){
   el.textContent=!z?'Заполни данные машины, чтобы сопоставить суммы.':
     Number(draft.freight)===0?'Перевозка указана как 0 $. Базы расчёта совпадают.':
     `При общем порядке доставка до границы увеличивает базу расчёта на ${money(results.general.value-results.self.value)}. Уточни режим ввоза по документам.`;
 }
 all('[data-pair]').forEach(el=>el.classList.toggle('changed',!!z&&Math.round(results.self[el.dataset.pair])!==Math.round(results.general[el.dataset.pair])));
 
 clearTimeout(announceTimer);
 announceTimer=setTimeout(()=>$('#status').textContent=car.name+'. '+(warning||'Частичная смета '+money(z.total)),350);
}
function render(){
 document.body.dataset.view=view;
 document.body.dataset.model=cars.indexOf(car);
 document.body.dataset.engine=liveEstimate.unknown?'':car.id;
 document.body.classList.toggle('extended',cars.indexOf(car)>3);
 document.body.classList.toggle('needs-info',!car.e.lb);
 document.body.classList.toggle('without-night',!!car.e.withoutNight);
 $('nav').hidden=view===3;
 $('.nav .back').hidden=view!==3;
 $('.nav .back span').textContent=returnText();
 all('nav [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.view)===view)));
 $('#workspace').innerHTML=[studio,route,both][view-1]();
 if(view===2)station();
 if(view===1&&!liveEstimate.unknown){
   const a=document.createElement('a');a.id='back';a.className='origin-back';
   a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    liveEstimate.returnToShort();
   });
   $('.poster').append(a);
 }
 update();
}
function articleAddress(){
 if(liveEstimate.isArticle&&!liveEstimate.unknown){
  const hash=['','#result','#law'].includes(location.hash)?location.hash:routes[view];
  liveEstimate.vehicleAddress(hash);
 }
}
function choose(c){
 if(dialog.open)dialog.close();
 setCar(c);render();
 liveEstimate.vehicleAddress(routes[view]);
 window.scrollTo({top:0,behavior:'instant'});
}
// Навигация хранит только место возврата. Все суммы остаются в памяти вкладки.
function switchView(n,restore=false){
 if(dialog.open)dialog.close();
 if(restore&&[0,1,2,3].includes(history.state?.stage))stage=history.state.stage;
 view=n;
 render();
 const state=restore?history.state:null;
 if(state?.panel&&Object.hasOwn(panels,state.panel)){
   show(state.panel);
   $('#inside').scrollTop=state.offset||0;
 }
 const target=typeof state?.focus==='string'&&$(state.focus);
 if(target)target.focus({preventScroll:true});
 else if(!dialog.open&&!document.activeElement.matches('nav button')){
   const first=view===3?$('.nav .back'):$('nav [aria-pressed=true]');
   first.focus({preventScroll:true});
 }
 window.scrollTo({top:state?.y||0,behavior:'instant'});
}
function navigate(n,b){
 if(n===view)return;
 const fromPanel=dialog.open?dialog.dataset.panel:null;
 const focus=fromPanel?'#inside [data-view="3"]':b.closest('nav')?'nav [data-view="'+view+'"]':'#workspace [data-view="'+n+'"]';
 history.replaceState({...history.state,y:window.scrollY,panel:fromPanel,offset:$('#inside').scrollTop,focus},'');
 history.pushState({estimateId:history.state?.estimateId,from:view,source:fromPanel,stage},'',routes[n]);
 switchView(n);
}
function goBack(){
 if([1,2].includes(history.state?.from))history.back();
 else {history.replaceState({estimateId:history.state?.estimateId},'',routes[1]);switchView(1)}
}
function sync(el){
 const k=el.dataset.k;
 draft[k]=el.type==='checkbox'?el.checked:normalize(el.value);
 for(const twin of all('[data-k="'+k+'"]')){
  if(twin===el)continue;
  if(twin.type==='checkbox')twin.checked=draft[k];
  else twin.value=twin.tagName==='SELECT'?draft[k]:display(draft[k]);
 }
 update();
}
document.addEventListener('input',e=>{if(e.target.matches('input[data-k]'))sync(e.target)});
document.addEventListener('change',e=>{if(e.target.matches('select[data-k]'))sync(e.target)});
document.addEventListener('focusout',e=>{
 const el=e.target;
 if(el.matches('input[type=text][data-k]'))el.value=display(draft[el.dataset.k]);
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.return!=null)goBack();
 else if(d.view)navigate(Number(d.view),b);
 else if(d.sheet)show(d.sheet);
 else if(b.id==='dismiss'||d.done!=null)dialog.close();
 else if(d.car!=null)choose(cars[+d.car]);
 else if(d.example)choose(cars.find(other=>other.id===d.example));
 else if(d.turn){
   choose(cars[(cars.indexOf(car)+Number(d.turn)+cars.length)%cars.length]);
   $('[data-turn="'+d.turn+'"]').focus({preventScroll:true});
 }
 else if(d.mode){draft.mode=d.mode;update();articleAddress()}
 else if(d.price){
   draft.usd=d.price;
   for(const input of all('#workspace [data-k="usd"]'))input.value=display(draft.usd);
   dialog.close();update();
 }
 else if(d.reset!=null){if(liveEstimate.unknown)show('cars');else{liveEstimate.reset();setCar(car,true);render();articleAddress()}}
 else if(d.stage!=null||d.step!=null){
  stage=d.step!=null?stage+1:Number(d.stage);
  history.replaceState({...history.state,stage},'');
  station();update();
  if(d.step!=null){
   $('[data-stage="'+stage+'"]').focus({preventScroll:true});
   const rail=$('.rail');
   if(rail.getBoundingClientRect().top<$('.nav').offsetHeight || $('#station').getBoundingClientRect().bottom>innerHeight)
     rail.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
 }
});
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
let swipe=null;
const workspace=$('#workspace');
workspace.addEventListener('touchstart',e=>{
 const t=e.touches[0];
 swipe=e.touches.length===1&&e.target.closest('.poster')&&!e.target.closest('button,a')?{x:t.clientX,y:t.clientY}:null;
},{passive:true});
workspace.addEventListener('touchcancel',()=>{swipe=null},{passive:true});
workspace.addEventListener('touchend',e=>{
 if(!swipe)return;
 const dx=e.changedTouches[0].clientX-swipe.x,dy=e.changedTouches[0].clientY-swipe.y;
 swipe=null;
 if(Math.abs(dx)>58&&Math.abs(dx)>Math.abs(dy)*2&&view===1){
   choose(cars[(cars.indexOf(car)+(dx<0?1:-1)+cars.length)%cars.length]);
 }
},{passive:true});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&view===3&&!dialog.open){e.preventDefault();goBack();return}
 if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)||!e.target.matches('button'))return;
 const group=e.target.closest('.toggle,.rail,nav,.duoTitle');if(!group)return;
 const list=Array.from(group.querySelectorAll('button'));
 const i=e.key==='End'?list.length-1:e.key==='Home'?0:(list.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+list.length)%list.length;
 e.preventDefault();list[i].focus();list[i].click();
});
addEventListener('popstate',()=>{
 if(location.hash==='#content')return;
 switchView(hashView(),true);
 if(liveEstimate.isArticle)articleAddress();
 else if(!liveEstimate.unknown&&new URLSearchParams(location.search).get('engine')!==car.id)liveEstimate.vehicleAddress(routes[view]);
});
$('.skip-link').addEventListener('click',e=>{e.preventDefault();$('#content').focus();window.scrollTo(0,0)});
dialog.addEventListener('close',()=>{if(dialog.open)return;$('#inside').replaceChildren();$('#sheetFoot').replaceChildren()});
render();
articleAddress();
if(liveEstimate.unknown)show('cars');
else if(location.hash==='#law')show('rules');
else if(location.hash==='#result')show('bill');
})();

