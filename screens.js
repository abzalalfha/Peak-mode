/* PEAK MODE v14: visual headers for every screen (rings, bars, charts built from your own data) and page titles. */
(()=>{
const E=s=>document.querySelector(s),ALL=s=>[...document.querySelectorAll(s)],fmt=n=>Math.round(n).toLocaleString('en-IN'),DAYS='MTWTFSS';
const ensure=(id,parent,cls='card vh')=>{let el=E('#'+id);if(!el&&parent){el=document.createElement('section');el.id=id;el.className=cls;parent.prepend(el)}return el};
const lastDays=n=>[...Array(n)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(n-1-i));return d});
const dow=d=>DAYS[(d.getDay()+6)%7];
const observe=(sel,fn,opt={childList:true,subtree:true,characterData:true})=>{const el=E(sel);if(!el)return;let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(fn,30)}).observe(el,opt)};
/* ---- page titles in the header ---- */
const PAGE={today:null,gym:['Train','Strength + athleticism'],library:['Library','Exercises and demos'],run:['Run','Run · walk · cycle'],food:['Eat','Fuel your training'],progress:['Progress','Your numbers over time'],physique:['Physique','Photos and comparison'],coach:['Coach','Recovery and weekly report']};
function titles(){const a=E('nav .active'),p=a&&a.dataset.page,g=E('#greet'),sm=E('#greetSmall');if(!g||!sm)return;
 if(!p||p==='today'||!PAGE[p]){const h=new Date().getHours();sm.textContent=h<12?'GOOD MORNING':h<18?'GOOD AFTERNOON':'GOOD EVENING';g.textContent='Hi'+(db.name?', '+db.name:'');return}
 sm.textContent=PAGE[p][1].toUpperCase();g.textContent=PAGE[p][0]}
/* ---- Train: training volume ---- */
function trainHead(){const el=ensure('trainHead',E('#gym'));if(!el)return;const vol=d=>db.lifts.filter(l=>l.date===ymd(d)).reduce((s,l)=>s+(+l.weight||0)*(+l.reps||0)*(+l.sets||0),0),days=lastDays(7),vals=days.map(vol),tot=vals.reduce((a,b)=>a+b,0),prev=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return vol(d)}).reduce((a,b)=>a+b,0),dl=prev>0?Math.round((tot-prev)/prev*100):null;
 el.innerHTML=`<div class="dh-top"><div><small>TRAINING VOLUME · 7 DAYS</small><h3>${tot?fmt(tot)+' kg':'No lifts yet'}</h3></div>${dl===null?'':`<span class="pill${dl<0?' neg':''}">${dl>=0?'+':''}${dl}% vs last week</span>`}</div>${tot?PMviz.bars(vals,{labels:days.map(dow),hi:6,h:112}):'<p class="hint">Finish a guided session and your lifts appear here as a weekly chart.</p>'}<p class="hint">Weight × reps × sets from your strength log.</p>`}
/* ---- Run: this week ---- */
async function runHead(){const host=E('#run');if(!host)return;const el=ensure('runHead',host);let all=[];try{all=(await PM.allP()).filter(p=>p.type==='run')}catch{}
 const days=lastDays(7),km=days.map(d=>all.filter(r=>r.date===ymd(d)).reduce((s,r)=>s+r.dist,0)/1000),wk=all.filter(r=>days.some(d=>ymd(d)===r.date)),tot=km.reduce((a,b)=>a+b,0),secs=wk.reduce((s,r)=>s+r.time,0),runs=wk.filter(r=>r.kind==='run'),rk=runs.reduce((s,r)=>s+r.dist,0)/1000,rs=runs.reduce((s,r)=>s+r.time,0),pace=rk>.2?rs/rk:0,long=Math.max(0,...wk.map(r=>r.dist))/1000;
 const hm=s=>s>=3600?Math.floor(s/3600)+'h '+String(Math.round(s%3600/60)).padStart(2,'0')+'m':Math.round(s/60)+' min',pc=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
 el.innerHTML=`<div class="dh-top"><div><small>THIS WEEK</small><h3>${tot.toFixed(1)} km</h3></div><span class="pill">${wk.length} ${wk.length===1?'activity':'activities'}</span></div>${PMviz.bars(km,{labels:days.map(dow),hi:6,h:112})}<div class="mini3"><div><small>Longest</small><b>${long.toFixed(1)}<i> km</i></b></div><div><small>Time</small><b>${secs?hm(secs):'–'}</b></div><div><small>Avg run pace</small><b>${pace?pc(pace):'–'}<i> /km</i></b></div></div>`}
