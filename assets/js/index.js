const editions = {
  usa:{label:"США",longitude:-96,latitude:37,tone:"#ff8649",subtitle:"Американские пикапы",makes:["Ram","Ford"],models:["trx","limited","raptor"],available:true},
  deu:{label:"Германия",longitude:10,latitude:51,tone:"#acd5fa",subtitle:"Немецкие автомобили",makes:["Audi","Mercedes-Benz","Porsche","BMW"],models:[],available:false}
};
// Редакционная подборка, рынок предложения и налоговый режим — разные свойства.
const fleet = [
 {id:'trx',series:"Ram 1500",name:"TRX SRT",brief:"6,2 л HEMI V8 · 777 hp",engine:"6,2 л HEMI V8",year:2027,market:"US",profile:"ruTruck26",mpg:12,grade:'98+',tone:'#ff874c',ground:'#231a12',photo:'media/season/trx-road.jpg',slug:'ram-srt-trx',caption:'Ram 1500 TRX SRT в прыжке на грунтовой трассе',basis:"Базовая версия. К $99 995 на старте заказов прибавлено $2 795 за доставку по США. Пакет Bloodshot не включён.",links:[
 ["Ram · стартовая цена и доставка","https://www.ramtrucks.com/news/2027-ram-1500-trx-srt-orders-open.html"],
 ["Ram · 777 hp и полная масса","https://www.ramtrucks.com/2027/ram-1500/trx/faq.html"],
 ["EPA · 2027, Ram 1500 4WD 6.2","https://www.fueleconomy.gov/feg/noframes/50402.shtml"]]},
 {id:'limited',series:"Ram 1500",name:"Limited",brief:"5,7 л HEMI V8 · Выхлоп G/T",pack:"Night Edition",engine:"5,7 л HEMI V8",year:2026,market:"US",profile:"ruTruck26",mpg:18,grade:'95',tone:'#bcdff6',ground:'#102231',photo:'media/season/limited-road.jpg',slug:'ram-1500',caption:'Чёрный Ram 1500 Limited Night Edition на городской улице',basis:"Пример 2026 года с 5.7 HEMI eTorque и Night Edition. Заводская наклейка VIN …413179 включает опции и доставку до дилера. Цвет машины из сметы — Forged Blue Metallic. Уточните цену и сборы по своему счёту.",links:[
 ["Ram · цена и опции Limited","https://www.ramtrucks.com/hostd/windowsticker/getWindowStickerPdf.do?vin=1C6SRFHT4TN413179"],
 ["Ram · двигатель","https://www.ramtrucks.com/towing/engine-performance/2026/ram-1500-4x4.html"],
 ["EPA · 2026, Ram 1500 4WD 5.7","https://www.fueleconomy.gov/feg/noframes/49421.shtml"]]},
 {id:'raptor',series:"Ford F-150",name:"Raptor R",brief:"5,2 л V8 · 720 hp",engine:"5,2 л V8",year:2026,market:"US",profile:"ruTruck26",mpg:12,grade:'98+',tone:'#ffd38e',ground:'#282115',photo:'media/season/ford-road.jpg',slug:'ford-raptor-r',caption:'Ford F-150 Raptor R проходит песчаный поворот',basis:"Полная сумма по заводской наклейке с пакетом R, опциями и доставкой по США. Фотография модели 2024 года.",links:[
 ["Ford · заводская наклейка, EPA и масса","https://www.windowsticker.forddirect.com/windowsticker.pdf?vin=1FTFW1RJ7TFC12499"],
 ["Ford · двигатель","https://www.ford.com/trucks/f150/2026/models/raptor/"]]}
];
const fuelWeek=benchmark.moscowFuel;
const fuelDate=fuelWeek.date.split('-').reverse().join('.');
document.getElementById('fuel-date').textContent='Базовые цены топлива в Москве на '+fuelDate+'.';
const commonLinks=[
 ["Банк России · "+calculationDate,ratesUrl],
 ["Росстат · цены на топливо в Москве, "+fuelDate,fuelWeek.source],
 ["Классификация пикапов · п. 186","https://sudact.ru/law/prikaz-fts-rossii-ot-17112021-n-995/prilozhenie/186/"],
 ["ЕТТ ЕАЭС · группа 87, стр. 76 и 84","https://eec.eaeunion.org/comission/department/catr/ett/ru.2022/ru.87_2022_22.01.2026.pdf#page=76"],
 ["ТК ЕАЭС · личный ввоз, ст. 267","https://www.consultant.ru/document/cons_doc_LAW_215315/ae273ad0ad6c4c6beb14c7505dc0666d58ef992c/"],
 ["Решение № 107 · приложение 2, таблица 2","https://www.alta.ru/tamdoc/17sr0107/"],
 ["ТК ЕАЭС · статья 40","https://www.consultant.ru/document/cons_doc_LAW_215315/66248a91f91265e74f977a3bb45a5ec7cabbc456/"],
 ["ФНС · ставка НДС","https://www.nalog.gov.ru/rn77/about_fts/about_nalog/16594097/"],
 ["НК РФ · база НДС, ст. 160","https://www.consultant.ru/document/cons_doc_LAW_28165/89772e2c0ed2c4c82e26fdcfa069356922d887ee/"],
 ["ФНС · подакцизные товары","https://www.nalog.gov.ru/rn77/taxation/taxes/akciz/"],
 ["Сбор за оформление · ПП № 1637","https://www.consultant.ru/document/cons_doc_LAW_491874/92d969e26a4326c5d02fa79b8f9cf4994ee5633b/"],
 ["Утильсбор · ПП № 1291, раздел II","https://law.tks.ru/document/830618"],
 ["Москва · закон № 33","https://www.mos.ru/upload/documents/files/6513/ZakongMoskviot09072008N33%28redot01112025%29.pdf"],
 ["Ограничения на экспорт · BIS","https://www.bis.gov/regulations/ear/746"]
];



const preset={rate:benchmark.rates.USD,freight:5600,other:0,km:18500,prices:fuelWeek.prices,mode:'self'};
const currentRef=c=>benchmark.rows.find(t=>t.id===featured[c.id]);
for(const c of fleet){
 const {usd,lb,hp}=currentRef(c);
 Object.assign(c,{price:usd,lb,hp});
}
const defaults=()=>({...preset,prices:{...preset.prices},byId:Object.fromEntries(fleet.map(c=>[c.id,{usd:currentRef(c).usd,litres:Math.round(235.214583/c.mpg*100)/100,hp:c.hp}]))});
function quote(c,s){
 const e=currentRef(c),{usd,litres,hp}=s.byId[c.id],gas=s.prices[c.grade];
 const calc=importRules.calculate(e,{...importRules.params(e,s.mode),usd,freight:s.freight,fx:s.rate,bank:s.rate,other:s.other});
 const tax=hp*85,fuel=Math.round(s.km*Math.round(litres*100)*Math.round(gas*100)/1000000),year=fuel+tax;
 return {...calc,price:calc.purchase,base:calc.value,tax,fuel,year,month:Math.round(year/12),gas,litres,usd,hp};
}


const [stage,jump,road,split,handle,play,inside,sound,menu,links] =
 ['stage','jump','road','split','handle','play','inside','sound','menu','links'].map(id=>document.getElementById(id));
