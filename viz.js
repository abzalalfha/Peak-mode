/* PEAK MODE v14: chart helpers. Rings, gauges, bars and area charts drawn as small inline SVG (works offline, follows the theme colours). */
const PMviz=(()=>{
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:0));let uid=0;
const col=c=>c||'var(--green)';
/* concentric rings: items=[{p:0..1,color}] */
function rings(items,{size=180,stroke=14,gap=6,label=''}={}){const c=size/2;let o=`<svg class="vz" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(label)}">`;
 items.forEach((it,i)=>{const r=c-stroke/2-i*(stroke+gap);if(r<=stroke/2)return;const L=TAU*r,p=cl(it.p);o+=`<circle cx="${c}" cy="${c}" r="${r.toFixed(1)}" fill="none" stroke="var(--track)" stroke-width="${stroke}"/>`;
  if(p>.002)o+=`<circle class="vzr" cx="${c}" cy="${c}" r="${r.toFixed(1)}" fill="none" stroke="${col(it.color)}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${(L*(1-p)).toFixed(1)}" style="--L:${L.toFixed(1)}" transform="rotate(-90 ${c} ${c})"/>`});
 return o+'</svg>'}
const ring=(p,o={})=>rings([{p,color:o.color}],{size:o.size||48,stroke:o.stroke||6,label:o.label||''});
/* ring with content in the middle */
const box=(svg,inner,cls='')=>`<div class="vzbox ${cls}">${svg}<div class="vzc">${inner}</div></div>`;
/* 240-degree gauge, like a speedometer */
function gauge(p,{size=200,stroke=14,color,label=''}={}){const c=size/2,r=c-stroke/2-2,a0=150*Math.PI/180,a1=390*Math.PI/180,pt=a=>[c+r*Math.cos(a),c+r*Math.sin(a)],[x0,y0]=pt(a0),[x1,y1]=pt(a1),d=`M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 1 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`,h=size*0.78;
 return `<svg class="vz" viewBox="0 0 ${size} ${h}" width="${size}" height="${h}" role="img" aria-label="${esc(label)}"><path d="${d}" fill="none" stroke="var(--track)" stroke-width="${stroke}" stroke-linecap="round"/>${cl(p)>.002?`<path class="vzg" d="${d}" fill="none" stroke="${col(color)}" stroke-width="${stroke}" stroke-linecap="round" pathLength="100" stroke-dasharray="${(cl(p)*100).toFixed(1)} 100"/>`:''}</svg>`}
/* rounded bars. values:[number], labels:[string], hi:index to highlight */
function bars(values,{labels=[],h=120,hi=-1,max,unit='',color}={}){const n=values.length,W=n*40,m=max||Math.max(1,...values),bh=h-22;let o=`<svg class="vz bars" viewBox="0 0 ${W} ${h}" width="100%" role="img" aria-label="Bar chart">`;
 values.forEach((v,i)=>{const bw=22,x=i*40+9,t=Math.max(v>0?5:0,bh*v/m);o+=`<rect x="${x}" y="2" width="${bw}" height="${bh}" rx="11" fill="var(--track)"/>`+(t?`<rect class="vzb" x="${x}" y="${(2+bh-t).toFixed(1)}" width="${bw}" height="${t.toFixed(1)}" rx="11" fill="${i===hi||hi<0?col(color):'color-mix(in srgb,'+col(color)+' 45%,transparent)'}"/>`:'');
  if(labels[i]!==undefined)o+=`<text x="${x+bw/2}" y="${h-4}" text-anchor="middle" class="vzt${i===hi?' on':''}">${esc(labels[i])}</text>`});return o+'</svg>'}
/* smooth area chart for a series (nulls skipped) */
function area(values,{h=140,w=320,color,labels=[],dots=true}={}){const pts=values.map((v,i)=>v==null?null:[i,v]).filter(Boolean);if(pts.length<2)return `<div class="vz-empty">Add at least two entries to see a chart.</div>`;
 const id='va'+(++uid),mn=Math.min(...pts.map(p=>p[1])),mx=Math.max(...pts.map(p=>p[1])),pad=(mx-mn)*.2||1,lo=mn-pad,hi=mx+pad,n=values.length-1||1,X=i=>8+i*(w-16)/n,Y=v=>10+(h-34)*(1-(v-lo)/(hi-lo)),P=pts.map(p=>[X(p[0]),Y(p[1])]);
 let d=`M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],cx=(a[0]+b[0])/2;d+=`C${cx.toFixed(1)} ${a[1].toFixed(1)} ${cx.toFixed(1)} ${b[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`}
 const last=P[P.length-1],base=h-22;return `<svg class="vz area" viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Trend chart"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col(color)}" stop-opacity=".35"/><stop offset="1" stop-color="${col(color)}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${last[0].toFixed(1)} ${base}L${P[0][0].toFixed(1)} ${base}Z" fill="url(#${id})"/><path class="vzl" d="${d}" fill="none" stroke="${col(color)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/>${dots?`<circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="5" fill="${col(color)}"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="10" fill="${col(color)}" opacity=".18"/>`:''}${labels.length?labels.map((l,i)=>l?`<text x="${X(i).toFixed(1)}" y="${h-4}" text-anchor="${i===0?'start':i===labels.length-1?'end':'middle'}" class="vzt">${esc(l)}</text>`:'').join(''):''}</svg>`}
/* tiny route preview for the activity list (no map tiles needed) */
function route(pts,{size=56}={}){if(!pts||pts.length<2)return '';const la=pts.map(p=>p[0]),lo=pts.map(p=>p[1]),k=Math.cos((la[0]+la[la.length-1])/2*Math.PI/180),a=Math.min(...la),A=Math.max(...la),b=Math.min(...lo),B=Math.max(...lo),w=(B-b)*k||1e-6,h=(A-a)||1e-6,s=(size-14)/Math.max(w,h),ox=(size-w*s)/2,oy=(size-h*s)/2,st=Math.ceil(pts.length/60);
 const P=pts.filter((_,i)=>i%st===0||i===pts.length-1).map(p=>`${(ox+(p[1]-b)*k*s).toFixed(1)},${(oy+(A-p[0])*s).toFixed(1)}`).join(' ');
 return `<svg class="vz rt" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><polyline points="${P}" fill="none" stroke="var(--green)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
/* tiny peak mark used as a faint watermark on cards */
const mark=()=>window.PMLOGO?PMLOGO.svg(120,{markOnly:true}).replace('class="plogo"','class="plogo wm" aria-hidden="true"'):'';
return{rings,ring,box,gauge,bars,area,route,mark,cl}})();
