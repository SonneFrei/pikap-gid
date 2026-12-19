'use strict';
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));
const media = 'media/';
const arrow = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M4 20 20 4M5 4h15v15"/></svg>';
const idx = n => String(n+1).padStart(2,'0');
const stories = {
 luxury:['Разбор','Американская роскошь','american-luxury','Ram 1500 Limited Night Edition GMC Sierra Denali Ultimate 2026 джимси сиерра сьерра денали лимитед сравнение салон V8 расход 1000 км'],
 denali:['Обзор','GMC Sierra 1500 Denali Ultimate','sierra-denali-ultimate','джи эм си джимси гмс сиерра сьерра денали ультимейт 2026 6.2 V8 полный привод салон 360 панорама MultiPro'],
 extras:['Практика','За что стоит доплатить?','options','Ram 1500 Limited Night Edition Level A RamBox GMC Sierra Denali Ultimate 2026 лимитед денали опции пакеты комплектации цена оснащение в дорогу'],
 duel:['Дуэль','TRX SRT против Raptor R','trx-vs-raptor','Два голоса V8 разгон звук форд раптор трх трэкс выхлоп подвеска ram'],
 size:['Практика','Почти шесть метров','measure','Габариты парковка гараж ram 1500 длина'],
 mass:['Практика','Граница 3,5 тонны','limit-3500','Что проверить в ПТС документы вес масса 3500'],
 ram:['Гид','Как выбрать Ram 1500','ram-1500','12 комплектаций кабин кузовов и моторов версии хеми'],
 night:['Обзор','Ram 1500 Limited Night Edition','limited','2026 Лимитед салон V8 кожа город'],
 city:['Практика','Пикап в Москве','pickup-city','Город парковка пропуск в центр'],
 options:['Гид','Комплектации и пакеты Ram 1500','ram-1500-packages','2027 Опции оснащение'],
 ford:['Обзор','Ford F-150 Raptor R','raptor-r','Раптор эр выхлоп режимы подвеска FOX салон стол'],
 trx:['Обзор','Ram 1500 TRX SRT','trx-srt','Трх трэкс bloodshot 2027 мотор V8'],
 letter:['Письмо','Мой первый Ram','index','Кольский полуостров Никита Петраков Москва ввоз']
};
const issues = [
 {
  name:'Два голоса V8', kind:'Дуэль', kicker:'TRX SRT × Raptor R',
  lead:'Узнаешь Ram по свисту нагнетателя? Послушай разгон обоих пикапов из салона, а потом попробуй отличить их вслепую.',
  cover:media+'trx/charge.webp', alt:'Красный Ram 1500 TRX SRT в пустыне',
  spread:media+'raptor/turn.webp', spreadAlt:'Ford F-150 Raptor R в облаке пыли',
  list:['duel','size','mass','ram'], tracks:[['TRX SRT','duel/trx-pull'],['Raptor R','duel/ford-pull']]
 },
 {
  name:'Американская роскошь',kind:'В дорогу',kicker:'Ram Limited × GMC Denali Ultimate',
  lead:'Завтра тебе ехать тысячу километров. На столе лежат ключи от двух пикапов. Какие заберёшь?',
  cover:media+'denali/umber.jpg', alt:'Кожа Alpine Umber в салоне GMC Sierra Denali Ultimate',
  spread:media+'catalog/denali.jpg', spreadAlt:'GMC Sierra Denali Ultimate у загородного дома',
  list:['luxury','denali','night','extras'], tracks:[['Limited · 5,7 HEMI','season/limited-gt']]
 },
 {name:'За Полярный круг',cover:media+'journal/ridge.webp'}
];
// Номер в адресе и в истории постоянный, новый выпуск стоит первым.
const order=[1,0,2], published=order.filter(i=>issues[i].list);
const titles = ['Два голоса <i>V8</i>', 'Американская <i>роскошь</i>', 'За Полярный <i>круг</i>'];
const issueLabel=i=>'Выпуск '+idx(i);
const lock='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3"/></svg>';
function cover(i){
 const m=issues[i];
 return `<span class="cover ed${i}">
  <img alt="${m.alt||''}" src="${m.cover}">
  <span class="imprint"><span class="mark">ПОЛТОННЫ</span>
   <span class="edition"><b>№ ${idx(i)}</b>${m.kind?`<span>${m.kind}</span>`:lock}</span>
  </span>
  <span class="coverType"><span class="big">${titles[i]}</span>${m.kicker?`<span class="models">${m.kicker}</span>`:''}</span>
 </span>`;
}
function player(i){
 if(!issues[i].tracks.length)return '';
 return `<div class="audioRow"><span class="listening">${i===0?'Разгон':'Звук V8'}</span>${issues[i].tracks.map(([name,file])=>`<button data-audio="${file}" aria-pressed="false" aria-label="Слушать ${i===0?'разгон ':''}${name}"><span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>${name}</button>`).join('')}</div>`;
}
function storyRow(id,i,search=false){
 const [kind,name,path]=stories[id];
 return `<a class="story" href="${path}.html${id==='letter'?'?return=1#story':''}">
 <span class="ordinal">${search?kind:idx(i)}</span><span>${name}</span>${arrow}</a>`;
}
function contents(i){
 const m=issues[i];
 return `<div class="contents ed${i}">
  <div class="eyebrow">${issueLabel(i)}<span></span>${m.kind}</div>
  <h2 id="issueTitle" tabindex="-1">${titles[i]}</h2>
  <p class="intro">${m.lead}</p>
  <h3>В этом выпуске</h3>
  ${m.list.map((id,j)=>storyRow(id,j)).join('')}${player(i)}
 </div>`;
}
let filter='Все';
const rubrics=['Все','Обзор','Дуэль','Разбор','Практика','Гид','Письмо'];
$('.filters').innerHTML=rubrics.map(r=>`<button data-rubric="${r}" aria-pressed="${r===filter}">${r}</button>`).join('');
function normalize(s){return s.toLowerCase().replaceAll('ё','е').replaceAll('рам','ram').replace(/джимси|гмс|джи\s*эм\s*си/g,'gmc').replace(/[-., ]/g,'');}
function renderResults(){
 const words=query.value.trim().replace(/джи\s+эм\s+си/gi,'gmc').split(/\s+/).map(normalize);
 const ids=Object.keys(stories).filter(id=>{
  const [rubric,title,,tags]=stories[id];
  const text=normalize([rubric,title,tags].join(' '));
  return (filter==='Все'||rubric===filter)&&words.every(word=>text.includes(word));
 });
 $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rubric===filter));
 $('#found').textContent='Найдено материалов — '+ids.length;
 $('#results').innerHTML=ids.map((id,i)=>storyRow(id,i,true)).join('')||'<p>По этому запросу ничего нет.</p><button class="reset">Показать все материалы</button>';
}

