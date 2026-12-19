// Дополнительные версии тех же проездов для слабого соединения.
// Не отправляем замеры и не делаем отдельного запроса для оценки скорости.
window.poltonnyCover=(()=>{
 'use strict';
 const pending=new WeakMap();
 function compact(image){
  if(location.protocol==='file:')return false;
  const net=navigator.connection;
  if(net?.saveData||['slow-2g','2g','3g'].includes(net?.effectiveType))return true;
  if(!image)return false;
  // Когда подошло время запуска, сам первый кадр ещё не успел загрузиться.
  if(!image.complete&&performance.now()>1000)return true;
  const load=performance.getEntriesByName(image.currentSrc||image.src,'resource').at(-1);
  // Если первый кадр уже в кэше, учитываем только собственную оценку браузера.
  if(!load?.encodedBodySize)return false;
  if(!load.transferSize)return net?.downlink>0&&net.downlink<2.5;
  const ms=load.responseEnd-load.responseStart;
  const needed=matchMedia('(max-width:760px)').matches?4500:7500;
  return ms>700&&load.encodedBodySize*8/ms<needed;
 }

 // Для небольших копий собираем до трёх частей перед стартом. Обычный
 // ответ без Range тоже подходит. Целые оригиналы проигрывает сам браузер.
 async function buffered(url){
  const chunk=420*1024;
  const part=(a,b)=>fetch(url,{headers:{Range:'bytes='+a+'-'+b}});
  const first=await part(0,chunk-1);
  if(first.status===200)return first.blob();
  const size=Number(first.headers.get('Content-Range')?.split('/')[1]);
  if(first.status!==206||!Number.isSafeInteger(size)||size<1||size>chunk*3)throw Error('Размер видео');
  const chunks=[];
  for(let a=0;a<size;a+=chunk){
   const b=Math.min(size,a+chunk)-1;
   chunks.push((a?part(a,b):Promise.resolve(first)).then(async response=>{
    if(response.status!==206||response.headers.get('Content-Range')!=='bytes '+a+'-'+b+'/'+size)throw Error('Диапазон видео');
    const bytes=await response.arrayBuffer();
    if(bytes.byteLength!==b-a+1)throw Error('Неполный ответ');
    return bytes;
   }));
  }
  return new Blob(await Promise.all(chunks),{type:'video/mp4'});
 }

 function prepare(video,url){
  if(!pending.has(video)){
   const source=buffered(url)
    .then(blob=>{video.src=URL.createObjectURL(blob)})
    .catch(()=>{video.src=url}); // Если запросы по частям недоступны, включаем обычный плеер.
   pending.set(video,source);
  }
  return pending.get(video);
 }
 return {compact,prepare};
})();
