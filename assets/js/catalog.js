// «Гараж». В каждой подборке ссылка на базовую машину, а не её копия.
(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const garage = $('#garage'), list = $('#directory'), editor = $('#editor');
const query = $('#query'), sound = $('#sound'), player = $('#player');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const singleColumn = matchMedia('(max-width: 710px), (max-width: 1150px) and (min-height: 951px) and (orientation: portrait)');
const narrow = matchMedia('(max-width: 1139px), (max-aspect-ratio: 7/6)');

// Снимки в media/catalog — дополнительные материалы из исходных макетов.
// Дата после «Обзор» или «Гид» относится к материалу, а не к съёмке.
// The date of the photo can differ from the review or the price example.
const photoSeries = {
  'family/city':'Бразилия, 2023', 'season/limited':'Бразилия, 2023',
  'family/track':'Серия HEMI, 2026', 'family/lane':'Серия HEMI, 2026',
  'raptor/turn':'2024', 'raptor/flight':'2024', 'raptor/dune':'Серия Ford, 2026',
  'trx/charge':'2027', 'trx/dusk':'2027', 'trims/rebel':'Rebel Crew Cab, каталог 2027',
  ...Object.fromEntries(Object.entries({
    2021:['legacy','old','raptor','profile'], 2024:['platinum','tremor','caravan'],
    2026:['silverado','blue','silverado-tow','sierra','tow','denali']
  }).flatMap(([year,photos])=>photos.map(name=>['catalog/'+name,year])))
};
const shot = (path, w, h, alt, x = 50) => {
  const year=photoSeries[path.replace(/(?:-s|-mobile)?\.\w+$/,'')];
  return {path:'media/'+path,w,h,alt:year?alt+' · '+year:alt,x};
};
const catalog = (path, ...opt) => shot('catalog/'+path, ...opt);
const cars = {
  ram: {
    make:'Ram', name:'1500', year:'2027', label:'Гид', fact:'12 групп комплектаций', detail:'Quad Cab и Crew Cab',
    photo:shot('family/track.webp',2400,1365,'Ram 1500 на треке',76),
    small:shot('family/track-s.webp',1480,842,'Ram 1500 на треке',78),
    href:'ram-1500.html', action:'Выбрать комплектацию', keys:'hemi rebel laramie rho хеми ребел ларами ларэми рама'
  },
  limited: {
    make:'Ram', name:'1500 Limited', title:'Limited', group:'Ram 1500', year:'2026', label:'Обзор',
    fact:'5,7 л HEMI V8', detail:'Night Edition',
    photo:shot('family/city.webp',1220,813,'Чёрный Ram 1500 Limited на городской улице',47),
    href:'limited.html', cost:'index.html?car=limited&return=1#cost', audio:'season/limited-gt',
    keys:'лимитед лимитэд найт хеми джи ти джити gt'
  },
  trx: {
    make:'Ram', name:'1500 TRX SRT', title:'TRX SRT', group:'Ram 1500', year:'2027',
    fact:'6,2 л HEMI V8', detail:'777 hp',
    photo:shot('trx/charge.webp',2048,1366,'Красный Ram 1500 TRX SRT летит по песку',51),
    href:'trx-srt.html', cost:'trx-srt.html#cost', audio:'duel/trx-pull',
    keys:'трх трэкс трекс тирекс срт хеми bloodshot'
  },
  classic: {
    make:'Ram', name:'1500 TRX', title:'TRX', group:'Ram 1500', year:'2021–2024', fact:'6,2 л HEMI V8', detail:'702 hp',
    photo:catalog('legacy.jpg',1600,1067,'Ram 1500 TRX первого выпуска в облаке пыли',51),
    href:'models.html#ram-trx', keys:'трх трэкс трекс тирекс хеми 2022 2023'
  },
  f150: {
    make:'Ford', name:'F-150', fact:'EcoBoost, V8 и PowerBoost',
    photo:catalog('platinum.jpg',1600,837,'Ford F-150 на лесной дороге',49),
    small:catalog('tremor.jpg',1600,1067,'Белый Ford F-150 на грунтовой дороге'),
    href:'models.html#ford-f150', keys:'ф150 эф150 койот coyote 5.0 гибрид'
  },
  raptor: {
    make:'Ford', name:'F-150 Raptor', title:'Raptor', group:'Ford F-150', fact:'3,5 л EcoBoost V6', detail:'450 hp',
    photo:catalog('raptor.jpg',1600,1019,'Оранжевый Ford F-150 Raptor на песке',55),
    href:'models.html#ford-raptor'
  },
  r: {
    make:'Ford', name:'F-150 Raptor R', title:'Raptor R', group:'Ford F-150', year:'2026', label:'Обзор',
    fact:'5,2 л V8', detail:'720 hp', keys:'fox выхлоп',
    photo:shot('raptor/turn.webp',1920,1258,'Ford F-150 Raptor R заходит в поворот на песке'),
    href:'raptor-r.html', cost:'raptor-r.html#price', audio:'duel/ford-pull'
  },
  silverado: {
    make:'Chevrolet', name:'Silverado 1500', fact:'TurboMax, V8 и Duramax',
    photo:catalog('silverado.png',2000,800,'Синий Chevrolet Silverado 1500 на грунтовой дороге',64),
    small:catalog('blue.png',1000,1333,'Синий Chevrolet Silverado 1500 на грунтовой дороге'),
    href:'models.html#chevy-silverado', keys:'сильверадо силверадо дизель'
  },
  sierra: {
    make:'GMC', name:'Sierra 1500', fact:'TurboMax, V8 и Duramax',
    photo:catalog('sierra.jpg',1280,960,'GMC Sierra 1500 на склоне в вечернем свете',62),
    href:'models.html#gmc-sierra', review:'sierra-denali-ultimate.html', keys:'сьерра сиерра denali денали ultimate ультимейт джимси гмс дизель'
  }
};
const trips = {
  tow: {
    label:'С прицепом', short:'Прицеп', title:'Дом на колёсах',
    text:'Две тысячи километров со своей спальней за спиной. Сверь вес гружёного прицепа с допуском пикапа.',
    icon:'M22 17h-2V9a5 5 0 0 0-5-5H5a3 3 0 0 0-3 3v10h4m6 0h8M5 8h5v4H5zM14 17V8h3v9M12 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    choices:{
      sierra:{note:'Салон Denali',photo:catalog('tow.jpg',2000,667,'GMC Sierra 1500 с жилым прицепом у озера',61),
        small:catalog('tow-mobile.jpg',1280,960,'GMC Sierra 1500 с жилым прицепом у озера')},
      f150:{note:'V8 или гибрид PowerBoost',photo:catalog('caravan.jpg',1600,856,'Ford F-150 буксирует жилой прицеп по лесной дороге',42)},
      silverado:{note:'Дизель Duramax 3,0 л',photo:catalog('silverado-tow.png',2000,1000,'Красный Silverado 1500 с домом на колёсах в горах',64)}
    }
  },
  city: {
    label:'В городе', short:'Город', title:'Каждый день',
    text:'До стены ещё метр или уже считаные сантиметры?',
    icon:'M2 21h20M4 21V6h8v15m0-11h8v11M8 3v3M8 10v1m0 4v1m8-2v1m0 3v1',
    choices:{
      limited:{note:'Пневмоподвеска и массаж',photo:shot('season/limited.jpg',2200,1466,'Чёрный Ram 1500 Limited в городе',49),
        small:cars.limited.photo,extra:['measure.html?from=limited&cab=crew-short#check','Примерить к паркингу']},
      ram:{note:'Две длины кузова Crew Cab',photo:shot('family/lane.webp',1400,934,'Чёрный Ram 1500 на асфальте'),
        href:'ram-1500.html?trim=laramie#dimensions',action:'Кабины и кузова',extra:['measure.html?trim=laramie&cab=crew-short#check','Примерить к паркингу']},
      sierra:{note:'Отделка салона Denali',photo:catalog('denali.jpg',1920,1440,'GMC Sierra 1500 Denali у дома'),
        extra:['pickup-city.html','Пикап в Москве']}
    }
  },
  trail: {
    label:'На бездорожье', short:'Бездорожье', title:'За асфальтом',
    text:'От дачи до озера десять километров. После дождя на них уходит час.',
    icon:'M1.5 19 10 4l5 9 3-5 5 11H1.5ZM6.3 10.5 9 12l2.6-2.1 2.9 2.2M12 19l3-6',
    choices:{
      raptor:{note:'Длинноходная подвеска',photo:catalog('profile.jpg',1600,728,'Ford F-150 Raptor проходит песчаную колею')},
      ram:{note:'Rebel · Защита днища',photo:shot('trims/rebel.webp',1421,683,'Красный Ram 1500'),
        title:'Rebel',group:'Ram 1500',fact:'Задняя блокировка',href:'ram-1500.html?trim=rebel#versions',action:'Посмотреть Rebel'},
      r:{note:'Амортизаторы FOX и шины 37″',photo:shot('raptor/flight.webp',2137,1500,'Ford F-150 Raptor R отрывается от грунта'),
        extra:['raptor-r.html#suspension','Как работает FOX']}
    }
  },
  speed: {
    label:'На скорости', short:'Скорость', title:'Полный газ',
    extra:['trx-vs-raptor.html#sound','Сравнить на слух'],
    text:'Слышишь свист нагнетателя за рёвом V8? Включи TRX SRT, а следом Raptor R.',
    icon:'M3.1 18a10 10 0 1 1 17.8 0H3.1ZM5.5 12h1M7.4 7.5l.7.8M12 6v1m5.5 5h1M12 15l5-7M13.5 15a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
    choices:{
      trx:{note:'HEMI · 777 hp',photo:shot('trx/dusk.jpg',1920,1080,'Красный TRX SRT несётся по грунту в сумерках',55)},
      r:{note:'Четыре режима выхлопа',photo:shot('raptor/dune.webp',1312,874,'Raptor R на склоне дюны',42)},
      classic:{note:'Первый TRX · 702 hp',photo:catalog('old.jpg',1600,1067,'Ram 1500 TRX первого поколения в пыли')}
    }
  }
};


