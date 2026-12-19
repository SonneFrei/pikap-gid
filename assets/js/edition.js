// Фотографии семейств из каталога. Снимок иллюстрирует серию, а не конкретный VIN.
(()=>{
'use strict';
const $=(sel,root=document)=>root.querySelector(sel), all=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
const arrow='<svg aria-hidden="true" class="arr" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const photos={
 'ram-1500':['family/track.webp','Ram 1500 на треке, серия HEMI 2026',67],
 'ram-trx':['catalog/legacy.jpg','Ram TRX, архив 2021 года',49],
 'ram-srt-trx':['trx/charge.webp','Ram 1500 TRX SRT, 2027',50],
 'ford-f150':['catalog/platinum.jpg','Ford F-150 на лесной дороге, 2024',50],
 'ford-raptor':['catalog/raptor.jpg','Ford F-150 Raptor на песке, 2021',52],
 'ford-raptor-r':['raptor/turn.webp','Ford F-150 Raptor R, 2024',54],
 'chevy-silverado':['catalog/silverado.png','Chevrolet Silverado 1500, 2026',52],
 'gmc-sierra':['catalog/sierra.jpg','GMC Sierra 1500, 2026',60]
};
const media=(el,key)=>{
 const [name,alt,x]=photos[key],img=new Image();
 img.alt=alt;img.style.objectPosition=x+'% center';
 if(name==='family/track.webp')img.srcset='media/family/track-s.webp 1480w, media/family/track.webp 2400w';
 if(name==='raptor/turn.webp')img.srcset='media/raptor/turn-s.webp 950w, media/raptor/turn.webp 1920w';
 if(img.srcset)img.sizes=el.closest('.model-card')?'(max-width: 760px) 100vw, 46vw':'100vw';
 img.src='media/'+name;
 const old=$('img',el);
 if(old){img.className='wait';const show=()=>{
   if(img!==el.lastElementChild){img.remove();return}
   img.classList.remove('wait');
   const previous=all('img',el).filter(i=>i!==img);
   setTimeout(()=>previous.forEach(i=>i.remove()),490);
  };
 img.decode().then(show,()=>img.remove());}
 el.append(img);
};
const groupKeys=(holder,sel)=>{
 holder.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
  const list=all(sel,holder),i=list.indexOf(e.target);
  if(i<0)return;
  e.preventDefault();
  const next=e.key==='End'?list.at(-1):e.key==='Home'?list[0]:list[(i+(e.key==='ArrowRight'?1:-1)+list.length)%list.length];
  next.focus();next.click();
 });
};
const root=$('#issues-root'),tabs=$('#issues-tabs');
if(root&&tabs){
 const number=n=>n.toLocaleString('ru-RU');
 const names={'ram-trx':'Ram TRX','ford-raptor':'F-150 Raptor','chevy-silverado':'Silverado 1500','gmc-sierra':'Sierra 1500'};
 const morph=()=>{
   const tab=$('[aria-selected=true]',tabs),key=tab.dataset.id,m=NHTSA.models[key];if(!m)return;
   const special=['ram-trx','ford-raptor'].includes(key);
   $('#issues-name').textContent=names[key]||tab.textContent;
   $('#issue-meta').textContent=m.years.join('–')+' · модельные годы';
   const nums=$('.issue-numbers');
   nums.innerHTML=`<div><b>${number(m.complaints.total)}</b><span>Жалобы владельцев</span></div><div><b>${number(m.recalls.length)}</b><span>${special?'Отдельные кампании':'Отзывные кампании'}</span></div>`;
   $('#accidents').textContent='Жалобы с упоминанием ДТП — '+number(m.complaints.crashes)+', возгорания — '+number(m.complaints.fires)+'.';
   media($('.photo-bank'),key);
   $('#issues-name').classList.toggle('wide',key==='chevy-silverado');
 };
 const jump=()=>{const to=$('#campaigns');if(to){to.focus({preventScroll:true});to.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}};
 $('#to-recalls').onclick=jump;
 root.addEventListener('issueschange',morph);
 root.addEventListener('click',ev=>{
  const family=ev.target.closest('[data-family]');
  if(!family||ev.defaultPrevented||ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey||ev.button!==0)return;
  ev.preventDefault();
  const target=$('[data-id="'+family.hash.slice(1)+'"]',tabs);
  target.click();
  jump();
 });
 morph();groupKeys(tabs,'button');
}
const picker=$('#spec-picker');
if(picker){
 const cards=all('.model-card'),catalog=window.MODELS;
 const titles=catalog.map(m=>m.brand+' '+m.name);
 function show(index,scroll=false){
  picker.selectedIndex=index;
  for(const [i,card] of cards.entries())card.hidden=i!==index;
  const card=cards[index];
  if(!$('.photo-bank img',card))media($('.photo-bank',card),catalog[index].id);
  if(scroll)window.scrollTo({top:0,behavior:'instant'});
 }
 const byHash=()=>show(Math.max(0,catalog.findIndex(m=>m.id===location.hash.slice(1))),true);
 function choose(n){
  const key=catalog[(n+cards.length)%cards.length].id;
  if(location.hash!=='#'+key){try{history.pushState(null,'','#'+key)}catch{location.hash=key}}
  byHash();
 }
 for (const [i,card] of cards.entries()){
  const m=catalog[i];picker.add(new Option(titles[i],m.id));
  const name=$('h3',card),head=name.parentElement;
  const specs=$('.specs',card),motors=$('.engines',card),source=$(':scope > .dim',card),tagline=$('.tagline',card),foot=$('.foot',card);
  card.removeAttribute('id');card.dataset.model=m.id;
  const left=document.createElement('div'),right=document.createElement('div');
  left.className='vehicle';right.className='sheet';
  left.innerHTML='<div class="photo-bank"></div>';
  if(m.id==='ram-1500')$('.photo-bank',left).classList.add('photo-ram');
  const dates=m.name.match(/\((.+?)\)/)?.[1];
  name.textContent=m.name.split(' (')[0];
  if(m.id==='ram-1500')name.textContent='Ram 1500';
  $('.brand',head).textContent=(m.id==='ram-1500'?'Семейство':m.brand)+(dates?' · '+dates:'');
  head.className='vehicle-label';
  left.append(head);
  const buttons=document.createElement('div');buttons.className='pager';
  buttons.innerHTML=`<button aria-label="Предыдущий пикап">${arrow}</button><span>${String(i+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}</span><button aria-label="Следующий пикап">${arrow}</button>`;
  all('button',buttons).forEach((b,k)=>b.onclick=()=>{choose(i+(k?1:-1));all('button', $('.model-card:not([hidden]) .pager'))[k].focus({preventScroll:true})});
  left.append(buttons);
  const table=document.createElement('h2');table.textContent='Двигатели';
  const note=document.createElement('details');note.className='under';
  note.innerHTML='<summary>О цене, массе и фотографии</summary>';
  const cap=document.createElement('p');cap.textContent=photos[m.id][1]+'. Комплектация на снимке может отличаться. Полную массу конкретного пикапа проверьте по документам.';
  note.append(source,cap);
  const threshold=$('.spec:last-child b',specs);
  threshold.textContent=threshold.textContent.replace('⚠️','').trim();
  all('li',motors).forEach((li,i)=>{
   const engine=m.engines[i],a=document.createElement('a');
   a.href='calculator.html?engine='+encodeURIComponent(engine.id)+'&from=specs';
   a.innerHTML=arrow;a.prepend(...Array.from(li.childNodes));
   const purpose=document.createElement('span');purpose.className='calc-purpose';
   purpose.textContent=' Рассчитать ввоз';a.append(purpose);li.append(a);
  });
  const mainEstimate=$('.btn:not(.ghost)',foot);
  mainEstimate.href=$('a',motors).href;
  mainEstimate.setAttribute('aria-label','Рассчитать ввоз · '+m.engines[0].name);
  const iss=document.createElement('a');
  const route={'ram-srt-trx':'ram-1500','ford-raptor-r':'ford-raptor'}[m.id]||m.id;
  iss.href='issues.html#'+route;
  iss.textContent=m.id==='ram-srt-trx'?'Жалобы на Ram 1500':m.id==='ford-raptor-r'?'Жалобы на Raptor':'Болячки';
  iss.className='more-link';foot.append(iss);
  if(m.id==='gmc-sierra'){
   const review=document.createElement('a');
   review.className='more-link';
   review.href='sierra-denali-ultimate.html';
   review.textContent='Обзор Denali Ultimate 2026';
   foot.append(review);
  }
  right.append(tagline,specs,table,motors,note,foot);
  if(m.msrpFrom)specs.insertAdjacentHTML('afterend','<small class="supplier-note">Точные цены уточняются у поставщиков.</small>');
  card.replaceChildren(left,right);
 }
 picker.onchange=()=>choose(picker.selectedIndex);
 addEventListener('hashchange',byHash);
 byHash();
}
const list=$('#article-list');
if(list){
 const pictures={'american-luxury':'denali/dash.jpg','sierra-denali-ultimate':'denali/coast.jpg',options:'denali/limited-leather.jpg','raptor-r':'raptor/flight.webp','trx-srt':'trx/charge.webp','ram-1500':'family/track.webp','trx-vs-raptor':'trx/hood.webp','measure':'season/ram-night.jpg','limited':'season/limited.jpg','limit-3500':'trx/dusk.jpg','pickup-city':'season/limited-road.jpg','ram-1500-packages':'trims/rumble-bee-392.jpg'};
 const smaller={'raptor-r':'raptor/flight-xs.webp','ram-1500':'family/track-s.webp','measure':'season/ram-night-small.jpg'};
 const refresh=()=>{
  all('.article-card',list).forEach((a,i)=>{
    const key=a.getAttribute('href').replace('.html','');
    const visual=document.createElement('div'),entry=document.createElement('div');
    visual.className='preview-photo';entry.className='read-summary';
    const image=new Image();image.alt='';if(i>1)image.loading='lazy';
    if(!i&&key==='raptor-r'){
     image.srcset='media/raptor/flight-xs.webp 796w, media/raptor/flight-s.webp 1250w, media/raptor/flight.webp 2137w';
     image.sizes='(max-width: 760px) 100vw, 68vw';
    }
    image.src='media/'+(i&&smaller[key]||pictures[key]);visual.append(image);
    entry.append(...Array.from(a.childNodes));
    a.append(visual,entry);a.insertAdjacentHTML('beforeend',arrow);
  });
 };
 refresh();
 list.addEventListener('articleschange',refresh);
}
if($('#map')){
 const labels={
   'pickup-city':['Коротко','Грузоподъёмность','Проверка по СТС','Маршрут','Дорожные знаки','Штрафы','Пропуск','Парковка','До покупки'],
   'limit-3500':['Что записано в СТС','Порог массы','Проверить машину','Примеры моделей','Расходы','До покупки'],
   'ram-1500-packages':['Выбор версии','Стоимость опций','Базовое оснащение','Сервисы в России','Два варианта HEMI','Проверка пакетов']
 };
 const map=$('#map'),labelsHere=labels[location.pathname.split('/').pop().replace('.html','')];
 const heads=all('.copy > .prose > h2,.copy > .mass-tool');
 const links=heads.map((h,i)=>{
  if(!h.id)h.id='chapter-'+(i+1);
  const a=document.createElement('a');a.href='#'+h.id;a.textContent=labelsHere[i]||$('h2',h)?.textContent||h.textContent;
  map.append(a);return a;
 });
 let busy=false,selected=-1;
 const mark=()=>{
  busy=false;
  const i= Math.max(0,heads.filter(h=>h.getBoundingClientRect().top<=innerHeight*.38).length-1);
  if(i!==selected){links[selected]?.removeAttribute('aria-current');links[i]?.setAttribute('aria-current','location');selected=i;}
 };
 addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(mark)}},{passive:true});
 mark();
}
})();