// Один вариант на оба ракурса, даже если связь изменится в середине проезда.
let filmSize;
function coverSize(){
 if(filmSize===undefined){
  const mobile=location.protocol!=='file:'&&matchMedia('(max-width:760px)').matches;
  filmSize=window.poltonnyCover?.compact(jump)?'-light':mobile?'-mobile':'';
 }
 return filmSize;
}
const film=document.getElementById('cabin-film');
let ready=false;
function setFraming(){
 film.className='shot'+(film.currentTime>=13.6?' dash':film.currentTime>=9.5?'':film.currentTime>=4.4?' wheel':'');
}
function align(){
 if(!ready||!cabinOpen)return;
 // Сервер без поддержки Range может сообщать только нулевую точку.
 // Перемотка за доступный диапазон в этом случае запускает первый кадр заново.
 const t=road.currentTime;
 if(!film.seeking&&Math.abs(t-film.currentTime)>.12){
  for(let j=0;j<film.seekable.length;j++){
   if(t>=film.seekable.start(j)&&t<=film.seekable.end(j)){
    film.currentTime=t;break;
   }
  }
 }
 setFraming();
}
function syncFilms(){
 if(!cabinOpen||!ready || road.hidden || road.paused || road.ended)return;
 align();
 film.play().catch(()=>{film.hidden=true});
}
film.onloadeddata=()=>{ready=true;syncFilms()};
film.onplaying=()=>{film.hidden=road.hidden||!cabinOpen};
film.onerror=()=>{ready=false;film.hidden=true};
function prepareCabin(){
 if(film.getAttribute('src'))return;
 film.preload='auto';
 const url='media/season/cabin'+coverSize()+'.mp4';
 if(filmSize==='-light'){window.poltonnyCover.prepare(film,url);return}
 film.src=url;
 film.load();
}
function prepareWebRoad(){
 if(road.getAttribute('src'))return;
 const url='media/season/road'+coverSize()+'.mp4';
 if(filmSize==='-light')return window.poltonnyCover.prepare(road,url);
 road.src=url;
}
function prepareRoad(){
 return prepareWebRoad();
}
road.addEventListener('playing',()=>{road.hidden=false;syncFilms()});
road.addEventListener('pause',()=>film.pause());
road.addEventListener('waiting',()=>film.pause());
road.addEventListener('seeked',align);
road.addEventListener('timeupdate',()=>{if(!road.paused)align()});
function updateFraming(){
 setFraming();
 film.requestVideoFrameCallback(updateFraming);
}
if(film.requestVideoFrameCallback)film.requestVideoFrameCallback(updateFraming);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let context, filter, gain, frame, cabinOpen=false, enabled=false, timer;
let scrollVolume=1;function mix(){
 if(!context)return;
 const cabin=1-Number(split.value)/100;
 const amount=1-Math.pow(1-cabin,2);
 filter.frequency.setTargetAtTime(19500*Math.pow(0.028,amount),context.currentTime,.045);
 gain.gain.setTargetAtTime(enabled ? scrollVolume*(.86-.54*amount) : 0,context.currentTime,.04);
}
function place(value){
 split.value=value;
 const position=Number(split.value);
 stage.style.setProperty('--cut',position+'%');
 split.setAttribute('aria-valuetext','Салон занимает '+(100-position)+'% кадра');
 const offset=innerWidth<761?0:(position-100)*.46;
 jump.style.left=road.style.left=offset+'%';
 mix();
}
function cabin(show){
 cancelAnimationFrame(frame);
 cabinOpen=show;
 if(show){prepareCabin();if(ready){align();syncFilms()}}
 inside.textContent=show?'На дорогу →':'В салон →';
 inside.setAttribute('aria-pressed',String(show));
 split.hidden=handle.hidden=!show;
 const start=performance.now(),from=Number(split.value),to=show?(innerWidth<761?17:56):100;
 function slide(now){
  const t=reduced.matches?1:Math.min(1,(now-start)/670);
  place(from+(to-from)*(1-(1-t)**3));
  if(t<1)frame=requestAnimationFrame(slide);else if(!show){film.pause();film.hidden=true}
 }
 slide(start);
}
function poster(){
 film.pause();
 film.hidden=true;
 road.hidden=true;
 play.textContent='Повторить ↻';
}
let startTicket=0;
function waitingForRoad(waiting){
 if(waiting){
  play.setAttribute('aria-busy','true');
  play.setAttribute('aria-label','Идёт загрузка. Отменить запуск');
  play.textContent='Загрузка ×';
 }else if(play.hasAttribute('aria-busy')){
  play.removeAttribute('aria-busy');
  play.removeAttribute('aria-label');
  play.textContent='Проезд ▷';
 }
}
async function run(){
 clearTimeout(timer);
 const attempt=++startTicket;
 try{
  const pending=prepareRoad();
  if(pending){
   if(filmSize==='-light')waitingForRoad(true);
   await pending;
   waitingForRoad(false);
  }
  if(startTicket!==attempt||parked||document.hidden)return;
  if(road.ended)road.currentTime=0;
  await road.play();
 }catch{if(road.paused)poster()}
}
road.onplaying=()=>{play.textContent='Пауза Ⅱ'};
road.onpause=()=>{play.textContent='Дальше ▷'};
road.onended=poster;
road.onerror=()=>{poster();play.textContent='Видео недоступно';sound.hidden=true;play.disabled=true};
play.onclick=()=>{
 clearTimeout(timer);
 if(play.hasAttribute('aria-busy')){startTicket++;waitingForRoad(false);return}
 if(!road.paused){film.pause();road.pause();return}
 if(enabled)context.resume();
 run();
};
function mute(){
 enabled=false;
 road.muted=true;
 sound.textContent='Включить звук';
 sound.setAttribute('aria-pressed','false');
 mix();
}
sound.onclick=async()=>{
 clearTimeout(timer);
 if(enabled){mute();return}
 try{
  if(!context){
   context=new AudioContext();
   const source=context.createMediaElementSource(road);
   filter=context.createBiquadFilter();
   filter.type='lowpass';
   filter.Q.value=-3;
   gain=context.createGain();
   gain.gain.value=0;
   source.connect(filter).connect(gain).connect(context.destination);
  }
  await context.resume();
  enabled=true;
  mix();
  road.muted=false;
  sound.textContent='Выключить звук';
  sound.setAttribute('aria-pressed','true');
  if(road.paused||road.duration-road.currentTime<2){
   road.currentTime=0;
   run();
  }
 }catch{mute();sound.textContent='Звук недоступен'}
};
split.oninput=()=>{cancelAnimationFrame(frame);place(Math.max(8,Math.min(92,Number(split.value))))};
inside.onclick=()=>{
 const show=!cabinOpen;
 cabin(show);
 if(show && !reduced.matches && (road.ended || road.hidden || (!road.paused && road.duration-road.currentTime<1.6))){
  road.currentTime=0;
  run();
 }
};
menu.onclick=()=>{
 const opened=links.classList.toggle('open');
 menu.setAttribute('aria-expanded',String(opened));
 if(opened)links.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('focusin',ev=>{
 if(links.classList.contains('open')&&!links.contains(ev.target)&&ev.target!==menu){
  links.classList.remove('open');menu.setAttribute('aria-expanded','false');
 }
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
 if(links.classList.contains('open')){
  links.classList.remove('open');menu.setAttribute('aria-expanded','false');
  menu.focus({preventScroll:true});
 }else if(cabinOpen)cabin(false);
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearTimeout(timer);road.pause();mute()}
});
reduced.onchange=()=>{if(reduced.matches){clearTimeout(timer);startTicket++;waitingForRoad(false);road.pause();poster();road.currentTime=0;cabin(cabinOpen)}};