// Состояние подбора помещается в ссылку. Запрос поиска хранится только в истории вкладки.
const ids = Object.keys(cars), brands = [...new Set(ids.map(id=>cars[id].make))];
const tripKeys = Object.keys(trips);
const anchors = { 'ram-1500':'ram','ram-trx':'classic','ram-srt-trx':'trx','ford-f150':'f150',
  'ford-raptor':'raptor','ford-raptor-r':'r','chevy-silverado':'silverado','gmc-sierra':'sierra' };
const normalize = v => v.toLowerCase().replace(/ё/g,'е').replace(/джи\s*эм\s*си|гмс/g,'gmc')
  .replace(/шевроле|шеви|chevy/g,'chevrolet').replace(/форд/g,'ford')
  .replace(/р[эа]м/g,'ram').replace(/(?:эф|ф)[\s-]*150/g,'f150')
  .replace(/(?:раптор|raptor)[\s-]*(?:эр|р|r)(?=[^\p{L}\d]|$)/gu,'raptorr')
  .replace(/раптор/g,'raptor').replace(/[^\p{L}\d]+/gu,'');
const index = Object.fromEntries(ids.map(id=>{
  const {make,name,year,fact,detail,keys}=cars[id];
  return [id,normalize([make,name,year,fact,detail,keys].join(' '))];
}));
const rowArrow = '<svg class="pointer" aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12h20M16 6l6 6-6 6"/></svg>';
function match(id, search) {
  const terms = search.trim().split(/\s+/).map(normalize).filter(Boolean);
  const make = normalize(cars[id].make);
  const word = normalize(search);
  if(brands.some(m=>normalize(m)===word)) return make===word;
  if(index[id].includes(word)) return true;
  if(word.includes('raptorr') && id!=='r') return false;
  return terms.every(s=>brands.some(m=>normalize(m)===s) ? make===s : index[id].includes(s));
}

