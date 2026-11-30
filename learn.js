/* PEAK MODE v13.4: Learn. Daily knowledge and quiz on Today, exercise knowledge during rest, and a muscle guide. */
(()=>{
const D=PMDATA,E=s=>document.querySelector(s),MU=D.MUSCLES;
const RULES=D.RULES.map(r=>({label:r[0],re:r[1],p:r[2],s:r[3],kind:r[4],form:r[5],mistake:r[6],why:r[7]}));
const REGION={upper:'Upper body',core:'Core and spine',lower:'Lower body'};
const gcd=(a,b)=>b?gcd(b,a%b):a,stride=n=>{let s=37;while(gcd(s,n)!==1)s++;return s};
const QS=stride(D.QUIZ.length),TS=stride(D.TIPS.length);
const L=()=>{const l=db.learn||(db.learn={});if(!l.a||typeof l.a!=='object')l.a={};['streak','best'].forEach(k=>{if(!Number.isFinite(l[k]))l[k]=0});if(typeof l.last!=='string')l.last='';if(typeof l.seen!=='string')l.seen='';if(!Number.isFinite(l.seed))l.seed=Math.floor(Math.random()*997);return l};
const epoch=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);return Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3])/864e5)};
const qIndex=day=>(day*QS+L().seed)%D.QUIZ.length,tipIndex=(day,k)=>(day*TS+L().seed+k)%D.TIPS.length;
let restK=0;
/* ---- daily quiz ---- */
function quizFor(t){const i=qIndex(epoch(t)),q=D.QUIZ[i],pos=(i*5+3)%4,o=q.slice(2,5);o.splice(pos,0,q[1]);return{i,q:q[0],opts:o,pos,why:q[5],cat:q[6]}}
function answer(k){const t=today(),l=L();if(l.a[t])return;const z=quizFor(t),ok=k===z.pos;l.a[t]={q:z.i,c:ok?1:0,x:k};
 const gap=l.last?epoch(t)-epoch(l.last):0;
 l.streak=!l.last?1:gap<=1?l.streak+1:Math.max(1,Math.ceil(l.streak/2)); /* a missed day halves the streak instead of erasing it */
 l.best=Math.max(l.best,l.streak);l.last=t;l.seen=t;save();renderToday()}
const stats=()=>{const l=L(),a=Object.values(l.a),n=a.length,c=a.filter(x=>x.c).length;return{n,c,pct:n?Math.round(100*c/n):0,streak:l.streak,best:l.best}};
const SV={bulb:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',book:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/></svg>',x:'<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'};
/* ---- the daily pop-up: question -> result -> knowledge. It opens by itself once a day when the app opens on Today. ---- */
const AUTO=(!navigator.webdriver&&REAL)||/[?&]popup=1/.test(location.search); /* automatic pop-up is off in automated test browsers unless asked for */
const wants=()=>{const s=db.settings||{};return{q:s.quiz!==false,k:s.knowledge!==false}};
function due(){const w=wants(),l=L(),t=today();if(!w.q&&!w.k)return false;if(l.seen===t)return false;return w.q?!l.a[t]:true}
let dp=null; /* {seq:[steps],i:0,sel:-1} */
const seqNow=()=>{const w=wants();return[...(w.q?['q','r']:[]),...(w.k?['k']:[])]};
function pop(){let s=E('#dpop');if(!s){document.body.insertAdjacentHTML('beforeend','<div id="dpop" hidden><div class="dp-bk"></div><div class="dp-card" role="dialog" aria-modal="true" aria-label="Daily question" tabindex="-1"><div id="dpbody"></div></div></div>');s=E('#dpop');
  s.addEventListener('click',e=>{const b=e.target.closest('[data-dp]');if(!b)return;const a=b.dataset.dp;
   if(a==='opt'){dp.sel=+b.dataset.k;dpDraw();return}
   if(a==='submit'){if(dp.sel<0)return;answer(dp.sel);dp.i=dp.seq.indexOf('r');dpDraw();return}
   if(a==='next'){dp.i++;dpDraw();return}
   if(a==='guide'){closeDaily();openGuide();return}
   if(a==='close'||a==='done')closeDaily()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dp&&!E('#dpop').hidden)closeDaily()})}return s}