const stage=$('#stage'), rack=$('.rack'), row=$('.shelf'), binder=$('.binder');
const picture=$('.picture'), right=$('.right'), tabs=$('.spines');
const query=$('#query'), library=$('#library'), back=$('#backShelf');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), narrow=matchMedia('(max-width:710px)');
const pageLabels=['RAPTOR R','DENALI'];
let current=order[0], expanded=false, playing=null, scrollTimer, finishFold=()=>{};

function selector(i){
 return `<button class="choice ed${i}" data-select="${i}"${valid(i)?'': ' aria-label="Показать закрытую обложку «'+issues[i].name+'»"'}>
  <span><b>${issueLabel(i)}</b> <strong>${issues[i].name}</strong></span></button>`;
}
row.innerHTML=order.map(i=>valid(i)?
 `<button class="volume" data-volume="${i}" data-open="${i}" aria-label="Открыть ${issueLabel(i).toLowerCase()} · ${issues[i].name}">
 ${cover(i)}<span class="tab"><span>${issueLabel(i)}</span>${arrow}</span></button>`:
 `<div class="volume sealed" data-volume="${i}" role="img" aria-label="${issueLabel(i)}. ${issues[i].name}. Пока закрыт">
 ${cover(i)}<span class="tab"><span>${issueLabel(i)}</span></span></div>`).join('');