let car, task, searching, visible=[], hoverTimer, currentAudio='', imageToken=0;
let lastTask='tow';
const remembered = {};
const currentTrip = () => trips[task];
const allowed = () => task ? Object.keys(currentTrip().choices) : ids.filter(id=>match(id,query.value));
const announce = text => { $('#status').textContent = text; };
const keyName = 'poltonny-catalog-return';
function save(push=false) {
  const u = new URL(location.href);
  u.search=''; u.hash='';
  if(task) u.searchParams.set('trip',task);
  if(task || car!=='trx') u.searchParams.set('car',car);
  const state = { searching, result:garage.classList.contains('show-result'), query:query.value, lastTask, remembered };
  try { history[push ? 'pushState':'replaceState'](state,'',u); } catch { /* Просмотр из файла. */ }
}
function restore(initial=false) {
  const url = new URL(location.href);
  let state = history.state;
  try {
    const back = JSON.parse(sessionStorage.getItem(keyName));
    sessionStorage.removeItem(keyName);
    // При возврате из сметы WebKit иногда восстанавливает URL без history.state.
    // Фраза остаётся только во вкладке. Прямая ссылка всегда открывает обычный каталог.
    if(initial && !state && back && performance.getEntriesByType('navigation')[0]?.type==='back_forward' &&
       back.search===url.search && !url.hash && typeof back.query==='string' && back.query.length<=query.maxLength) {
      state={searching:true,query:back.query,result:back.result===true};
    }
    if(!url.search && !url.hash && !state && document.referrer) {
      const ref = new URL(document.referrer);
      if(ref.origin===url.origin && ref.pathname===back?.from) url.search = back.search;
    }
  } catch {}
  state ||= {};
  task = tripKeys.includes(url.searchParams.get('trip')) ? url.searchParams.get('trip') : '';
  lastTask = task || (tripKeys.includes(state.lastTask)?state.lastTask:lastTask);
  if(state.remembered) Object.assign(remembered,state.remembered);
  searching = !task && !!state.searching;
  garage.classList.toggle('show-result',searching && !!state.result);
  query.value = searching ? state.query || '' : '';
  const id = url.searchParams.get('car') || anchors[url.hash.slice(1)];
  car = ids.includes(id) ? id : task ? allowed()[0] : 'trx';
  refresh(true);
}
function animate(el, start, duration) {
  if(reduced.matches || !el.animate) return;
  return el.animate([start, {opacity:1,transform:'none'}], {duration, easing:'cubic-bezier(.2,.72,.22,1)'});
}