const homeSections=['#cost','#models','#story','#issue'];
if(!reduced.matches&&!navigator.connection?.saveData&&!document.hidden&&!homeSections.includes(location.hash))timer=setTimeout(run,1150);
const by=id=>document.getElementById(id);
const garage=by('garage'),photo=by('photo'),info=by('panel'),strip=by('choices'),foot=document.querySelector('#opening>footer'),main=by('opening');
const cars=fleet.map(c=>[c.series+(c.pack?" · "+c.pack:""),c.name,c.brief,c.slug]);
const buttons=[...strip.children];
let active=0,startX,startY;
const tones=by('tones');
const takeFiles=['trx','limited-gt','ford'];
function readTake(i){
 return fetch('media/season/'+takeFiles[i]+'.m4a').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()});
}
let bus,live,requestId=0,policy='manual';
const buffers=[];
async function loadTake(i){
 const bytes=await readTake(i);
 // Некоторые сборки WebKit проигрывают AAC в плеере, но не в decodeAudioData.
 // Декодер забирает буфер, поэтому для запасного плеера сохраняем исходные байты.
 try{return await bus.decodeAudioData(bytes.slice(0))}
 catch{return new Blob([bytes],{type:'audio/mp4'})}
}
function refreshSound(){
 tones.textContent=policy==='on'?'Выключить звук':policy==='off'?'Включить звук':'Звук мотора';
 tones.setAttribute('aria-pressed',String(policy==='on'));
 by('credits').textContent=['Звук TRX SRT','Звук 5.7 HEMI G/T','Звук Raptor R'][active];
}
function stopCue(){
 ++requestId;
 if(!live)return;
 const t=bus.currentTime,{node,vol,media,release}=live;
 live=null;vol.gain.cancelScheduledValues(t);vol.gain.setTargetAtTime(0,t,.015);
 if(!media)node.stop(t+.075);
 else if(document.hidden)release();
 else setTimeout(release,75);
}
async function cue(){
 stopCue();
 if(policy==='off'||document.hidden||garage.inert)return;
 const ticket=requestId,i=active;
 let attempt,release;
 const failed=()=>{
  release?.();
  // Отменённый плеер не должен сбрасывать запись, уже выбранную повторно.
  if(attempt&&buffers[i]===attempt&&(!release||ticket===requestId))buffers[i]=null;
  if(ticket===requestId){
   policy='manual';refreshSound();tones.textContent='Повторить звук';
  }
 };
 try{
  bus=bus||context||new AudioContext();
  await bus.resume();
  if(ticket!==requestId)return;
  if(!buffers[i])buffers[i]=loadTake(i);
  attempt=buffers[i];
  const buffer=await attempt;
  if(ticket!==requestId||document.hidden||garage.inert)return;
  const media=buffer instanceof Blob?new Audio():null;
  const node=media?bus.createMediaElementSource(media):bus.createBufferSource();
  const vol=bus.createGain();
  let url,closed=false;
  release=()=>{
   if(closed)return;
   closed=true;
   if(live?.node===node)live=null;
   node.disconnect();vol.disconnect();
   if(media){
    media.onerror=media.onended=null;media.pause();media.removeAttribute('src');
    if(url)URL.revokeObjectURL(url);
   }
  };
  vol.gain.value=.84;node.connect(vol);vol.connect(bus.destination);
  live={node,vol,i,media,release};
  if(media){
   media.onended=release;media.onerror=failed;
   url=URL.createObjectURL(buffer);media.src=url;
   await media.play();
   if(ticket!==requestId||closed)return;
  }else{
   node.buffer=buffer;node.onended=release;node.start(bus.currentTime+.075);
  }
  policy='on';refreshSound();
 }catch{failed()}
}
tones.onclick=()=>{
 if(policy==='on'){
  policy='off';stopCue();mute();refreshSound();
 }else{
  // A deliberate press cancels the previous mute before cue checks the policy.
  policy='on';refreshSound();cue();
 }
};
const toggleCover=sound.onclick;
sound.onclick=async()=>{await toggleCover();policy=enabled?'on':'off';refreshSound()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCue()});
by('credits').onclick=()=>by('sources').showModal();
by('dismiss').onclick=()=>by('sources').close();
function fetchPhoto(img){
 if(!img?.dataset.photo)return;
 img.src=img.dataset.photo;
 delete img.dataset.photo;
}
function selectCar(i,playCue=true){
 fetchPhoto(photo.children[i]?.firstElementChild);

 const change=i!==active,previous=active;
 active=i;garage.dataset.car=i;
 const [brand,name,spec,slug]=cars[i];
 by('brand').textContent=brand;by('name').textContent=name;by('spec').textContent=spec;
 by('season-compare').href='compare.html?a='+slug+'&b='+(slug==='ram-1500'?'ford-f150':slug==='ford-raptor-r'?'ram-srt-trx':'ford-raptor-r');
 by('details').href=({limited:'limited.html',trx:'trx-srt.html',raptor:'raptor-r.html'})[fleet[i].id]||'models.html#'+slug;
 if(change&&!reduced.matches)info.animate([{opacity:.3,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:350});
 buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));photo.children[j].classList.toggle('on',i===j);photo.children[j].classList.toggle('last',j===previous&&change);photo.children[j].setAttribute('aria-hidden',String(i!==j))});
 refreshSound();if(playCue)cue();if(change)window.dispatchEvent(new Event('carselect'));
}
garage.dataset.mode='1';
buttons.forEach((b,i)=>b.onclick=()=>selectCar(i));
document.addEventListener('keydown',e=>{
 if(document.querySelector("dialog[open]")||garage.inert||e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();selectCar((active+(e.key==='ArrowRight'?1:2))%3);buttons[active].focus({preventScroll:true})
});
garage.ontouchstart=e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY};
garage.ontouchend=e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>50&&Math.abs(dx)>1.6*Math.abs(e.changedTouches[0].clientY-startY)){e.preventDefault();selectCar((active+(dx<0?1:2))%3)}};

selectCar(0,false);

const section=by('estimate'),sheet=by('sheet'),drawer=by('drawer'),paper=by('paper');
const qs=new URLSearchParams(location.search);
let state=defaults(), period='year';
// Только в этой вкладке. Никаких пользовательских цен в строке запроса.
const handoff=estimateSession.read('handoff');
estimateSession.write('handoff',null);
// Кнопка «Назад» может заново загрузить главную вместо восстановления вкладки.
const fromHistory=['back_forward','reload'].includes(performance.getEntriesByType('navigation')[0]?.type);
let savedCar;
{
 try{
  const saved=estimateSession.read('home')||{state:defaults()};
  if(saved?.state){
   const from=saved.state;
   if(fleet.some(c=>c.id===saved.car))savedCar=saved.car;
   const pick=(obj,src,k,min,max)=>{
    const v=src?.[k];
    const scale=k==='rate'?10000:k==='hp'||k==='km'?1:100;
    if(Number.isFinite(v)&&v>=min&&v<=max&&Math.abs(v*scale-Math.round(v*scale))<0.00001)obj[k]=v;
   };
   pick(state,from,'rate',1,500);
   pick(state,from,'freight',0,100000);
   pick(state,from,'other',0,10000000);
   pick(state,from,'km',0,60000);
   if(state.km%500)state.km=preset.km;
   if(['self','general'].includes(from.mode))state.mode=from.mode;
   if(saved.period==='month')period='month';
   for(const c of fleet){
    pick(state.prices,from.prices,c.grade,1,500);
    const now=state.byId[c.id],before=from.byId?.[c.id];
    pick(now,before,'usd',1,1000000);
    pick(now,before,'litres',1,100);
    pick(now,before,'hp',251,2000);
    if(handoff?.simple&&handoff.car===c.id&&qs.get('car')===c.id&&qs.get('return')==='1'){
     pick(now,handoff,'usd',1,1000000);
     pick(state,handoff,'rate',1,500);
     pick(state,handoff,'freight',0,100000);
     pick(state,handoff,'other',0,10000000);
     if(['self','general'].includes(handoff.mode))state.mode=handoff.mode;
    }
   }
  }
 }catch{}
}
const saveInputs=()=>{
 return estimateSession.write('home',{state,period,car:fleet[active].id})
};
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(!a)return;
 const u=new URL(a.href,location.href);
 if(saveInputs()||u.searchParams.get('from')!=='home')return;
 // Blocked tab storage. Keep private inputs out of the URL and make the fallback explicit.
 u.searchParams.set('draft','off');
 a.href=u.href;
},true);
window.addEventListener('pagehide',()=>{
 saveInputs();
 // Сохраняем позицию именно этой записи истории, без суммы и других полей.
 try{history.replaceState({...history.state,homeY:scrollY},'')}catch{}
});