function dpDraw(){const t=today(),l=L(),a=l.a[t],z=quizFor(t),st=stats(),step=dp.seq[dp.i],last=dp.i===dp.seq.length-1,tp=D.TIPS[tipIndex(epoch(t),0)];
 const dots=`<div class="dp-steps" aria-hidden="true">${dp.seq.map((_,i)=>`<i class="${i<=dp.i?'on':''}"></i>`).join('')}</div>`;
 const top=`<div class="dp-top"><span class="dp-ico">${step==='k'?SV.book:SV.bulb}</span>${dots}<button class="dp-x" data-dp="close" aria-label="Skip for today">${SV.x}</button></div>`;
 let h='';
 if(step==='q'){h=`${top}<small class="eyebrow">DAILY QUESTION · ${esc(z.cat).toUpperCase()}</small><h3>${esc(z.q)}</h3><div class="dp-opts">${z.opts.map((o,k)=>`<button class="${k===dp.sel?'sel':''}" data-dp="opt" data-k="${k}"><i>${'ABCD'[k]}</i><span>${esc(o)}</span></button>`).join('')}</div><button class="primary dp-go" data-dp="submit" ${dp.sel<0?'disabled':''}>Submit answer</button>`}
 else if(step==='r'){h=`${top}<div class="dp-res ${a&&a.c?'good':'bad'}"><span class="dp-mark">${a&&a.c?'<svg viewBox="0 0 24 24" class="ic"><path d="m5 12 5 5 9-10"/></svg>':'<svg viewBox="0 0 24 24" class="ic"><path d="M6 6l12 12M18 6 6 18"/></svg>'}</span><div><b>${a&&a.c?'Correct!':'Not quite'}</b><small>Streak ${st.streak} day${st.streak===1?'':'s'}${st.best>st.streak?` · best ${st.best}`:''}</small></div></div><p class="dp-q">${esc(z.q)}</p><div class="dp-opts done">${z.opts.map((o,k)=>`<button disabled class="${k===z.pos?'ok':a&&k===a.x?'bad':''}"><i>${'ABCD'[k]}</i><span>${esc(o)}</span></button>`).join('')}</div><p class="dp-why">${esc(z.why)}</p><p class="hint">Miss a day and your streak is only halved. A new question arrives tomorrow.</p><button class="primary dp-go" data-dp="${last?'done':'next'}">${last?'Done':'Next'}</button>`}
 else{h=`${top}<small class="eyebrow">DID YOU KNOW · ${esc(tp[0]).toUpperCase()}</small><h3>${esc(tp[1])}</h3><p class="dp-know">${esc(tp[2])}</p><button class="link" data-dp="guide">Open the muscle guide</button><button class="primary dp-go" data-dp="done">Done</button>`}
 E('#dpbody').innerHTML=h;const c=E('.dp-card');c.setAttribute('aria-label',step==='k'?'Daily knowledge':'Daily question')}
/* mode 'auto' starts at the question; 'review' (from the header button) starts at the result if already answered */
function openDaily(mode){const seq=seqNow();if(!seq.length)return;const l=L(),t=today();let i=0;if(l.a[t]&&seq[0]==='q')i=1;if(seq.length===1)i=0;
 dp={seq,i,sel:-1,mode};const s=pop();s.hidden=false;document.body.style.overflow='hidden';dpDraw();setTimeout(()=>{const c=E('.dp-card');c&&c.focus({preventScroll:true})},50)}