function mute() {
  player.pause();
  sound.setAttribute('aria-pressed','false');
  $('button#sound span').textContent = 'Слушать V8';
}
function message(text) {
  $('#message').hidden = !text;
  $('#message').textContent = text;
}
function play() {
  const clip = cars[car].audio;
  if(!clip) return;
  if(sound.getAttribute('aria-pressed')==='true') { mute(); return; }
  message('');
  if(currentAudio!==clip) {
    player.src = 'media/'+clip+'.m4a';
    currentAudio = clip;
  } else player.currentTime=0;
  sound.setAttribute('aria-pressed','true');
  $('button#sound span').textContent='Остановить';
  player.play().catch(error=>{
    if(currentAudio!==clip || error.name==='AbortError' || sound.getAttribute('aria-pressed')!=='true') return;
    mute(); message('Запись не открылась. Попробуй ещё раз.');
  });
}
player.addEventListener('ended', mute);
sound.addEventListener('click', play);

function showPhoto(id, first) {
  const c = cars[id];
  const variant = currentTrip()?.choices[id] || c;
  const shot = narrow.matches && variant.small || variant.photo;
  const frame = $('.pictures');
  const token = ++imageToken;
  const current = frame.lastElementChild;
  if(current?.getAttribute('src')===shot.path) {
    current.dataset.tripShot=task || 'all';
    current.dataset.shot=id;
    current.title=current.alt=shot.alt;
    current.style.setProperty('--x',shot.x+'%');
    return;
  }
  function swap(photo, retry) {
    const img = new Image(photo.w,photo.h);
    img.title=img.alt=photo.alt;
    img.dataset.shot=id;
    img.dataset.tripShot=task || 'all';
    img.style.setProperty('--x',photo.x+'%');
    if(first) img.fetchPriority='high';
    img.src=photo.path;
    const display = () => {
      if(token!==imageToken) return;
      const prev = frame.lastElementChild;
      // Одновременно на сцене только соседние кадры. Старые загрузки не могут сменить выбор.
      if(prev) {
        prev.title=prev.alt=''; prev.getAnimations().forEach(a=>a.finish());
      }
      frame.replaceChildren(...(prev?[prev]:[]),img);
      if(!prev) return;
      const a=animate(img,{opacity:0,transform:'scale(1.025)'},500);
      if(a) a.finished.then(()=>prev.remove(),()=>prev.remove());
      else prev.remove();
    };
    img.decode().then(display,()=>{
      if(token!==imageToken) return;
      if(img.complete && img.naturalWidth) return display();
      if(retry && photo!==c.photo) return swap(c.photo,false);
      frame.replaceChildren(); message('Фото не загрузилось. Материал можно открыть по ссылке ниже.');
    });
  }
  swap(shot,true);
}

