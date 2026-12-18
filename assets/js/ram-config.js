// US MY2027, Stellantis 27735, pp. 1–2. First engine and box are standard.
// Track Pack and SRT use the separate 325/40R22 dimensions in 27734, p. 12.
const ramConfig = (() => {
  const engines = {
    v6: ['ram-1500-36','3,6 V6 eTorque'],
    so: ['ram-1500-so','3,0 Hurricane SO'],
    ho: ['ram-1500-ho','3,0 Hurricane HO'],
    v8: ['ram-1500-57','5,7 HEMI eTorque'],
    trx: ['srt-trx-62','6,2 HEMI с компрессором']
  };
  const entry = {cabs:['quad','crew-short','crew-long'], motors:['v6','so','v8']};
  const crew = {cabs:['crew-short','crew-long'], motors:['so','v8']};
  const high = {...crew,motors:['ho','v8']};
  const single = ['crew-short'];
  const trims = {
    tradesman:entry, express:entry, bighorn:entry,
    warlock:{...entry,cabs:single}, rebel:{...crew,cabs:single}, laramie:crew,
    limited:high, longhorn:high, tungsten:{cabs:single,motors:['ho']},
    rho:{cabs:['wide'],motors:['ho']}, trx:{cabs:['wide'],motors:['trx']}
  };
  const bees = [
    {id:'57',short:'5,7',name:'Rumble Bee',engine:'ram-bee-57',cab:'bee',
      pitch:'HEMI 5,7 без eTorque. Можно отключить переднюю ось и оставить задний привод.',
      base:'Выпуск G/T, экран 8,4″ и цифровая приборная панель.',
      pick:'За звук G/T доплачивать не нужно. Для грузов посмотри Bed Utility.'},
    {id:'392',short:'392',name:'Rumble Bee 392',engine:'ram-1500-64',cab:'bee',
      pitch:'Первый Ram 1500 с атмосферным HEMI 6,4. Восемь цилиндров и 470 hp.',
      base:'Пружинная подвеска, экран 12″ и аудиосистема Alpine.',
      pick:'Для города я бы взял 392. У Track Pack те же 470 hp, а подвеска жёстче.'},
    {id:'track',short:'392 Track Pack',name:'Rumble Bee 392 Track Pack',engine:'ram-bee-track',cab:'bee-air',
      pitch:'Те же 470 hp, что у 392. Ниже посадка, шире шины и мощнее тормоза.',
      base:'Пневмоподвеска, активные амортизаторы и передние тормоза Brembo.',
      pick:'Доплата за шасси и тормоза оправдана, если собираешься на трек.'},
    {id:'srt',short:'SRT',name:'Rumble Bee SRT',engine:'ram-bee-srt',cab:'bee-air',
      pitch:'Компрессорный HEMI 6,2 от TRX SRT. Те же 777 hp в коротком кузове.',
      base:'Пневмоподвеска, Brembo, камеры 360° и экран 14,5″.',
      pick:'Смысл SRT в компрессорном V8. Если важнее шасси, присмотрись к Track Pack.'}
  ];
  const beeFor = id => bees.find(b=>b.id===id) || bees[1];
  const cabsFor = (trim,bee) => trim==='rumblebee' ? [beeFor(bee).cab] : trims[trim]?.cabs;
  const query = (trim,bee) => 'trim='+encodeURIComponent(trim)+(trim==='rumblebee'?'&bee='+beeFor(bee).id:'');
  return {engines,trims,bees,beeFor,cabsFor,query};
})();

// The same selection drives the family page, package article and invoice form.
function ramChoice(id,edition) {
  const bee=id==='rumblebee'?ramConfig.beeFor(edition):null;
  const keys=bee?[bee.engine]:ramConfig.trims[id].motors.map(k=>ramConfig.engines[k][0]);
  const motors=keys.map(key=>benchmark.rows.find(m=>m.id===key));
  const labels=motors.map((m,i)=>{
    const title=bee?m.name.replace('.',',').replace('Supercharged HEMI','HEMI с компрессором'):ramConfig.engines[ramConfig.trims[id].motors[i]][1];
    return title+' · '+m.hp+' hp';
  });
  return {bee,motors,labels,query:ramConfig.query(id,edition)};
}