function closeDaily(){const s=E('#dpop');if(s)s.hidden=true;document.body.style.overflow=E('#ses')&&!E('#ses').hidden?'hidden':'';L().seen=today();save();dp=null;btn();renderToday()}
const open=()=>{const s=E('#dpop');return!!s&&!s.hidden};
function maybeAuto(){if(!AUTO||open()||!due())return;const ob=E('#ob'),ses=E('#ses'),g=E('#dock .on');
 if(db.startDate===today())return; /* a brand-new user gets a calm first day */
 if((ob&&!ob.hidden)||(ses&&!ses.hidden)||(E('#mguide')&&!E('#mguide').hidden))return;if(g&&g.dataset.g!=='today')return;if(document.hidden)return;openDaily('auto')}
/* header button: reopen today's question or knowledge any time; a dot shows when today's pop-up is still waiting */
function btn(){const hacts=document.querySelector('.hacts');if(!hacts)return;let b=E('#learnBtn');if(!b){b=document.createElement('button');b.id='learnBtn';b.type='button';b.setAttribute('aria-label','Daily question and knowledge');b.innerHTML=SV.bulb+'<i class="dot" hidden></i>';b.onclick=()=>openDaily('review');hacts.prepend(b)}
 const w=wants();b.hidden=!w.q&&!w.k;b.querySelector('.dot').hidden=!due()}
PMR.on('today',btn);
setTimeout(maybeAuto,900);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(maybeAuto,500)});
/* ---- exercise knowledge during rest ---- */
let R={name:'',tab:'muscles',sel:''};
const info=name=>{const n=String(name).toLowerCase();return RULES.find(r=>r.re.test(n))||null};
const chip=(id,main,sel)=>`<button class="lm${main?' p':''}${sel===id?' on':''}" data-lm="${id}">${esc(MU[id][0])}</button>`;
function detail(id){const m=MU[id];return m?`<div class="ldet"><b>${esc(m[0])}</b><small>${esc(m[1])}</small><p><i>Where:</i> ${esc(m[2])}</p><p><i>What it does:</i> ${esc(m[3])}</p><p><i>Why it matters:</i> ${esc(m[4])}</p><p class="hint">Tip: ${esc(m[5])}</p></div>`:''}
function restHTML(){const r=info(R.name);
 if(!r){const tp=D.TIPS[tipIndex(epoch(today()),restK)];return `<div class="rl"><small>KNOW THIS · ${esc(tp[0]).toUpperCase()}</small><b>${esc(tp[1])}</b><p>${esc(tp[2])}</p></div>`}
 const st=r.kind==='stretch',w=st?['Muscles stretched','Also involved']:['Main muscles','Helping muscles'],tab=R.tab;
 let body='';
 if(tab==='muscles'){body=r.p.length?`<p class="lh">${w[0]}</p><div class="lchips">${r.p.map(id=>chip(id,1,R.sel)).join('')}</div>${r.s.length?`<p class="lh">${w[1]}</p><div class="lchips">${r.s.map(id=>chip(id,0,R.sel)).join('')}</div>`:''}${detail(R.sel)}`:`<p class="hint">This movement prepares the whole body, so there is no single target muscle.</p>`}
 else if(tab==='benefits'){body=`<p>${esc(r.why)}</p>${r.p.map(id=>`<p><b>${esc(MU[id][0])}:</b> ${esc(MU[id][4])}</p>`).join('')}`}
 else{const lf=limitFlags(R.name);body=`<p><b>Key cue:</b> ${esc(r.form)}</p><p><b>Common mistake:</b> ${esc(r.mistake)}</p>${lf.length?`<p class="warnline">⚠ May load your ${esc(lf.join(', '))}. Lower the load or range, or skip it. Stop for sharp pain.</p>`:''}`}
 return `<div class="rl"><small>${st?'JUST STRETCHED':'JUST TRAINED'}</small><b>${esc(R.name)}</b><div class="ltabs">${[['muscles','Muscles'],['benefits','Benefits'],['form','Form']].map(([k,n])=>`<button data-lt="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>${body}<button class="link" data-l="guide">Open muscle guide</button></div>`}
function mountRest(el,name){if(!el)return;restK++;R={name,tab:'muscles',sel:''};const r=info(name);if(r&&r.p[0])R.sel=r.p[0];el.innerHTML=restHTML()}
E('#ses').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const el=E('#rLearn');
 if(b.dataset.lt&&el){R.tab=b.dataset.lt;el.innerHTML=restHTML()}
 else if(b.dataset.lm&&el){R.sel=R.sel===b.dataset.lm?'':b.dataset.lm;el.innerHTML=restHTML()}
 else if(b.dataset.l==='guide')openGuide()});