tabs.innerHTML=published.map(selector).join('');
$('.pager').innerHTML=order.map(selector).join('');
const volumes=issues.map((_,i)=>$(`[data-volume="${i}"]`,row));
function select(i){
 current=i;
 volumes.forEach((el,j)=>el.classList.toggle('center',j===i));
 $$('.choice').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.select)===i));
}
function centerCover(smooth=false){
 if(row.scrollWidth<=row.clientWidth)return;
 const el=volumes[current];
 row.scrollTo({left:el.offsetLeft-(row.clientWidth-el.offsetWidth)/2,
  behavior:smooth&&!reduce.matches?'smooth':'instant'});
}
row.addEventListener('scroll',()=>{
 clearTimeout(scrollTimer);
 scrollTimer=setTimeout(()=>{
  if(expanded||row.scrollWidth<=row.clientWidth||library.open)return;
  const middle=row.scrollLeft+row.clientWidth/2;
  const distance=el=>Math.abs(el.offsetLeft+el.offsetWidth/2-middle);
  const el=volumes.reduce((a,b)=>distance(a)<distance(b)?a:b);
  select(+el.dataset.volume);
  history.replaceState({...history.state,shelf:current},'');
 },100);
},{passive:true});
function stop(){
 if(playing){playing.pause();playing=null;}
 $$('[data-audio]',right).forEach(b=>b.setAttribute('aria-pressed','false'));
}
function listen(b){
 const active=b.getAttribute('aria-pressed')==='true';
 stop();
 if(active)return;
 const clip=new Audio(media+b.dataset.audio+'.m4a');
 playing=clip;
 b.setAttribute('aria-pressed','true');
 clip.onended=()=>{if(playing===clip)stop()};
 clip.play().catch(()=>{
  if(playing===clip){
   stop();
   $('#updates').textContent='Не удалось включить запись. Попробуй ещё раз.';
  }
 });
}
function setContents(i,turn=false){
 const m=issues[i];
 stop();
 const photo=$('.page',picture);
 const previousHeight=turn?$('.spread').offsetHeight:0;
 const next=document.createElement('div');
 next.className='page ed'+i;
 next.innerHTML=`<div class="visual ed${i}"><img src="${m.spread}" alt="${m.spreadAlt}"></div>
 <div class="pageType"><span>Полтонны / ${idx(i)}</span><strong>${pageLabels[i]}</strong></div>`;
 picture.replaceChildren(next);
 right.innerHTML=contents(i);
 if(turn&&photo&&!reduce.matches){
  const spread=$('.spread');
  const height=spread.offsetHeight;
  if(height!==previousHeight)spread.animate([{height:previousHeight+'px'},{height:height+'px'}],{duration:320,easing:'ease-out'});
  photo.setAttribute('aria-hidden','true');
  picture.append(photo);
  const fade=photo.animate([{opacity:1},{opacity:0}],{duration:340,fill:'forwards'});
  fade.onfinish=()=>photo.remove();
  $('.contents',right).animate([{transform:'translateX(6px)',opacity:.45},{transform:'none',opacity:1}],{duration:350,easing:'ease-out'});
 }
 $('#updates').textContent=issueLabel(i)+'. '+m.name;
}

