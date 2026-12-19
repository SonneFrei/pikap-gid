// Две съёмки, одна отдельная запись проезда. Прокрутка не переключает фотографии.
(() => {
  const one = (q, root = document) => root.querySelector(q);
  const all = (q, root = document) => Array.from(root.querySelectorAll(q));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = one('.pt-head');
  const dialog = one('#sources');
  const sound = one('#pass');
  const hear = one('.hear');
  const status = one('.status');
  const params = new URLSearchParams(location.search);
  let lastY = 0;
  function updateHeader() {
    const y = Math.max(0, scrollY);
    header.classList.toggle('raised', y > 26);
    if (y < 90 || y < lastY - 10) header.classList.remove('away');
    else if (y > lastY + 10 && !dialog.open && !header.classList.contains('pt-open')) header.classList.add('away');
    if (Math.abs(y - lastY) > 10) lastY = y;
  }
  addEventListener('scroll', updateHeader, {passive:true});
  updateHeader();

  function stopSound() {
    sound.pause();
    sound.currentTime = 0;
  }
  function setSound() {
    hear.setAttribute('aria-pressed', String(!sound.paused));
    one('strong', hear).textContent = sound.paused ? 'Слушать V8' : 'Остановить';
  }
  hear.onclick = () => {
    if (!sound.paused) return stopSound();
    sound.currentTime = 0;
    sound.play().catch(e => {
      if (e.name === 'AbortError') return;
      status.textContent = 'Не удалось открыть запись RedBud MX.';
      setTimeout(() => { status.textContent = ''; }, 4000);
    });
  };
  for (const event of ['play','pause','ended']) sound.addEventListener(event, setSound);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && !sound.paused) stopSound();
  }).observe(hear);

  const films = all('[data-film]').map(section => {
    const video = one('video', section);
    const control = one('.run', section);
    const scene = {section, video, control, inView:false, requested:false, disabled:false, loading:false, queued:false, reflect};
    function reflect() {
      const waiting = scene.loading && scene.queued;
      control.classList.toggle('live', !video.paused || waiting);
      control.setAttribute('aria-label', (waiting ? 'Отменить запуск видео ' : video.paused ? 'Смотреть видео ' : 'Приостановить видео ') +
        (section.id === 'top' ? 'TRX SRT' : 'Bloodshot'));
    }
    video.onplaying = () => { video.classList.add('ready'); reflect(); };
    video.onpause = video.onplay = reflect;
    video.ontimeupdate = () => {
      if (video.duration) control.parentNode.style.setProperty('--pos', video.currentTime / video.duration);
    };
    video.onerror = () => {
      scene.disabled = true;
      control.hidden = true;
      video.classList.remove('ready');
      const line = one('.elapsed', section);
      if (line) line.hidden = true;
    };
    control.onclick = () => {
      const start = video.paused && !(scene.loading && scene.queued);
      scene.requested = start;
      scene.inView = true;
      manualPause = !start;
      playInView();
    };
    reflect();
    return scene;
  });
  let manualPause = false;
  function playInView() {
    for (const scene of films) {
      const {video} = scene;
      const allowAuto = !manualPause && !reduced.matches && !navigator.connection?.saveData;
      if (dialog.open || document.hidden || !scene.inView || scene.disabled || (!allowAuto && !scene.requested)) {
        scene.queued = false;
        if (scene.loading) scene.reflect();
        video.pause();
        continue;
      }
      if (!video.hasAttribute('src')) {
        scene.queued = true;
        if (scene.loading) { scene.reflect(); continue; }
        const size = matchMedia('(max-aspect-ratio:4/5)').matches ? '-small' : '';
        const file = 'media/trx/' + video.dataset.file + size;
        if (window.poltonnyCover?.compact(one('.cinema img',scene.section))) {
          scene.loading = true;
          scene.reflect();
          scene.control.setAttribute('aria-busy','true');
          window.poltonnyCover.prepare(video,file + '-light.mp4').then(() => {
            scene.loading = false;
            scene.reflect();
            scene.control.removeAttribute('aria-busy');
            playInView();
          });
          continue;
        }
        video.src = file + '.mp4';
      }
      if (video.paused) {
        video.muted = true;
        video.play().catch(e => {
          if (e.name === 'NotAllowedError') { scene.requested = false; manualPause = true; }
        });
      }
    }
  }
  // Не запускать главу Bloodshot в тот момент, когда показался только верх кадра.
  const monitor = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = films.find(f => f.section === entry.target);
      const share = entry.intersectionRect.height / Math.min(innerHeight, entry.boundingClientRect.height);
      if (share >= .45) scene.inView = true;
      else if (share < .12) { scene.inView = false; scene.requested = false; }
    }
    playInView();
  }, {threshold:[0, .08, .12, .22, .3, .45, .5, .75]});
  for (const {section} of films) monitor.observe(section);
  reduced.onchange = () => { films.forEach(f => f.requested = false); playInView(); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSound();
    playInView();
  });
  addEventListener('pagehide', () => { stopSound(); films.forEach(f => f.video.pause()); });
  addEventListener('pageshow', playInView);

  const calculator = one('.calc');
  const costTabs = ['base','bloodshot','ru'];
  function changePrice(i) {
    const pack = i === 1;
    one('span', calculator).textContent = [
      'Рассчитать ввоз TRX SRT','Рассчитать ввоз Bloodshot','Ввоз базового TRX SRT'
    ][i];
    calculator.href = 'calculator.html?engine=srt-trx-62&from=trx&price=' + costTabs[i] +
      (pack ? '#estimate?usd=112785' : '');
  }
  function makeDeck(deck) {
    const buttons = all('[data-option]', deck);
    const panels = all('[data-pane]', deck);
    const photos = all('[data-image]', deck);
    const detail = one('.zoom', deck);
    const scene = one('[data-swipe]', deck);
    let current = 0, closeup = false, serial=0;
    function loadImage(img){
      if(!img?.dataset.src)return;
      img.loading='eager';img.src=img.dataset.src;delete img.dataset.src;
    }
    // The stills sit in one stack. Native loading="lazy" otherwise fetches them all.
    if(photos.length&&!navigator.connection?.saveData){
      const near=new IntersectionObserver(entries=>{
        if(!entries.some(e=>e.isIntersecting&&e.intersectionRatio>=0.03))return;
        near.disconnect();
        for(const img of photos)loadImage(img);
      },{threshold:[0,0.03]});
      near.observe(scene||deck);
    }
    function paintPhoto() {
      const active = current + (closeup ? buttons.length : 0);
      const ticket=++serial,next=photos[active];
      if(next){
        loadImage(next);
        const previous=photos.find(img=>img.classList.contains('retained'))||
          photos.find(img=>!img.hasAttribute('aria-hidden'));
        if(previous!==next&&previous&&!next.complete)previous.classList.add('retained');
        next.decode().then(()=>{
          if(ticket===serial)photos.forEach(img=>img.classList.remove('retained'));
        }).catch(()=>{
          if(ticket===serial&&next.complete&&!next.naturalWidth)status.textContent='Не удалось загрузить фотографию.';
        });
      }
      photos.forEach((img, i) => {
        if (active === i) img.removeAttribute('aria-hidden');
        else img.setAttribute('aria-hidden','true');
      });
      if (!detail) return;
      detail.setAttribute('aria-pressed', String(closeup));
      one('span',detail).textContent = closeup ? 'Вся машина' : ['Под капот','Колесо вблизи','Вид спереди'][current];
    }
    function select(i) {
      current = i;
      closeup = false;
      buttons.forEach((b,n) => b.setAttribute('aria-pressed', String(i === n)));
      panels.forEach((p,n) => { p.hidden = i !== n; });
      if (deck.id === 'cost') changePrice(i);
      paintPhoto();
    }
    const cycle = step => (current + step + buttons.length) % buttons.length;
    buttons.forEach((button,i) => {
      button.onclick = () => select(i);
      button.onkeydown = e => {
        if (!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
        e.preventDefault();
        const at = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length-1 : cycle(e.key==='ArrowRight' ? 1 : -1);
        buttons[at].focus({preventScroll:true});
        select(at);
      };
    });
    if (detail) detail.onclick = () => { closeup = !closeup; paintPhoto(); };
    if (scene) {
      let start;
      scene.onpointerdown = e => {
        if (e.isPrimary) start = {id:e.pointerId, x:e.clientX, y:e.clientY};
      };
      scene.onpointercancel = () => { start = null; };
      scene.onpointerup = e => {
        if (!start || start.id !== e.pointerId) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx)>40 && Math.abs(dx)>1.7*Math.abs(dy)) select(cycle(dx<0?1:-1));
        start = null;
      };
    }
    return select;
  }
  const decks = Object.fromEntries(all('[data-deck]').map(d => [d.id, makeDeck(d)]));
  decks.cost(Math.max(0, costTabs.indexOf(params.get('price'))));
  all('[data-package]').forEach(a => a.onclick = () => decks.cost(1));
  all('[data-show]').forEach(b => b.onclick = () => {
    stopSound();
    dialog.showModal();
    dialog.scrollTop = 0;
    playInView();
  });
  one('.sheethead button').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close(); };
  dialog.onclose = playInView;
  one('.to-market').onclick = () => {
    dialog.close();
    decks.cost(2);
    one('#cost [data-option="2"]').focus({preventScroll:true});
    one('#cost').scrollIntoView();
  };
  all('dialog a').forEach(a => { a.target='_blank'; a.rel='noopener noreferrer'; });
})();