const requestedCar=fromHistory&&savedCar?savedCar:qs.get('car')||savedCar;
const chosen=fleet.findIndex(c=>c.id===requestedCar);
if(chosen>0)selectCar(chosen,false);
const formats=[0,1,2,3,4].map(d=>new Intl.NumberFormat('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'}));
const fmt=(v,d=0)=>formats[d].format(v);
const rub=n=>fmt(Math.round(n))+' ₽',usd=n=>'$'+fmt(n,Number.isInteger(n)?0:2),num=n=>fmt(n,2);
const el=(selector,parent=sheet)=>parent.querySelector(selector);
const series=c=>c.series+' · '+c.year+(c.pack?' · '+c.pack:'');
const pic=(c,eager=true)=>'<img class="cost-img '+c.id+'" decoding="async" '+(eager?'src':'data-photo')+'="'+c.photo+'" alt="'+c.caption+'" draggable="false">';
const field=(a,b)=>`<div class="line"><span>${a}</span><b>${b}</b></div>`;
const adjust=(label='Изменить расчёт',i=active)=>`<button data-adjust="${i}" class="edit">${label}<span aria-hidden="true">↗</span></button>`;

function chooseModel(){
 by('drawname').textContent='Выберите модель';
 drawer.style.setProperty('--ink',fleet[active].tone);
 paper.innerHTML=fleet.map((c,i)=>`<button class="option" data-n="${i}" aria-pressed="${i===active}">
  <span>${pic(c)}</span><span>${c.series} ${c.name}<small>${c.pack?c.pack+' · ':''}${c.year} · ${c.engine}</small></span>
  <b aria-hidden="true">${i===active?'✓':'→'}</b></button>`).join('');
 paper.querySelectorAll('.option').forEach(b=>b.onclick=()=>{
   drawer.close();
   if(+b.dataset.n!==active)selectCar(+b.dataset.n,false);
   el('.first').focus({preventScroll:true});
 });
 showDrawer();
}
// Only version and mode travel through the URL. Browser storage is scoped to this tab.
function fullCalculator(c){
 return 'calculator.html?engine='+featured[c.id]+'&mode='+state.mode+'&from=home';
}
function spread(c,z){
 const ask=guides(featured[c.id])[0];
 const custom=state.other||z.usd!==c.price||state.freight!==preset.freight||state.rate!==preset.rate;
 return `<div class="spread">
  <div class="plate">
   <div class="pan">${pic(c,false)}</div>
   <a class="back" href="#models"><span aria-hidden="true">↑</span> К моделям</a>
   <div class="identity">
    <div class="micro">${series(c)}</div>
    <h2><button class="first" aria-haspopup="dialog" aria-label="Сменить модель, выбрана ${c.name}">${c.name}
     <svg aria-hidden="true" viewBox="0 0 20 12"><path d="M1 1l9 9 9-9" fill="none" stroke="currentColor" stroke-width="2"/></svg></button></h2>
    <div>${c.engine} &nbsp; / &nbsp; ${c.hp} hp &nbsp; / &nbsp; 4×4</div>
   </div>
  </div>
  <div class="invoice">
   <div class="invoice-body">
    <div class="micro">Объявления Москвы · ${marketDate}</div>
    <div class="sum">${marketRange(ask)}</div>
    <button data-how data-market class="seller"><span>${ask?ask.status+' · '+ask.count+' предложения · Как считали':'Как собираем цены'}</span><b aria-hidden="true">↗</b></button>
    <small class="supplier-note excluded">${supplierNotice}</small>
    <div class="calc-label">${state.mode==='self'?'Личный ввоз':'Общий порядок'} · пример для 8704</div>
    <div class="lines">
     ${field('Машина в США · '+usd(z.usd),rub(z.price))}
     ${field('Доставка · '+usd(state.freight),rub(z.shipping))}
     <button data-how class="line"><span>Платежи при ввозе ↗</span><b>${rub(z.gov)}</b></button>
     ${state.other?field('Расходы в РФ',rub(state.other)):''}
     <button data-how class="line subtotal"><span>По этим статьям ↗</span><b>${rub(z.total)}</b></button>
     <p class="excluded">${state.other?'Учтены только введённые расходы.':'Без оформления документов и доставки по РФ.'} ${state.freight===preset.freight?'Перевозка условная.':''}</p>
    </div>
    <div class="running">
     <div class="periods" role="group" aria-label="Период расходов">
      <button data-period="year" aria-pressed="${period==='year'}">За год</button>
      <button data-period="month" aria-pressed="${period==='month'}">В месяц</button>
     </div>
     <div class="recurring">
      <div>Топливо и налог <small id="periodName"></small></div>
      <strong id="runningPrice"></strong>
      <span class="sr" id="announce" role="status" aria-atomic="true"></span>
     </div>
    </div>
    <div class="distance">
     <label for="mileage">Пробег за год <strong id="distance"></strong></label>
     <input type="range" min="0" max="60000" step="500" value="${state.km}" id="mileage" aria-label="Пробег за год">
    </div>
    ${adjust()}
    <a id="extended" href="${fullCalculator(c)}">${estimateSession.read('full.'+featured[c.id])?'К сохранённой полной смете':'Все '+benchmark.rows.length+' версий и платежи'} ↗</a>
   </div>
  </div>
 </div>`;
}
let announceTimer;
// Новая сумма доступна сразу. Движение только у изменившихся разрядов.
function updateKm(action){
 const range=by('mileage'), output=by('runningPrice');
 range.style.setProperty('--pct',state.km/600+'%');
 range.setAttribute('aria-valuetext',fmt(state.km)+' км за год');
 by('distance').textContent=fmt(state.km)+' км';
 const value=quote(fleet[active],state)[period],label=period==='year'?'за год':'в среднем за месяц';
 const before=Number(output.dataset.value);
 output.dataset.value=value;
 output.classList.toggle('big',value>=1e6);
 by('periodName').textContent=label;
 clearTimeout(announceTimer);
 announceTimer=setTimeout(()=>by('announce').textContent='Топливо и налог '+label+' — '+rub(value),action==='range'?240:0);
 const formatted=rub(value);
 output.getAnimations({subtree:true}).forEach(a=>a.cancel());
 output.textContent=formatted;
 if(!action||reduced.matches||!Number.isFinite(before)||before===value)return;
 const direction=value>before?1:-1;
 if(action==='period'){
  output.animate([{opacity:.35,transform:'translateY('+(direction*.23)+'em)'},{opacity:1,transform:'translateY(0)'}],
                 {duration:245,easing:'cubic-bezier(.18,.75,.25,1)'});
  return;
 }
 // Неизменившиеся старшие разряды и знак валюты остаются неподвижны.
 const from=rub(before), split=formatted.length-2;
 let n=0;
 while(n<split&&from.length===formatted.length&&from[n]===formatted[n])n++;
 const digits=document.createElement('span');
 digits.textContent=formatted.slice(n,split);
 digits.style.display='inline-block';
 output.replaceChildren(formatted.slice(0,n),digits,formatted.slice(split));
 digits.animate([{opacity:.84,transform:'translateY('+(direction*.12)+'em)'},{opacity:1,transform:'translateY(0)'}],
                {duration:155,easing:'cubic-bezier(.18,.74,.25,1)'});
}
function display(){
 const c=fleet[active];
 section.style.setProperty('--ink',c.tone);section.style.setProperty('--land',c.ground);
 sheet.innerHTML=spread(c,quote(c,state));
 const calculatorPath=by('extended').getAttribute('href');
 document.querySelector('a.calc').href=calculatorPath;
 by('issue-calc').href=calculatorPath;
 const toggles=sheet.querySelectorAll('[data-period]');
 for(const button of toggles)button.onclick=()=>{
   if(period===button.dataset.period)return;
   period=button.dataset.period;
   for(const b of toggles)b.setAttribute('aria-pressed',String(b===button));
   updateKm('period');
 };
 by('mileage').oninput=e=>{state.km=Number(e.target.value);updateKm('range')};
 el('.first').onclick=chooseModel;
 updateKm();
 window.dispatchEvent(new Event('spreadchange'));
}
addEventListener('carselect',display);
display();