// Все размеры берём в одной системе координат. В момент поворота ребром
// обложку сменяет изнанка с фотографией. При закрытии ход точно обратный.
function fold(open){
 const coverEl=$('.cover',volumes[current]);
 const mobile=narrow.matches;
 const src=coverEl.getBoundingClientRect();
 const dest=$(mobile?'.spread':'.right',binder).getBoundingClientRect();
 const origin=stage.getBoundingClientRect();
 const reduced=reduce.matches || !stage.animate || !src.width || !dest.width ||
  Math.abs(window.scrollY)>140 || src.right<0 || src.left>innerWidth;
 const old=open?rack:binder;
 if(reduced){old.hidden=true;return;}
 const leaf=coverEl.cloneNode(true);
 leaf.classList.add('flying');
 leaf.setAttribute('aria-hidden','true');
 Object.assign(leaf.style,{width:src.width+'px',height:src.height+'px',
  left:(src.left-origin.left)+'px',top:(src.top-origin.top)+'px'});
 stage.append(leaf); stage.classList.add('folding');

 const clips=[];
 const duration=mobile?740:960;
 const animate=(node,frames)=>clips.push(node.animate(frames,{
  duration,direction:open?'normal':'reverse',fill:'both'
 }));
 const ease='cubic-bezier(.28,.08,.22,1)';
 const fade=(a,b)=>[{offset:0,opacity:0},{offset:a,opacity:0,easing:'ease-out'},{offset:b,opacity:1},{offset:1,opacity:1}];
 const dx=dest.x-src.x,dy=dest.y+dest.height/2-src.y-src.height/2;
 const sx=dest.width/src.width, sy=dest.height/src.height;
 const depth=Math.max(2450,dest.width*6.75);
 const face=(position,angle)=>`translate(${dx*position}px,${dy*position}px) perspective(${depth}px) rotateY(${angle}deg) scale(${1+(sx-1)*position},${1+(sy-1)*position})`;
 const underside=mobile?$('.spread'):right;
 const difference=binder.offsetHeight-rack.offsetHeight;
 if(Math.abs(difference)>4){
  // Раздел под архивом движется вместе с нижней кромкой раскрывающегося номера.
  animate(stage,[{height:rack.offsetHeight+'px',easing:ease},
   {height:binder.offsetHeight+'px',offset:.39},{height:binder.offsetHeight+'px'}]);
 }
 const turned=.635;
 animate(rack,[{opacity:1},{opacity:0,offset:.3},{opacity:0}]);
 animate(tabs,fade(mobile ? .32 : .48,.94));
 if(!mobile){
  animate(right,[
   {transform:`translate(${-dx}px,${-dy}px) scale(${1/sx},${1/sy})`,opacity:0,easing:ease},
   {offset:.4,transform:'none',opacity:1},{transform:'none',opacity:1}
  ]);
  animate(picture,[
   {offset:0,transform:`perspective(${depth}px) rotateY(90deg)`,opacity:0},
   {offset:turned-.001,transform:`perspective(${depth}px) rotateY(90deg)`,opacity:0},
   {offset:turned,transform:`perspective(${depth}px) rotateY(90deg)`,opacity:1,easing:'cubic-bezier(.27,.39,.28,1)'},
   {transform:`perspective(${depth}px) rotateY(0deg)`,opacity:1}
  ]);
  animate(leaf,[
   {transform:face(0,0),opacity:1,easing:ease},
   {transform:face(1,0),offset:.4,opacity:1,easing:'cubic-bezier(.43,0,.77,.72)'},
   {transform:face(1,-90),offset:turned,opacity:1},
   {transform:face(1,-90),offset:turned+.001,opacity:0},
   {transform:face(1,-90),opacity:0}
  ]);
 }else{
  // На узком экране фотография оказывается над оглавлением.
  const move=`translate(${dx}px,${dest.y-src.y-(sx-1)*src.height/2}px)`;
  animate(underside,fade(.31,.75));
  animate(leaf,[
   {transform:'none',opacity:1,easing:ease},
   {offset:.31,transform:move+` perspective(1800px) rotateY(-12deg) scale(${sx})`,opacity:1,easing:'ease-in-out'},
   {offset:.83,transform:move+` perspective(1800px) rotateY(-90deg) scale(${sx})`,opacity:1},
   {transform:move+' rotateY(-92deg)',opacity:0}
  ]);
 }
 let done=false;
 const cleanup=()=>{
  if(done)return;
  done=true;
  old.hidden=true;
  stage.classList.remove('folding');
  leaf.remove();
  clips.forEach(anim=>anim.cancel());
  finishFold=()=>{};
 };
 finishFold=cleanup;
 Promise.all(clips.map(a=>a.finished)).then(cleanup,cleanup);
}
function display(open,i,animate=false){
 finishFold();
 clearTimeout(scrollTimer);
 stop();
 select(i);
 expanded=open;
 document.body.dataset.view=open?'book':'shelf';
 document.title=open?issues[i].name+' · Полтонны':'Весь журнал · Полтонны';
 back.hidden=!open;
 binder.inert=!open;rack.inert=open;
 binder.hidden=!open&&!animate;
 rack.hidden=open&&!animate;
 if(open)setContents(i);
 if(!open||animate)centerCover();
 if(animate){
  const target=open?back:volumes[i];
  target.focus({preventScroll:true});
  fold(open);
 }
}


