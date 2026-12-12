import {CH,STEPS,DAY,AG,AGS,TABLE,AGSRC,RISK,START,SRC} from './data.js';
import {startScene} from './scene.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const nb=a=>a.map(t=>`<span class="nb">${t}</span>`).join('');
const link=k=>`<a href="${SRC[k][1]}">${SRC[k][0]}</a>`;
/* 六格進度：前 n 步由 AI 做 */
const steps=n=>`<ol class="job">${STEPS.map((s,i)=>`<li class="${i<n?'on':''}"><span class="who">${i<n?'AI 做':'你做'}</span><span>${s}</span></li>`).join('')}</ol>`;

/* ---------- 六章，每章兩個畫面：房間全景、靠近看機票任務 ---------- */
$('#chapters').innerHTML=CH.map((c,i)=>`<section class="step" data-lv="${i+1}" data-shot="wide" id="ch${i+1}">
 <p class="yr num">${c.y}</p><h2>${nb(c.h)}</h2><p class="lead">${c.lead}</p><p class="room">${c.room}</p>
 <ul class="ev">${c.ev.map(e=>`<li><span class="num">${e[0]}</span><a href="${SRC[e[2]][1]}">${e[1]}</a></li>`).join('')}</ul></section>
 <section class="step" data-lv="${i+1}" data-shot="c${i+1}"><h3>改機票，它做到第 ${i+1} 步</h3>${steps(i+1)}
 <dl class="can"><div><dt>它能做</dt><dd>${c.can}</dd></div><div><dt>還是你來</dt><dd>${c.cant}</dd></div></dl>
 <p class="go">想自己試：${c.days.map(d=>`<a href="${DAY(d[0])}">第 ${d[0]} 天　${d[1]}</a>`).join('')}</p></section>`).join('');

/* ---------- 比較：自己切換年份 ---------- */
let pick=0;const bar=$('#years');bar.innerHTML=CH.map((c,i)=>`<button data-i="${i}"><b class="num">${c.y}</b>${c.tab}</button>`).join('');
const showPick=()=>{$$('#years button').forEach((b,i)=>b.setAttribute('aria-pressed',i==pick));const c=CH[pick];$('#pick').innerHTML=steps(pick+1)+`<p class="say">${c.can}</p><p class="small">還是你來：${c.cant}</p>`};
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(b){pick=+b.dataset.i;showPick();track()}});showPick();

/* ---------- 下半部 ---------- */
$('#agents').innerHTML=`<thead><tr><th scope="col"><span class="vh">項目</span></th>${AG.map((a,i)=>`<th scope="col">${a}<small>${AGS[i]}</small></th>`).join('')}</tr></thead><tbody>${TABLE.map(r=>`<tr><th scope="row">${r[0]}</th>${r[1].map((c,i)=>`<td data-n="${AG[i]}">${c}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">資料出處</th>${AGSRC.map((l,i)=>`<td data-n="${AG[i]}">${l.map(link).join('<br>')}</td>`).join('')}</tr></tbody>`;
$('#risk').innerHTML=RISK.map(r=>`<li><h3>${r[0]}</h3><p>${r[1]}</p></li>`).join('');
$('#start').innerHTML=START.map(s=>`<li><a href="${DAY(s[1])}"><span class="if">${s[0]}</span><b>第 <span class="num">${s[1]}</span> 天　${s[2]}</b><span>${s[3]}</span></a></li>`).join('');
$('#src').innerHTML=Object.keys(SRC).map(k=>`<li>${link(k)}</li>`).join('');

/* ---------- 捲動決定房間狀態 ---------- */
const S={lv:6,shot:'hero',talk:CH[5].screen,year:CH[5].y,key:''};
const secs=$$('.step'),set=(lv,shot)=>{S.lv=lv;S.shot=shot;S.talk=CH[lv-1].screen;S.year=CH[lv-1].y+'　'+CH[lv-1].tab;S.key=lv+'';$('#badge').innerHTML=`<b class="num">${CH[lv-1].y}</b>${CH[lv-1].tab}`;$$('#nav a').forEach((a,i)=>a.classList.toggle('on',i==lv-1))};
function track(){const line=innerHeight*(innerWidth<=900?.7:.5),s=secs.find(e=>{const r=e.getBoundingClientRect();return r.top<=line&&r.bottom>line});if(!s)return;const cmp=s.id=='compare';set(cmp?pick+1:+s.dataset.lv,s.dataset.shot);$('#stage').dataset.at=s.id=='top'?'top':''}
$('#nav').innerHTML=CH.map((c,i)=>`<a href="#ch${i+1}" aria-label="${c.y} ${c.tab}"><span>${c.tab}</span></a>`).join('');
addEventListener('scroll',track,{passive:true});addEventListener('resize',track);track();

/* ---------- 啟動 3D ---------- */
(async()=>{try{await Promise.race([Promise.all([500,700].map(w=>document.fonts.load(`${w} 40px "Noto Sans TC"`,CH.map(c=>c.y+c.tab+c.screen.map(q=>q[1]).join('')).join('')+'登機證月日0123456789:TPEKIX'))),new Promise(r=>setTimeout(r,3000))])}catch(e){}
 try{startScene({canvas:$('#gl'),stage:$('#stage'),S,still});document.body.classList.add('ready');window.__S=S}catch(e){console.error(e);document.body.classList.add('nogl')}})();