const linksFor=list=>list.map(([title,url])=>`<a href="${url}" rel="noopener" target="_blank">${title} ↗</a>`).join('');
function report(i,market){
 drawer.style.setProperty("--ink",fleet[i].tone);
 const c=fleet[i],z=quote(c,state);
 by('drawname').textContent='Расчёт и источники';
 paper.innerHTML=`<div class="micro">${series(c)}</div><h2>${c.name}</h2>
 <h3>Москва · ${marketDate}</h3>
 ${guides(featured[c.id]).map(t=>field(t.status+' · '+t.count+' предложения',marketRange(t))).join('')}
 <small class="supplier-note">${supplierNotice}</small>
 <p>${marketNote}</p><p>Выборка относится к модели и мотору. Идентичность всех опций и конкретных VIN установить удалось не во всех случаях. Публикуем данные без названий продавцов и ссылок на объявления.</p>
  <h3 id="import-title">${state.mode==='self'?'Личный ввоз':'Общий порядок'} · 2026</h3>
 <p>Расчёт ниже относится к отдельной машине. Складывать его с ценой продавца не нужно. Покупка и поставка на этих условиях не подтверждены.</p>
 ${field('Стоимость в США',usd(z.usd))}${field('Доставка до границы ЕАЭС',usd(state.freight))}
 ${field('Курс доллара',fmt(state.rate,4)+' ₽')}${field('База пошлины в примере',rub(z.base))}
 ${field('Пошлина · 12,5%',rub(z.duty))}${field('НДС · 22% с базы и пошлины',rub(z.vat))}
 ${field('Оформление',rub(z.clearance))}${field('Утильсбор · 150 000 × '+(c.lb*.45359237>3500?'6,91':'6,6'),rub(z.util))}
 ${field('Всего платежей',rub(z.gov))}${field('Расходы в РФ',rub(state.other))}<strong class="final">${rub(z.total)}</strong>
 <p>Базовый ориентир ${usd(c.price)}. ${c.basis}</p>
 <p>Полная масса по спецификации — ${fmt(c.lb)} фунтов (около ${fmt(Math.round(c.lb*.45359237))} кг). Пример для нового грузового пикапа 8704 с бензиновым мотором свыше 2 800 см³. Для eTorque принято, что мощность ДВС выше максимальной 30-минутной мощности электромотора. Акциз в этом сценарии отсутствует.</p>
 <p>${state.mode==='self'?'Для личного пользования при принятой цене покупки отдельно выделенные перевозка и страхование исключены из стоимости товара. В примере НДС рассчитан с той же стоимости с добавлением пошлины.':'Для общего порядка в базу включена перевозка до места прибытия в ЕАЭС по методу стоимости сделки.'} Возможность поставки и применимость режима проверяются по документам. Ввоз через другие страны ЕАЭС не рассмотрен.</p>
  <p>Если при прочих равных применить только коэффициент утильсбора 2027 года, эта строка увеличится на ${rub(c.lb*.45359237>3500?103500:99000)}. Год выпуска и год расчёта сбора могут различаться.</p>
 <p>Курс ЦБ на ${calculationDate} — ${fmt(benchmark.rates.USD,4)} ₽/$. За перевозку принято $5 600 без котировки. Услуги брокера, сертификацию, хранение, комиссии и доставку внутри РФ нужно оценить отдельно. Дополнительные расходы в РФ прибавляются после платежей. Расходы, входящие в таможенную стоимость, учитывайте в базе.</p>
 <h3>Топливо и налог в Москве</h3>
 ${field('Пробег',fmt(state.km)+' км')}${field('Расход',num(z.litres)+' л/100 км')}${field('АИ-'+c.grade+(z.gas===preset.prices[c.grade]?' · Москва':' · своя цена'),num(z.gas)+' ₽/л')}
 ${field('Топливо за год',rub(z.fuel))}${field('Налог · '+fmt(z.hp)+' л. с. × 85 ₽',rub(z.tax))}
 ${field('За 12 месяцев',rub(z.year))}${field('В среднем за месяц',rub(z.month))}
 <p>Смешанный цикл EPA — ${c.mpg} миль на галлон США. Расход по умолчанию равен 235,214583 ÷ ${c.mpg} с округлением до сотых. Марка топлива выбрана для примера.</p>
 <p>По данным Росстата на ${fuelDate}, в Москве литр АИ-92 в среднем стоил ${num(fuelWeek.prices['92'])} ₽, АИ-95 — ${num(fuelWeek.prices['95'])} ₽, АИ-98 и выше — ${num(fuelWeek.prices['98+'])} ₽, дизеля — ${num(fuelWeek.prices.diesel)} ₽.</p>
 <p>Налог за полный 2026 год без льгот для грузового автомобиля свыше 250 л. с. Мощность в примере численно взята из спецификации США. Для расчёта замените её значением из ЭПТС. ТО, шины, страхование, ремонт и потеря стоимости не входят. Отдельные суммы округлены до рубля.</p>
 ${adjust('Изменить расчёт',i)}
 <a class="line" href="${fullCalculator(c)}">Открыть полный калькулятор ↗</a>
 <h3>Автомобиль</h3>${linksFor(c.links)}
 <h3>Цены и правила</h3>${linksFor(commonLinks)}`;
 showDrawer()
 if(!market){
   const title=by('import-title');
   drawer.scrollTop=title.getBoundingClientRect().top-drawer.getBoundingClientRect().top-el('.drawhead',drawer).offsetHeight-16;
 }
}
function showDrawer(){if(!drawer.open)drawer.showModal();drawer.scrollTop=0;el('.drawhead button',drawer).focus({preventScroll:true})}
function applyChanges(c,next){
 // Reapply only the short fields the reader actually changed.
 for(const car of fleet){
  const key='full.'+featured[car.id],draft=estimateSession.read(key);
  if(!draft?.values)continue;
  const v=draft.values;
  if(c===car&&next.byId[c.id].usd!==state.byId[c.id].usd)v.usd=String(next.byId[c.id].usd);
  if(next.mode!==state.mode)draft.mode=next.mode;
  if(next.rate!==state.rate)v.fx=v.bank=String(next.rate);
  if(next.freight!==state.freight)v.freight=String(next.freight);
  if(next.other!==state.other)v.cost5=String(next.other);
  estimateSession.write(key,draft);
 }
 state=next;
}
function tune(i){
 drawer.style.setProperty("--ink",fleet[i].tone);
 const c=fleet[i],z=quote(c,state);by('drawname').textContent='Параметры расчёта';
 const input=(key,title,v,lo,hi,step=1)=>`<label>${title}<input required type="number" inputmode="${step===1?'numeric':'decimal'}" min="${lo}" max="${hi}" step="${step}" name="${key}" value="${v}"></label>`;
 paper.innerHTML=`<div class="micro">${series(c)}</div><h2>${c.name}</h2>
 <form><label class="mode-label">Условия ввоза<select name="mode"><option value="self">Для личного пользования</option><option value="general">Общий порядок</option></select></label><div class="fields">
 ${input('usd','Цена в США, $',z.usd,1,1000000,.01)}
 ${input('hp','По ЭПТС, л. с.',z.hp,251,2000)}
 ${input('litres','Расход, л/100 км',z.litres,1,100,.01)}
 ${input('gas','АИ-'+c.grade+', ₽/л',z.gas,1,500,.01)}
 </div>
 <h3>Для всех машин</h3>
 <div class="fields">
 ${input('rate','За доллар, ₽',state.rate,1,500,.0001)}
 ${input('freight','Доставка, $',state.freight,0,100000,.01)}
 ${input('other','Дополнительные расходы в РФ, ₽',state.other,0,10000000,.01).replace('<label>','<label class="wide">')}</div>
 <p>Расчёт не влияет на цены в объявлениях. Укажите цену с доставкой по США. Отдельно укажите перевозку до границы ЕАЭС. Цена литра общая для машин на одной марке топлива.</p>
 <div id="projected"></div><button class="edit" type="submit">Применить <span>↗</span></button>
 <button type="button" id="resetAll">Сбросить все настройки</button></form>`;
 const form=el('form',paper);form.elements.mode.value=state.mode;
 function changed(){
  const p=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]));
  return {...state,mode:form.elements.mode.value,freight:p.freight,other:p.other,rate:p.rate,prices:{...state.prices,[c.grade]:p.gas},byId:{...state.byId,[c.id]:{usd:p.usd,hp:p.hp,litres:p.litres}}}
 }
 form.oninput=()=>{
  if(!form.checkValidity()){by('projected').textContent='Проверьте выделенные значения';return}
  const d=quote(c,changed());by('projected').innerHTML=field('По указанным статьям',rub(d.total))+field('Топливо и налог за год',rub(d.year))
 };
 form.oninput();
 form.onsubmit=e=>{e.preventDefault();applyChanges(c,changed());saveInputs();drawer.close();display();el(`[data-adjust="${i}"]`)?.focus({preventScroll:true})};
 by('resetAll').onclick=()=>{state=defaults();period='year';estimateSession.clearShort();saveInputs();drawer.close();display();el(`[data-adjust="${i}"]`)?.focus({preventScroll:true})};
 showDrawer()
}
document.addEventListener('click',e=>{
 const k=e.target.closest('[data-how],[data-adjust],[data-exit]');
 if(!k)return;
 if(k.hasAttribute('data-exit'))k.closest('dialog').close();
 else if(k.hasAttribute('data-adjust'))tune(+k.dataset.adjust);
 else report(k.dataset.how===''?active:Number(k.dataset.how),k.hasAttribute('data-market'));
});
document.querySelectorAll('.modal').forEach(m=>m.onclick=e=>{if(e.target===m&&!(m.getBoundingClientRect().left<=e.clientX&&e.clientX<=m.getBoundingClientRect().right&&m.getBoundingClientRect().top<=e.clientY&&e.clientY<=m.getBoundingClientRect().bottom))m.close()});


