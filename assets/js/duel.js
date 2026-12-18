(() => {
 const q=(selector,scope=document)=>scope.querySelector(selector)
 const list=(selector,scope=document)=>Array.from(scope.querySelectorAll(selector))
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const header=q('.pt-head')
 let base=0
 function dock(){
   const y=Math.max(scrollY,0)
   header.classList.toggle('raised',y>24)
   if(y<85||y<base-9)header.classList.remove('away')
   else if(y>base+10)header.classList.add('away')
   if(Math.abs(y-base)>9)base=y
 }
 dock()
 addEventListener('scroll',dock,{passive:true})
 if(location.hash==='#sources')q('details').open=true
 list('[data-control]').forEach(set=>{
   const choices=list('button',set)
   choices.forEach(button=>button.addEventListener('click',()=>{
     if(button.getAttribute('aria-pressed')==='true')return
     for(const el of choices){
       el.setAttribute('aria-pressed',String(el===button))
       const panel=document.getElementById(el.getAttribute('aria-controls'))
       panel.hidden=el!==button
     }
   }))
 })
 // Звук в игре и на обложке идёт через один проигрыватель.
 const player=q('#player'), notice=q('.announcement')
 let active=null, frame=0, revision=0, timer=0
 function report(text){
   clearTimeout(timer)
   notice.textContent=text
   timer=setTimeout(()=>notice.textContent='',4300)
 }
 function reset(){
   revision++
   cancelAnimationFrame(frame)
   player.pause()
   if(!active)return
   active.setAttribute('aria-pressed','false')
   active.style.removeProperty('--done')
   active=null
 }
 function draw(){
   if(!active)return
   if(Number.isFinite(player.duration)&&player.duration>0)
     active.style.setProperty('--done',100*player.currentTime/player.duration+'%')
   frame=requestAnimationFrame(draw)
 }
 player.addEventListener('ended',()=>{if(player.ended)reset()})
 const inSight=new IntersectionObserver(events=>{
   if(active&&events.some(e=>e.target===active&&!e.isIntersecting))reset()
 })

 const {scenes,initial,controls,setWave}=duelSounds
 const modes=['Quiet','Normal','Sport','Baja']
 const samples=list('.sample'),hero=list('.versus .listenkey')
 const score=q('.score'),hint=q('.hint'),prompt=hint.textContent
 let scene=initial,mode='',ramIndex=0,chosen=0,letter=0
 const name=['TRX SRT','Raptor R']
 const listenFor={
   start:'Вслушайся в ритм V8 на холостых.',
   rev:'Поймай момент, когда отпускают газ.',
   pull:'Слышишь свист при смене передач?'
 }
 const coverControls=controls(q('.versus .engine-modes'),key=>chooseScene(key,false))
 const gameControls=controls(q('.quiz .engine-modes'),key=>chooseScene(key,true))
 const buttons=list('.listenkey')
 for(const button of buttons){
   const wave=q('.wave',button)
   if(wave)wave.append(wave.firstElementChild.cloneNode(true))
   inSight.observe(button)
   button.addEventListener('click',()=>play(button))
 }
 function refreshLabels(){
   coverControls(scene,name[chosen])
   gameControls(scene,letter?'запись Б':'запись А')
 }
 function showAnswer(){
   const ford={start:'Raptor R, запись 2023 года.',rev:'Raptor R 2023 года в режиме '+mode+'.',pull:'Raptor R 2024 года.'}[scene]
   q('.solution').textContent=samples.map((_,i)=>(i?'Б':'А')+' — '+(i===ramIndex?'TRX SRT 2027 года.':ford)).join(' ')
 }
 function renderScene(){
   refreshLabels()
   const data=scenes[scene]
   hero.forEach((button,i)=>{
     button.dataset.note=data.keys[i]
     q('small',button).textContent=data.labels[i]
     button.setAttribute('aria-description',name[i]+' · '+data.name)
   })
   q('.instruction').textContent=listenFor[scene]
   samples.forEach((sample,i)=>{
     const button=q('.track',sample)
     const key=i===ramIndex?data.keys[0]:scene==='rev'?mode.toLowerCase():data.keys[1]
     button.dataset.note=key
     setWave(button,key)
   })
   if(!score.hidden)showAnswer()
 }
 function nextRound(){
   reset()
   notice.textContent=''
   score.hidden=true
   hint.hidden=false
   hint.textContent=prompt
   const options=modes.filter(name=>name!==mode)
   mode=options[Math.floor(Math.random()*options.length)]
   ramIndex=Math.random()<.5?0:1
   letter=0
   samples.forEach((sample,i)=>{
     const vote=q('.vote',sample)
     sample.classList.remove('heard')
     vote.disabled=false
     vote.classList.remove('right')
     vote.setAttribute('aria-label','Это TRX · запись '+(i?'Б':'А'))
     q('span',vote).textContent='Это TRX'
   })
   renderScene()
 }
 // А и Б сохраняют свои машины при смене записи, вплоть до нового раунда.
 function chooseScene(key,blind){
   const button=blind?q('.track',samples[letter]):hero[chosen]
   if(key!==scene){
     reset()
     scene=key
     renderScene()
   }
   play(button)
 }
 function play(button){
   const stop=button===active
   reset()
   if(stop)return
   const sample=button.closest('.sample')
   if(sample)letter=samples.indexOf(sample)
   else chosen=hero.indexOf(button)
   refreshLabels()
   const turn=revision
   active=button
   button.setAttribute('aria-pressed','true')
   player.src='media/duel/'+button.dataset.note+'.m4a'
   player.play().then(()=>{
     if(turn!==revision)return
     if(sample&&score.hidden){
       sample.classList.add('heard')
       const missing=samples.find(item=>!item.classList.contains('heard'))
       hint.textContent=missing?'Теперь послушай запись '+(missing===samples[0]?'А.':'Б.'):'Обе записи прозвучали. Где TRX?'
     }
     draw()
   }).catch(()=>{
     if(turn!==revision)return
     reset()
     report('Запись не открылась. Нажми ещё раз.')
   })
 }
 nextRound()
 samples.forEach((sample,i)=>q('.vote',sample).addEventListener('click',()=>{
   const missing=samples.filter(item=>!item.classList.contains('heard'))
   if(missing.length){
     hint.textContent=missing.length===2?'Сначала послушай обе записи.':'Осталось послушать запись '+(missing[0]===samples[0]?'А.':'Б.')
     q('.track',missing[0]).focus({preventScroll:true})
     return
   }
   reset()
   samples.forEach((el,k)=>{
     const vote=q('.vote',el)
     vote.disabled=true
     vote.classList.toggle('right',k===ramIndex)
     vote.removeAttribute('aria-label')
     q('span',vote).textContent=name[k===ramIndex?0:1]
     el.classList.remove('heard')
   })
   q('#win').textContent=i===ramIndex?'Точно, это Ram.':'Здесь звучал Ford.'
   showAnswer()
   hint.hidden=true
   score.hidden=false
   q('#win').focus({preventScroll:true})
 }))
 q('.retry').addEventListener('click',()=>{
   nextRound()
   q('.track').focus({preventScroll:true})
 })
 const film=q('[data-film]'), toggle=q('.reel'), clip=q('.bilstein video')
 if(film){
   let loaded=false, inside=false, hold=reduce.matches||navigator.connection?.saveData
   const play=()=>{
     if(!loaded){
       list('source',film).forEach(s=>s.src=s.dataset.src)
       film.load()
       loaded=true
     }
     film.play().catch(e=>{if(e.name!=='AbortError')hold=true})
   }
   film.addEventListener('playing',()=>{
     film.classList.add('running')
     toggle.classList.add('on')
     toggle.setAttribute('aria-label','Остановить видео')
   })
   film.addEventListener('pause',()=>{
     toggle.classList.remove('on')
     toggle.setAttribute('aria-label','Запустить видео')
   })
   film.addEventListener('error',()=>{film.classList.remove('running');toggle.hidden=true})
   toggle.addEventListener('click',()=>{
     hold=!film.paused
     if(hold)film.pause()
     else play()
   })
   function manage(){
     if(document.hidden||!inside||hold)film.pause()
     else play()
   }
   // Край следующего кадра может быть виден уже на обложке. Загружаем ролик,
   // когда в окне действительно находится сама глава. Пауза останется за читателем.
   new IntersectionObserver(entries=>{
     const frame=entries[entries.length-1]
     const visible=frame.intersectionRect.height
     const required=Math.min(frame.boundingClientRect.height,innerHeight)*(inside ? 0.25 : 0.52)
     const next=visible>0 && visible>=required
     if(inside!==next){inside=next;manage()}
   },{threshold:[0,.1,.2,.24,.25,.3,.4,.5,.52,.65,.8,1]}).observe(film)
   document.addEventListener('visibilitychange',manage)
   addEventListener('pageshow',manage)
   reduce.addEventListener('change',()=>{hold=reduce.matches;manage()})
 }
 if(clip)new IntersectionObserver(([e])=>{if(!e.isIntersecting)clip.pause()}).observe(clip)
 function leave(){reset();film?.pause();clip?.pause()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
 q('.pt-head button').addEventListener('click',reset)
 addEventListener('pagehide',leave)
 addEventListener('keydown',e=>{if(e.key==='Escape')reset()})
})()