/* ---- Eat: nutrition today ---- */
function eatHead(){const host=E('#food');if(!host)return;const el=ensure('eatHead',host),T=db.targets,[k,p]=PM.totals(),t=today(),sc=window.PMday?PMday(new Date()):{eaten:0,meals:0},left=Math.max(0,T.kcal-k),over=k>T.kcal;
 el.innerHTML=`<div class="dh-top"><div><small>NUTRITION TODAY</small><h3>${over?fmt(k-T.kcal)+' kcal over':fmt(left)+' kcal left'}</h3></div><span class="pill">${sc.eaten}/${sc.meals} meals</span></div><div class="dh-body">${PMviz.box(PMviz.rings([{p:T.kcal?k/T.kcal:0,color:'var(--green)'},{p:T.protein?p/T.protein:0,color:'var(--r2)'}],{size:128,stroke:12,gap:6,label:'Calories and protein'}),`<b>${T.kcal?Math.round(k/T.kcal*100):0}<i>%</i></b><small>of plan</small>`,'dh-ring sm')}<ul class="dh-leg"><li><i class="d" style="background:var(--green)"></i><span>Calories</span><b>${fmt(k)}<em> / ${fmt(T.kcal)}</em></b></li><li><i class="d" style="background:var(--r2)"></i><span>Protein</span><b>${fmt(p)}<em> / ${fmt(T.protein)} g</em></b></li></ul></div>`}
/* ---- Progress: weight trend, consistency, water and checklist rings ---- */
function progHead(){const host=E('#progress');if(!host||!window.PMday)return;const el=ensure('progHead',host),days=lastDays(7),vals=days.map(d=>Math.round(PMday(d).p*100)),avg=Math.round(vals.reduce((a,b)=>a+b,0)/7);
 el.innerHTML=`<div class="dh-top"><div><small>DAILY COMPLETION · 7 DAYS</small><h3>${avg}% average</h3></div><span class="pill">Streak ${E('#streak')?E('#streak').textContent:0}</span></div>${PMviz.bars(vals,{labels:days.map(dow),hi:6,h:112,max:100})}<p class="hint">Each day counts workout 30%, meals 30%, water 20% and check-in 20%.</p>`}
function weightChart(){const box=E('#wChart');if(!box)return;const m=db.measurements.filter(x=>+x.weight>0).slice(-24);if(m.length<2){box.innerHTML=`<p class="hint">${m.length?'Add one more check-in to see your trend.':'Log your weight to see a trend chart.'}</p>`;return}
 const v=m.map(x=>+x.weight),d=(v[v.length-1]-v[0]).toFixed(1),lab=m.map((x,i)=>i===0||i===m.length-1?String(x.date).slice(5).split('-').reverse().join('-'):'');
 box.innerHTML=`<div class="wsum"><div><small>NOW</small><b>${v[v.length-1].toFixed(1)}<i> kg</i></b></div><div><small>CHANGE</small><b class="${d<=0?'dn':'up'}">${d>0?'+':''}${d}<i> kg</i></b></div><div><small>CHECK-INS</small><b>${m.length}</b></div></div>${PMviz.area(v,{labels:lab,h:150})}`}
function smallRings(){const w=E('#waterPct'),c=w&&w.closest('.card');if(c){c.classList.add('hyd');let r=c.querySelector('.cring');if(!r){r=document.createElement('div');r.className='cring';c.prepend(r)}const v=db.water[today()]||0;r.innerHTML=PMviz.box(PMviz.ring(v/3000,{size:64,stroke:7,color:'var(--r3)'}),`<b>${Math.min(100,Math.round(v/30))}<i>%</i></b>`,'cr')}
 const ch=E('#checks'),cc=ch&&ch.closest('.card');if(cc){cc.classList.add('hyd');let r=cc.querySelector('.cring');if(!r){r=document.createElement('div');r.className='cring';cc.prepend(r)}const n=(db.checks[today()]||[]).length;r.innerHTML=PMviz.box(PMviz.ring(n/5,{size:64,stroke:7,color:'var(--green)'}),`<b>${n}<i>/5</i></b>`,'cr')}}
/* ---- Coach: readiness gauge ---- */
function coachHead(){const host=E('#coach');if(!host)return;const el=ensure('coachHead',host),r=window.PMready&&PMready((db.checkins||{})[today()]);
 el.hidden=!r;if(!r)return;el.innerHTML=`<div class="rec"><div class="rec-g">${PMviz.box(PMviz.gauge(r.score/100,{size:132,stroke:12,color:r.score>=70?'var(--green)':r.score>=45?'var(--r2)':'var(--warn)',label:'Readiness'}),`<b>${r.score}</b><small>readiness</small>`,'rg')}</div><div><small>TODAY'S ADVICE</small><h3>${esc(r.advice.t)}</h3></div></div>`}
function all(){titles();trainHead();runHead();eatHead();progHead();weightChart();smallRings();coachHead()}
PMR.on('today',all);PMR.on('history',()=>{weightChart();progHead()});
new MutationObserver(titles).observe(E('nav'),{subtree:true,attributes:true,attributeFilter:['class']});
document.addEventListener('pm-runs',runHead);observe('#waterPct',smallRings);observe('#checks',()=>{smallRings();progHead()},{childList:true});observe('#coachBody',coachHead,{childList:true});
all();
})();
