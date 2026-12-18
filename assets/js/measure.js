(() => {
  const by = id => document.getElementById(id);
  const dim = ramDimensions;
  const from = new URLSearchParams(location.search).get('from');
  const back=by('article-return'),next=by('article-next');
  let current;
  function calculate(id) {
    const input=by(id),result=by(id+'-result');
    const parking=id==='space';
    const raw=input.value.trim().replace(',','.');
    if(!/^\d{1,4}(\.\d{1,2})?$/.test(raw)||Number(raw)<=0){
      result.textContent='Укажи длину в сантиметрах, например '+(parking?'600':'160')+'.';
      input.setAttribute('aria-invalid','true');
      return;
    }
    input.removeAttribute('aria-invalid');
    const size=parking?current.length:current.bed;
    const gap=(Math.round(Number(raw)*1000)-dim.mm100(size))*(parking?1:-1);
    const note=parking?(gap>0?' на оба конца машины.':' по длине места.'):' при укладке вдоль пола.';
    result.textContent=Math.abs(gap)<100?'По длине почти вровень. Запаса практически нет.':
      (gap>0?'Останется около ':'Не хватит около ')+dim.cm(gap)+note;
  }
  for(const id of ['space','case']) by(id).oninput=()=>calculate(id);
  const params=new URLSearchParams(location.search);
  const item=window.RAM_TRIMS.find(t=>t.id===params.get('trim'));
  const configure=dim.bind((cab,suffix,trim,edition)=>{
    current=cab;
    const model=trim==='rumblebee'?ramConfig.beeFor(edition).name:item?.name;
    by('cab-model').textContent=from==='limited'?'Limited · 2026':(model?model+' · ':'')+'2027';
    if(cab.bee)dim.explain(by('cab-note'),cab);
    else by('cab-note').textContent=by('cab').disabled?'У этой версии одно сочетание кабины и кузова.':'Проверь длину машины и место для груза с выбранным кузовом.';
    const url='ram-1500.html?'+suffix+'#dimensions';
    by('dimensions').href=url;
    back.href=url;
    if (from==='limited') {
      back.href='limited.html#journal';
      back.textContent='К обзору Limited';
      next.href=cab.id==='crew-short'?'index.html?car=limited&return=1#cost':url;
      next.textContent=cab.id==='crew-short'?'К смете Limited ↗':'К размерам Ram ↗';
    }
    by('parking-text').textContent='Длина машины с бамперами около '+dim.metres(cab.length)+'. '+dim.parking(cab);
    by('bed-text').textContent=(cab.bee?'Оценка по платформе Crew Cab. ':'')+'По полу до закрытого борта около '+dim.metres(cab.bed)+'. Палатка в чехле длиной 180 см '+(cab.bed===674?'не поместится вдоль пола.':'поместится вдоль пола по длине.');
    const inches=n=>(n/10).toLocaleString('ru-RU');
    by('units').textContent='По данным Ram для '+cab.name+', длина пикапа составляет '+inches(cab.length)+'″. По полу кузова '+(cab.bee?'ориентировочно ':'')+'— '+inches(cab.bed)+'″. В дюйме 2,54 см. Считаем до округления. Сверь размеры машины перед заказом.';
    calculate('space');calculate('case');
  });
  configure(from==='limited'?'limited':item?.id,params.get('bee'),params.get('cab'));
})();