(()=>{
 const modal=by('atlas'),canvas=el('canvas',modal),ctx=canvas.getContext('2d'),keys=Object.keys(editions),r=406,k=Math.PI/180;
 let chosen='usa',lon=-53,lat=36,raf=0,start=0,prev=0,dragged=false;
 let world=[],pendingAtlas=false;
 function loadAtlas(){
  if(world.length||pendingAtlas)return;
  pendingAtlas=true;
  const script=document.createElement('script');
  script.src='assets/data/atlas.js';
  script.onerror=()=>{script.remove();pendingAtlas=false};
  script.onload=()=>{
   pendingAtlas=false;script.remove();
   if(!Array.isArray(window.poltonnyAtlas))return;
   world=window.poltonnyAtlas.map(([id,coords])=>[id,coords.map(([a,b])=>[Math.cos(k*b)*Math.sin(k*a),Math.sin(k*b),Math.cos(k*b)*Math.cos(k*a)])]);
   delete window.poltonnyAtlas;
   if(modal.open)paint();
  };
  document.head.append(script);
 }
 modal.onclose=()=>cancelAnimationFrame(raf);
 const worldMark='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12h20"/></svg><span class="place-label">США</span>';
 document.querySelectorAll('.place').forEach(n=>{n.innerHTML=worldMark;n.onclick=()=>{modal.showModal();choose('usa',false)}});
 const activePins=[];
 function paint(){
  const cx=Math.cos(lon*k),sx=Math.sin(lon*k),cy=Math.cos(lat*k),sy=Math.sin(lat*k),theme=editions[chosen].tone;
  function projection([x,y,z]){let d=sx*x+cx*z;return [480+r*(cx*x-sx*z),480-r*(cy*y-sy*d),cy*d+sy*y]}
  const point=(a,b)=>projection([Math.cos(k*b)*Math.sin(k*a),Math.sin(k*b),Math.cos(k*b)*Math.cos(k*a)]);
  ctx.clearRect(0,0,960,960);
  const ring=(x,y,R,fill,stroke)=>{ctx.beginPath();ctx.arc(x,y,R,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}};
  ctx.lineWidth=1.5;
  ring(480,480,r+30,null,'#76868950');
  for(let i=0;i<120;i++){
    let a=i*Math.PI/60,rad=r+(i%5?20:10);
    ctx.beginPath();ctx.moveTo(480+rad*Math.cos(a),480+rad*Math.sin(a));ctx.lineTo(480+436*Math.cos(a),480+436*Math.sin(a));ctx.stroke()
  }
  ctx.save();const sea=ctx.createRadialGradient(300,245,35,480,480,r);
  sea.addColorStop(0,'#344343');sea.addColorStop(1,'#0b1417');ring(480,480,r,sea,'#889796');ctx.clip();
  function trace(coords,land=false,hot=false){
    ctx.beginPath();let visible=false,pen=false;
    for(const [x,y,z] of coords){
      if(z>0){if(!pen)ctx.moveTo(x,y);else ctx.lineTo(x,y);visible=pen=true}
      else if(!land)pen=false;
      else if(z>-.32){const L=r/Math.hypot(x-480,y-480);ctx.lineTo(480+(x-480)*L,480+(y-480)*L);pen=true}
    }
    if(!visible)return;
    if(land){ctx.closePath();ctx.fillStyle=hot?theme:'#6d7c76';ctx.fill();ctx.strokeStyle='#273634'}else ctx.strokeStyle='#d6fff629';
    ctx.stroke();
  }
  for(const [id,path] of world)trace(path.map(projection),true,id===chosen.toUpperCase());
  for(let a=-180;a<180;a+=15)trace(Array.from({length:91},(_,j)=>point(a,2*j-90)));
  for(let b=-75;b<90;b+=15)trace(Array.from({length:181},(_,j)=>point(2*j-180,b)));
  const tint=ctx.createRadialGradient(352,284,40,480,480,r);tint.addColorStop(0,'#04101000');tint.addColorStop(.85,'#06131c48');tint.addColorStop(1,'#071019bf');ring(480,480,r,tint,null);ctx.restore();
  activePins.length=0;
  for(let key of keys){
   const m=editions[key],[x,y,z]=point(m.longitude,m.latitude);if(z<.02)continue;
   ring(x,y,16,'#101516',m.tone);ring(x,y,7,m.tone);ring(x,y,25,null,m.tone);
   const w=key==='usa'?86:162,tx=Math.min(948-w,Math.max(10,x-w/2)),ty=y-85;
   ctx.fillStyle='#0c1215';ctx.fillRect(tx,ty,w,47);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 26px Helvetica Neue,Arial';ctx.fillText(m.label,tx+w/2,ty+33);
   activePins.push({key,x,y,tx,ty,w})
  }
 }
 function choose(key,animate=true){
  loadAtlas();chosen=key;const m=editions[key];modal.style.setProperty('--ink',m.tone);
  [...by('countries').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(keys[i]===key)));
  by('market').innerHTML='<div class="micro">'+(m.available?'В журнале':'Идея будущего раздела')+'</div><h2>'+m.subtitle+'</h2><p>'+m.makes.join(' · ')+'</p>'+(m.available?'<button class="edit">Выбрать пикап <span>↓</span></button>':'<p>Модели и расчёты пока не добавлены. Выбор американского пикапа сохранён.</p><button class="edit">Вернуться к США <span>↖</span></button>');
  el('button',by('market')).onclick=()=>{if(!m.available)return choose('usa');modal.close();location.hash='models';by('models').scrollIntoView()};
  cancelAnimationFrame(raf);
  const from=lon,dest=m.available?-56:-22,t0=performance.now();
  function frame(t){const u=reduced.matches||!animate?1:Math.min(1,(t-t0)/780);lon=from+(dest-from)*(1-(1-u)**3);paint();if(u<1)raf=requestAnimationFrame(frame)}
  frame(t0)
 }
 for(const key of keys){const b=document.createElement('button');b.textContent=editions[key].label;b.onclick=()=>choose(key);by('countries').append(b)}
 canvas.onpointerdown=e=>{start=prev=e.clientX;dragged=false;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId))return;if(Math.abs(e.clientX-start)>6)dragged=true;if(dragged){cancelAnimationFrame(raf);lon=Math.max(-102,Math.min(15,lon-(e.clientX-prev)*120/canvas.clientWidth));paint()}prev=e.clientX};
 canvas.onpointerup=e=>{if(dragged)return;let b=canvas.getBoundingClientRect(),xx=(e.clientX-b.left)*960/b.width,yy=(e.clientY-b.top)*960/b.height;for(let p of activePins)if(Math.hypot(p.x-xx,p.y-yy)<56||(xx>=p.tx&&xx<=p.tx+p.w&&yy>=p.ty-8&&yy<=p.ty+54)){choose(p.key);return}};
 if(qs.get('atlas')==='1')addEventListener('load',()=>{modal.showModal();choose('deu',false)});
})();