/* ---- muscle guide overlay ---- */
function guideHTML(q){q=(q||'').toLowerCase().trim();const s=stats();let out='';
 for(const [reg,name] of Object.entries(REGION)){const ids=Object.keys(MU).filter(id=>MU[id][6]===reg&&(!q||[MU[id][0],MU[id][1],...RULES.filter(r=>r.p.includes(id)||r.s.includes(id)).map(r=>r.label)].some(t=>t.toLowerCase().includes(q))));
  if(!ids.length)continue;out+=`<h3>${name}</h3>`+ids.map(id=>{const m=MU[id],main=RULES.filter(r=>r.p.includes(id)).map(r=>r.label),help=RULES.filter(r=>r.s.includes(id)).map(r=>r.label);
   return `<details class="lmu"><summary><b>${esc(m[0])}</b><small>${esc(m[1])}</small></summary><p><i>Where:</i> ${esc(m[2])}</p><p><i>What it does:</i> ${esc(m[3])}</p><p><i>Why it matters:</i> ${esc(m[4])}</p><p class="hint">Tip: ${esc(m[5])}</p>${main.length?`<p><i>Mainly trained by:</i> ${esc(main.slice(0,7).join(', '))}</p>`:''}${help.length?`<p><i>Also worked by:</i> ${esc(help.slice(0,6).join(', '))}</p>`:''}</details>`}).join('')}
 return {stats:s.n?`Your quiz: ${s.n} answered · ${s.c} correct (${s.pct}%) · streak ${s.streak} · best ${s.best}`:'Answer the daily question on Today to build your streak.',list:out||'<p class="hint">No muscle matches that search.</p>'}}
function openGuide(){let g=E('#mguide');if(!g){document.body.insertAdjacentHTML('beforeend','<div id="mguide" role="dialog" aria-modal="true" aria-label="Muscle guide" hidden><div class="mgin"><div class="mgtop"><button id="mgX" aria-label="Close muscle guide">✕</button><b>Muscle guide</b></div><p class="hint" id="mgStats"></p><input id="mgSearch" type="search" placeholder="Search a muscle or exercise, e.g. chest or squat" aria-label="Search muscles"><div id="mgList"></div><p class="hint">General education only. It is not medical advice.</p></div></div>');g=E('#mguide');
  const draw=()=>{const r=guideHTML(E('#mgSearch').value);E('#mgStats').textContent=r.stats;E('#mgList').innerHTML=r.list};
  E('#mgSearch').oninput=draw;E('#mgX').onclick=()=>{g.hidden=true;if(E('#ses').hidden)document.body.style.overflow=''};g._draw=draw}
 g._draw();g.hidden=false;document.body.style.overflow='hidden'}
/* ---- settings toggles ---- */
E('#tStart').closest('label').insertAdjacentHTML('afterend','<label class="check"><input type="checkbox" id="tKnow"> Daily pop-up: knowledge tip</label><label class="check"><input type="checkbox" id="tQuiz"> Daily pop-up: quiz question</label>');
E('#settings').addEventListener('click',()=>{const s=db.settings||{};E('#tKnow').checked=s.knowledge!==false;E('#tQuiz').checked=s.quiz!==false});
E('#tKnow').onchange=e=>{(db.settings||(db.settings={})).knowledge=e.target.checked;save();renderToday();btn()};
E('#tQuiz').onchange=e=>{(db.settings||(db.settings={})).quiz=e.target.checked;save();renderToday();btn()};
window.PMlearn={openDaily,closeDaily,due,refreshBtn:btn,mountRest,info,answer,stats,quizFor,openGuide};
renderToday();
})();
