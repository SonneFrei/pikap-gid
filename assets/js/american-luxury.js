/* Без перехвата прокрутки. Все записи с синхронным звуком запускает читатель. */
(() => {
  'use strict';
  const $ = (sel,root=document) => root.querySelector(sel);
  const $$ = (sel,root=document) => Array.from(root.querySelectorAll(sel));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Учитываем снимок, который уже открылся, без отдельного теста скорости.
  function light(image){
    const net=navigator.connection;
    if(net?.saveData||['slow-2g','2g','3g'].includes(net?.effectiveType))return true;
    if(!image||location.protocol==='file:')return false;
    const entry=performance.getEntriesByName(image.currentSrc||image.src,'resource').at(-1);
    // WebKit иногда не сообщает объём загруженного ленивого снимка.
    // Берём лёгкую копию только при двух медленных загрузках обложки.
    if(!net?.downlink && !entry?.transferSize && image.complete && image.naturalWidth){
      const covers=$$('#drive img')
        .map(photo=>performance.getEntriesByName(photo.currentSrc||photo.src,'resource').at(-1))
        .filter(r=>r?.transferSize>0 && r.encodedBodySize>=24000 && r.responseStart>0);
      return covers.length===2 && covers.every(r=>{
        const elapsed=r.responseEnd-r.responseStart;
        return elapsed>700 && r.encodedBodySize*8/elapsed<3500;
      });
    }
    if(entry?.transferSize===0&&image.complete&&image.naturalWidth)return false;
    if(window.poltonnyCover?.compact(image))return true;
    const ms=entry?.responseEnd-entry?.responseStart;
    if(entry?.encodedBodySize&&ms>380)return entry.encodedBodySize*8/ms<3500;
    return !entry?.encodedBodySize&&net?.downlink>0&&net.downlink<2.6;
  }
  const icon = (el,kind) => { el.replaceChildren($('#'+kind).content.cloneNode(true)); };
  const number = (n,d=0) => n.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'}).replace(/\s/g,'\u202f');
  const mark = (btn,pressed) => btn.setAttribute('aria-pressed',String(pressed));
  const shown = el => {
    const rect=el.getBoundingClientRect();
    const height=Math.min(innerHeight,rect.height);
    return Math.min(rect.bottom,innerHeight)-Math.max(rect.top,0) > height*.23 && !document.hidden;
  };
  const observe = (el,fn) => {
    if(!('IntersectionObserver' in window))return;
    const io = new IntersectionObserver(([e]) => fn(e.isIntersecting && e.intersectionRatio>.15),{threshold:[0,.15,.3,.6]});
    io.observe(el);
  };
  const source = (video,small=light()) => {
    const url = video.dataset.clip + (small ? '-light':'') + '.mp4';
    if(video.getAttribute('src')!==url || video.error) video.src=url;
  };
  let current = null, syncTravel=()=>{};
  const mast=$('.mast');
  const chapters=$$('.directions a').map(link=>({link,section:$(link.hash)}));
  let previous=-1, refresh=false;
  const trackChapter=()=>{
    refresh=false;
    const marker=mast.getBoundingClientRect().bottom+Math.min(200,innerHeight*.26);
    const last=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    const i=last?chapters.length-1:Math.max(0,chapters.filter(c=>c.section.getBoundingClientRect().top<marker).length-1);
    if(i===previous)return;
    chapters.forEach(({link},id)=>id===i?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
    previous=i;
  };
  function onMove(){
    if(refresh)return;
    refresh=true;requestAnimationFrame(trackChapter);
  }
  addEventListener('scroll',onMove,{passive:true});
  addEventListener('resize',onMove,{passive:true});
  document.addEventListener('toggle',onMove,true);
  trackChapter();

  for(const panel of $$('[data-film]')){
    const video = $('video',panel);
    const listen = $('.listen',panel);
    const disc = $('.disc',listen);
    const close = $('.close-film',panel);
    const bar = $('.track span',panel);
    const alert = $('.film-alert',panel);
    const text = $('strong',listen);
    const step = panel.classList.contains('bed');
    const silent = panel.classList.contains('demo');
    const base = listen.dataset.play;
    let state='closed',serial=0,hadSound=false;
    function change(next){
      state=next;
      const opened=next!=='closed';
      if(panel.classList.contains('rear'))$('.divider-plane').inert=opened;
      const running=next==='playing' || next==='loading';
      const label = ({closed:base,paused:'Продолжить',loading:'Загрузка…',playing:'Пауза',error:'Попробовать ещё',ended:'Ещё раз'})[next];
      const title=listen.dataset.name || listen.dataset.play;
      panel.classList.toggle('show',opened);
      panel.dataset.state=next;
      close.hidden = !opened;
      icon(disc,running?'pause':next==='closed'&&!step?'sound':'play');
      listen.setAttribute('aria-label',next==='closed'?listen.dataset.play+' · '+(listen.dataset.name || 'MultiPro'):(next==='loading'?'Отменить загрузку':label)+' · '+title);
      text.textContent = next==='closed'?listen.dataset.play:label;
      if(next!=='error')alert.textContent='';
    }
    function stop(refocus=false){
      serial++;
      video.pause();
      if(current===api)current=null;
      queueMicrotask(syncTravel);
      change('closed');
      bar.style.transform='scaleX(0)';
      if(video.hasAttribute('src')){video.removeAttribute('src');video.load()}
      if(refocus)listen.focus({preventScroll:true});
    }
    function fail(id){
      if(id!==serial || state==='closed')return;
      change('error');
      alert.textContent='Видео не загрузилось. Проверь соединение и повтори.';
    }
    function play(force=false,small=light($('.scene img,.bed-photo .visible,.bed-photo img:only-child',panel) || $('.slide[aria-hidden=false] img',panel.parentElement))){
      if(current&&current!==api)current.stop();
      current=api;
      syncTravel();
      const id=++serial;
      const reload=force||state==='closed'||state==='error';
      if(reload){
        hadSound=false;
        source(video,small);
        bar.style.transform='scaleX(0)';
      }else if(video.ended){video.currentTime=0}
      video.muted=silent;
      change('loading');
      // play вызывается в обработчике нажатия, до любых асинхронных операций.
      const playing=video.play();
      if(playing)playing.then(()=>{
        if(id===serial&&!video.paused)change('playing');
      }).catch(()=>{
        if(id!==serial)return;
        if(!hadSound&&!small&&video.error){play(true,true);return}
        fail(id);
      });
    }
    function pause(){
      if(state==='loading'&&!hadSound){stop(true);return}
      serial++;
      video.pause();
      if(state==='playing'||state==='loading')change('paused');
    }
    const api={stop,pause,play,video,panel};

    listen.addEventListener('click',() => {
      if(state==='playing'||state==='loading')pause();
      else play();
    });
    close.addEventListener('click',()=>stop(true));
    video.addEventListener('playing',()=>{
      if(current===api&&!video.paused){hadSound=true;change('playing')}
    });
    video.addEventListener('pause',()=>{
      if(current===api&&state==='playing'&&video.paused&&!video.ended)change('paused');
    });
    video.addEventListener('timeupdate',()=>{
      if(state==='closed'||!video.duration)return;
      bar.style.transform='scaleX('+Math.min(1,video.currentTime/video.duration)+')';
    });
    video.addEventListener('ended',()=>{
      if(current===api&&video.ended){change('ended');bar.style.transform='scaleX(1)'}
    });
    video.addEventListener('error',()=>{
      if(current===api&&state!=='loading'&&video.error)fail(serial);
    });
    observe(panel,visible=>{
      if(!visible&&current===api&&!shown(panel))stop();
    });
    change('closed');
    if(step&&!silent){
      const names={step:'Разложить ступеньку',desk:'Открыть столик',bed:'Опустить борт'};
      const dir = video.dataset.clip.slice(0,video.dataset.clip.lastIndexOf('-')+1);
      const gateTitles={step:'Ступенька к грузу',desk:'Столик у воды',bed:'Весь борт целиком'};
      const gateCopy={
        step:$('#gate-story').textContent,
        desk:'Основной борт остаётся закрытым. Откинь верхнюю секцию и получишь столик на уровне пояса. Здесь я бы разложил приманки и привязал поводок.',
        bed:'Для большого ящика удобнее опустить весь борт. Внутренняя секция остаётся на месте, и ящик можно подвинуть прямо к краю кузова.'
      };
      const stills=$$('.still',panel);
      const picks=$$('[data-step]');
      stills.forEach((el,i)=>el.setAttribute('aria-hidden',String(i!==0)));
      for(const pick of picks)pick.addEventListener('click',()=>{
        const id = pick.dataset.step;
        if(pick.getAttribute('aria-pressed')==='true'){
          if(state==='playing'||state==='loading'){pause();return}
          if(state==='paused'){play();return}
        }
        if(current===api)stop();
        $('#gate-title').textContent=gateTitles[id];
        $('#gate-story').textContent=gateCopy[id];
        stills.forEach((el,i)=>{
          const active=picks[i]===pick;
          el.classList.toggle('visible',active);el.setAttribute('aria-hidden',String(!active));
        });
        picks.forEach(p=>mark(p,p===pick));
        video.setAttribute('aria-label',pick.dataset.description);
        video.dataset.clip=dir+id;
        listen.dataset.play=names[id];
        change('closed');
        play(true);
      });
    }
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&current){current.stop(current.panel.contains(document.activeElement))}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)current?.pause()});
  window.addEventListener('pagehide',()=>current?.stop());

  function options(name,select){
    const root=$('[data-choices="'+name+'"]');
    if(!root)return;
    const buttons=$$('button',root);
    for (const btn of buttons)btn.addEventListener('click',()=>{
      buttons.forEach(b=>mark(b,b===btn));
      select(Number(btn.dataset.opt),btn.textContent.trim());
    });
  }
  const cabinViewer=$('.viewer');
  const folding=$('.rear');
  const blend=$('#blend');
  const cabin=$('#cabin');
  if('IntersectionObserver' in window){
    const nearby=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        entry.target.classList.add('prepared');
        nearby.unobserve(entry.target);
      }
    },{rootMargin:'0px 0px 90px'});
    nearby.observe(cabinViewer);
    nearby.observe($('.finale'));
  }else [cabinViewer,$('.finale')].forEach(el=>el.classList.add('prepared'));

  const topics=JSON.parse($('#topics').textContent);
  options('room',(n,label)=>{
    const {id,heading,lead,credit}=topics[n];
    cabinViewer.classList.add('prepared');
    cabinViewer.dataset.topicId=id;
    $('#cabin-title').innerHTML=heading;
    $('.hint').textContent=lead;
    $('#room-credit').textContent=credit;
    if(n!==2&&current?.panel===folding)current.stop();
    folding.hidden=n!==2||blend.valueAsNumber===0;
    $$('[data-pic]').forEach(el=>el.setAttribute('aria-hidden',String(n!==Number(el.dataset.pic))));
    $$('[data-topic]').forEach(el=>{el.hidden=n!==Number(el.dataset.topic)});
    // При смене ракурса сохраняем выбранный пикап и положение разделителя.
    $('#room-status').textContent=label+'. '+$$('[data-topic]:not([hidden]) h3').map(el=>el.textContent).join('. ');
  });
  options('pick',n=>{
    $('.finale').classList.add('prepared');
    $$('.verdict-picture').forEach((el,i)=>{
      el.classList.toggle('shown',i===n);
      el.setAttribute('aria-hidden',String(i!==n));
    });
    $$('[data-verdict]').forEach(el=>el.hidden=Number(el.dataset.verdict)!==n);
  });
  $$('.verdict-picture').forEach((el,i)=>el.setAttribute('aria-hidden',String(i!==0)));

  // Мобильный браузер иногда присваивает значение по первому касанию,
  // до того как отличит движение разделителя от прокрутки статьи.
  function keepRangeOnScroll(input){
    let touch;
    input.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch'||!e.isPrimary)return;
      touch={id:e.pointerId,x:e.clientX,y:e.clientY,was:input.value};
    },{passive:true});
    input.addEventListener('pointermove',e=>{
      if(touch?.id!==e.pointerId||touch.axis)return;
      const dx=Math.abs(e.clientX-touch.x),dy=Math.abs(e.clientY-touch.y);
      if(Math.max(dx,dy)>5)touch.axis=dx>dy?'x':'y';
    },{passive:true});
    input.addEventListener('input',e=>{
      if(!touch||touch.axis==='x')return;
      // До определения направления откладываем только одиночное нажатие.
      touch.tap=input.value;
      input.value=touch.was;
      e.stopImmediatePropagation();
    },true);
    input.addEventListener('pointerup',e=>{
      if(touch?.id!==e.pointerId)return;
      const gesture=touch;
      touch=null;
      if(!gesture.axis&&gesture.tap!==undefined){
        input.value=gesture.tap;
        input.dispatchEvent(new Event('input',{bubbles:true}));
      }
    },{passive:true});
    input.addEventListener('pointercancel',()=>{touch=null},{passive:true});
  }
  $$('#blend,#miles').forEach(keepRangeOnScroll);

  if(blend){
    const plane=blend.parentElement;
    let timer;
    const showBlend=(value,animate=false)=>{
      if(current?.panel.classList.contains('rear'))current.stop();
      clearTimeout(timer);
      plane.classList.toggle('go',animate);
      if(animate)timer=setTimeout(()=>plane.classList.remove('go'),590);
      plane.style.setProperty('--slide',value+'%');
      plane.classList.toggle('few-ram',value<38);
      plane.classList.toggle('few-gmc',value>62);
      const single=value===0?'gmc':value===100?'ram':'both';
      if(cabin.dataset.full!==single){
        cabin.dataset.full=single;
        folding.hidden=single==='gmc'||cabinViewer.dataset.topicId!=='passengers';
      }
      plane.classList.toggle('at-edge',value===0||value===100);
      $('.near',plane).inert=value===0;
      $('.far',plane).inert=value===100;
      blend.setAttribute('aria-valuetext',value===100?'Только Ram':value===0?'Только GMC':value===50?'Оба салона поровну':'Ram '+value+' %, GMC '+(100-value)+' %');
      $$('[data-choices="blend"] button').forEach((b,i)=>mark(b,value===[100,50,0][i]));
    };
    blend.addEventListener('input',()=>showBlend(blend.valueAsNumber));
    options('blend',i=>{
      blend.value=[100,50,0][i];
      showBlend(blend.valueAsNumber,true);
    });
    showBlend(blend.valueAsNumber);
  }
  const night=$('#night'),miles=$('#miles');
  const returnQuery=new URLSearchParams(location.search);
  const savedKm=Number(history.state?.tripKm??returnQuery.get('km'));
  const savedCycle=Number(history.state?.tripCycle??returnQuery.get('cycle'));
  let cycle=[1,2].includes(savedCycle)?savedCycle:0;
  if(miles&&savedKm>=100&&savedKm<=3000&&savedKm%50===0)miles.value=savedKm;
  const imports=$$('#prices a[data-import]');
  function linkEstimates(){
    const km=miles?.valueAsNumber;
    for(const link of imports){
      const q=new URLSearchParams({engine:link.dataset.import,from:'luxury'});
      if(night?.getAttribute('aria-checked')==='false')q.set('night','0');
      if(km&&km!==1000)q.set('km',km);
      if(cycle)q.set('cycle',cycle);
      link.href='calculator.html?'+q;
    }
  }
  function rememberChoices(){
    // Save selections with this history entry, not with the next visit from the journal.
    try{history.replaceState({...history.state,nightEdition:night?.getAttribute('aria-checked')==='true',
      tripKm:miles?.valueAsNumber,tripCycle:cycle},'')}catch{}
  }
  imports.forEach(link=>link.addEventListener('click',rememberChoices));
  if(night){
    const selectOptions=$('#prices a[href="options.html#packages"]');
    function cost(on){
      // Передаём только выбор пакета. В «Опциях» своя смета из заводских строк.
      selectOptions.href=on?'options.html#packages':'options.html?night=0#packages';
      night.setAttribute('aria-checked',String(on));
      linkEstimates();
      $('#prices').classList.toggle('plain',!on);
      $('.night').setAttribute('aria-hidden',String(!on));
      $('.shine').setAttribute('aria-hidden',String(on));
      $('.photo-credit').textContent=on?'Night Edition · архив Ram, 2023. В смете кузов синий, Forged Blue.':'Хромированная решётка · архив Ram, 2026. В смете кузов синий, Forged Blue.';
      const ram=91020-(on?0:4245),delta=ram-87290;
      $('#night-fee').textContent=on?number(4245):'—';
      $('#ram-total').textContent=number(ram);
      $('#bill-title').textContent=on?'С пакетом Night Edition':'Без пакета Night Edition';
      $('#bill-copy').textContent=on?'На заводской наклейке Ram указано 91 020 $. Если убрать только Night Edition за 4 245 $, получится 86 775 $. Тогда Limited окажется на 515 $ дешевле Sierra.':'Из заводской суммы 91 020 $ вычли только 4 245 $ за Night Edition. Остальные строки сохранили. Это пример для сравнения, доступность такой сборки требует подтверждения.';
      $('#ram-price').textContent=number(ram)+'\u00a0$';
      $('#delta-price').textContent='Ram '+(delta>0?'дороже':'дешевле')+' на '+number(Math.abs(delta))+'\u00a0$';
    }
    night.addEventListener('click',()=>{cost(night.getAttribute('aria-checked')!=='true');rememberChoices()});
    selectOptions.addEventListener('click',rememberChoices);
    cost(history.state?.nightEdition??(returnQuery.get('night')!=='0'));
  }


  if(miles){
    const test = [{label:'по трассе',ram:20,gmc:19},{label:'в смешанном цикле',ram:18,gmc:16},{label:'по городу',ram:16,gmc:15}];
    $$('[data-choices="cycle"] button').forEach((b,i)=>mark(b,i===cycle));
    const update=()=>{
      const km=miles.valueAsNumber;
      linkEstimates();
      const range=(km-Number(miles.min))/(Number(miles.max)-Number(miles.min));
      miles.setAttribute('aria-valuetext',number(km)+' километров');
      miles.style.setProperty('--trip',range*100+'%');
      $('#travel').textContent=number(km);
      const spec=test[cycle];
      const gallonsToLitres=3.785411784, mile=1.609344;
      const rates=[spec.ram,spec.gmc],totals=rates.map(mpg=>km/mile/mpg*gallonsToLitres);
      $('#on-road').textContent='На '+number(km)+' км '+spec.label;
      $$('.fuel-line').forEach((el,i)=>{
        $('#rate-'+i).textContent=number(100/mile/rates[i]*gallonsToLitres,1)+' л/100 км';
        $('#litres-'+i).textContent=number(totals[i],1)+'\u00a0л';
        $('.gauge span',el).style.setProperty('--len',100*totals[i]/Math.max(...totals)+'%');
      });
      $('#difference').textContent='На '+number(km)+' км '+spec.label+' разница составит около '+number(totals[1]-totals[0],1)+'\u00a0л в пользу Ram.';
      $$('[data-change]').forEach(btn=>{
        const val=km+Number(btn.dataset.change);
        btn.disabled=val<Number(miles.min)||val>Number(miles.max);
      });
    };
    options('cycle',i=>{cycle=i;update();rememberChoices()});
    $$('[data-change]').forEach(btn=>btn.addEventListener('click',()=>{
      miles.value=miles.valueAsNumber+Number(btn.dataset.change);
      update();rememberChoices();
    }));
    miles.addEventListener('input',update);
    miles.addEventListener('change',rememberChoices);
    window.addEventListener('pageshow',update);
    update();
  }
  const pass=$('#pass');
  if(pass){
    const control=$('.motion'),poster=$('.poster');
    // Центр кузова в исходном кадре через каждые 0,5 с. Длина и скорость фильма не меняются.
    const centers=[.599,.618,.638,.630,.620,.620,.642,.676,.682,.669,.645,.623,.622,.630,.609,.609,.604,.601,.597,.580,.572,.565,.563,.553,.554,.548,.536,.520,.510,.500,.49];
    const phone=matchMedia('(max-width:760px) and (min-height:521px), (max-width:589px)');
    const portrait=matchMedia('(min-width:761px) and (max-aspect-ratio:6/5)');
    let visibleWidth=1,aim=.5,frameId;
    const position=t=>{
      if(visibleWidth>.995)return '50% 54%';
      const f=Math.min(centers.length-1,Math.max(0,t*2));
      const i=Math.floor(f),d=f-i;
      const center=centers[i]+((centers[i+1]??centers[i])-centers[i])*d;
      // Немного свободного места спереди. Движется лишь область кадрирования.
      const offset=Math.min(1,Math.max(0,(center-visibleWidth*aim)/(1-visibleWidth)));
      return (offset*100).toFixed(2)+'% 53%';
    };
    const frame=()=>{pass.style.objectPosition=position(pass.currentTime||0)};
    const measure=()=>{
      visibleWidth=Math.min(1,pass.clientWidth*9/(Math.max(1,pass.clientHeight)*16));
      aim=phone.matches ? .51 : portrait.matches ? .59 : .585;
      poster.style.objectPosition=position(0);
      frame();
    };
    function track(){
      if(frameId!=null||!pass.requestVideoFrameCallback||pass.paused||document.hidden)return;
      frameId=pass.requestVideoFrameCallback((_,meta)=>{
        frameId=null;
        pass.style.objectPosition=position(meta.mediaTime);
        track();
      });
    }
    function halt(){
      if(frameId!=null)pass.cancelVideoFrameCallback?.(frameId);
      frameId=null;
    }
    const display=(status)=>{
      icon(control,status?'pause':'play');
      const text=status?'Пауза':'Включить проезд без звука';
      control.setAttribute('aria-label',text);
      control.title=text;
    };
    let manual=false,wanted=!reduce.matches&&!light();
    let visible=shown(pass);
    let started=false, cameIntoView=0;
    syncTravel=()=>playIfVisible();
    function playIfVisible(){
      if(!wanted||!visible||document.hidden||current||(!manual&&(!poster.complete||light(poster)))){
        pass.pause();
        display(false);
        return;
      }
      pass.muted=true;
      if(!pass.hasAttribute('src')||pass.error){source(pass,light(poster));started=false}
      pass.play()?.catch(e=>{
        if(e.name==='AbortError'||pass.error)return;
        pass.classList.remove('rolling');
        wanted=false;
        display(false);
      });
    }
    pass.addEventListener('playing',()=>{
      if(!wanted||!visible||document.hidden||current){pass.pause();return}
      started=true;pass.classList.add('rolling');display(true);track();
    });
    pass.addEventListener('pause',()=>{halt();display(false)});
    if(!pass.requestVideoFrameCallback)pass.addEventListener('timeupdate',frame);
    pass.addEventListener('seeked',frame);
    window.addEventListener('resize',measure,{passive:true});
    if('ResizeObserver' in window)new ResizeObserver(measure).observe(pass);
    control.addEventListener('click',()=>{
      manual=true;wanted=pass.paused;
      if(wanted&&current)current.stop();
      visible=shown(pass);playIfVisible();
    });
    document.addEventListener('visibilitychange',playIfVisible);
    window.addEventListener('pagehide',()=>pass.pause());
    window.addEventListener('pageshow',()=>{visible=shown(pass);playIfVisible()});
    // Не загружаем проезд, когда читатель сразу переходит к ценам по ссылке.
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(([entry])=>{
        clearTimeout(cameIntoView);
        const threshold=started ? .12 : .34;
        if(!entry.isIntersecting||entry.intersectionRatio<threshold){
          visible=false;playIfVisible();return;
        }
        cameIntoView=setTimeout(()=>{
          visible=shown(pass);playIfVisible();
        },started?0:220);
      },{threshold:[0,.12,.34,.6]});
      observer.observe(pass);
    }else{
      addEventListener('scroll',()=>{visible=shown(pass);playIfVisible()},{passive:true});
    }
    reduce.addEventListener?.('change',()=>{if(reduce.matches){wanted=false;playIfVisible()}});
    const show=()=>{measure();playIfVisible()};
    poster.addEventListener('load',show,{once:true});
    poster.addEventListener('error',show,{once:true});
    pass.addEventListener('error',()=>{
      if(!pass.error)return;
      if(!started&&wanted&&pass.getAttribute('src')===pass.dataset.clip+'.mp4'){
        source(pass,true);playIfVisible();return;
      }
      pass.classList.remove('rolling');
      wanted=false;
      display(false);
      control.setAttribute('aria-label','Проезд не загрузился. Попробовать ещё раз');
      control.title='Не удалось загрузить видео. Попробовать ещё раз';
    });
    measure();
  }

  // Сохраняем переходы как из текущей статьи, так и из трёх локальных вариантов.
  const aliases={cabins:'cabin',engines:'drive',mileage:'route',cargo:'gear',price:'prices',choice:'verdict'};
  function follow(){
    const hash=location.hash.slice(1);
    const topic=topics.findIndex(t=>t.id===hash);
    const target=topic>=0?'cabin':Object.hasOwn(aliases,hash)?aliases[hash]:null;
    if(topic>=0)$('[data-choices="room"] button[data-opt="'+topic+'"]').click();
    if(hash==='sources'||hash==='invoice')document.getElementById(hash).open=true;
    if(target)document.getElementById(target).scrollIntoView({block:'start',behavior:'instant'});
    onMove();
  }
  window.addEventListener('hashchange',follow);
  follow();
})();