function switchCar(id,{first=false,force=false}={}) {
  clearTimeout(hoverTimer);
  if(!ids.includes(id) || (!force && car===id)) return;
  mute(); message('');
  car=id;
  if(task) remembered[task]=id;
  const c = cars[id], pick=currentTrip()?.choices[id];
  const rows = all('[data-car]');
  for(const row of rows) {
    const active=row.dataset.car===id;
    row.setAttribute('aria-pressed',String(active));
    row.tabIndex = active?0:-1;
  }
  const title=pick?.title || c.title || c.name;
  const byline=pick?.group || c.group || c.make;
  const year = c.year ? [c.label,c.year].filter(Boolean).join(' ') : '';
  const specs=pick?.fact ? [pick.fact] : [c.fact,c.detail].filter(Boolean);
  const join=parts=>parts.filter(Boolean).join(' <i aria-hidden="true"></i> ');
  $('#brand').innerHTML=join([byline,year]);
  $('#carTitle').textContent=title;
  $('#spec').innerHTML=join(specs.map(s=>'<span>'+s+'</span>'));
  $('#open span').textContent=pick?.action || c.action || (c.audio?'Открыть обзор':'Характеристики');
  $('#open').href=pick?.href || c.href;
  const review=$('#denaliReview');
  if(c.review)review.href=c.review;
  review.hidden=!c.review;
  const cost=$('#cost');
  cost.hidden=!c.cost;
  if(c.cost) cost.href=c.cost; else cost.removeAttribute('href');
  const extra=pick?.extra || currentTrip()?.extra;
  if(task){
    const a=$('#extra');
    a.hidden=!extra;
    if(extra){
      a.href=extra[0];
      $('a#extra span').textContent=extra[1];
    } else a.removeAttribute('href');
  }
  sound.hidden=!c.audio;
  if(c.audio) sound.setAttribute('aria-describedby','carTitle');
  else sound.removeAttribute('aria-describedby');
  $('#position').textContent=task ? (visible.indexOf(id)+1)+' / '+visible.length : '';
  $('.controls').hidden=visible.length<2;
  garage.dataset.current=id;
  showPhoto(id,first);
  if(!first){
    animate($('.modeltext'),{opacity:.3,transform:'translateY(7px)'},330);
    announce([c.make,c.name,year,pick?.note,...specs].filter(Boolean).join('. '));
  }
}
function select(id) {
  if(id===car || !visible.includes(id)) return;
  switchCar(id); save();
}
function step(n,focus) {
  if(!visible.length) return;
  const i=visible.indexOf(car);
  select(visible[(i+n+visible.length)%visible.length]);
  if(focus) $('[data-car][aria-pressed=true]').focus();
}


