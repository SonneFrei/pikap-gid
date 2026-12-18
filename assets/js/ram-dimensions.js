// 27734, pp. 10–13. Tenths of an inch. Convert only at the display boundary.
const ramDimensions = (() => {
  const options = [
    {id:'quad', name:'Quad Cab · 6′4″', length:2284, bed:763},
    {id:'crew-short', name:'Crew Cab · 5′7″', length:2324, bed:674},
    {id:'crew-long', name:'Crew Cab · 6′4″', length:2413, bed:763},
    {id:'wide', name:'Crew Cab · 5′7″', length:2337, bed:674, label:'RHO / TRX SRT',trim:'rho'},
    {id:'bee', name:'Quad Cab · 5′7″', length:2205, bed:674, label:'Rumble Bee / 392',trim:'rumblebee',bee:'392'},
    {id:'bee-air', name:'Quad Cab · 5′7″', length:2222, bed:674, label:'Track Pack / SRT',trim:'rumblebee',bee:'track'}
  ];
  const mm100 = inches10 => inches10 * 254; // thousandths of a centimetre
  const metres = value => (mm100(value)/100000).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' м';
  const cm = value => (Math.abs(value)/1000).toLocaleString('ru-RU',{maximumFractionDigits:1})+' см';
  function parking(cab) {
    const gap = 600000 - mm100(cab.length);
    return gap>0 ? 'На месте длиной 6 м останется около '+cm(gap)+' на оба конца машины.' :
      'На месте длиной 6 м не хватит около '+cm(gap)+'.';
  }
  function bind(callback) {
    const select = document.getElementById('cab');
    const url = new URL(location.href);
    const legacy = url.searchParams.get('from')==='limited';
    let trim, bee, available;
    function render(sync) {
      const cab = available.find(c=>c.id===select.value);
      const suffix=trim?'&'+ramConfig.query(trim,bee):'';
      if(sync){
        const current=new URL(location.href);
        current.searchParams.set('cab',cab.id);
        try{history.replaceState(null,'',current)}catch{}
      }
      callback(cab,'cab='+cab.id+suffix,trim,bee);
    }
    function configure(id,edition,preferred) {
      trim=id;bee=edition;
      const ids=legacy?['crew-short','crew-long']:ramConfig.cabsFor(trim,bee);
      available=ids?ids.map(key=>options.find(c=>c.id===key)):options;
      select.replaceChildren(...available.map(c=>new Option(!ids&&c.label?c.label+' · '+c.name:c.name,c.id)));
      select.value=available.find(c=>c.id===preferred)?.id || (ids?ids[0]:'crew-short');
      select.disabled=available.length===1;
      render(false);
    }
    select.onchange=()=>render(true);
    return configure;
  }
  function explain(node,cab) {
    const link=document.createElement('a');
    link.href='https://media.stellantisnorthamerica.com/view-spec.do?id=27734';
    link.textContent='таблицы Stellantis, стр. '+(cab.id==='bee'?11:12);
    node.replaceChildren('Длину взяли из ',link,'. В пресс-релизе для всей серии указано 219,5″. Длину пола оценили по короткому кузову Crew Cab. Проверь её на машине.');
  }
  return {bind,cm,metres,parking,mm100,options,explain};
})();
