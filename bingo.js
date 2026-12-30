'use strict';
const items = [
  'Показывал(-а) «сикс-севен»',
  'Клиент просил скидку на скидку',
  'Пил(-а) кофе на Облепихе',
  'Искал(-а) свои фотографии из 2016-го',
  'Закрывал(-а) план на 150%',
  'Не смог(-ла) расшифровать собственную заметку в АМО',
  'Ты не бойся ночи, ведь я рядом',
  'Поднимался(-ась) пешком в офис',
  'Получил(-а) «давайте после праздников» ещё в ноябре',
  'Вспомнил(-а), кто такой Андрей Гайдулян',
  'Ждал(-а) корпоративов как своего ДР',
  'Мысленно оценивал(-а) диалог в магазине по пяти этапам продаж',
  'Гордился(-ась) собой',
  'Побеждал(-а) в Lerna Battle',
  'Династиииииия',
  'Попадал(-а) в лидеры месяца МОПs',
  'Говорил(-а) с выключенным микрофоном',
  'Отправлял(-а) другу лендинг вместо мема',
  'Смотрел(-а) нейросериал и переживал(-а) за героев',
  'Бежал(-а) на курилку в 16:58',
  'Потратил(-а) всю ЗП за неделю',
  'Начинал(-а) звонок с другом словами: «Здравствуйте! Это компания Lerna, проект…»',
  'Шёл(-ла) домой, зашёл(-ла) в Качку — домой так и не вернулся(-ась)',
  'Участвовал(-а) в горячем споре с коллегами',
  'Встретил(-а) нового друга на работе',
];
const size = 5;
const offsets = Array.from({length:size}, (_,i)=>i);
const lines = [
  ...offsets.map(r=>offsets.map(c=>r*size+c)),
  ...offsets.map(c=>offsets.map(r=>r*size+c)),
  offsets.map(i=>i*(size+1)),
  offsets.map(i=>(i+1)*(size-1))
];
const storageKey = 'mops-bingo-2026-v1';
function restore(){
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(Array.isArray(saved)) return new Set(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<items.length));
  }catch{}
  return new Set();
}
const marked=restore();
const board=document.querySelector('#board');
const count=document.querySelector('#count');
const percent=document.querySelector('#percent');
const progress=document.querySelector('#progress');
const feedback=document.querySelector('#feedback');
const download=document.querySelector('#download');
const reset=document.querySelector('#reset');
const pugClusters=[...document.querySelectorAll('.pug-cluster')];
const completed=()=>lines.filter(line=>line.every(i=>marked.has(i)));
const percentage=()=>Math.round(marked.size/items.length*100);
const lineCount=n=>n+' '+(n===1?'линия':n<5?'линии':'линий');
const cells=items.map((label,i)=>{
  const b=document.createElement('button');
  b.type='button';
  b.className=i===12?'cell center':'cell';
  const t=document.createElement('span');
  t.textContent=label;
  const x=document.createElement('span');
  x.className='stamp';
  x.textContent='×';
  x.setAttribute('aria-hidden','true');
  b.append(t,x);
  b.addEventListener('click',()=>{
    marked.has(i)?marked.delete(i):marked.add(i);
    update();
  });
  board.append(b);
  return b;
});
function update(persist=true){
  if(persist)try{localStorage.setItem(storageKey,JSON.stringify([...marked]));}catch{}
  const hits=completed();
  const winners=new Set(hits.flat());
  cells.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(marked.has(i)));
    b.classList.toggle('winning',winners.has(i));
  });
  count.textContent=marked.size+' из '+items.length;
  percent.textContent=percentage()+'%';
  progress.value=marked.size;
  reset.disabled=marked.size===0;
  const message=marked.size===items.length?'Полное бинго! Вот это год 🏆':
     hits.length?'Бинго! Собрано: '+lineCount(hits.length)+' ✨':
     marked.size?'Первая линия ещё впереди.':'Тапни по клетке, чтобы поставить крестик.';
  if(feedback.textContent!==message)feedback.textContent=message;
}
reset.addEventListener('click',()=>{
  if(marked.size && window.confirm('Сбросить все крестики на карточке?')){
    marked.clear();
    update();
    cells[0].focus();
  }
});
update(false);

