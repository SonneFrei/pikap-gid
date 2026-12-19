(() => {
 const one=(s,node=document)=>node.querySelector(s)
 const all=(s,node=document)=>Array.from(node.querySelectorAll(s))
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const header=one('header'), dialog=one('dialog'), pass=one('#engine'), hear=one('.hear'), status=one('.status')
 if(/^https?:$/.test(location.protocol)){
   for(const f of ['assets/system.js','assets/motion/motion.js']){const s=document.createElement('script');s.type='module';s.src=f;document.body.append(s)}
 }
 let base=0
 function updateHeader(){
   const y=Math.max(scrollY,0)
   header.classList.toggle('raised',y>28)
   if(y<88||y<base-8)header.classList.remove('away')
   else if(y>base+8&&!dialog.open&&!header.classList.contains('pt-open'))header.classList.add('away')
   if(Math.abs(y-base)>8)base=y
 }
 window.addEventListener('scroll',updateHeader,{passive:true});updateHeader()
 const stop=()=>{pass.pause();pass.currentTime=0}
 const bars=all('.wave i')
 let request
 function follow(){
   const fraction=pass.paused?0:pass.currentTime/pass.duration
   bars.forEach((b,i)=>b.classList.toggle('lit',i/bars.length<fraction))
   if(!pass.paused&&!motion.matches)request=requestAnimationFrame(follow)
 }
 function reflect(){
   hear.setAttribute('aria-pressed',String(!pass.paused))
   one('.listen b').textContent=pass.paused?'Слушать V8':'Остановить'
   cancelAnimationFrame(request);follow()
 }
 hear.onclick=()=>{
   if(!pass.paused)return stop()
   leaveRecording()
   pass.currentTime=0
   pass.play().catch(e=>{
      if(e.name==='AbortError')return
      status.textContent='Запись V8 недоступна.'
      setTimeout(()=>{status.textContent=''},3500)
   })
 }
 for(const event of ['play','pause','ended'])pass.addEventListener(event,reflect)
 addEventListener('pagehide',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 new IntersectionObserver(([e])=>{if(!e.isIntersecting&&!pass.paused)stop()}).observe(hear)
 // У обложки и демонстрации стола разные правила повтора.
 const cover=one('#cover'),desk=one('#console'),exhaust=one('#exhaust')
 const canAuto=()=>!motion.matches&&!navigator.connection?.saveData
 function film(section,isCover){
   const video=one('video',section),key=one('.film-key',section)
   let active=isCover?canAuto():true,auto=canAuto(),visible=false,loading=false
   const label=key.getAttribute('aria-label')
   function paint(){
     const running=active&&(!video.paused||(loading&&auto&&visible&&!document.hidden))
     const state=running?'running':!active?'idle':video.ended?'ended':video.currentTime?'paused':'idle'
     key.dataset.state=state
     const title={running:'Пауза',paused:'Продолжить',idle:'Видео',ended:'Повторить'}[state]
     one('span',key).textContent=isCover?'Видео':title
     key.setAttribute('aria-label',state==='idle'?label:(isCover?'Видео · ':'')+title+(isCover?' · проезд Raptor R':' · раскладывание стола'))
     key.title=key.getAttribute('aria-label')
   }
   function showMovie(show){
     active=show
     if(!isCover){key.disabled=!show;return}
     section.classList.toggle('filming',show)
     one('.cap span',section).textContent=show?'США · 2023':'США'
     one('.sub span',section).textContent=show?'700 hp':'720 hp'
     video.setAttribute('aria-hidden',String(!show))
     if(show){
       all('[data-pick]',section).forEach(b=>b.setAttribute('aria-pressed','false'))
       all('[data-take]',section).forEach(v=>v.setAttribute('aria-hidden','true'))
     }
   }
   function failed(){
     auto=false
     if(isCover)decks.cover(0)
     else decks.console(1)
     key.hidden=true
     status.textContent='Видео недоступно. Показываем фотографию.'
     setTimeout(()=>{status.textContent=''},3500)
   }
   function sync(){
     if(!active||!visible||document.hidden||!auto){video.pause();if(loading)paint();return}
     if(loading){paint();return}
     if(!video.getAttribute('src')){
       if(isCover&&window.poltonnyCover?.compact(one('.dustshot img',section))){
         loading=true
         paint()
         key.setAttribute('aria-busy','true')
         window.poltonnyCover.prepare(video,'media/raptor/silver-lake-light.mp4').then(()=>{
           loading=false
           paint()
           key.removeAttribute('aria-busy')
           sync()
         })
         return
       }
       video.src=isCover&&matchMedia('(max-width:760px)').matches?'media/raptor/silver-lake-mobile.mp4':video.dataset.file
     }
     video.muted=true
     video.play().catch(e=>{
       if(e.name==='AbortError')return
       if(e.name==='NotAllowedError'){auto=false;paint()}
       else if(!key.hidden)failed()
     })
   }
   key.onclick=()=>{
     if(!active){showMovie(true);video.currentTime=0;auto=true}
     else auto=loading?!auto:video.paused
     if(video.ended)video.currentTime=0
     visible=true;sync();paint()
   }
   for(const event of ['playing','pause','ended'])video.addEventListener(event,paint)
   video.addEventListener('ended',()=>{auto=false})
   video.addEventListener('error',failed,{once:true})
   document.addEventListener('visibilitychange',sync)
   window.addEventListener('pagehide',()=>video.pause())
   window.addEventListener('pageshow',sync)
   motion.addEventListener('change',()=>{if(motion.matches){auto=false;sync()}})
   const threshold=isCover ? .08 : .66
   new IntersectionObserver(entries=>{
     visible=entries.at(-1).intersectionRatio>=threshold;sync()
   },{threshold:[0,threshold]}).observe(one('.photos',section))
   showMovie(active);paint()
   return i=>{
     showMovie(!isCover&&i===0)
     if(active){auto=true;video.currentTime=0}
     sync();paint()
   }
 }
 const coverFilm=film(cover,true),deskFilm=film(desk,false)

 // Каждому режиму соответствует своя короткая запись. Играет только одна.
 const modes=all('button[data-audio]',exhaust).map(button=>({
   button,audio:document.getElementById(button.dataset.audio)
 }))
 // Wait for the reader to approach the four mode buttons before buffering their recordings.
 if(!navigator.connection?.saveData){
   const warm=new IntersectionObserver(entries=>{
     if(!entries.some(e=>e.intersectionRatio>.01))return
     warm.disconnect()
     for(const mode of modes){
       const a=mode.audio
       if(a.paused&&a.readyState===0)a.preload='auto'
     }
   },{threshold:[0,.02]})
   warm.observe(exhaust)
 }
 let activeMode=null
 function markMode({button},on){
   button.classList.toggle('sounding',on)
   button.setAttribute('aria-label',(on?'Остановить ':'Послушать ')+button.textContent)
 }
 function leaveRecording(){
   if(!activeMode)return
   const previous=activeMode
   activeMode=null
   previous.audio.pause()
   previous.audio.currentTime=0
   markMode(previous,false)
 }
 function listen(i){
   const mode=modes[i],same=mode===activeMode
   leaveRecording()
   if(same)return
   stop()
   activeMode=mode
   markMode(mode,true)
   mode.audio.play().catch(error=>{
     if(error.name==='AbortError'||activeMode!==mode)return
     leaveRecording()
     status.textContent='Не удалось воспроизвести '+mode.button.textContent+'. Нажми ещё раз.'
     setTimeout(()=>{status.textContent=''},3500)
   })
 }
 for(const mode of modes){
   mode.audio.addEventListener('pause',()=>{
     if(mode===activeMode&&mode.audio.paused)leaveRecording()
   })
 }
 new IntersectionObserver(entries=>{
   if(!entries.at(-1).isIntersecting)leaveRecording()
 }).observe(exhaust)
 window.addEventListener('pagehide',leaveRecording)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveRecording()})

 function setup(deck){
   const opts=all('[data-pick]',deck),scenes=all('[data-take]',deck)
   const panes=all('[data-pane]',deck)
   const len=opts.length
   let current=0
   const cycle=(step,from=current)=>(from+len+step)%len
   function pick(i){
     current=i;deck.dataset.choice=i
     opts.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
     panes.forEach((p,j)=>{p.hidden=i!==j})
     if(deck.id==='price'){
       const suffix='&price='+['us26','us27','ru'][i]
       one('.calc',deck).href='calculator.html?engine=raptor-r-52&from=raptor'+suffix
       one('.cross a[href^="compare"]',deck).href='compare.html?a=ford-raptor-r&b=ram-srt-trx&from=raptor'+suffix
     }
     if(deck===cover)coverFilm(i)
     if(deck===desk)deskFilm(i)
     if(scenes.length)reveal(i)
     if(deck===exhaust)listen(i)
   }
   // Держим прежний кадр на экране, пока браузер декодирует следующий.
   async function reveal(i){
     const next=scenes[i]
     const img=one('img',next)
     if(img?.dataset.src){
       const source=one('source',next)
       if(source)source.srcset=source.dataset.srcset
       img.loading='eager'
       img.src=img.dataset.src
       delete img.dataset.src
     }
     try{if(img)await img.decode()}
     catch{
       if(i!==current || !img.currentSrc)return
       status.textContent='Не удалось загрузить фотографию.'
       setTimeout(()=>{status.textContent=''},3500)
       return
     }
     if(i!==current||(deck===cover&&cover.classList.contains('filming')))return
     scenes.forEach((scene,j)=>{
       if(j===i)scene.removeAttribute('aria-hidden')
       else scene.setAttribute('aria-hidden','true')
     })
   }
   opts.forEach((b,i)=>{
     b.onclick=()=>pick(i)
     b.onkeydown=e=>{
       if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
       e.preventDefault()
       const index=e.key==='Home'?0:e.key==='End'?len-1:cycle(e.key==='ArrowRight'?1:-1,i)
       opts[index].focus({preventScroll:true});pick(index)
     }
   })
   const frame=one('[data-swipe]',deck)
   if(frame){
     let start
     frame.onpointerdown=e=>{if(e.isPrimary)start={x:e.clientX,y:e.clientY,id:e.pointerId}}
     frame.onpointercancel=()=>{start=null}
     frame.onpointerup=e=>{
       if(!start||e.pointerId!==start.id)return
       const dx=e.clientX-start.x,dy=e.clientY-start.y
       if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.7)pick(cycle(dx<0?1:-1))
       start=null
     }
   }
   return pick
 }
 const decks=Object.fromEntries(all('[data-deck]').map(d=>[d.id,setup(d)]))
 const tab=new URLSearchParams(location.search).get('price')
 decks.price(Math.max(0,['us26','us27','ru'].indexOf(tab)))
 all('[data-show]').forEach(b=>b.onclick=()=>{stop();leaveRecording();dialog.showModal();dialog.scrollTop=0})
 one('.sheethead button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
 one('.seeprice').onclick=()=>{
    dialog.close();decks.price(2);one('#price [data-pick="2"]').focus({preventScroll:true});one('#price').scrollIntoView()
 }
})()
