// Выпуск 01. Аудио и видео загружаются только по нажатию.
(() => {
 const issue=document.getElementById('issue');
 const tracks=issue.querySelector('.tracks');
 const buttons=Array.from(tracks.querySelectorAll('.track'));
 const shots=buttons.map(button=>issue.querySelector('.still[data-car="'+button.dataset.track+'"]'));
 const player=issue.querySelector('audio');
 const note=issue.querySelector('.note');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const {scenes,initial,controls,setWave}=duelSounds;
 let scene=initial, selected=0, active=null, frame=0, version=0;
 const modes=controls(issue.querySelector('.engine-modes'),key=>{
   if(key!==scene){
     scene=key;
     render();
     play(selected,true);
   }else play(selected);
 });
 function label(){
   modes(scene,buttons[selected].querySelector('strong').textContent);
 }
 function render(){
   const data=scenes[scene];
   buttons.forEach((button,i)=>{
     button.dataset.audio='media/duel/'+data.keys[i]+'.m4a';
     button.querySelector('small').textContent=data.labels[i];
     button.setAttribute('aria-description','Слушать · '+data.name);
     setWave(button,data.keys[i]);
   });
   note.textContent=data.note+' Видео снято отдельно.';
   label();
 }
 function stop(keepFilm=false){
   version++;
   cancelAnimationFrame(frame);
   player.pause();
   if(active){
     active.setAttribute('aria-pressed','false');
     active.style.removeProperty('--fill');
     active=null;
   }
   if(!keepFilm){
     for(const shot of shots){
       const clip=shot.querySelector('video');
       clip.pause();
       clip.classList.remove('on');
     }
   }
 }
 function progress(){
   if(!active)return;
   if(player.duration>0)active.style.setProperty('--fill',Math.min(100,100*player.currentTime/player.duration)+'%');
   frame=requestAnimationFrame(progress);
 }
 function play(i,changed=false){
   const button=buttons[i], clip=shots[i].querySelector('video');
   const same=active===button;
   if(same&&!changed){stop();return}
   const keepFilm=same&&changed&&!clip.paused&&clip.classList.contains('on');
   stop(keepFilm);
   const token=version;
   selected=i;
   active=button;
   label();
   shots.forEach((shot,n)=>{
     if(n===i)shot.removeAttribute('aria-hidden');
     else shot.setAttribute('aria-hidden','true');
   });
   note.textContent=scenes[scene].note+' Видео снято отдельно.';
   button.setAttribute('aria-pressed','true');
   player.src=button.dataset.audio;
   player.play().then(()=>{if(token===version)progress()}).catch(()=>{
     if(token!==version)return;
     stop();
     note.textContent='Не удалось включить запись. Нажми ещё раз.';
   });
   if(keepFilm||reduce.matches||navigator.connection?.saveData)return;
   clip.muted=true;
   if(!clip.hasAttribute('src'))clip.src=(innerWidth<=760&&clip.dataset.small)||clip.dataset.file;
   clip.currentTime=0;
   clip.play().then(()=>{if(token===version)clip.classList.add('on')}).catch(()=>{});
 }
 buttons.forEach((button,i)=>{
   const wave=button.querySelector('.wave');
   wave.append(wave.firstElementChild.cloneNode(true));
   button.addEventListener('click',()=>play(i));
 });
 render();
 tracks.hidden=note.hidden=false;

 // Одна запись на всю страницу. При возврате звук сам не возобновляется.
 const leave=()=>{if(active)stop()};
 player.addEventListener('ended',()=>{if(player.ended)leave()});
 window.addEventListener('keydown',e=>{if(e.key==='Escape')leave()});
 window.addEventListener('pagehide',leave);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
 document.addEventListener('click',e=>{
   if(active&&e.target.closest('a,header,#opening,#estimate'))leave();
 },true);
 reduce.addEventListener('change',leave);
 // Учитываем высоту фиксированной шапки, в том числе после поворота планшета.
 const header=document.querySelector('#cover>header');
 let observer,headerSize;
 function watchTracks(){
   observer?.disconnect();
   headerSize=header.offsetHeight;
   observer=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting)leave();
   },{rootMargin:'-'+headerSize+'px 0px 0px'});
   observer.observe(tracks);
 }
 watchTracks();
 if('ResizeObserver' in window)new ResizeObserver(entries=>{
   if(entries[0].contentRect.height!==headerSize)watchTracks();
 }).observe(header);
})();