function rounded(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
}
function wrap(ctx,text,width){
  const result=[];
  let line='';
  for(const word of text.split(' ')){
    const next=line?line+' '+word:word;
    if(ctx.measureText(next).width<=width){line=next;continue;}
    if(line)result.push(line);
    line='';
    if(ctx.measureText(word).width<=width){line=word;continue;}
    for(const letter of word){
      if(ctx.measureText(line+letter).width>width){result.push(line);line='';}
      line+=letter;
    }
  }
  if(line)result.push(line);
  return result;
}
function paint(){
  const canvas=document.createElement('canvas');
  canvas.width=1250;
  canvas.height=1430;
  const c=canvas.getContext('2d');
  if(!c)throw new Error('Canvas unavailable');
  const bg=c.createLinearGradient(0,0,1250,1430);
  bg.addColorStop(0,'#2f144e');bg.addColorStop(.52,'#572578');bg.addColorStop(1,'#1c0c31');
  c.fillStyle=bg;c.fillRect(0,0,1250,1430);
  rounded(c,22,22,1206,1386,42);c.strokeStyle='#e7b66f';c.lineWidth=3;c.stroke();
  for(let i=0;i<18;i++){
    const x=65+i*66,y=i%2?44:34;
    c.beginPath();c.moveTo(x,23);c.lineTo(x,y+5);c.lineWidth=1;c.strokeStyle='#b78461';c.stroke();
    c.beginPath();c.ellipse(x,y+12,5,8,0,0,2*Math.PI);
    c.fillStyle=i%3===0?'#f9828c':i%2?'#f7b0ee':'#ffe6a4';c.shadowColor=c.fillStyle;c.shadowBlur=15;c.fill();c.shadowBlur=0;
  }
  for(let i=0;i<65;i++){
    const x=36+(i*137)%1178,y=i<27?68+(i*43)%182:272+(i*71)%1149;
    c.beginPath();c.arc(x,y,i%4===0?2.2:1,0,2*Math.PI);c.fillStyle=i%4===0?'#ffe5ae88':'#fff0dd55';c.fill();
  }
  for(const [x,y,r] of [[958,78,11],[940,224,14],[1196,245,11],[64,1400,12],[1185,1400,12],[205,1399,8],[1045,1399,8]]){
    c.beginPath();
    for(let i=0;i<3;i++){const a=i*Math.PI/3,dx=Math.cos(a)*r,dy=Math.sin(a)*r;c.moveTo(x-dx,y-dy);c.lineTo(x+dx,y+dy);}
    c.strokeStyle='#ffe0a2';c.lineWidth=2;c.stroke();
  }
  pugClusters.forEach((img,i)=>{
    if(!img.complete||!img.naturalWidth)return;
    const scale=Math.min(300/img.naturalWidth,206/img.naturalHeight);
    const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
    c.drawImage(img,(i===0?182:1068)-w/2,257-h,w,h);
  });
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#fff1d6';c.font='900 57px system-ui, sans-serif';c.fillText('НОВОГОДНЕЕ',625,104,550);
  c.fillStyle='#ffda8a';c.fillText('БИНГО МОПS',625,167,550);
  c.font='800 27px system-ui, sans-serif';
  const hits=completed();
  c.fillText(marked.size+' из 25  ·  '+percentage()+'%'+(hits.length?'  ·  '+lineCount(hits.length):''),625,227,520);
  const winners=new Set(hits.flat());
  for(let i=0;i<items.length;i++){
    const x=50+(i%5)*232,y=275+Math.floor(i/5)*218,w=222,h=208,has=marked.has(i),won=winners.has(i);
    rounded(c,x,y,w,h,18);
    c.fillStyle=won?'#784a91':has?'#60328a':i===12?'#ffe1a0':'#fff0d4';c.fill();
    c.strokeStyle=has?'#ffd282':'#e5b97a';c.lineWidth=won?6:2;c.stroke();
    if(has){
      c.beginPath();c.moveTo(x+w-30,y+14);c.lineTo(x+w-13,y+31);
      c.moveTo(x+w-13,y+14);c.lineTo(x+w-30,y+31);
      c.strokeStyle='#ffda8a';c.lineWidth=4;c.lineCap='round';c.stroke();
    }
    let f=26;let wrapped;
    do{c.font='750 '+f+'px system-ui, sans-serif';wrapped=wrap(c,items[i],w-26);if(wrapped.length*f*1.17<=h-41||f<=19)break;f--;}while(true);
    c.textAlign='center';c.fillStyle=has?'#fff5df':'#331a44';
    const cy=y+h/2+(has?6:0);
    wrapped.forEach((line,j)=>c.fillText(line,x+w/2,cy+(j-(wrapped.length-1)/2)*f*1.17));
  }
  return canvas;
}
download.addEventListener('click',()=>{
  try{
    const link=document.createElement('a');
    link.download='mops-bingo-2026.png';
    link.href=paint().toDataURL('image/png');
    document.body.append(link);link.click();link.remove();
  }catch{
    feedback.textContent='Не удалось сохранить PNG. Попробуй открыть бинго в другом браузере.';
  }
});
