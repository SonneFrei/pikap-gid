const liveEstimate=(()=>{
const lawLinks = [
 [
  "Курсы ЦБ",
  ratesUrl
 ],
 [
  "КТС № 751",
  "https://www.alta.ru/tamdoc/11sr0751/"
 ],
 [
  "ФТС, п. 186",
  "https://sudact.ru/law/prikaz-fts-rossii-ot-17112021-n-995/prilozhenie/186/"
 ],
 [
  "ТК ЕАЭС, ст. 256",
  "https://www.consultant.ru/document/cons_doc_LAW_215315/ce03e96617af8799fa881ada26e9c498dc256584/"
 ],
 [
  "ЕЭК № 74",
  "https://www.consultant.ru/document/cons_doc_LAW_219294/4d98938822f4a99675c5c1d4877793f6fa10926f/"
 ],
 [
  "Совет ЕЭК № 107",
  "https://www.alta.ru/tamdoc/17sr0107/"
 ],
 [
  "ТК ЕАЭС, ст. 266",
  "https://www.consultant.ru/document/cons_doc_LAW_215315/6cf4e215dda0e5b8472f6738c4db6383b1ab39eb/"
 ],
 [
  "ТК ЕАЭС, ст. 267",
  "https://www.consultant.ru/document/cons_doc_LAW_215315/ae273ad0ad6c4c6beb14c7505dc0666d58ef992c/"
 ],
 [
  "ТК ЕАЭС, ст. 40",
  "https://www.consultant.ru/document/cons_doc_LAW_215315/66248a91f91265e74f977a3bb45a5ec7cabbc456/"
 ],
 [
  "Возраст, группа 87",
  "https://www.consultant.ru/document/cons_doc_LAW_397176/b77f2a9c5cae6c3b068682983b5b3f669e405138/"
 ],
 [
  "Тарифы 8704",
  "https://www.consultant.ru/document/cons_doc_LAW_397176/0c7cdb2cd3ecebeb28f7069dd3669512a38d572f/"
 ],
 [
  "НК, ст. 160",
  "https://www.consultant.ru/document/cons_doc_LAW_28165/89772e2c0ed2c4c82e26fdcfa069356922d887ee/"
 ],
 [
  "НК, ст. 164",
  "https://www.consultant.ru/document/cons_doc_LAW_28165/35cc6698564adc4507baa31c9cfdbb4f2516d068/"
 ],
 [
  "НК, ст. 181",
  "https://www.consultant.ru/document/cons_doc_LAW_28165/c4dda76950086823809763473e10fa70d9707463/"
 ],
 [
  "ПП № 1637",
  "https://www.consultant.ru/document/cons_doc_LAW_491874/92d969e26a4326c5d02fa79b8f9cf4994ee5633b/"
 ],
 [
  "89-ФЗ, ст. 24.1",
  "https://www.consultant.ru/document/cons_doc_LAW_19109/3e30bcdd7737a5822c1dd486ec308b935ae520a1/"
 ],
 [
  "ПП № 1291",
  "https://law.tks.ru/document/830618"
 ],
 [
  "НК, ст. 333.33",
  "https://www.consultant.ru/document/cons_doc_LAW_28165/7f6aa2a30ed6c4b39a5890e07c7494d9c278b8ea/"
 ],
 [
  "ТР ТС 018/2011",
  "https://www.alta.ru/tamdoc/11sr0877/"
 ],
 [
  "BIS, § 746.8",
  "https://www.bis.gov/regulations/ear/746"
 ]
];

const params=new URLSearchParams(location.search);
const familyTrim=window.RAM_TRIMS.find(t=>t.id===params.get('trim'));
const origin=params.get('from');
// A story can identify an example and selected equipment, never a purchase price.
// Keep return links independent of the truck later selected in the calculator.
function articleContext(){
 const routes=new Map([
  ['luxury',['К сравнению','american-luxury.html','#price-choice']],
  ['options',['К опциям Ram','options.html','#option-choice']],
  ['limited',['К обзору Limited','limited.html','#import']],
  ['denali',['К обзору GMC','sierra-denali-ultimate.html','#cost-bill']]
 ]);
 if(!routes.has(origin))return null;
 const [label,page,section]=routes.get(origin),query=new URLSearchParams();
 const packages={level:['Limited Level A',5460],night:['Night Edition',4245],roof:['панорамную крышу',1595]};
 let excluded=[];
 if(origin==='luxury'){
  if(params.get('night')==='0'){excluded=['night'];query.set('night','0')}
  const km=Number(params.get('km')),cycle=params.get('cycle');
  if(km>=100&&km<=3000&&km%50===0&&km!==1000)query.set('km',km);
  if(['1','2'].includes(cycle))query.set('cycle',cycle);
 }else if(origin==='options'){
  const raw=params.get('without')||'',parts=raw.split('-');
  const valid=Object.keys(packages).filter(id=>parts.includes(id));
  if(raw&&raw===valid.join('-')){excluded=valid;query.set('without',raw)}
 }
 const back={textContent:'← '+label,href:page+(query.toString()?'?'+query:'')+section};
 return {back,query,withoutNight:excluded.includes('night'),
  removed:excluded.map(id=>packages[id][0]).join(', '),
  discount:excluded.reduce((sum,id)=>sum+packages[id][1],0)};
}
const article=articleContext();
// Восстанавливаем только известные модели и вкладки. Не принимаем URL от вызывающей страницы.
function comparisonBack(){
 const [a,b]=['a','b'].map(k=>params.get(k));
 if(a===b||![a,b].every(key=>benchmark.rows.some(row=>row.key===key)))return 'compare.html';
 const query=new URLSearchParams({a,b});
 const via=params.get('via'),view=params.get('view');
 if(['family','limited','dimensions','trx','raptor','duel'].includes(via))query.set('from',via);
 if(via==='raptor'&&['us26','us27','ru'].includes(view))query.set('price',view);
 const costs=['self','general'].includes(params.get('mode'));
 if(costs)query.set('mode',params.get('mode'));
 return 'compare.html?'+query+(costs?'#spec':'#reference');
}
const choice=familyTrim && ramChoice(familyTrim.id,params.get('bee'));
const models=benchmark.rows.map(e=>{
 if(e.id!=='ram-1500-57'||!article?.removed)return e;
 // This is a what-if calculation based on one sticker, not a second VIN.
 return {...e,trim:article.withoutNight?'Limited 4×4':'Limited Night Edition 4×4',
   removed:article.removed,withoutNight:article.withoutNight,originalUsd:e.usd,usd:e.usd-article.discount};
});
// For a package quote, never carry a different VIN's price or mass into the form.
if(origin==='packages'&&familyTrim&&!choice.bee){
 for(const e of choice.motors){
  models.push({...e,id:'invoice-'+e.id,key:'invoice',line:'Ram 1500 · '+familyTrim.name+' · свой счёт',
    type:'invoice',my:2027,trim:familyTrim.name,lb:null,usd:null});
 }
}
const find=id=>models.find(e=>e.id===id);
const requested=find(params.get('engine'));
// Old shared estimates contained amounts in the query. Read only fields with
// identical units. Container shares no longer determine the freight price.
const legacyLink=!!requested&&requested.id!=='sierra-62-ultimate'&&!origin&&['age','price','gvwr','slots'].some(k=>params.has(k));
// Один черновик на каждую версию внутри вкладки. Никаких сумм в создаваемых ссылках.
const selectable={
 age:['lt3','eq3','3to5','5to7','gt7'],route:['ru','other'],position:['8704','8703'],utilYear:['2026','2027']
};
const extraFields=Array.from({length:6},(_,i)=>'cost'+i);
const fields=['kg','usd','freight','bank','fx','eur','cc','bed','wheel','curb','passengers',
 ...Object.keys(selectable),...extraFields];
const isFeatured=id=>Object.entries(featured).find(([,model])=>model===id)?.[0];
const personalOrGeneral=v=>v==='general'?'general':'self';
const requestedMode=personalOrGeneral(params.get('mode'));
const explicitQuote=!article&&location.hash.startsWith('#estimate?')&&requested&&isFeatured(requested.id);
const resumed=history.state?.estimateId;
const navType=performance.getEntriesByType('navigation')[0]?.type;
const restoring=typeof resumed==='string'&&/^[a-z0-9]+$/.test(resumed)&&['reload','back_forward'].includes(navType);
const entry=restoring?resumed:Math.random().toString(36).slice(2);
const last=restoring?estimateSession.read('page.'+entry):!article&&!params.has('engine')?estimateSession.read('latest'):null;
const drafts=new Map();
if(last&&find(last.id)&&Array.isArray(last.list)){
 for(const pair of last.list){
  if(!Array.isArray(pair))continue;
  const [id,record]=pair,e=find(id);
  if(e&&record?.id===id&&record.values&&(e.key!=='invoice'||record.trim===e.trim))drafts.set(id,record);
 }
}
let version=(drafts.has(last?.id)&&find(last.id))||requested||find('srt-trx-62');
let unknownVersion=(article!==null||params.has('engine'))&&!requested&&!drafts.has(version.id);
let persistent=estimateSession.write('available',{value:true});
let state,calculated;
const fromHome=origin==='home'&&requested?.id===version.id&&!explicitQuote;
try{history.replaceState({...history.state,estimateId:entry},'')}catch{}
function createDraft(e,mode,saved){
 const defaults=importRules.params(e,mode);
 const values={};
 if(saved?.id!==e.id||!saved?.values)saved=null;
 for(const k of fields){
  const v=saved?.values[k];
  const known=typeof v==='string'&&v.length<=40&&(!selectable[k]||selectable[k].includes(v));
  values[k]=known?v:String(defaults[k]??'');
 }
 return {id:e.id,trim:e.trim,values,mode:personalOrGeneral(saved?.mode??mode),register:saved?.register===true};
}
function snapshot(){
 return {...state,values:{...state.values}};
}
function restoreLegacy(){
 const v=state.values,age=params.get('age');
 const accepted=age==='new'||selectable.age.includes(age);
 if(accepted)v.age=age==='new'?'lt3':age;
 for(const [key,id,pattern] of [['price','usd',/^\d{1,7}(?:\.\d{1,2})?$/],['gvwr','kg',/^\d{1,4}(?:\.\d{1,3})?$/]]){
  if(params.has(key))v[id]=pattern.test(params.get(key))?params.get(key):'';
 }
 // Количество мест в контейнере не заменяет цену перевозки.
 if(params.has('slots')||(params.has('age')&&!accepted))v.freight='';
}
function applyShort(){
 const car=isFeatured(version.id),s=estimateSession.read('home')?.state;
 if(!car||!s?.byId?.[car])return;
 for(const [k,v] of Object.entries({usd:s.byId[car].usd,bank:s.rate,fx:s.rate,freight:s.freight,cost5:s.other||''})){
  if(Number.isFinite(v)||v==='')state.values[k]=String(v);
 }
 state.mode=personalOrGeneral(s.mode);
}
function applyFragment(){
 // Старые ссылки и пример Bloodshot. Некорректная цена не подменяется заводской.
 const q=new URLSearchParams(location.hash.slice('#estimate?'.length));
 for(const [key,ids] of Object.entries({usd:['usd'],rate:['bank','fx'],freight:['freight'],other:['cost5']})){
  if(!q.has(key))continue;
  const value=q.get(key);
  for(const id of ids)state.values[id]=/^\d{1,8}(?:\.\d{1,4})?$/.test(value)?value:'';
 }
}
const restored=drafts.get(version.id)||(fromHome?estimateSession.read('full.'+version.id):null);
state=createDraft(version,requestedMode,restored);
if(!restored){
 if(fromHome)applyShort();
 if(legacyLink)restoreLegacy();
 if(explicitQuote)applyFragment();
 if(fromHome&&(params.get('draft')==='off'||!persistent))state.values.usd='';
}
if(unknownVersion){state.values.usd='';state.values.kg=''}
function remember(){
 if(unknownVersion)return;
 const copy=snapshot();
 drafts.set(version.id,copy);
 const data={list:[...drafts],id:version.id};
 // Returning to a separate personal estimate must not load the article's prices.
 persistent=estimateSession.write('page.'+entry,data)&&(article!==null||estimateSession.write('latest',data));
 if(origin==='home'&&isFeatured(version.id)){
  persistent=estimateSession.write('full.'+version.id,copy)&&persistent;
 }
}
function write(d,result){
 if(unknownVersion)return;
 calculated=result;
 state.mode=personalOrGeneral(d.mode);
 state.register=!!d.register;
 for(const k of fields)state.values[k]=String(d[k]??'');
 remember();
}
function select(id){
 const next=find(id);
 if(!next)return;
 remember();
 version=next;
 unknownVersion=false;
 calculated=null;
 state=createDraft(next,state.mode,drafts.get(id));
}
// A copied link points to the selected vehicle. Rebuild it from navigation data
// only. A previous invoice, legacy container share or fragment belongs to the old vehicle.
function vehicleAddress(viewHash){
 const query=new URLSearchParams({engine:version.id});
 if(article||['home','specs','compare','raptor','trx','versions','motors','packages'].includes(origin))query.set('from',origin);
 if(article)for(const [key,value] of article.query)query.set(key,value);
 if(origin==='compare'){
  for(const key of ['a','b']){
   const value=params.get(key);
   if(benchmark.rows.some(row=>row.key===value))query.set(key,value);
  }
  if(['family','limited','dimensions','trx','raptor','duel'].includes(params.get('via')))query.set('via',params.get('via'));
  if(['us26','us27','ru'].includes(params.get('view')))query.set('view',params.get('view'));
 }
 if(['trx','raptor'].includes(origin)&&['base','bloodshot','us26','us27','ru'].includes(params.get('price')))query.set('price',params.get('price'));
 if(['versions','motors','packages'].includes(origin)&&familyTrim){
  const bee=ramConfig.bees.find(b=>b.engine===version.id);
  query.set('trim',familyTrim.id);
  const edition=familyTrim.id==='rumblebee'?(bee||choice.bee)?.id:null;
  if(edition)query.set('bee',edition);
  if(ramConfig.cabsFor(familyTrim.id,edition).includes(params.get('cab')))query.set('cab',params.get('cab'));
 }
 if(['self','general'].includes(params.get('mode'))||state.mode==='general')query.set('mode',state.mode);
 const url=new URL(location.href);
 url.search=query.toString();url.hash=viewHash;
 try{if(location.href!==url.href)history.replaceState(history.state,'',url.href)}catch{}
}
function reset(){
 state=createDraft(version,'self');
 calculated=null;
}
function returnToShort(){
 const car=isFeatured(version.id);
 if(!car||!back().href.startsWith('index.html'))return;
 remember();
 const draft=snapshot(),v=draft.values,p=importRules.params(version,state.mode);
 const simple=!!calculated&&!unknownVersion&&v.route==='ru'&&v.position==='8704'&&
  v.age===p.age&&Number(v.kg)===p.kg&&Number(v.utilYear)===p.utilYear&&
  Number(v.bank)===Number(v.fx)&&!draft.register&&extraFields.slice(0,5).every(k=>!Number(v[k]));
 estimateSession.write('full.'+version.id,draft);
 estimateSession.write('handoff',{car,mode:state.mode,simple,usd:+v.usd,rate:+v.bank,freight:+v.freight,other:+v.cost5});
}
window.addEventListener('pagehide',remember);


function back(){
 if(article)return article.back;
 const id=version.id,hero=isFeatured(id),link={};
 if(origin==='specs'&&/^[a-z0-9-]+$/.test(version.key)&&version.key!=='invoice'){
   link.textContent='← К характеристикам';
   link.href='models.html#'+version.key;
 }else if(origin==='compare'){
   link.textContent='← К сравнению';
   link.href=comparisonBack();
 }else if(origin==='raptor'){
   const tab=params.get('price');
   link.textContent='← К обзору Raptor R';
   link.href='raptor-r.html'+(['us27','ru'].includes(tab)?'?price='+tab:'')+'#price';
 }else if(origin==='trx'){
   const tab=params.get('price');
   link.textContent='← К обзору TRX SRT';
   link.href='trx-srt.html?price='+(['base','bloodshot','ru'].includes(tab)?tab:'base')+'#cost';
 }else if(['motors','versions','packages'].includes(origin)){
   const article=origin==='packages';
   const bee=ramConfig.bees.find(b=>b.engine===id);
   const dest=article?'ram-1500-packages.html':'ram-1500.html';
   const target=article?'trims':origin;
   let suffix=choice?.query||'';
   if(bee&&familyTrim?.id==='rumblebee'&&origin!=='motors')suffix=ramConfig.query('rumblebee',bee.id);
   else if(suffix&&params.get('cab'))suffix+='&cab='+encodeURIComponent(params.get('cab'));
   link.textContent=article?'← К пакетам Ram 1500':origin==='versions'?'← К комплектациям':'← К моторам Ram 1500';
   link.href=dest+(suffix?'?'+suffix:'')+'#'+target;
 }else{
   link.textContent=hero?'К короткой смете ↗':'К моделям ↗';
   link.href=hero?'index.html?car='+hero+'&return=1#cost':'catalog.html';
 }
 return link;
}
const fmt=(v,d=0)=>v.toLocaleString('ru-RU',{maximumFractionDigits:d,minimumFractionDigits:d});
const rub=n=>fmt(n)+' ₽',usd=n=>'$'+fmt(n,Number.isInteger(n)?0:2);
const types={factory:'Заводская стартовая цена с доставкой по США',msrp:'Рекомендованная цена в США с опциями по выбранному VIN',proxy:'Для этой версии нужна цена из счёта. Объявление спорно по типу мотора',used:'Цена американского объявления с пробегом и сбором продавца'};

function priceSource(){
 const e=version;
 if(e.removed)return 'В этом примере убрали '+e.removed+'. Сумма уменьшилась на '+fmt(e.originalUsd-e.usd)+' $. Возможность заказать такой набор нужно подтвердить.';
 if(e.id==='sierra-62-ultimate')return 'Базовая цена — 84 200 $. Цвет Titanium Rush Metallic добавил 495 $, доставка по США — ещё 2 595 $.';
 if(e.id==='ram-bee-57')return 'В каталоге Ram за Rumble Bee 5,7 просят 59 995 $ плюс 1 995 $ за выбранные опции и 2 795 $ за доставку по США. Итого 64 785 $. Эти цифры относятся к примеру Quad Cab 4×4. Для своей машины сверь счёт и табличку на двери.';
 if(e.id==='f150-30')return 'Цена с опциями на наклейке Ford для STX 2027 с VIN …D20460 — '+usd(e.usd)+'. Перед покупкой уточни полную массу.';
 const basis=e.id==='ram-1500-57'?'Заводская наклейка Limited Night Edition 2026, VIN …413179. В '+usd(e.usd)+' входят опции и доставка до дилера. Цвет машины из сметы — Forged Blue Metallic.':
  e.type==='invoice'?'Укажи цену машины с опциями и полную массу (GVWR) по документам.':
  e.type==='used'?'Архивная цена по акции на 15.12.2026 со сбором продавца, '+usd(e.usd)+'. Дата выпуска и актуальная цена требуют проверки.':
  e.type==='msrp'&&['chevy-silverado','gmc-sierra'].includes(e.key)?'В объявлении для этого VIN указаны MSRP '+usd(e.usd)+' и GVWR '+fmt(e.lb)+' lb. Нужна сверка с заводской наклейкой.':
  e.type==='proxy'?'У HEMI 5,7 без eTorque нужно проверить исполнение по VIN. Введи цену и полную массу по документам.':
  types[e.type]+' · '+usd(e.usd)+'.'+(e.example?' '+e.example+' Стартовая цена и масса взяты из разных таблиц. Сочетание опций по VIN не проверено.':'');
 return basis;
}
function transferNote(){
 if(legacyLink&&requested.id===version.id)return 'Старая ссылка. Перепроверь цену, массу и возраст. Доля контейнера не заменяет стоимость перевозки.';
 if(origin==='home'&&(!persistent||params.get('draft')==='off'))return 'Параметры с главной не перенесены. Проверь цену, курс и остальные поля.';
 if(article&&persistent)return 'Ссылка сохраняет выбор машины и опций. Твои суммы останутся в этой вкладке браузера.';
 return persistent?'В этой вкладке для каждой версии сохраняется отдельная смета.':'Черновик доступен только до закрытия этой страницы.';
}
function isBloodshot(){
 return version.id==='srt-trx-62'&&origin==='trx'&&params.get('price')==='bloodshot'&&Number(state.values.usd)===version.usd+9995;
}
function summary(){
 const e=version,price=Number(state.values.usd);
 if(e.document)return price===e.usd?'':'В смете указана своя цена покупки.';
 if(e.type==='catalog'&&price===e.usd)return 'Выбран пример из каталога Ram за '+usd(e.usd)+' с доставкой до дилера в США.';
 const sample=!e.removed&&benchmark.quotes[e.id]?.find(q=>q.usd===price);
 const bloodshot=isBloodshot();
 if(bloodshot)return 'В цену включены '+usd(e.usd)+' за TRX SRT с доставкой по США и '+usd(9995)+' за пакет Bloodshot Night Edition.';
 return sample?'Пример из США на '+sample.date.split('-').reverse().join('.')+'. К '+usd(sample.msrp)+' добавлены '+usd(sample.markup)+' наценки и '+usd(sample.fees)+' сборов'+(sample.savings?', вычтена скидка '+usd(-sample.savings):'')+'.':price===e.usd?(e.type==='msrp'?'Рекомендованная цена с опциями.':'Стартовая цена без дополнительных опций.'):'Своя цена покупки.';
}
function details(){
 const z=calculated;
 if(!z)return '';
 const e=version,v=state.values;
 const p=Object.fromEntries(['cc','eur','kg','fx','bank','utilYear'].map(k=>[k,Number(v[k])]));
  const d=z.pct===null?'1 € за см³':fmt(z.pct,z.pct%1?1:0)+'%';
  const massNote=e.lb?'В источнике '+fmt(e.lb)+' lb, около '+fmt(Math.round(e.lb*0.45359237))+' кг.':'Полная масса введена вручную.';
  const cg=p.kg<=2500?'до 2,5 т':p.kg>3500?'свыше 3,5 до 5 т':'свыше 2,5 до 3,5 т';
 return '<details><summary>Проверить формулы и допущения</summary>'+
   '<p>Для примера принят код '+z.code+'. '+massNote+' В расчёте '+fmt(p.kg,3)+' кг, '+cg+'. '+(p.kg<=3500?'Для 8704 требуются дополнительные признаки грузового автомобиля. ':'')+(e.hybrid?'Для гибрида принято, что мощность ДВС превышает максимальную 30-минутную мощность электромотора. ':'')+'</p>'+
   '<p>Пошлина — '+(z.pct===null?p.cc+' см³ × 1 € × '+fmt(p.eur,4):fmt(z.value,2)+' × '+d)+' = '+fmt(z.duty,2)+' ₽. НДС — ('+fmt(z.value,2)+' + '+fmt(z.duty,2)+') × 22% = '+fmt(z.vat,2)+' ₽. Акциз в примере равен 0 ₽. Сбор за таможенные операции берём по шкале. Утильсбор — 150 000 × '+fmt(z.factor,2)+' = '+rub(z.util)+'.</p>'+
   '<p>Покупку и перевозку переводим в рубли по '+fmt(p.bank,4)+' ₽/$. Для платежей используем '+fmt(p.fx,4)+' ₽/$. Начальный курс ЦБ взят на ' +calculationDate+'.</p></details>'+
   (p.utilYear===2027?'<p>Изменён только коэффициент утильсбора. Результат не является прогнозом на 2027 год.</p>':'');
}
function classification(){
 if(!calculated)return '';
  const notes={mass:'Полная масса превышает 3 500 кг.',length:'Внутренняя длина платформы превышает половину колёсной базы.',load:'Разница масс превышает 136 кг на каждое пассажирское место.',unknown:'Для проверки нужны обе пары значений или выполнение одного из условий.'};
 return notes[calculated.test]+' Код подтверждает таможня.';
}
const links=lawLinks.map(([name,url])=>`<a href="${url.replaceAll('&','&amp;')}" rel="noopener" target="_blank">${name} ↗</a>`).join('');
return {
 list:models,links,select,reset,write,snapshot,returnToShort,vehicleAddress,
 get current(){return version},
 get isArticle(){return article!==null},
 get unknown(){return unknownVersion},
 get unknownText(){return params.get('engine')==='custom'?'В старой ссылке нет данных о двигателе. Выбери модель и двигатель, затем введи параметры из документов.':'Версия в ссылке не найдена. Выбери модель и двигатель.'},
 get details(){return details()},
 get source(){return priceSource()},
 get storageNote(){return transferNote()},
 get summary(){return summary()},
 get classification(){return classification()},
 get bloodshot(){return isBloodshot()},
 get back(){return back()}
};
})();
