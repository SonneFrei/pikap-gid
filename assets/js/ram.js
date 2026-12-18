(() => {
  const by = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const files={bighorn:'big-horn.webp',trx:'trx-srt.webp',rumblebee:'rumble-bee-392.jpg'};
  const shortNames={bighorn:'Big Horn',longhorn:'Longhorn'};
  const items=[...window.RAM_TRIMS].sort((a,b)=>a.price-b.price);
  const group=by('variants'), art=by('trim-art'), summary=by('summary');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const formatIndex=n=>String(n+1).padStart(2,'0');
  const linkedCab=ramDimensions.options.find(c=>c.id===params.get('cab'));
  const initial=items.find(t=>t.id===params.get('trim')) ||
    items.find(t=>t.id===(linkedCab?.trim || (linkedCab?.id==='quad'?'tradesman':'limited')));
  let bee=ramConfig.beeFor(params.get('bee') || (params.has('trim')?null:linkedCab?.bee));
  const links=[];
  function motorLinks(trim,edition,cab){
    for(const {id,link} of links){
      const chosen=trim==='rumblebee'?ramConfig.beeFor(edition):null;
      const engine=chosen?.id==='track'&&id==='ram-1500-64'?chosen.engine:
        chosen?.id==='57'&&id==='ram-1500-57n'?chosen.engine:id;
      const suffix=ramConfig.query(trim,edition)+'&cab='+cab;
      link.href='calculator.html?engine='+engine+'&from=motors&'+suffix;
      if(id==='ram-1500-57n')link.querySelector('.edition-name').textContent=engine===id?'Цена из счёта · 2027':'Rumble Bee · 2027';
      if(id==='ram-1500-57n')link.querySelector('.go-motor').firstChild.textContent=engine===id?'Ввести цену ':'Расчёт ';
      if(id==='ram-1500-64')link.querySelector('.edition-name').textContent=engine!==id?'Rumble Bee 392 Track Pack · 2027':'Rumble Bee 392 · 2027';
    }
  }
  const configure=ramDimensions.bind((cab,suffix,trim,edition)=>{
    by('cab-model').textContent=trim==='rumblebee'?ramConfig.beeFor(edition).name:current.name;
    by('length').textContent=ramDimensions.metres(cab.length);
    by('floor').textContent=(cab.bee?'≈ ':'')+ramDimensions.metres(cab.bed);
    by('fit').textContent=ramDimensions.parking(cab);
    by('cab-note').hidden=!cab.bee;
    if(cab.bee)ramDimensions.explain(by('cab-note'),cab);
    by('measure').href=by('garage-link').href='measure.html?'+suffix+'&from=family#check';
    motorLinks(trim,edition,cab.id);
    by('packages').href='ram-1500-packages.html?'+ramConfig.query(trim,edition)+'&cab='+cab.id+'#trims';
    const url=new URL(location.href);
    if(url.searchParams.has('cab')&&url.searchParams.get('cab')!==cab.id){
      url.searchParams.set('cab',cab.id);
      try{history.replaceState(null,'',url)}catch{}
    }
  });
  const picker=by('bee-picker');
  for(const choice of ramConfig.bees){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=choice.short;
    button.setAttribute('aria-label',choice.id==='57'?choice.name+' 5,7':choice.name);
    button.setAttribute('aria-controls','trim-specs cab-model');
    button.onclick=()=>{bee=choice;details(current,true)};
    picker.append(button);
  }
  function details(item,manual){
    const chosen=ramChoice(item.id,bee.id);
    const rb=chosen.bee;
    picker.hidden=!rb;
    by('shot-label').hidden=!rb;
    if(rb)by('trim-copy').textContent=rb.pitch;
    by('character').textContent=rb?'Асфальт · '+(rb.id==='57'?'5,7 л':rb.short):item.tag;
    by('trim-detail').hidden=!!rb;
    by('bee-cost').hidden=!rb;
    if(rb){
      [...picker.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(ramConfig.bees[i]===rb)));
      by('bee-cost').href='calculator.html?engine='+rb.engine+'&from=versions&'+chosen.query;
      by('bee-cost').setAttribute('aria-label','Смета '+rb.name);
    }
    by('trim-engines').replaceChildren(...chosen.labels.map((text,i)=>{
      const line=document.createElement('span');
      line.textContent=text;
      if(i>0)line.className='optional-motor';
      return line;
    }));
    by('motor-heading').textContent=rb?rb.name:chosen.labels.length>1?'Моторы · базовый первым':'Двигатель';
    by('trim-base').textContent=(rb||item).base;
    by('trim-pick').textContent=(rb||item).pick;
    by('packages').setAttribute('aria-label','Оснащение и пакеты '+(rb||item).name+' 2027');
    configure(item.id,bee.id,manual?null:params.get('cab'));
    if(manual){
      const url=new URL(location.href);
      url.searchParams.set('trim',item.id);
      if(rb)url.searchParams.set('bee',rb.id);
      else url.searchParams.delete('bee');
      try{history.replaceState(null,'',url)}catch{}
    }
  }
  let current, reveal, shown;
  const cache=new Map();

  function vehicle(item) {
    if (!cache.has(item.id)){
      const img=new Image();
      img.draggable=false;
      img.decoding='async';
      img.className=item.id==='rumblebee'?'street':'studio';
      const pictured=item.id==='bighorn'?'Big Horn':item.name;
      img.alt=item.id==='rumblebee'?'Ram 1500 Rumble Bee 392 на дороге':'Ram 1500 '+pictured+' Crew Cab';
      img.title=img.alt+' · 2027';
      img.src='media/trims/'+(files[item.id] || item.id+'.webp');
      cache.set(item.id,img);
    }
    return cache.get(item.id);
  }
  async function showVehicle(item){
    const photo=vehicle(item);
    // Не выдаём прошлую фотографию за выбранную, если новый кадр не загрузился.
    try{await photo.decode()}catch{
      if(current===item){art.replaceChildren();shown=null;art.textContent='Фотография недоступна'}
      cache.delete(item.id);
      return;
    }
    if(current!==item || shown===photo)return;
    const previous=shown;
    shown=photo;
    for(const a of photo.getAnimations?.()||[])a.cancel();
    photo.removeAttribute('aria-hidden');
    art.classList.toggle('on-road',photo.className==='street');
    if(!previous||reduced.matches||!photo.animate){art.replaceChildren(photo);return}
    for(const old of [...art.children])if(old!==previous)old.remove();
    previous.setAttribute('aria-hidden','true');
    art.append(photo);
    const timing={duration:340,easing:'cubic-bezier(.32,0,.18,1)'};
    const leave=previous.animate([{opacity:getComputedStyle(previous).opacity},{opacity:0}],timing);
    leave.onfinish=()=>{if(shown!==previous)previous.remove()};
    photo.animate([{opacity:0},{opacity:1}],timing);
  }
  function centerButton(animate){
    const button=group.children[items.indexOf(current)];
    const left=button.offsetLeft+(button.offsetWidth-group.clientWidth)/2;
    group.scrollTo({left,behavior:animate&&!reduced.matches?'smooth':'instant'});
  }
  function select(item,manual=true){
    if(current===item)return;
    current=item;
    const index=items.indexOf(item);
    for(const b of group.children)b.setAttribute('aria-pressed',String(b.dataset.trim===item.id));
    centerButton(manual);
    showVehicle(item);
    by('trim-number').textContent=formatIndex(index);
    by('trim-name').textContent=item.name;
    by('trim-name').classList.toggle('long-name',item.name.length>12);
    by('trim-name').classList.toggle('medium-name',item.name.length>8 && item.name.length<=12);
    by('trim-copy').textContent=item.pitch;
    by('trim-detail').textContent=item.body;
    const feature=by('feature-link');
    feature.hidden=!['limited','trx'].includes(item.id);
    feature.href=item.id==='trx'?'trx-srt.html':'limited.html';
    feature.firstChild.nodeValue=item.id==='trx'?'Обзор 2027 ':'Обзор 2026 ';
    feature.setAttribute('aria-label',item.id==='trx'?'Обзор 2027 · TRX SRT':'Обзор 2026 · Limited');
    details(item,manual);
    if(!manual)return;
    reveal?.cancel();
    if(!reduced.matches&&summary.animate){
      reveal=summary.animate([{opacity:.58},{opacity:1}],{duration:270,easing:'ease-out'});
    }
  }
  function move(step){
    select(items[(items.indexOf(current)+step+items.length)%items.length]);
  }
  for(const item of items){
    const button=document.createElement('button');
    button.type='button';
    button.dataset.trim=item.id;
    button.setAttribute('aria-controls','summary trim-art trim-specs cab-model');
    button.setAttribute('aria-label',item.name);
    button.textContent=shortNames[item.id]||item.name;
    button.onclick=()=>select(item);
    button.onpointerenter=e=>{if(e.pointerType==='mouse')vehicle(item)};
    group.append(button);
  }
  group.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
    e.preventDefault();
    const from=[...group.children].indexOf(e.target);
    const index=e.key==='Home'?0:e.key==='End'?items.length-1:(from+(e.key==='ArrowRight'?1:-1)+items.length)%items.length;
    group.children[index].focus({preventScroll:true});
    select(items[index]);
  });
  by('trim-prev').onclick=()=>move(-1);
  by('trim-next').onclick=()=>move(1);
  let origin;
  art.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    origin={x:e.clientX,y:e.clientY};
    art.setPointerCapture(e.pointerId);
  });
  art.addEventListener('pointercancel',()=>{origin=null});
  art.addEventListener('pointerup',e=>{
    if(!origin||!e.isPrimary)return;
    const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
    origin=null;
    if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.6))move(dx<0?1:-1);
  });
  select(initial,false);
  addEventListener('resize',()=>centerButton(false));
  document.fonts.ready.then(()=>centerButton(false));

  // Читатель сам выбирает ракурс. Прокрутка не переключает фотографии.
  const photos=by('protest-photos'), view=by('protest-view');
  const emblem=photos.querySelector('.emblem'), fender=photos.querySelector('.fender');
  function lookAtFender(wide){
    photos.classList.toggle('wide',wide);
    emblem.setAttribute('aria-hidden',String(wide));
    fender.setAttribute('aria-hidden',String(!wide));
    view.querySelector('span').textContent=wide?'Эмблема крупно':'Показать на крыле';
  }
  function checkPhotos(){
    if(!emblem.complete||!fender.complete)return;
    view.hidden=!emblem.naturalWidth||!fender.naturalWidth;
    if(view.hidden)lookAtFender(!emblem.naturalWidth);
  }
  for(const photo of [emblem,fender]){
    photo.addEventListener('load',checkPhotos);
    photo.addEventListener('error',checkPhotos);
  }
  checkPhotos();
  view.onclick=()=>lookAtFender(!photos.classList.contains('wide'));

  const finishes=document.querySelectorAll('.finish button');
  finishes.forEach((btn,i)=>btn.onclick=()=>{
    finishes.forEach(other=>{
      other.setAttribute('aria-pressed',String(btn===other));
      by(other.getAttribute('aria-controls')).setAttribute('aria-hidden',String(btn!==other));
    });
    document.querySelector('.finish small').textContent=i?'Архив · Бразилия · 2023':'Stellantis · США · 2026';
  });
  const motors=[
    ['ram-1500-36','Pentastar V6','3,6 л · eTorque'],
    ['ram-1500-57','HEMI V8','5,7 л · с eTorque'],
    ['ram-1500-57n','HEMI V8','5,7 л · без eTorque'],
    ['ram-1500-so','Hurricane SO','3,0 л · Twin Turbo'],
    ['ram-1500-ho','Hurricane HO','3,0 л · Twin Turbo'],
    ['ram-1500-64','HEMI V8','6,4 л · атмосферный'],
    ['ram-bee-srt','HEMI V8','6,2 л · компрессор'],
    ['srt-trx-62','HEMI V8','6,2 л · компрессор']
  ];
  for (const [id,title,subtitle] of motors) {
    const row=benchmark.rows.find(m=>m.id===id);
    const edition=row.type==='proxy'?'Цена из счёта':row.trim;
    const manual=row.usd==null;
    const link=document.createElement('a');
    link.innerHTML='<span><strong>'+title+'</strong><small>'+subtitle+'</small></span>'+
      '<span class="power">'+row.hp+' <small>hp</small></span>'+
      '<span class="edition-name">'+edition+' · '+row.my+'</span>'+
      '<span class="go-motor">'+(row.type==='invoice'?'Свой расчёт':manual?'Ввести цену':'Расчёт')+' <i>↗</i></span>';
    by('motor-list').append(link);
    links.push({id,link});
  }
  motorLinks(current.id,bee.id,by('cab').value);
  // На обложке и в истории HEMI управляем одной записью Limited.
  const audio=by('exhaust'), players=[by('listen'),by('listen-story')];
  players[1].prepend(players[0].querySelector('.wave').cloneNode(true));
  players[1].hidden=false;
  function reflect(playing){
    for(const button of players){
      button.querySelector('b').textContent=playing?'Остановить звук':'Слушать HEMI V8';
      button.setAttribute('aria-pressed',String(playing));
    }
  }
  function stop(){audio.pause();audio.currentTime=0;reflect(false)}
  for(const button of players)button.onclick=async()=>{
    if (!audio.paused) return stop();
    try{
      const playing=audio.play();
      reflect(!audio.paused);
      await playing;
    } catch(e) {
      if(e.name!=='AbortError' && audio.paused){
        reflect(false);
        button.querySelector('b').textContent='Повторить запуск';
      }
    }
  };
  audio.onplaying=audio.onpause=audio.onended=()=>reflect(!audio.paused && !audio.ended);
  addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
})();