// Три остановки одной обычной прокрутки. Кнопки и прямые ссылки ведут к тем же отметкам.
const rail=by('track'),models=by('models'),costMark=by('cost'),shutter=by('shutter');
const sleeve=shutter.firstElementChild,snapshot=sleeve.firstElementChild;
const deck=by('deck'),audioBar=by('modes').parentElement;
const costFoot=section.querySelector('.costfoot'), head=document.querySelector('header');
const blend=(a,b,t)=>a+(b-a)*t,unit=x=>Math.max(0,Math.min(1,x));
function curve(t,a,b){let k=unit((t-a)/(b-a));return k*k*(3-2*k)}
const px=n=>n.toFixed(2)+'px';
function rect(node,x,y,w,h){
 const s=node.style;
 s.left=px(x);s.top=px(y);s.width=px(w);s.height=px(h);
}
function opacity(node,v){node.style.opacity=v}
function shown(node,b){node.style.visibility=b?'visible':'hidden'}
let recentY=scrollY,keyDestination=null,parked=false,resumeFilm=false,schedule=0,layer,origin;
function bindSheet(){
 finishedCover=false;
 layer={plate:el('.plate'),pan:el('.pan'),title:el('.identity'),back:el('.back'),page:el('.invoice'),content:el('.invoice-body')};
 if(sleeve.dataset.n!==String(active)){
  snapshot.src=photo.children[active].firstElementChild.src;
  sleeve.dataset.n=active;
  shutter.style.setProperty('--seam',fleet[active].tone);
 }
 origin=null;queueDraw();
}
function queueDraw(){if(!schedule)schedule=requestAnimationFrame(draw)}
const aboutLink=by('about-link'),issueLink=by('issue-link'),issueSection=by('issue'),story=by('story');
let currentChapter,finishedCover=false;
function draw(){
 schedule=0;
 const stop=models.offsetTop,limit=costMark.offsetTop;
 const line=head.offsetHeight+4;
 const chapter=issueSection.getBoundingClientRect().top<=line ? issueLink :
   story.getBoundingClientRect().top<=line ? aboutLink : null;
 if(chapter!==currentChapter){
   currentChapter?.removeAttribute('aria-current');
   chapter?.setAttribute('aria-current','location');
   currentChapter=chapter;
 }
 if(stop===lastStop&&limit===lastEnd)recentY=scrollY;
 // За сметой шапка продолжает следить за разделом, а створки стоят на месте.
 if(finishedCover&&scrollY>=limit&&!keyDestination)return;
 finishedCover=scrollY>=limit;
 if(scrollY>0&&scrollY<limit+innerHeight){
  photo.querySelectorAll('img[data-photo]').forEach(fetchPhoto);
 }
 if(scrollY>stop*.24)fetchPhoto(layer.pan.querySelector('img'));
 let p=unit(scrollY/stop),next=unit((scrollY-stop)/(limit-stop));
 if(reduced.matches){p=+(p>=.5);next=+(next>=.5)}
 const u=unit((next-.115)/.83);
 const mobile=innerWidth<=900,flat=matchMedia('(min-width:500px) and (max-height:590px), (min-width:901px) and (max-height:670px)').matches,w=main.clientWidth,h=main.clientHeight;
 const endX=strip.offsetLeft,endY=strip.offsetTop,endW=strip.offsetWidth,endH=strip.offsetHeight;
 const {plate,pan,title,back,page,content}=layer;
 const box={x:0,y:sheet.offsetTop,w:mobile?w:page.offsetLeft,h:mobile?page.offsetTop:page.offsetHeight};
 const crop=curve(p,.16,.82),show=curve(p,.07,.51),textIn=curve(p,.43,.85);
 const inMotion=u>0&&u<1;
 // Первые два кадра сохраняют пропорции исходной обложки.
 const scenery=1-curve(u,.03,.29);
 rect(photo,blend(0,endX,crop),blend(stage.offsetTop,endY,crop),blend(w,endW,crop),blend(stage.offsetHeight,endH,crop));
 garage.inert=p<.45||u>.095;
 main.inert=u>.095;
 foot.inert=stage.inert=p>=.45;
 shown(main,u<1);
 opacity(garage,show);opacity(photo,scenery);
 opacity(stage,1-curve(p,.30,.55));
 opacity(foot,1-curve(p,.12,.44));foot.style.transform='translateY('+px(-60*curve(p,0,.5))+')';
 for(const node of [info,strip,deck,audioBar])opacity(node,textIn*(1-curve(u,0,.19)));
 info.style.transform='translateY('+px(18*curve(u,0,.19))+')';
 head.style.backgroundColor=innerWidth<=760?'#101110':'rgba(16,17,16,'+curve(u,0,.42)+')';
 section.inert=u<.78;
 shown(section,u>.01);
 // Выбранная створка раскрывается, сохраняя положение самой фотографии.
 if(inMotion){
  if(!origin||u<.3){
   const current=photo.children[active];
   origin={x:endX+current.offsetLeft,y:endY+current.offsetTop,w:current.offsetWidth,h:current.offsetHeight};
  }
  const grow=curve(u,.02,.36),fold=curve(u,.40,.89),roll=curve(u,.35,.77);
  const wideH=mobile?Math.max(box.h,Math.min(w*.87,h*.50)):box.h;
  const x=blend(origin.x,box.x,grow),y=blend(origin.y,box.y,grow);
  const width=blend(origin.w,blend(w,box.w,fold),grow);
  const height=blend(origin.h,blend(wideH,box.h,fold),grow);
  rect(shutter,x,y,width,height);
  const zoom=flat?1:active===1?(mobile?1.27:1.38):active===2?(mobile?1.11:1.17):1;
  snapshot.style.width=px(Math.max(width,blend(flat?.54*w:mobile?origin.w:.62*w,width,grow)));
  snapshot.style.transform='scale('+blend(zoom,1+(zoom-1)*.55,grow)+')';
  sleeve.style.transform='translateY('+(-100*roll)+'%)';
  shown(shutter,roll<1);opacity(shutter,curve(u,0,.13));
  // Следующий ракурс разворачивается под первой фотографией. Снизу или справа входит смета.
  const spaceX=mobile?0:(w-box.w)*(1-fold),spaceY=mobile?(wideH-box.h)*(1-fold):0;
  const lift=mobile?Math.max(0,h-wideH-box.y)*(1-curve(u,.12,.42)):0;
  pan.style.width=px(box.w+spaceX);pan.style.height=px(box.h+spaceY);
  pan.style.transform='translateY('+(100*(1-roll))+'%)';
  plate.style.width=px(box.w+spaceX);plate.style.height=px(box.h+spaceY);
  page.style.transform='translate('+px(spaceX)+','+px(spaceY+lift)+')';
  opacity(plate,curve(u,.27,.35));opacity(page,curve(u,.18,.4));
  const print=mobile?curve(u,.17,.41):curve(u,.49,.83);
  opacity(content,print);content.style.transform='translate('+px(-spaceX*.64)+','+px((1-print)*25)+')';
  const reveal=curve(u,.61,.92);
  opacity(title,reveal);title.style.transform='translateY('+px((1-reveal)*20)+')';
  opacity(back,reveal);opacity(costFoot,curve(u,.55,.9));
  costFoot.style.transform='translateY('+px(spaceY+lift)+')';
 }else{
  origin=null;shown(shutter,false);
  for(const node of [plate,page,pan,content,title,back,costFoot])node.removeAttribute('style');
 }
 scrollVolume=1-curve(p,0,.55);mix();
 if(p>=.56&&!parked){
  parked=true;startTicket++;resumeFilm=!road.paused;clearTimeout(timer);road.pause();film.pause();refreshSound();
  if(enabled&&policy==='on'&&!live&&!garage.inert&&scrollY<stop+120)cue();
 }else if(p<.56&&parked){
  parked=false;stopCue();if(resumeFilm&&!reduced.matches&&!document.hidden)run();
 }
 if(garage.inert&&live)stopCue();
 if(keyDestination&&Math.abs(scrollY-by(keyDestination).offsetTop+(keyDestination==='issue'?head.offsetHeight:0))<2){
   const target=keyDestination==='issue'?issueSection:keyDestination==='story'?story:keyDestination==='cost'?el('.back'):keyDestination==='models'?buttons[active]:by('sound');
   keyDestination=null;
   target.focus({preventScroll:true});
 }
}
// Короткий проход запускают только две явные кнопки. Колесо, жест, клавиша
// или переход по истории сразу передают управление обратно браузеру.
let ride=0;
function haltRide(){
 if(ride)cancelAnimationFrame(ride);
 ride=0;keyDestination=null;
}
for(const event of ['wheel','touchstart','pointerdown','keydown','pagehide']){
 addEventListener(event,haltRide,{passive:true,capture:true});
}
addEventListener('popstate',()=>{if(ride)haltRide()});
function travelTo(target,duration){
 const start=scrollY, end=target.offsetTop;
 const t0=performance.now();
 function travel(t){
  const progress=unit((t-t0)/duration);
  // Равномерный ход в середине, короткие разгон и торможение по краям.
  const ramp=.15;
  const eased=progress<ramp?progress**2/(2*ramp):
              progress>1-ramp?1-ramp-(1-progress)**2/(2*ramp):
              progress-ramp/2;
  scrollTo({top:blend(start,end,eased/(1-ramp)),behavior:'instant'});
  if(schedule)cancelAnimationFrame(schedule);
  draw();
  ride=progress===1?0:requestAnimationFrame(travel);
 }
 ride=requestAnimationFrame(travel);
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
 haltRide();
 links.classList.remove('open');menu.setAttribute('aria-expanded','false');
 if(link.hasAttribute('data-ram')){
  const id=fleet.findIndex(c=>c.id===link.dataset.ram);
  if(id>=0)selectCar(id,false);
 }
 keyDestination=e.detail===0?link.hash.slice(1):null;
 if(!reduced.matches&&(link.id==='pricing'||link.classList.contains('back'))){
  if(location.hash!==link.hash){
   try{history.pushState(null,'',link.hash)}catch{return}
  }
  e.preventDefault();
  travelTo(by(link.hash.slice(1)),link.id==='pricing'?1080:850);
 }else if(keyDestination)queueDraw();
});
addEventListener('spreadchange',bindSheet);
addEventListener('scroll',()=>{if(!ride)queueDraw()},{passive:true});
let lastStop=models.offsetTop,lastEnd=costMark.offsetTop;
function reframe(){
 finishedCover=false;
 const stop=models.offsetTop,limit=costMark.offsetTop;
 // При повороте устройства сохраняем раздел и положение внутри него.
 if(lastEnd!==limit&&lastStop){
  const y=recentY;
  haltRide();
  const nextY=y<=lastStop?y*stop/lastStop:y<=lastEnd?blend(stop,limit,(y-lastStop)/(lastEnd-lastStop)):limit+y-lastEnd;
  scrollTo({top:nextY,behavior:'instant'});
 }
 lastStop=stop;lastEnd=limit;origin=null;queueDraw();
}
addEventListener('resize',reframe);
reduced.addEventListener('change',reframe);
addEventListener('load',()=>{
 if(!fromHistory&&homeSections.includes(location.hash))by(location.hash.slice(1)).scrollIntoView({behavior:'instant'});
 draw();requestAnimationFrame(()=>document.documentElement.classList.add('ready'));
});
// После возврата WebKit иногда сбрасывает уже восстановленную позицию на ноль.
// Перехватываем только такой сброс при открытии, до первого действия читателя.
if(fromHistory&&homeSections.includes(location.hash)){
 const hash=location.hash,previous=history.state?.homeY;
 const input=new AbortController();
 const quit=()=>input.abort();
 for(const name of ['wheel','touchstart','pointerdown','keydown','pagehide','hashchange']){
  addEventListener(name,quit,{capture:true,passive:true,signal:input.signal});
 }
 function recover(){
  if(input.signal.aborted||scrollY!==0||location.hash!==hash||previous===0)return;
  if(Number.isFinite(previous))scrollTo({top:previous,behavior:'instant'});
  else by(hash.slice(1)).scrollIntoView({behavior:'instant'});
  draw();
 }
 addEventListener('pageshow',()=>{
  addEventListener('scroll',recover,{passive:true,signal:input.signal});
  recover();
  setTimeout(quit,600);
 },{once:true,signal:input.signal});
}
bindSheet();draw();
document.addEventListener('focusin',ev=>{
 const a=ev.target;
 if(!a.closest('#story,#issue,#colophon')||a===story||a===issueSection||!a.matches(':focus-visible'))return;
 const r=a.getBoundingClientRect();
 if(r.top<head.offsetHeight+5||r.bottom>innerHeight-5)a.scrollIntoView({block:'center',behavior:'instant'});
});
