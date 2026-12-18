// Один набор записей для обложки дуэли, игры и журнального блока.
// 68 значений на файл, расчёт RMS и источники в local-tools/tests/duel-audio.md.
const duelSounds=(()=>{
 const peaks={
  "trx": "15 17 16 15 17 16 17 16 17 16 17 16 17 21 19 15 16 13 13 9 7 7 9 10 11 10 10 9 9 9 10 10 10 12 12 11 12 12 13 13 13 12 12 18 17 17 15 14 14 10 7 6 7 8 8 9 12 13 12 10 9 9 8 8 7 6 4 2",
  "sport": "9 12 15 17 17 18 19 19 14 16 17 18 17 12 15 19 20 21 20 20 18 18 18 18 18 18 17 17 16 16 15 15 15 17 16 18 18 17 17 17 16 16 15 15 14 13 11 10 10 9 11 11 10 12 12 11 10 10 10 9 8 8 8 7 7 5 3 1",
  "quiet": "3 6 8 6 9 14 17 16 17 20 20 16 13 14 16 17 17 16 16 14 13 11 10 10 10 10 10 10 15 16 19 19 20 21 20 19 20 19 19 18 18 16 16 16 15 14 17 17 17 17 16 17 15 14 12 11 10 10 10 11 10 11 10 10 9 7 6 2",
  "normal": "4 6 9 16 20 19 18 13 11 10 10 10 10 11 11 11 10 9 8 8 7 6 7 6 5 12 17 20 20 21 21 21 20 20 19 18 18 17 17 17 15 16 18 13 10 18 14 8 8 9 13 14 13 12 11 10 10 10 11 12 10 10 9 8 7 7 5 2",
  "baja": "6 9 14 18 20 19 20 12 11 11 11 10 16 18 20 21 20 21 20 18 18 19 19 19 18 18 17 17 15 16 17 17 18 19 18 17 17 16 16 16 15 14 12 11 11 10 12 11 13 14 12 10 10 10 10 9 9 8 7 7 7 8 9 8 7 4 3 1",
  "trx-start": "2 2 2 3 2 2 12 16 17 20 21 18 14 11 11 10 9 8 7 7 7 7 7 7 8 7 7 7 7 7 7 7 7 7 8 8 8 8 9 8 8 8 9 8 9 9 8 8 8 9 8 9 9 9 9 9 10 9 9 9 9 8 9 9 8 6 4 2",
  "ford-start": "1 1 2 1 2 2 2 2 2 12 20 21 19 19 20 19 17 17 17 18 17 17 16 16 16 16 16 16 16 16 15 15 15 15 16 16 16 16 16 16 16 16 16 15 15 15 15 16 16 16 16 16 16 15 16 15 16 16 16 16 16 16 16 15 14 11 7 3",
  "trx-pull": "7 9 11 10 11 11 11 11 11 18 13 17 14 18 17 16 17 18 21 19 19 17 14 19 14 13 14 13 15 14 15 17 19 21 19 18 16 16 16 16 14 18 14 14 14 15 15 15 15 14 13 12 9 9 9 10 11 11 11 12 12 11 12 11 12 11 9 5",
  "ford-pull": "14 15 17 19 21 18 16 15 16 16 17 17 18 19 17 16 16 15 15 14 14 14 16 14 14 15 14 14 14 14 12 12 14 14 14 14 14 14 16 16 16 15 17 17 17 15 16 15 15 14 14 15 15 15 14 16 15 16 16 18 17 17 16 15 13 11 6 2"
}
 const scenes={
  start:{name:'Запуск',keys:['trx-start','ford-start'],labels:['Снаружи · 2027','Запись 2023 года'],note:'Запуск снаружи. Слышно, как V8 выходит на холостой ход.'},
  rev:{name:'Перегазовка',keys:['trx','sport'],labels:['HEMI 6,2 л · 2027','Режим Sport · 2023'],note:'Оба пикапа газуют на месте. У Ford включён Sport.'},
  pull:{name:'Разгон',keys:['trx-pull','ford-pull'],labels:['Из салона · 2027','Из салона · 2024'],note:'Разгон из салона. У Ram прислушайся к свисту нагнетателя.'}
 }
 const initial='pull'
 function wave(key){
  return peaks[key].split(' ').map((n,k)=>'M'+(2+4*k)+' '+(23-n)+'v'+(2*n)).join('')
 }
 function setWave(scope,key){
  const d=wave(key)
  scope.querySelectorAll('.wave path').forEach(path=>path.setAttribute('d',d))
 }
 // The buttons are native so a tap can start playback on mobile as well.
 function controls(group,select){
  const items=Object.keys(scenes).map(key=>{
   const b=document.createElement('button')
   b.type='button'
   b.dataset.scene=key
   b.textContent=scenes[key].name
   b.addEventListener('click',()=>select(key))
   group.append(b)
   return b
  })
  group.addEventListener('keydown',e=>{
   const i=items.indexOf(e.target)
   const dir={ArrowLeft:-1,ArrowRight:1}[e.key]
   if(i<0||!dir)return
   e.preventDefault()
   const next=items[(i+dir+items.length)%items.length]
   next.focus({preventScroll:true})
   next.click()
  })
  return (key,voice)=>{
   for(const item of items){
    item.setAttribute('aria-pressed',String(item.dataset.scene===key))
    item.setAttribute('aria-label',item.textContent+' · слушать '+voice)
   }
  }
 }
 return {scenes,initial,wave,setWave,controls}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=duelSounds
