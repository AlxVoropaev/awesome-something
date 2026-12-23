'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=n=>String(n).padStart(2,'0');
const fmt=d=>Math.floor(Math.round(d)/60)+':'+pad(Math.round(d)%60);
const plural=(n,f)=>n+' '+f[n%100>10&&n%100<15?2:n%10===1?0:n%10>=2&&n%10<=4?1:2];
const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[\s_.,:·/–—-]+/g,' ').trim();
const films=new Map(),groups=[],v=$('video'),dlg=$('player'),input=$('query');
let filter='',playlist=[],selected='',current='',lastHash='';
function card(c,b,g){
 films.set(c.id,{c,b,g});
 return '<button class="film" data-id="'+esc(c.id)+'" aria-label="Смотреть видео. '+esc(c.title)+'"><span class="frame"><img alt="" class="'+(c.ratio<1.17||c.ratio>1.82?'contain':'')+'" src="'+c.pic+'" loading="lazy" decoding="async" fetchpriority="low"><span class="play"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M3 2q0-1.6 1.5-.8L14 7q1.5 1 0 2L4.5 14.8Q3 15.6 3 14Z"/></svg></span><span class="dur">'+(c.speed!==1?'<em>×'+String(c.speed).replace('.',',')+'</em>':'')+fmt(c.d)+'</span></span><span class="filmname">'+esc(c.title)+'</span><span class="meta">'+esc(c.tag)+(c.result?'<span class="result'+(c.result==='Не зачтено'?' fail':'')+'">'+esc(c.result)+'</span>':'')+'</span></button>';
}
function rubric(g){
 return '<details class="rubric"><summary>Критерии оценки</summary>'+g.scores.map((t,i)=>'<div class="pts"><b>'+['1','0,5','0'][i]+'</b>'+esc(t)+'</div>').join('')+'</details>';
}
function group(g,b,j){
 const id='r-'+b.id+j;
 groups.push({g,b,id,key:norm([b.name,b.scope,({green:'грин сбер sber green challenge гуманоид',robobenchmart:'даркстор darkstore robo bench mart денис шепелев maniskill isaac',geniesim:'agibot robocoliseum'})[b.id]||'',g.name,g.track,g.what,...(g.scores||[]),g.env,g.style,(b.id==="humanoid"||g.track.includes("G1"))?"гуманоид humanoid G1":"",...g.tasks,...g.pair.flatMap(c=>[c.title,c.tag,c.note,c.result])].join(' '))});
 const list=g.scores?'<a rel="noopener noreferrer" target="_blank" href="'+esc(g.pair[0].url)+'">Задание ↗</a>':g.tasks.length?'<button data-toggle="list-'+id+'" aria-controls="list-'+id+'" aria-expanded="false">'+plural(g.tasks.length,['задание','задания','заданий'])+' <span>＋</span></button>':'';
 return '<article id="'+id+'" class="row"><div class="rowinfo"><div class="track"><span class="badge '+(g.env==='Робот'?'phys':'sim')+'">'+g.env+'</span>'+esc(g.track)+'</div><h3>'+esc(g.name)+'</h3><p>'+esc(g.what)+'</p><div class="provenance">'+esc(g.style)+list+'</div>'+(g.scores?rubric(g):list?'<ul class="catalog" id="list-'+id+'" hidden>'+g.tasks.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+'</div><div class="pair">'+g.pair.map(c=>card(c,b,g)).join('')+'</div></article>';
}
function verification(b){
 const [lab,detail,tip,url]=b.check;
 return '<div class="admission"><div class="adminTitle"><b>'+(b.id==='open-benchmark'?'Как отбирают задачи':'Как принимают результат')+'</b><span class="badge '+(['Сервер','Площадка','Проверка модели','Через RoboColiseum'].includes(lab)?'phys':'review')+'">'+esc(lab)+'</span></div><p>'+esc(b.admit[0])+' <a href="'+esc(b.admit[1])+'" target="_blank" rel="noopener noreferrer">'+(b.id==='open-benchmark'?'Правила отбора':['simple','robobenchmart'].includes(b.id)?'Протокол':'Подача')+' ↗</a></p><div class="verdict"><div>'+esc(['dojo','challenge','humanoid','behavior','arena'].includes(b.id)?tip:detail)+' <a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Источник ↗</a></div></div></div>';
}
function section(b,i){
 return '<section id="'+b.id+'"><div class="sectop"><span class="number">'+pad(i+1)+'</span><h2>'+esc(b.name)+'</h2><span class="scope">'+esc(b.scope)+'</span></div><p class="intro">'+esc(b.desc)+'</p>'+(b.countHTML||'')+verification(b)+'<div class="sources">'+(b.id==='robocurve'?'<a href="#open-benchmark" id="viewPreview">Open Benchmark Preview ↓</a>':'')+b.src.map(([t,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(t)+' ↗</a>').join('')+'<button data-toggle="method-'+b.id+'" aria-expanded="false" aria-controls="method-'+b.id+'">Как оценивать <span>＋</span></button></div><p class="method" id="method-'+b.id+'" hidden>'+esc(b.method)+'</p>'+(b.id==='open-benchmark'?'<p class="preview-hint"><b>Как смотреть пары.</b> Слева задачу выполняет человек, справа оператор управляет роботом. Под видео указано время выполнения. Robocurve ускорила правые ролики в 10 раз. В плеере выберите «Реальный темп», чтобы посмотреть движение без ускорения.</p>':'')+b.rows.map((g,j)=>group(g,b,j)).join('')+'</section>';
}
function apply(move){
 const words=norm(input.value).split(' ').filter(Boolean).map(w=>({'уравнение':'равенств','соник':'sonic','робододжо':'robodojo','робочеллендж':'robochallenge','прыжки':'прыж','кабели':'кабел','провод':'кабел','ходьба':'ходьб','гуманоиды':'гуманоид','гуманоида':'гуманоид'}[w]||w));
 const counts={};playlist=[];let total=0;
 for(const {g,b,id,key} of groups){
  let show=(!filter||g.env===filter)&&words.every(w=>key.includes(w));
  $(id).hidden=!show;
  if(show){counts[b.id]=(counts[b.id]||0)+1;total++;playlist.push(...g.pair.map(c=>c.id))}
 }
 for(const b of data){
  let n=counts[b.id]||0;
  $(b.id).hidden=$('a-'+b.id).hidden=!n;
  $('a-'+b.id).querySelector('small').textContent=pad(n);
 }
 $('mobile').innerHTML='<option value="">Бенчмарки</option>'+data.filter(b=>counts[b.id]).map(b=>'<option value="'+b.id+'">'+(b.id==='open-benchmark'?'Open Preview':esc(b.name))+' ('+counts[b.id]+')</option>').join('');
 $('found').textContent=plural(total,['группа','группы','групп'])+' · '+playlist.length+' видео';
 $('results').hidden=!filter&&!words.length;
 $('empty').hidden=total>0;
 $('top10').hidden=$('verification').hidden=!!filter||words.length>0;
 $('browse').disabled=total===0;
 $('ilist').innerHTML=data.filter(b=>counts[b.id]).map(b=>'<article><h3>'+esc(b.name)+'</h3>'+groups.filter(x=>x.b===b&&!$(x.id).hidden).map(x=>'<button data-go="'+x.id+'"><span>'+pad(b.rows.indexOf(x.g)+1)+'</span>'+esc(x.g.name)+'<small>'+esc(x.g.track)+'</small></button>').join('')+'</article>').join('');
 document.querySelectorAll('[data-env]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.env===filter)));
 if(move){
  window.scrollTo(0,0);
  if(location.hash)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
 }
 current='';highlight();
}
function highlight(){
 const active=data.filter(b=>!$(b.id).hidden);
 if(!active.length)return;
 let matched=active[0].id;
 for(const b of active)if($(b.id).getBoundingClientRect().top<document.querySelector('.controls').offsetHeight+90)matched=b.id;
 if(window.innerHeight+scrollY>=document.documentElement.scrollHeight-4&&scrollY>0)matched=active.at(-1).id;
 if(matched===current)return;
 current=matched;
 for(const b of data){
  const a=$('a-'+b.id);
  a.classList.toggle('current',current===b.id);
  if(current===b.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
 }
 const link=$('a-'+current),nav=$('nav');
 if(nav.clientHeight){
  const delta=link.getBoundingClientRect().top-nav.getBoundingClientRect().top;
  if(delta<0||delta+link.offsetHeight>nav.clientHeight)nav.scrollTop+=delta-nav.clientHeight/2+link.offsetHeight/2;
 }
 $('mobile').value=current;
}
function stop(){
 v.pause();v.removeAttribute('src');v.load();
}
function play(id){
 const {c,b,g}=films.get(id);selected=id;
 stop();
 $('trail').textContent=b.name+'  /  '+g.track;
 $('ptitle').textContent=c.title;
 $('note').textContent=[c.note,c.result,c.tag].filter(Boolean).join(' · ');
 $('origin').href=c.url;
 $('pos').textContent=(playlist.indexOf(id)+1)+' / '+playlist.length;
 const rates=[...new Set([.5,1,2,c.speed/2,c.speed,Math.min(c.speed*1.5,15)])].filter(r=>r>=c.speed/16).sort((a,b)=>a-b);
 $('speed').innerHTML=rates.map(r=>'<option value="'+r+'" '+(r===c.speed?'selected':'')+'>'+(r===1?(b.id==='open-benchmark'?'Реальный темп':'Исходный темп'):r.toString().replace('.',',')+'×'+(r===c.speed?' · обзор':''))+'</option>').join('');
 v.poster=c.pic;v.src=c.video;v.loop=$('loop').checked;v.defaultPlaybackRate=1;v.playbackRate=1;
 if(!dlg.open)dlg.showModal();
 v.play().catch(e=>{if(selected===id&&e.name!=='AbortError'&&e.name!=='NotAllowedError')$('note').textContent='Не удалось загрузить видео. Проверьте подключение или откройте источник.'});
}
function change(offset){
 const i=playlist.indexOf(selected);
 play(playlist[(i+offset+playlist.length)%playlist.length]);
}
function boot(){
 $('sections').innerHTML=data.map(section).join('');
 $('nav').innerHTML=data.map((b,i)=>'<a id="a-'+b.id+'" href="#'+b.id+'"><span>'+pad(i+1)+'</span>'+esc(b.name)+'<small></small></a>').join('');
 apply(false);
 input.addEventListener('input',()=>apply(true));
 $('reset').onclick=()=>{filter='';input.value='';apply(true)};
 $('mobile').onchange=e=>{if(e.target.value)$(e.target.value).scrollIntoView()};
 document.addEventListener('click',e=>{
  if(e.target.id==='viewPreview'&&$('open-benchmark').hidden){filter='';input.value='';apply(false)}
  const btn=e.target.closest('button');
  if(!btn)return;
  const d=btn.dataset;
  if(d.id)play(d.id);
  if(btn.id==='browse'){$('index').showModal();$('index').scrollTop=0}
  if(d.go){$('index').close();$(d.go).scrollIntoView();$(d.go).querySelector('.film').focus({preventScroll:true})}
  if(d.env!==undefined){filter=d.env;apply(true)}
  if(d.toggle){
   const el=$(d.toggle);el.hidden=!el.hidden;
   btn.setAttribute('aria-expanded',String(!el.hidden));
   btn.querySelector('span').textContent=el.hidden?'＋':'−';
  }
  if(d.about!==undefined)$('about').showModal();
  if(btn.classList.contains('close'))btn.closest('dialog').close();
 });
 for(const modal of [dlg,$('about'),$('index')])modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const rect=modal.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close();
 });
 dlg.addEventListener('close',()=>{if(!dlg.open)stop()});
 $('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1);
 $('loop').onchange=()=>{v.loop=$('loop').checked};
 $('speed').onchange=()=>{v.playbackRate=Number($('speed').value)/films.get(selected).c.speed};
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||$('index').open||$('about').open)return;
  if(dlg.open){
   if(e.target.tagName==='SELECT'||e.target===v||e.target.tagName==='INPUT')return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}
   if(e.code==='Space'){e.preventDefault();if(v.paused)v.play();else v.pause()}
  }else if(e.key==='/'&&document.activeElement!==input){e.preventDefault();input.focus();input.select()}
 });
 let queued=false;
 window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;highlight()})}},{passive:true});
 window.addEventListener('resize',highlight);
 function revealTarget(){
  const target=$(location.hash.slice(1));if(!target)return;
  if(target.tagName==='DETAILS'||target.tagName==='SECTION'||target.classList.contains('row')){
   if(target.hidden){filter='';input.value='';apply(false)}
   if(target.tagName==='DETAILS')target.open=true;
   requestAnimationFrame(()=>target.scrollIntoView())
  }
 }
 window.addEventListener('hashchange',revealTarget);
 document.addEventListener('click',e=>{
  let link=e.target.closest('a[href="#top10"]');
  if(link){if($('top10').hidden){filter='';input.value='';apply(false)}$('top10').open=true}
 });
 revealTarget();
 document.documentElement.dataset.ready='true';
}

boot();
