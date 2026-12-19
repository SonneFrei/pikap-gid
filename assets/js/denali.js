// У проезда через перевал нет звуковой дорожки. Разгон в салоне и MultiPro
// всегда запускаются жестом, с синхронным звуком внутри самого видео.
(()=>{
 'use strict';
 const one=(selector,root=document)=>root.querySelector(selector);
 const scene=one('.drive-scene'),poster=one('.lead-photo',scene);
 const pass=one('#pass'),cabin=one('#behind-wheel'),marker=one('.drive-marker');
 const sound=one('.drive-sound'),toggle=one('.drive-pause'),status=one('.drive-status');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const clips=[...document.querySelectorAll('.gate-scene video')];
 let current=pass,visible=false,manual=null;

 function compact(){
  if(location.protocol==='file:')return false;
  const net=navigator.connection;
  if(net?.saveData||window.poltonnyCover?.compact(null))return true;
  const entry=performance.getEntriesByName(poster.currentSrc||poster.src,'resource').at(-1);
  const ms=entry?.responseEnd-entry?.responseStart;
  // Для кадра из кэша оценка downlink часто занижена даже на быстрой сети.
  // Учитываем только недавнюю медленную загрузку в этой вкладке.
  const key='pt:denali:lightUntil';
  if(entry?.transferSize===0&&poster.complete&&poster.naturalWidth){
   try{return Number(sessionStorage.getItem(key))>Date.now()}catch{return false}
  }
  const measured=entry?.transferSize>0&&entry.encodedBodySize>0;
  const slow=window.poltonnyCover?.compact(poster)||
   (!measured&&net?.downlink>0&&net.downlink<2.6)||
   (ms>380&&(!entry.encodedBodySize||entry.encodedBodySize*8/ms<3500));
  // Срок считаем от получения кадра. Переключение роликов его не продлевает.
  if(measured)try{
   if(slow)sessionStorage.setItem(key,String(performance.timeOrigin+entry.responseEnd+5*60*1000));
   else sessionStorage.removeItem(key);
  }catch{}
  return slow;
 }
 function start(video,fail){
  // Не выносим play() за пределы пользовательского нажатия в WebKit.
  if(!video.hasAttribute('src')){
   const {file,light}=video.dataset;
   video.src=light&&compact()?light:file;
  }else if(video.error)video.load();
  video.play().catch(error=>{
   if(error.name!=='AbortError')fail();
  });
 }
 // На слабой связи не делим полосу с невидимым фоном. Полностью
 // загруженный проезд сохраняем для мгновенного возврата.
 function releasePass(){
  if(pass.getAttribute('src')!==pass.dataset.light)return;
  const loaded=pass.buffered;
  if(loaded.length&&loaded.end(loaded.length-1)>=pass.duration-.1)return;
  pass.classList.remove('in-frame');
  pass.removeAttribute('src');
  pass.load();
 }
 function gatePhotos(){
  if(!compact())return;
  for(const image of document.querySelectorAll('.gate-scene img[data-light]')){
   if(!image.complete)image.src=image.dataset.light;
  }
 }
 function onScreen(node){
  const rect=node.getBoundingClientRect();
  return rect.height>0&&rect.top<innerHeight&&rect.bottom>0;
 }
 function observe(node,change){
  if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>change(entry.isIntersecting&&entry.intersectionRatio>=.06),
    {threshold:[0,.06]}).observe(node);
  }else{
   const check=()=>change(onScreen(node));
   addEventListener('scroll',check,{passive:true});
   check();
  }
 }
 function note(message){
  status.textContent=message;
  status.hidden=!message;
 }
 function controls(){
  const inside=current===cabin,running=!current.paused;
  sound.setAttribute('aria-pressed',String(inside));
  one('b',sound).textContent=inside?'К перевалу':'Слушать V8';
  one('small',sound).textContent=inside?'Выключить звук':'Из салона · 15 с';
  toggle.classList.toggle('running',running);
  toggle.setAttribute('aria-controls',current.id);
  toggle.setAttribute('aria-label',(running?'Приостановить':'Воспроизвести')+(inside?' разгон со звуком':' видео обложки'));
 }
 function coverFailed(video){
  if(video!==current)return;
  video.pause();
  if(video===cabin){
   outside();
   note('Не удалось включить разгон. Нажми «Слушать V8» ещё раз.');
  }else{
   manual=false;
   controls();
   if(video.error)note('Не удалось загрузить проезд. Попробуй ещё раз.');
  }
 }
 function playCover(){
  const video=current;
  note('');
  start(video,()=>coverFailed(video));
  controls();
 }
 function syncCover(){
  if(!visible||document.hidden){
   current.pause();
   releasePass();
   return;
  }
  if(current!==pass)return;
  const shouldPlay=manual??(!motion.matches&&!navigator.connection?.saveData);
  if(!shouldPlay)pass.pause();
  else if(pass.paused&&(poster.complete||manual))playCover();
 }
 function outside(){
  cabin.pause();
  cabin.classList.remove('in-frame');
  toggle.classList.remove('loading');
  marker.textContent='В кадре · Ultimate 2022';
  current=pass;
  controls();
  syncCover();
 }
 function quiet(){
  if(current===cabin)outside();
  clips.forEach(clip=>clip.pause());
 }
 for(const video of [pass,cabin]){
  video.addEventListener('playing',()=>{
   if(video!==current||video.paused)return;
   video.classList.add('in-frame');
   if(video===cabin)marker.textContent='За рулём · Ultimate 2026';
   controls();
  });
  video.addEventListener('pause',controls);
  video.addEventListener('play',controls);
  video.addEventListener('waiting',()=>{
   if(video===current&&!video.paused)toggle.classList.add('loading');
  });
  for(const event of ['playing','pause','error','ended']){
   video.addEventListener(event,()=>{if(video===current)toggle.classList.remove('loading')});
  }
  video.addEventListener('error',()=>{
   video.classList.remove('in-frame');
   coverFailed(video);
  });
 }
 // На узком экране камера следует за машиной. Привязка к кадрам проезда
 // сохраняется при паузе, буферизации и повторе, без отдельного таймера.
 const portrait=matchMedia('(max-aspect-ratio: 1/1)');
 const framing=[[0,74],[2,79],[2.6,81],[3.7,89],[5.4,81],[8,76],[10,67],[12.5,60],[14,52],[15.1,45]];
 function framePass(){
  if(!portrait.matches)return;
  const time=pass.currentTime;
  const i=framing.findIndex(pair=>pair[0]>time);
  if(i<1)return;
  const [a,left]=framing[i-1],[b,right]=framing[i];
  pass.style.setProperty('--focus',(left+(time-a)/(b-a)*(right-left)).toFixed(2)+'%');
  pass.classList.toggle('tracking',time>.36);
 }
 pass.addEventListener('timeupdate',framePass);
 portrait.addEventListener('change',framePass);
 cabin.addEventListener('timeupdate',()=>{
  if(current===cabin&&cabin.currentTime>.6&&!cabin.paused)releasePass();
 });
 cabin.addEventListener('ended',outside);
 sound.addEventListener('click',()=>{
  if(current===cabin)return outside();
  quiet();
  pass.pause();
  current=cabin;
  if(cabin.currentTime)cabin.currentTime=0;
  // На коротком экране после прокрутки возвращаем кадр в поле зрения.
  if(scene.getBoundingClientRect().top<-scene.clientHeight*.28)scene.scrollIntoView({block:'start',behavior:'instant'});
  playCover();
 });
 toggle.addEventListener('click',()=>{
  const resume=current.paused;
  if(current===pass)manual=resume;
  if(resume)playCover();
  else current.pause();
 });
 one('.drive-controls').hidden=false;
 if(poster.complete)gatePhotos();
 else poster.addEventListener('load',gatePhotos,{once:true});
 poster.addEventListener('load',syncCover);
 poster.addEventListener('error',syncCover);
 motion.addEventListener('change',syncCover);
 observe(scene,inView=>{
  visible=inView;
  if(!inView&&current===cabin)outside();
  else syncCover();
 });

 // Кнопки выбора положения принадлежат общему коду выпуска. При смене
 // положения уходим с последнего кадра на исходную фотографию.
 for(const video of clips){
  const frame=video.parentElement,figure=frame.parentElement;
  const button=one('.gate-play',frame),caption=one('span',button);
  const title=caption.textContent;
  const label=text=>{
   caption.textContent=text;
   button.classList.toggle('running',!video.paused);
   button.classList.remove('loading');
  };
  function failed(){
   // WebKit может оставить paused=false даже после ошибки сети.
   video.pause();
   video.classList.remove('in-frame');
   if(!figure.hidden)label('Загрузить ещё раз');
  }
  button.hidden=false;
  button.addEventListener('click',()=>{
   if(!video.paused)return video.pause();
   quiet();
   start(video,failed);
   label('Пауза');
  });
  video.addEventListener('playing',()=>{
   if(video.paused)return;
   video.classList.add('in-frame');
   label('Пауза');
  });
  video.addEventListener('waiting',()=>{if(!video.paused)button.classList.add('loading')});
  video.addEventListener('timeupdate',()=>{
   if(video.duration)button.style.setProperty('--progress',video.currentTime/video.duration);
  });
  video.addEventListener('pause',()=>{
   if(!figure.hidden&&!video.error)label(video.ended?'Повторить':video.currentTime?'Продолжить':title);
  });
  video.addEventListener('ended',()=>label('Повторить'));
  video.addEventListener('error',failed);
  observe(frame,inView=>{if(!inView)video.pause()});
  new MutationObserver(()=>{
   if(!figure.hidden)return;
   video.pause();
   if(video.currentTime)video.currentTime=0;
   video.classList.remove('in-frame');
   button.style.removeProperty('--progress');
   label(title);
  }).observe(figure,{attributes:true,attributeFilter:['hidden']});
 }
 function stop(){
  visible=false;
  quiet();
  pass.pause();
 }
 function wake(){
  visible=onScreen(scene);
  syncCover();
 }
 document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());
 addEventListener('pagehide',stop);
 addEventListener('pageshow',event=>{if(event.persisted)wake()});
})();