$('#tasks').innerHTML = tripKeys.map(id=>{
  const t=trips[id];
  return `<button data-trip="${id}" aria-controls="directory vehicle editor">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${t.icon}"/></svg>
    <span class="long">${t.label}</span><span class="short">${t.short}</span></button>`;
}).join('');
function listItem(id) {
  const c=cars[id], pick=currentTrip()?.choices[id], name=c.make+' '+c.name;
  const y = c.year?' <small>'+c.year+'</small>':'';
  const thumb=pick?.title ? pick.photo : c.small || c.photo;
  const text=pick ?
    `<img alt="" src="${thumb.path}" width="${thumb.w}" height="${thumb.h}" style="--x:${thumb.x}%">
    <span class="pick-note">${name}<small>${pick.note}</small></span>` :
    `<span>${c.name}</span>${y}`;
  const label=pick ? name+' · '+pick.note : name+(c.year?' '+c.year:'');
  return `<button data-car="${id}" aria-label="${label}" aria-controls="vehicle">${text}${rowArrow}</button>`;
}
function fill() {
  clearTimeout(hoverTimer);
  visible=allowed();
  garage.classList.toggle('no-matches',!visible.length);
  $('#empty').hidden=visible.length>0;
  list.hidden=!visible.length;
  if(!visible.length) {
    mute(); list.replaceChildren(); $('.controls').hidden=true;
    $('#vehicle').inert=true;
    announce('Модель не найдена.');
    return;
  }
  $('#vehicle').inert=false;
  if(task) list.innerHTML=visible.map(listItem).join('');
  else list.innerHTML=brands.map(make=>{
    const group=visible.filter(id=>cars[id].make===make);
    return group.length?`<div class="brand" role="group" aria-label="${make}"><span class="tag">${make}</span>${group.map(listItem).join('')}</div>`:'';
  }).join('');
}
function refresh(first=false){
  const trip=currentTrip();
  garage.dataset.mode=task?'use':'all';
  garage.classList.toggle('searching',searching);
  $('#search').hidden=!searching;
  $('#find').hidden=searching;
  $('#find').setAttribute('aria-expanded',String(searching));
  $('#tasks').hidden=editor.hidden=!task;
  all('[data-mode][aria-controls]').forEach(b=>b.setAttribute('aria-pressed',String(garage.dataset.mode===b.dataset.mode)));
  all('[data-trip]').forEach(b=>b.setAttribute('aria-pressed',String(task===b.dataset.trip)));
  if(task) {
    editor.innerHTML=`<h2>${trip.title}</h2><p>${trip.text}</p><a id="extra" hidden><span></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></a>`;
    if(!first) animate(editor,{opacity:.22,transform:'translateY(5px)'},320);
  }
  fill();
  const selected=visible.includes(car)?car:visible[0] || car;
  switchCar(selected,{first,force:true});
  if(!first && visible.length) animate(list,{opacity:.24,transform:'translateY(6px)'},310);
  if(task) announce([trip.title,...visible.map(id=>cars[id].make+' '+cars[id].name)].join('. '));
}
function switchMode(key, push) {
  if((task===key && !searching) || (key && !tripKeys.includes(key))) return;
  searching=false; query.value='';
  task=key;
  if(key) {
    lastTask=key;
    car=remembered[key]||allowed()[0];
  }
  refresh(); save(push);
}
function search(on) {
  const returning=task;
  garage.classList.remove('show-result');
  task=''; searching=on; query.value='';
  refresh(); save(!!returning);
  if(on) query.focus(); else $('#find').focus({preventScroll:true});
}
function revealCar() {
  if(!singleColumn.matches) return;
  if(searching) {
    query.blur();
    garage.classList.add('show-result'); save();
  }
  garage.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
}
function chooseRow(row){
  clearTimeout(hoverTimer);
  select(row.dataset.car);
  revealCar();
}
$('#find').onclick=()=>search(true);
$('#cancel').onclick=$('#reset').onclick=()=>search(false);
query.onfocus=()=>garage.classList.remove('show-result');
query.oninput=()=>{
  garage.classList.remove('show-result');
  fill();
  if(visible.length) {
    switchCar(visible.includes(car)?car:visible[0],{force:true});
    announce('Моделей найдено — '+visible.length+'. '+cars[car].make+' '+cars[car].name);
  }
  save();
};
garage.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b) return;
  const d=b.dataset;
  if(d.mode) switchMode(d.mode==='use'?lastTask:'',true);
  if(d.trip) switchMode(d.trip,false);
  if(d.car) chooseRow(b);
  if(d.step) step(Number(d.step));
});
// Небольшая пауза даёт провести мышь через список, не перебирая все машины.
list.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse' || singleColumn.matches || !matchMedia('(hover:hover)').matches) return;
  const row=e.target.closest('[data-car]');
  if(!row || row.contains(e.relatedTarget)) return;
  clearTimeout(hoverTimer);
  hoverTimer=setTimeout(()=>{
    if(row.isConnected && row.matches(':hover') && document.activeElement!==query) select(row.dataset.car);
  },210);
});
list.addEventListener('pointerout',e=>{
  const row=e.target.closest('[data-car]');
  if(row && !row.contains(e.relatedTarget)) clearTimeout(hoverTimer);
});
document.addEventListener('keydown',e=>{
  if(e.metaKey || e.ctrlKey || e.altKey || $('.pt-head.pt-open') || e.target.closest('.pt-head')) return;
  clearTimeout(hoverTimer);
  if(e.key==='Escape'){
    if(searching) {e.preventDefault(); search(false);}
    else if(sound.getAttribute('aria-pressed')==='true') mute();
    else if(task){ switchMode('',false); $('[data-mode="all"][aria-controls]').focus(); }
    return;
  }
  if(e.target===query){
    if(e.key==='Enter' && visible.length) {
      e.preventDefault();
      chooseRow($('[data-car][aria-pressed="true"]'));
      $('#open').focus({preventScroll:true});
    } else if(e.key==='ArrowDown' && visible.length) {
      e.preventDefault(); $('[data-car][aria-pressed="true"]').focus();
    }
    return;
  }
  if(e.key==='/' && !e.shiftKey) {
    e.preventDefault(); search(true);
    garage.scrollIntoView({block:'start'}); return;
  }
  const b=e.target.closest('button');
  const dx={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
  const edge=e.key==='Home' || e.key==='End';
  if(!dx && !edge) return;
  if(b?.matches('[data-mode],[data-trip]')) {
    const buttons=Array.from(b.parentElement.children);
    let n=dx;
    if(b.dataset.trip&&!singleColumn.matches&&['ArrowDown','ArrowUp'].includes(e.key)) n*=2;
    const i=edge?(e.key==='Home'?0:buttons.length-1):(buttons.indexOf(b)+n+buttons.length)%buttons.length;
    e.preventDefault(); buttons[i].focus(); buttons[i].click();
  } else if(b?.matches('[data-car],[data-step],#sound') ||
    (['ArrowLeft','ArrowRight'].includes(e.key) && (e.target===document.body || e.target.closest('#vehicle')) && garage.getBoundingClientRect().bottom>innerHeight/2)){
    e.preventDefault();
    const focus=b?.hasAttribute('data-car');
    if(edge) {
      select(visible[e.key==='Home'?0:visible.length-1]);
      if(focus) $('[data-car][aria-pressed=true]').focus();
    } else {
      step(dx,focus);
      if(b?.id==='sound' && sound.hidden) $('[data-step="1"]').focus();
    }
  }
});
const vehicle=$('#vehicle');
let start;
vehicle.addEventListener('touchstart',e=>{
  start=e.touches.length===1 && !e.target.closest('a,button') ? e.touches[0] : null;
},{passive:true});
vehicle.addEventListener('touchcancel',()=>{start=null},{passive:true});
vehicle.addEventListener('touchend',e=>{
  if(!start) return;
  const dx=start.clientX-e.changedTouches[0].clientX, dy=start.clientY-e.changedTouches[0].clientY;
  start=null;
  if(Math.abs(dx)>=48 && Math.abs(dy)<Math.abs(dx)*.6) step(dx>0?1:-1);
},{passive:true});

document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a || a.origin!==location.origin || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if(a.pathname.endsWith('/catalog.html') || a.pathname===location.pathname) return;
  const back={from:a.pathname,search:location.search};
  if(searching) {
    back.query=query.value;
    back.result=garage.classList.contains('show-result');
  }
  try { sessionStorage.setItem(keyName,JSON.stringify(back)); } catch {}
});
const quiet=()=>{clearTimeout(hoverTimer);mute();};
addEventListener('pagehide',quiet);
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet();});
addEventListener('popstate',()=>{if(location.hash!=='#content') restore();});
narrow.addEventListener('change',()=>showPhoto(car,false));
restore(true); save();
$('#fallback').remove();
garage.hidden=false;
if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting) quiet();
}).observe(vehicle);
})();