function link(i,search=false){
 const u=new URL(location.href);
 u.hash='';u.search='';
 if(valid(i))u.searchParams.set('issue',idx(i));
 if(search)u.searchParams.set('search','1');
 return u;
}
function valid(i){return published.includes(i)}
function openIssue(i){
 if(!valid(i)||expanded)return;
 history.replaceState({shelf:i},'',link(null));
 history.pushState({fromShelf:true},'',link(i));
 if(scrollY>110)window.scrollTo(0,0);
 display(true,i,true);
}
function change(i){
 if(!order.includes(i)||(expanded&&!valid(i)))return;
 finishFold();
 if(!expanded){
  select(i);centerCover(true);
  history.replaceState({shelf:i},'',link(null));
  return;
 }
 if(i===current)return;
 select(i);
 history.replaceState(history.state,'',link(i));
 document.title=issues[i].name+' · Полтонны';
 setContents(i,true);
}
function toShelf(){
 if(library.open)return closeSearch();
 if(!expanded){window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});return;}
 if(history.state?.fromShelf){history.back();return;}
 history.replaceState({shelf:current},'',link(null));
 if(scrollY>110)window.scrollTo(0,0);
 display(false,current,true);
}
function openSearch(push=true){
 finishFold();
 stop();
 if(push)history.pushState({fromPage:true,shelf:current,filter,text:query.value},'',link(expanded?current:null,true));
 if(!push){
  query.value=history.state?.text||'';
  filter=history.state?.filter||'Все';
 }
 renderResults();
 library.showModal();library.scrollTop=0;
 query.focus({preventScroll:true});
}
function closeSearch(){
 if(history.state?.fromPage){history.back();return;}
 history.replaceState({shelf:current},'',link(expanded?current:null));
 library.close();
}
function search(){
 history.replaceState({...history.state,text:query.value,filter},'');
 renderResults();library.scrollTop=0;
}
query.oninput=search;
library.oncancel=e=>{e.preventDefault();closeSearch()};
function restore(initial=false){
 const params=new URLSearchParams(location.search);
 const issue=Number(params.get('issue'))-1;
 const open=valid(issue), searching=params.has('search');
 if(!open&&params.has('issue'))history.replaceState(history.state,'',link(null,searching));
 const wasSearching=library.open;
 if(wasSearching&&!searching)library.close();
 if(initial || open!==expanded){
  const i=open?issue:initial?(order.includes(history.state?.shelf)?history.state.shelf:order[0]):current;
  if(!initial&&scrollY>110)window.scrollTo(0,0);
  display(open,i,!initial);
  if(!open&&!searching)history.replaceState({shelf:i},'');
 }else if(open&&issue!==current)change(issue);
 if(searching&&!wasSearching)openSearch(false);
}
addEventListener('popstate',()=>restore());
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(e.target.closest('[data-shelf],.pt-head nav a[aria-current]')){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  return toShelf();
 }
 if(e.target===library){
  const box=library.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeSearch();
 }
 if(!b)return;
 const d=b.dataset;
 if(b===back)return toShelf();
 if(d.open!==undefined)return openIssue(+d.open);
 if(d.select!==undefined)return change(+d.select);
 if(d.find!==undefined)return openSearch();
 if(d.close!==undefined)return closeSearch();
 if(d.audio)return listen(b);
 if(d.rubric||b.matches('.reset')){
  filter=d.rubric||'Все';
  if(!d.rubric){query.value='';query.focus();}
  search();
 }
});
document.addEventListener('keydown',e=>{
 if(library.open||$('.pt-open')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){
  if(expanded&&!e.repeat)toShelf();
  return;
 }
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 const list=e.target.closest('.pager,.shelf,.spines')||(expanded?tabs:null);
 if(!list)return;
 const buttons=$$('button',list),step=e.key==='ArrowLeft'?-1:1;
 const id=b=>Number(b.dataset.select??b.dataset.open);
 const index=buttons.findIndex(b=>id(b)===current);
 const i=(index+step+buttons.length)%buttons.length;
 e.preventDefault();
 buttons[i].focus({preventScroll:true});change(id(buttons[i]));
});
let drag=null;
binder.addEventListener('touchstart',e=>{
 drag=e.touches.length===1?e.touches[0]:null;
},{passive:true});
binder.addEventListener('touchcancel',()=>{drag=null},{passive:true});
binder.addEventListener('touchend',e=>{
 if(!drag||library.open)return;
 const dx=drag.clientX-e.changedTouches[0].clientX,dy=drag.clientY-e.changedTouches[0].clientY;
 drag=null;
 if(Math.abs(dx)>65&&Math.abs(dy)<Math.abs(dx)*.55)change(published[(published.indexOf(current)+(dx>0?1:-1)+published.length)%published.length]);
},{passive:true});
addEventListener('resize',()=>{finishFold();if(!expanded)centerCover()});
addEventListener('pagehide',()=>{finishFold();stop()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){finishFold();stop()}});
reduce.addEventListener('change',finish=>{if(finish.matches)finishFold()});
new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(stage);
restore(true);
if(!expanded&&!reduce.matches){
 rack.classList.add('first');
 rack.addEventListener('animationend',()=>rack.classList.remove('first'),{once:true});
}

