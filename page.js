'use strict'
const button=document.querySelector('.sound'), player=document.querySelector('#exhaust')
function audioState(on) {
  button.setAttribute('aria-pressed',String(on))
  button.querySelector('b').textContent=on?'Остановить звук':'Послушать V8'
}
function quiet() {
  player.pause()
  player.currentTime=0
  audioState(false)
}
button.addEventListener('click',async()=>{
  if(!player.paused)return quiet()
  try{await player.play()}catch(e){
    if(e.name!=='AbortError')button.querySelector('b').textContent='Повторить запуск'
  }
})
player.addEventListener('playing',()=>audioState(true))
player.addEventListener('pause',()=>audioState(false))
player.addEventListener('ended',()=>audioState(false))
window.addEventListener('pagehide',quiet)
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()})
const buttons=Array.from(document.querySelectorAll('[data-shot]'))
const pictures=Array.from(document.querySelectorAll('.inside img,.deck img'))
const seat=document.querySelector('#seat')
const text=['Внутри — чёрная кожа, натуральное дерево и вставки из алюминия.','Селектор автомата на панели освобождает место на центральной консоли.','Спинки задних сидений откидываются на восемь градусов.']
async function change(index){
  const img=pictures[index]
  buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(index===k)))
  img.loading='eager'
  try { await img.decode() } catch(e){return}
  if(buttons[index].getAttribute('aria-pressed')!=='true')return
  pictures.forEach((el,k)=>{
    el.setAttribute('aria-hidden',String(k!==index))
    el.classList.toggle('show',k===index)
  })
  if(seat)seat.textContent=text[index]
}
buttons.forEach((el,k)=>{
  el.addEventListener('click',()=>change(k))
  el.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    const next=(k+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length
    buttons[next].focus(); change(next)
  })
})
const frame=document.querySelector('.inside,.deck')
if(frame){
  let x,y
  frame.addEventListener('touchstart',e=>{
    if(e.touches.length!==1)return
    x=e.touches[0].clientX;y=e.touches[0].clientY
  },{passive:true})
  frame.addEventListener('touchend',e=>{
    if(x===undefined||e.touches.length>0)return
    const delta=x-e.changedTouches[0].clientX,vertical=y-e.changedTouches[0].clientY;x=undefined
    if(Math.abs(delta)<48||Math.abs(delta)<Math.abs(vertical)*1.6)return
    const i=buttons.findIndex(el=>el.getAttribute('aria-pressed')==='true')
    change((i+buttons.length+(delta>0?1:-1))%buttons.length)
  },{passive:true})
}
const chapters=document.querySelector('.craft')
if(chapters){
  const steps=Array.from(chapters.querySelectorAll('.mo-pc__step'))
  const refresh=()=>{
    const enabled=chapters.classList.contains('is-live')
    steps.forEach((step,i)=>{
      const h=step.querySelector('h3')
      let trigger=h.querySelector('button')
      if(!enabled){
        if(trigger)h.textContent=trigger.textContent
        return
      }
      if(!trigger){
        trigger=document.createElement('button')
        trigger.type='button'
        trigger.textContent=h.textContent
        // У главы своя стрелка, она не зависит от навигации в шапке.
        const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
        icon.setAttribute('class','arrow')
        icon.setAttribute('viewBox','0 0 24 24')
        icon.setAttribute('aria-hidden','true')
        icon.innerHTML='<path d="M5 19 19 5M5 5h14v14" stroke="currentColor" stroke-width="1.6" fill="none"/>'
        trigger.append(icon)
        trigger.addEventListener('click',()=>{
          const start=chapters.getBoundingClientRect().top+window.scrollY
          const space=chapters.offsetHeight-window.innerHeight
          window.scrollTo({top:start+space*(i===0?0:(i+.4)/steps.length),behavior:'smooth'})
        })
        h.replaceChildren(trigger)
      }
      trigger.setAttribute('aria-expanded',String(step.classList.contains('is-on')))
    })
  }
  const watch=new MutationObserver(refresh)
  for(const block of [chapters,...steps])watch.observe(block,{attributes:true,attributeFilter:['class']})
  refresh()
}
// С клавиатуры фокус сразу оказывается в нужном разделе.
for(const link of document.querySelectorAll('.dive,footer [href="#top"]')){
  link.addEventListener('click',e=>{
    if(e.detail===0||e.altKey||e.metaKey||e.shiftKey||e.ctrlKey||matchMedia('(prefers-reduced-motion:reduce)').matches)return
    e.preventDefault()
    const section=document.querySelector(link.hash)
    if(location.hash!==link.hash)history.pushState(null,'',link.hash)
    section.focus({preventScroll:true})
    section.scrollIntoView({behavior:'smooth'})
  })
}

const exterior=document.querySelector('.exterior')
const bodyViews=exterior.querySelectorAll('img')
const bodyTabs=exterior.querySelectorAll('button')
const captions=[exterior.querySelector('figcaption').textContent,'Night Edition · Бразилия, 2023. Чёрная решётка. Снимки разных лет и рынков.']
bodyTabs.forEach((tab,i)=>tab.addEventListener('click',()=>{
 bodyViews.forEach((img,j)=>{img.hidden=i!==j})
 bodyTabs.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
 exterior.querySelector('figcaption').textContent=captions[i]
}))
const notes=document.querySelector('.notes details')
const showNotes=()=>{if(location.hash==='#credits')notes.open=true}
document.querySelector('.pic-year').addEventListener('click',()=>{notes.open=true})
window.addEventListener('hashchange',showNotes)
showNotes()
