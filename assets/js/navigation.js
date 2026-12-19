// Все внутренние страницы используют один набор разделов. Обложка сохраняет свой плеер.
(() => {
  const head = document.querySelector('.pt-head');
  const page = location.pathname.split('/').pop();
  if (head) installMenu();
  function installMenu() {
    const issueTwo = ['american-luxury.html','sierra-denali-ultimate.html','options.html'].includes(page);
    const isLimited = page === 'limited.html';
    const isRam = page === 'ram-1500.html';
    const isTrx = page === 'trx-srt.html';
    const isDuel = page === 'trx-vs-raptor.html';
    const isRaptor = page === 'raptor-r.html';
    const here = issueTwo ? 'journal.html' : ['models.html','ram-1500.html','limited.html','trx-srt.html','raptor-r.html'].includes(page) ? 'catalog.html' :
      ['articles.html','pickup-city.html','measure.html','limit-3500.html','ram-1500-packages.html'].includes(page) ? 'journal.html' : page;
    const links = [
      ['catalog.html','Модели'], ['compare.html','Сравнение'], ['issues.html','Болячки'],
      ['journal.html','Журнал'], ['index.html?return=1#story','О проекте']
    ];
    if (isLimited) links.splice(1, 2, ['ram-1500.html','Ram 1500'],['#parts','Детали'],['#cabin','Салон']);
    if (isTrx) links.splice(1, 4, ['ram-1500.html?trim=trx&amp;cab=wide#versions','Ram 1500'],['#specs','Техника'],['#cabin','Салон'],['#bloodshot','Bloodshot']);
    if (isRaptor) links.splice(1, 4, ['#exhaust','Выхлоп'],['#suspension','Подвеска'],['#cabin','Салон'],['#console','Консоль']);
    if (isDuel) links.splice(1,4,['#sound','На слух'],['#round','Техника'],['#air','В отрыве'],['journal.html','Журнал']);
    const target = issueTwo ? 'journal.html?issue=02' : isDuel ? '#choice' : isRaptor ? '#price' : isTrx ? '#cost' : isLimited ? 'index.html?car=limited&amp;return=1#cost' :
      isRam ? '#motors' : page === 'calculator.html' ? 'catalog.html' : 'calculator.html';
    const label = issueTwo ? 'К выпуску 02' : isDuel ? 'Что выбрать' : isTrx || isRaptor ? 'Сколько стоит' : isLimited ? 'Расчёт 2026' : isRam ? 'Рассчитать ввоз' :
      page === 'calculator.html' ? 'К каталогу' : 'Калькулятор';
    const makeLink = ([href, text]) => '<a href="'+href+'"'+(here===href?' aria-current="page"':'')+'>'+text+'</a>';
    head.innerHTML = `
      <a class="pt-skip" href="${isRaptor?'#exhaust':isTrx?'#specs':isRam?'#versions':isLimited?'#read':'#content'}">К содержанию</a>
      <div class="pt-row">
        <a href="index.html?return=1" title="Полтонны, на главную" class="pt-brand"><span aria-hidden="true">½</span><b>Полтонны</b></a>
        <nav id="pt-links" aria-label="Разделы">${links.map(makeLink).join('')}</nav>
        <a class="pt-action" href="${target}">${label}<i aria-hidden="true">${isDuel||isRam||isTrx||isRaptor?'↓':'↗'}</i></a>
        <button type="button" aria-expanded="false" aria-controls="pt-links">Меню</button>
      </div>`;
    const toggle = head.querySelector('button');
    const setMenu = open => {
      toggle.setAttribute('aria-expanded',String(open));
      toggle.textContent=open?'Закрыть':'Меню';
      head.classList.toggle('pt-open',open);
      if (open) head.querySelector('nav a').focus({preventScroll:true});
    };
    toggle.onclick=()=>setMenu(!head.classList.contains('pt-open'));
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && head.classList.contains('pt-open')) {setMenu(false);toggle.focus()}
    });
    for(const event of ['click','focusin']) document.addEventListener(event, e=>{
      if(head.classList.contains('pt-open') && (!head.contains(e.target) || (event==='click' && e.target.closest('a')))) setMenu(false);
    });
  }
  document.addEventListener('DOMContentLoaded', () => {
    const main=document.querySelector('main');
    if (!main.id) main.id='content';
    const params = new URLSearchParams(location.search);
    const from = params.get('from');
    const price = params.get('price');
    const raptor = 'raptor-r.html' + (['us27','ru'].includes(price) ? '?price=' + price : '') + '#price';
    const backlinks = {
      ...(page === 'compare.html' ? {duel: ['trx-vs-raptor.html#choice', 'К дуэли TRX SRT и Raptor R', 'К дуэли']} : {}),
      ...(page === 'compare.html' ? {raptor: [raptor, 'К обзору Raptor R', 'Raptor R']} : {}),
      ...(page === 'compare.html' ? {trx: ['trx-srt.html#cost', 'К обзору TRX SRT', 'TRX SRT']} : {}),
      limited: ['limited.html#journal', 'К обзору Limited 2026', 'Limited'],
      family: ['ram-1500.html#reading', 'К семейству Ram 1500', 'Ram 1500'],
      dimensions: ['measure.html','К габаритам', 'Габариты'],
    };
    let back = Object.hasOwn(backlinks,from) ? backlinks[from] : null;
    if (page === 'models.html') back = ['catalog.html','К каталогу'];
    if (back && page!=='measure.html'){
      const a = document.createElement('a');
      a.className='pt-return'; a.href=back[0]; a.textContent='← '+back[1];
      const slot = document.getElementById('returnSlot');
      if (slot) {
        a.setAttribute('aria-label',back[1]);
        a.textContent='← '+(back[2]||back[1]);
        slot.append(a);
      } else main.prepend(a);
    }
  });
})();
