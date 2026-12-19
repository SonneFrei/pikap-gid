/* Местные взаимодействия выпуска 02. Статьи и исходные цифры читаются без сценариев. */
(() => {
 'use strict';
 const one=(s,ctx=document)=>ctx.querySelector(s);
 const all=(s,ctx=document)=>Array.from(ctx.querySelectorAll(s));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const number=(x,d=0)=>x.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/^(\d)(\d{3})$/, '$1\u00a0$2');
 const cash=x=>number(x)+' $';
 const pressed=(buttons,active)=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const mod=(v,size)=>((v%size)+size)%size;

 // Бок о бок остаются обе машины. Меняется только тема сравнения.
 all('[data-switch]').forEach(block=>{
  const controls=one('.switch',block);
  const buttons=all('button[aria-controls]',controls);
  const panes=buttons.map(b=>document.getElementById(b.getAttribute('aria-controls')));
  function show(i,animate=false){
   if(!panes[i]||(animate&&!panes[i].hidden))return;
   pressed(buttons,buttons[i]);
   panes.forEach((p,j)=>p.hidden=i!==j);
   if(animate&&!reduced.matches)panes[i].animate?.([{opacity:.6,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'});
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>show(i,true)));
  controls.hidden=false;
  const initial=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
  show(Math.max(0,initial));
 });

 const listen=one('[data-listen]');
 if(listen){
  const movie=one('video',listen),sound=one('#drive audio');
  const caption=one('#film-status'),text=one('.sound-label span',listen);
  let medium=movie,waitTimer,waitingAt=null;
  function compactFilm(){
   if(!window.poltonnyCover||location.protocol==='file:')return false;
   const lead=one('img.lead-photo');
   const sample=performance.getEntriesByName(lead.currentSrc||lead.src,'resource').at(-1);
   const downlink=navigator.connection?.downlink||0;
   // Реальная загрузка фотографии точнее общей оценки браузера.
   const measured=sample?.transferSize>0&&sample.encodedBodySize>0;
   const slow=window.poltonnyCover.compact(lead)||(!measured&&downlink>0&&downlink<2.6)||
    (sample&&!sample.encodedBodySize&&sample.responseEnd-sample.responseStart>1500);
   // При возврате из журнала WebKit может отдать фото из кеша без данных о сети.
   // В этой вкладке ненадолго сохраняем только срок действия слабого сигнала.
   const key='pt:issue2:lightUntil';
   try{
    if(slow)sessionStorage.setItem(key,String(Date.now()+5*60*1000));
    else if(downlink>0||measured)sessionStorage.removeItem(key);
    else return Number(sessionStorage.getItem(key))>Date.now();
   }catch{}
   return Boolean(slow);
  }
  function pending(el){
   clearTimeout(waitTimer);
   waitingAt=el.currentTime;
   waitTimer=setTimeout(()=>{
    if(el===medium&&!el.paused&&!el.ended&&el.currentTime===waitingAt)text.textContent='Загрузка…';
   },400);
  }
  const note=msg=>{caption.hidden=!msg;caption.textContent=msg};
  function label(playing){
   clearTimeout(waitTimer);
   waitingAt=null;
   listen.setAttribute('aria-pressed',String(playing));
   text.textContent=playing?'Пауза':medium.currentTime>0&&!medium.ended?'Продолжить':medium===movie?'Включить HEMI':'Слушать HEMI';
  }
  function pause(){
   medium.pause();
   label(false);
  }
  function fail(el){
   if(el!==medium)return;
   pause();
   listen.classList.remove('show');
   if(el===movie){
    medium=sound;
    label(false);
    note('Видео не загрузилось. Нажми ещё раз, чтобы послушать короткую запись проезда.');
   }else note('Не удалось включить звук. Попробуй ещё раз.');
  }
  for(const el of [movie,sound]){
   el.addEventListener('waiting',()=>{if(el===medium&&!el.paused)pending(el)});
   el.addEventListener('timeupdate',()=>{
    if(el===medium&&waitingAt!==null&&!el.paused&&!el.ended&&el.currentTime!==waitingAt)label(true);
   });
   el.addEventListener('playing',()=>{
    if(el!==medium||el.paused)return;
    listen.classList.toggle('show',el===movie);
    // WebKit может сообщить playing до начала движения в кадре.
    if(el.currentTime!==waitingAt)label(true);
   });
   el.addEventListener('pause',()=>{if(el===medium)label(false)});
   el.addEventListener('ended',()=>{
    if(el!==medium)return;
    listen.classList.remove('show');
    label(false);
   });
   el.addEventListener('error',()=>fail(el));
  }
  listen.addEventListener('click',()=>{
   const el=medium;
   if(!el.paused)return pause();
   note('');
   if(el===movie&&!movie.hasAttribute('src')){
    // Как на обложке, оцениваем соединение по фотографии без отдельного запроса.
    // Вызов play остаётся внутри нажатия для запуска со звуком на телефонах.
    const light=movie.dataset.light;
    movie.src=light&&compactFilm()?light:movie.dataset.file;
   }else if(el.error)el.load();
   label(true);
   pending(el);
   el.play().catch(e=>{if(e.name!=='AbortError')fail(el)});
  });
  addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{if(!e.isIntersecting)pause()}).observe(listen);
  listen.hidden=false;
 }
 const distance=one('#km');
 if(distance){
  const cycles=all('[data-cycle]');
  const names={road:'На трассе',mixed:'В смешанном цикле',city:'В городе'};
  const rates=Object.fromEntries(all('[data-mpg]').map(row=>[row.dataset.mpg,all('td',row).map(cell=>Number(cell.textContent))]));
  let mode='mixed';
  function fuel(){
   const km=distance.valueAsNumber;
   const mpg=rates[mode];
   // На обеих наклейках американский галлон. Округляем только при выводе.
   const litres=mpg.map(n=>km/1.609344*3.785411784/n);
   distance.style.setProperty('--percent',100*(km-Number(distance.min))/(distance.max-distance.min)+'%');
   distance.setAttribute('aria-valuetext',number(km)+' км');
   one('#km-value').textContent=number(km);
   ['ram','gmc'].forEach((car,i)=>{
    one('#'+car+'-rate').textContent=mpg[i]+' mpg · '+number(litres[i]*100/km,1)+' л/100 км';
    one('#'+car+'-litres').textContent=number(litres[i],1)+' л';
   });
   const less=litres[0]<litres[1]?'Ram':'GMC';
   one('#gap').textContent=names[mode]+' у '+less+' примерно на '+number(Math.abs(litres[0]-litres[1]),1)+' л меньше.';
  }
  cycles.forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.cycle;pressed(cycles,b);fuel()}));
  one('#route .switch').hidden=one('.range-control').hidden=false;
  distance.addEventListener('input',fuel);
  addEventListener('pageshow',fuel);
  fuel();
 }

 const estimate=one('.estimate');
 if(estimate){
  const inputs=all('.package input',estimate),importLink=one('#ram-import');
  const other=Number(one('#gmc-total').dataset.price);
  const fixed=all('[data-fixed]').reduce((sum,cell)=>sum+Number(cell.dataset.fixed),0);
  const sum=items=>items.reduce((total,input)=>total+Number(input.value),0);
  const reset=one('[data-preset="all"]'),tour=one('[data-preset="tour"]');
  function bill(){
   const selected=inputs.filter(i=>i.checked);
   const without=inputs.filter(i=>!i.checked).map(i=>i.id).join('-');
   const dest=new URLSearchParams({engine:'ram-1500-57',from:'options'});
   if(without)dest.set('without',without);
   if(importLink)importLink.href='calculator.html?'+dest;
   try{history.replaceState({...history.state,excludedOptions:without},'')}catch{}
   const removed=sum(inputs)-sum(selected),total=fixed+sum(selected);
   one('#bill-label').textContent=removed?'После вычета':'Итого по наклейке';
   one('#total').textContent=cash(total);
   one('#delta').textContent=total===other?'Столько же, сколько GMC':'На '+cash(Math.abs(other-total))+(total>other?' дороже':' дешевле')+' GMC';
   one('#removed').textContent=removed?'Вычли '+cash(removed)+' из '+cash(fixed+sum(inputs))+'.':'За все три позиции '+cash(sum(inputs))+'.';
   reset.disabled=!removed;
   tour.disabled=selected.length===1&&selected[0].id==='level';
  }
  // Читатель мог уже снять Night Edition в сравнении. Цены из адреса не принимаем.
  const params=new URLSearchParams(location.search);
  const omitted=history.state?.excludedOptions??params.get('without')??(params.get('night')==='0'?'night':'');
  const excluded=inputs.map(i=>i.id).filter(id=>omitted.split('-').includes(id));
  if(excluded.join('-')===omitted)inputs.forEach(i=>i.checked=!excluded.includes(i.id));
  inputs.forEach(i=>{i.disabled=false;i.addEventListener('change',bill)});
  for(const button of [reset,tour])button.addEventListener('click',()=>{
   inputs.forEach(i=>i.checked=button===reset||i.id==='level');
   bill();
  });
  one('.modes').hidden=false;
  addEventListener('pageshow',bill);
  bill();
 }


 // У 360° кузова и салона разные исходники, но одинаковое управление.
 // Снаружи GMC даёт 18 кадров. Внутри — шесть граней одной панорамы.
 function imageAt(file){
  const img=new Image();
  img.alt='';
  img.decoding='async';
  img.draggable=false;
  img.src='media/denali/'+file;
  return img;
 }
 // Камера остаётся в точке съёмки. На каждый пиксель экрана приходится
 // направление в исходной кубической панораме без разрывов на стыках.
 function panorama(layer,images){
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true});
  if(!gl||gl.getParameter(gl.MAX_CUBE_MAP_TEXTURE_SIZE)<images.front.width)return null;
  function shader(kind,src){
   const obj=gl.createShader(kind);
   gl.shaderSource(obj,src);
   gl.compileShader(obj);
   if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw new Error('Не удалось подготовить панораму');
   return obj;
  }
  let angle,extent;
  function prepare(){
   const prog=gl.createProgram();
   const vs=shader(gl.VERTEX_SHADER,`
    attribute vec2 xy;
    varying vec2 pos;
    void main(){ pos=xy; gl_Position=vec4(xy,0.,1.); }
   `);
   const fs=shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec2 pos;
    uniform vec2 extent;
    uniform vec4 angle;
    uniform samplerCube room;
    void main(){
      vec2 p=pos*extent;
      float y=angle.w*p.y-angle.z;
      float z=angle.z*p.y+angle.w;
      vec3 ray=vec3(angle.y*p.x+angle.x*z,y,angle.y*z-angle.x*p.x);
      gl_FragColor=textureCube(room,ray);
    }
   `);
   gl.attachShader(prog,vs);
   gl.attachShader(prog,fs);
   gl.linkProgram(prog);
   gl.deleteShader(vs);
   gl.deleteShader(fs);
   if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('Панорама недоступна');
   gl.useProgram(prog);
   const location=gl.getAttribLocation(prog,'xy');
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(location);
   gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);
   const cube=gl.TEXTURE_CUBE_MAP;
   gl.bindTexture(cube,gl.createTexture());
   for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(cube,k,gl.LINEAR);
   for(const k of [gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_S])gl.texParameteri(cube,k,gl.CLAMP_TO_EDGE);
   const faces=['right','left','top','bottom','front','back'];
   faces.forEach((side,i)=>gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[side]));
   gl.uniform1i(gl.getUniformLocation(prog,'room'),0);
   angle=gl.getUniformLocation(prog,'angle');
   extent=gl.getUniformLocation(prog,'extent');
   if(gl.getError()!==gl.NO_ERROR)throw new Error('Ошибка загрузки панорамы');
  }
  prepare();
  layer.append(canvas);
  const rad=Math.PI/180;
  return (yaw,pitch,focal,w,h)=>{
   if(!w||!h||gl.isContextLost())return;
   const scale=Math.min(devicePixelRatio||1,2,2560/Math.max(w,h));
   const width=Math.round(w*scale),height=Math.round(h*scale);
   if(canvas.width!==width||canvas.height!==height){
    canvas.width=width;canvas.height=height;
    gl.viewport(0,0,width,height);
   }
   gl.uniform2f(extent,w/(2*focal),h/(2*focal));
   gl.uniform4f(angle,Math.sin(yaw*rad),Math.cos(yaw*rad),Math.sin(pitch*rad),Math.cos(pitch*rad));
   gl.drawArrays(gl.TRIANGLES,0,3);
  };
 }

 // Если аппаратное ускорение отключено, остаются шесть настоящих видов.
 // Не выдаём плоские фотографии за непрерывное вращение.
 function stillViews(viewer,layer,bySide){
  const box=one('.viewport',viewer),angles=one('.angles',viewer),notice=one('.viewer-error',viewer.parentNode);
  const group=one('.switch',angles);
  const names={front:'Панель',left:'Влево',right:'Вправо',back:'Назад',top:'Крыша',bottom:'Вниз'};
  layer.replaceChildren(...Object.values(bySide));
  layer.className='pieces';
  layer.removeAttribute('aria-hidden');
  box.replaceChildren(layer);box.removeAttribute('aria-label');
  for(const a of ['role','tabindex','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext','aria-description','aria-keyshortcuts'])box.removeAttribute(a);
  viewer.classList.remove('ready');
  viewer.classList.add('static-views');
  one('.wheel-controls',viewer).hidden=one('.tilt',viewer).hidden=true;
  angles.hidden=false;
  group.replaceChildren();
  for(const [side,label] of Object.entries(names)){
   const button=document.createElement('button');
   button.textContent=label;
   bySide[side].alt='Салон Sierra. '+label;
   button.onclick=()=>{
    for(const name in names)bySide[name].hidden=side!==name;
    pressed(all('button',group),button);
   };
   group.append(button);
  }
  group.firstElementChild.click();
  notice.textContent='Панорамный режим недоступен. Посмотри шесть отдельных ракурсов салона.';
  notice.hidden=false;
 }

 async function enable(viewer){
  const cabin=viewer.dataset.viewer==='cabin';
  const box=one('.viewport',viewer),still=one('.still',box);
  const presets=all('[data-angle]',viewer);
  const layer=document.createElement('div');
  layer.className=cabin?'panorama':'frames';
  layer.setAttribute('aria-hidden','true');
  const sides=cabin?Object.fromEntries(['front','left','right','back','top','bottom'].map(side=>[side,imageAt('cube-'+side+'.jpg')])):null;
  const frames=cabin?Object.values(sides):Array.from({length:18},(_,i)=>imageAt('turn-'+String(i+1).padStart(2,'0')+'.webp'));
  try{
   const decoded=await Promise.allSettled(frames.map(img=>img.decode()));
   const missed=frames.filter((img,i)=>decoded[i].status==='rejected');
   if(missed.length){
    // Один обрыв не должен требовать повторной загрузки остальных ракурсов.
    if(missed.length>2||navigator.onLine===false)throw Error('Ракурсы недоступны');
    await Promise.all(missed.map(img=>{
     const src=img.getAttribute('src');
     img.removeAttribute('src');
     img.src=src;
     return img.decode();
    }));
   }
  }catch{
   const note=one('.viewer-error',viewer.parentElement);
   note.textContent='Часть ракурсов не загрузилась. Оставили фотографию. Чтобы повторить, обнови страницу.';
   note.hidden=false;
   return;
  }
  let yaw=Number(presets[0].dataset.angle),pitch=Number(presets[0].dataset.tilt||0);
  let previous=-1,move=null,frameId=0,focal=0,active=null;
  const gesture=one('.gesture',viewer);
  const seen=()=>gesture.classList.add('seen');
  const full=cabin?360:frames.length;
  const shortest=(start,end)=>mod(end-start+full/2,full)-full/2;
  let render=null;
  if(cabin){
   try{render=panorama(layer,sides)}catch{/* В т. ч. запрет текстур из file://. */}
   if(!render)return stillViews(viewer,layer,sides);
   one('canvas',layer).addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(frameId);
    render=null;
    stillViews(viewer,layer,sides);
   },{once:true});
  }else layer.append(...frames);
  box.append(layer);
  box.tabIndex=0;
  box.setAttribute('role','slider');
  box.setAttribute('aria-valuemin',cabin?'0':'1');
  box.setAttribute('aria-valuemax',String(cabin?359:full));
  box.setAttribute('aria-keyshortcuts',cabin?'ArrowLeft ArrowRight ArrowUp ArrowDown Home':'ArrowLeft ArrowRight Home');
  box.setAttribute('aria-description',cabin?'Стрелки поворачивают камеру и меняют наклон. Home возвращает к рулю.':'Листай ракурсы стрелками влево и вправо.');
  function paint(){
   const value=mod(Math.round(yaw),full);
   if(cabin){
    if(!render)return;
    render(yaw,pitch,focal,box.clientWidth,box.clientHeight);
   }else if(previous!==value){
    frames.forEach((f,i)=>f.hidden=value!==i);
    previous=value;
    one('.view-status',viewer).textContent=(value+1)+' из '+full+' ракурсов';
   }
   const current=presets.find(b=>Math.abs(shortest(yaw,+b.dataset.angle))<(cabin?8:.5)&&(!cabin||Math.abs(pitch-Number(b.dataset.tilt))<10));
   if(active!==current){pressed(presets,current);active=current}
   box.setAttribute('aria-valuenow',String(cabin?value:value+1));
   const view=cabin?'Поворот '+value+'°, наклон '+Math.round(pitch)+'°':'Ракурс '+(value+1)+' из '+full;
   box.setAttribute('aria-valuetext',(current?current.textContent+'. ':'')+view);
  }
  function resize(){
   if(cabin)focal=Math.round(Math.max(box.clientWidth*.425,box.clientHeight*.72));
   paint();
  }
  function go(to,elevation=pitch){
   seen();
   cancelAnimationFrame(frameId);
   const start=yaw,from=pitch;
   const dy=shortest(yaw,to),dp=clamp(elevation,-87,87)-pitch;
   const duration=reduced.matches?0:cabin?Math.min(850,245+Math.max(Math.abs(dy),Math.abs(dp))*3.4):Math.abs(dy)*49;
   function finish(){
    frameId=0;
    yaw=mod(Math.round(start+dy),full);
    pitch=from+dp;
    paint();
   }
   if(duration<65)return finish();
   const begun=performance.now();
   function next(now){
    const t=clamp((now-begun)/duration,0,1);
    if(t===1||reduced.matches)return finish();
    const ease=cabin?t*t*(3-2*t):t;
    yaw=cabin?start+dy*ease:Math.round(start+dy*ease);
    pitch=from+dp*ease;
    paint();
    frameId=requestAnimationFrame(next);
   }
   frameId=requestAnimationFrame(next);
  }
  box.addEventListener('pointerdown',e=>{
   if((cabin&&!render)||!e.isPrimary||e.button!==0)return;
   cancelAnimationFrame(frameId);
   frameId=0;
   box.setPointerCapture(e.pointerId);
   move={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
   box.classList.add('dragging');
  });
  box.addEventListener('pointermove',e=>{
   if(move?.id!==e.pointerId)return;
   const dx=move.x-e.clientX,dy=move.y-e.clientY;
   if(e.pointerType==='touch'&&!move.horizontal){
    if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy))return;
    move.horizontal=true;
   }
   if(Math.abs(dx)+Math.abs(dy)>5)seen();
   if(cabin){
    const speed=125/Math.min(800,Math.max(320,box.clientWidth));
    yaw=move.yaw+dx*speed;
    pitch=clamp(move.pitch+dy*speed,-87,87);
   }else{
    yaw=move.yaw+Math.round(dx*14/Math.min(box.clientWidth,920));
   }
   if(!frameId)frameId=requestAnimationFrame(()=>{frameId=0;paint()});
  });
  function release(e){
   if(move?.id!==e.pointerId)return;
   if(frameId){cancelAnimationFrame(frameId);frameId=0;paint()}
   move=null;
   box.classList.remove('dragging');
  }
  ['lostpointercapture','pointercancel','pointerup'].forEach(event=>box.addEventListener(event,release));
  const turn=step=>go(yaw+step*(cabin?48:1));
  const tilt=step=>go(yaw,pitch+step*27);
  const choose=b=>go(Number(b.dataset.angle),Number(b.dataset.tilt||0));
  for(const b of all('[data-step]',viewer))b.onclick=()=>turn(Number(b.dataset.step));
  for(const b of all('[data-pitch]',viewer))b.onclick=()=>tilt(Number(b.dataset.pitch));
  for(const b of presets)b.onclick=()=>choose(b);
  box.addEventListener('keydown',e=>{
   if((cabin&&!render)||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(e.key==='ArrowLeft'?-1:1);
   else if(e.key==='ArrowUp'||e.key==='ArrowDown')cabin?tilt(e.key==='ArrowUp'?-1:1):turn(e.key==='ArrowUp'?1:-1);
   else if(e.key==='Home')choose(presets[0]);
   else if(e.key==='End')go(full-1);
   else return;
   e.preventDefault();
  });
  resize();
  still.hidden=true;
  viewer.classList.add('ready');
  all('.wheel-controls,.angles',viewer).forEach(el=>el.hidden=false);
  if(cabin&&'ResizeObserver'in window)new ResizeObserver(resize).observe(box);
  else if(cabin)addEventListener('resize',resize);
 }
 for(const viewer of all('[data-viewer]')){
  if(!('IntersectionObserver'in window)){enable(viewer);continue}
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;
   observer.disconnect();enable(viewer);
  },{rootMargin:'350px 0px'});
  observer.observe(viewer);
 }
})();
