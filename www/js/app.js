(function(){
const K='gym_health_tracker_v2',$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const T=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const D={profile:{heightCm:175,targetWeight:69.4,targetBodyFat:18,weeklyWorkoutGoal:4},reminder:{enabled:true,time:'17:30',days:[1,3,5,0]},healthLogs:[
{id:'ml-prev-20260609',date:'2026-06-09',weight:76.3,bmi:24.9,bodyFat:24.6},
{id:'ml-real-20261203',date:'2026-12-03',score:79,weight:78.5,bmi:25.6,bodyFat:24.9,bodyWater:51.1,skeletalMuscle:45.7,bonePct:3.9,boneMass:3,protein:20.1,muscle:71.2,muscleReserve:2,visceralFat:11,subcutaneousFat:17.6,leanBodyMass:59,bodyAge:38,somatotype:'Béo phì',bmr:1784,amr:3390}],workouts:[]};
let S;try{const p=JSON.parse(localStorage.getItem(K));if(p&&p.profile&&Array.isArray(p.healthLogs)&&Array.isArray(p.workouts))S=p}catch(e){}
S=S||D;
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
S.workouts=S.workouts.map(w=>Array.isArray(w.setsList)&&w.setsList.length?w:{id:w.id||'wo-'+Math.random(),date:w.date||T,name:w.name||'Bài tập',setsList:Array.from({length:Math.max(1,num(w.sets))},()=>({weight:num(w.weight),reps:num(w.reps)}))});
const save=()=>{S.updatedAt=Date.now();try{const raw=JSON.stringify(S);localStorage.setItem(K,raw);localStorage.setItem(K+'_auto',raw)}catch(e){}};
const f=n=>(+(+n).toFixed(1)).toString().replace('.',','),fd=d=>d.slice(8)+'/'+d.slice(5,7),fl=d=>fd(d)+'/'+d.slice(0,4);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)};
const M=[
['weight','Cân nặng','kg',v=>v>S.profile.targetWeight+3?['Thừa cân','w']:['Tiêu chuẩn','g']],
['bmi','BMI','',v=>v<18.5?['Thiếu cân','b']:v<25?['Tiêu chuẩn','g']:['Thừa cân','w']],
['score','Điểm số','',v=>v>=85?['Xuất sắc','g']:v>=70?['Khá','b']:['Cần cải thiện','w']],
['bodyFat','Mỡ cơ thể','%',v=>v<11?['Thấp','b']:v<=21?['Tiêu chuẩn','g']:['Cao','w']],
['bodyWater','Nước','%',v=>v<50?['Thấp','b']:['Tiêu chuẩn','g']],
['muscle','Cơ','%',v=>v<72?['Thấp','b']:['Tiêu chuẩn','g']],
['skeletalMuscle','Cơ xương','%'],
['protein','Protein','%',v=>v<16?['Thấp','b']:v<=20?['Tiêu chuẩn','g']:['Cao','w']],
['visceralFat','Mỡ nội tạng','',v=>v<=9?['Tiêu chuẩn','g']:['Cao','w']],
['subcutaneousFat','Mỡ dưới da','kg'],['leanBodyMass','Cơ nạc','kg'],
['muscleReserve','Dự trữ cơ','',v=>v<2.5?['Thấp','b']:['Tiêu chuẩn','g']],
['bonePct','Xương','%'],['boneMass','Muối vô cơ','kg'],
['bodyAge','Tuổi cơ thể','tuổi'],['bmr','BMR','kcal',v=>v>=1650?['Xuất sắc','g']:['Tiêu chuẩn','g']],['amr','AMR','kcal']];
const MK=Object.fromEntries(M.map(m=>[m[0],m]));
const hv=(l,k)=>l&&l[k]!==''&&l[k]!=null&&isFinite(+l[k])?+l[k]:null;
const logs=()=>[...S.healthLogs].sort((a,b)=>a.date.localeCompare(b.date));
const chip=(k,v)=>{const m=MK[k];if(!m||!m[3]||v==null)return'';const[l,c]=m[3](v);return`<span class="p ${c}">${l}</span>`};
const LOWER_BETTER={bmi:1,bodyFat:1,visceralFat:1,subcutaneousFat:1,bodyAge:1};
const dirOf=(k,cur)=>k==='weight'?(S.profile.targetWeight&&cur!=null&&cur<S.profile.targetWeight?1:-1):LOWER_BETTER[k]?-1:1;
const tr=(k,dl,cur)=>!dl?'n':dl*dirOf(k,cur)>0?'g':'r';
const dchip=(k,v,pv,u)=>v==null||pv==null||v===pv?'':`<span class="dl ${tr(k,v-pv,v)}">${v>pv?'▲':'▼'} ${f(Math.abs(v-pv))}${u?' '+u:''}</span>`;
const RATINGS=[
 {v:1,em:'😫',lb:'Quá mệt'},
 {v:2,em:'😓',lb:'Hơi đuối'},
 {v:3,em:'🙂',lb:'Vừa sức'},
 {v:4,em:'💪',lb:'Sung sức'},
 {v:5,em:'🔥',lb:'Quá đã'}
];
const ratingInfo=v=>RATINGS.find(r=>r.v===num(v))||null;
const isTimeEx=n=>/plank|wall[\s-]*sit|ngồi\s*tường|hollow|dead[\s-]*hang|l[\s-]*sit|giữ\s*thế|treo\s*xà|isometric/i.test(n||'');
const isRepOnly=n=>isTimeEx(n)||/nhảy\s*dây|hít\s*đất|kéo\s*xà|đu\s*xà|lên\s*xà|gập\s*bụng|xà\s*kép|burpee|push[\s-]*up|pull[\s-]*up|chin[\s-]*up|sit[\s-]*up|crunch|jumping\s*jack|jump\s*rope/i.test(n||'');
const isJumpRope=n=>/nhảy\s*dây|jump\s*rope/i.test(n||'');
const isCountEx=n=>isRepOnly(n)&&!isTimeEx(n);
const sets=w=>w.setsList||[],vol=w=>Math.round(sets(w).reduce((a,s)=>a+(!s.wu&&num(s.weight)>0?num(s.weight)*num(s.reps):0),0)),
 reps=w=>sets(w).reduce((a,s)=>a+num(s.reps),0),mxw=w=>Math.max(0,...sets(w).map(s=>num(s.weight))),mxr=w=>Math.max(0,...sets(w).map(s=>num(s.reps))),
 e1=w=>+Math.max(0,...sets(w).map(s=>num(s.weight)>0?num(s.weight)*(1+num(s.reps)/30):0)).toFixed(1);
const wdays=()=>{const r=new Date(T),a=new Date(r-6*864e5);return new Set(S.workouts.filter(w=>{const d=new Date(w.date);return d>=a&&d<=r}).map(w=>w.date)).size};
const streak=()=>{const d=[...new Set(S.workouts.map(w=>w.date))].sort().reverse();if(!d.length)return 0;let n=1;for(let i=0;i<d.length-1;i++){if(Math.round((new Date(d[i])-new Date(d[i+1]))/864e5)<=2)n++;else break}return n};
const sum=w=>{let a=0,b=0;return sets(w).map(s=>{const l=s.wu?'KĐ '+(++a):'Set '+(++b);return isTimeEx(w.name)?`${l}: ${s.reps}s`:isRepOnly(w.name)?`${l}: ${s.reps} lần`:(s.wu?'KĐ ':'')+num(s.weight)+'kg × '+s.reps}).join(' · ')};
function chart(p,area,dir,CW,CH){
 if(!p.length)return'<div class="mut">Chưa có dữ liệu để vẽ biểu đồ.</div>';
 dir=dir||1;
 const W=CW||320,H=(CH?CH-14:110),pd=16,vs=p.map(x=>x[1]),mn=Math.min(...vs),mx=Math.max(...vs),r=mx-mn||1,n=p.length;
 const X=i=>n<2?W/2:pd+i*(W-2*pd)/(n-1),pb=pd+12,Y=v=>H-pb-(v-mn)/r*(H-pb-pd-6);
 const G='var(--g)',RD='var(--r)',NE='var(--mut)',cOf=d=>d*dir>0?G:d*dir<0?RD:NE;
 const pts=p.map((x,i)=>X(i)+','+Y(x[1])).join(' '),gid='cg'+(chart.n=(chart.n||0)+1),oc=n>1?cOf(p[n-1][1]-p[0][1]):G;
 let s=`<svg viewBox="0 0 ${W} ${H+14}" class="ch" role="img" aria-label="Biểu đồ xu hướng">`;
 if(area&&n>1)s+=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${oc}" stop-opacity=".3"/><stop offset="1" stop-color="${oc}" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#${gid})" points="${X(0)},${H-pd+4} ${pts} ${X(n-1)},${H-pd+4}"/>`;
 for(let i=1;i<n;i++)s+=`<line x1="${X(i-1)}" y1="${Y(p[i-1][1])}" x2="${X(i)}" y2="${Y(p[i][1])}" stroke="${cOf(p[i][1]-p[i-1][1])}" stroke-width="2.5" stroke-linecap="round"/>`;
 p.forEach((x,i)=>{const last=i==n-1,c=i?cOf(x[1]-p[i-1][1]):(n>1?cOf(p[1][1]-x[1]):G);s+=`<circle cx="${X(i)}" cy="${Y(x[1])}" r="${last?5:3.5}" fill="${last?'var(--card)':c}" stroke="${c}" stroke-width="${last?3:0}"/>`;const nb=[p[i-1],p[i+1]].filter(Boolean),low=nb.length&&nb.every(q=>q[1]>x[1]);if(n<=7||i==0||last)s+=`<text class="t${last?' tl':''}" x="${X(i)}" y="${low?Y(x[1])+17:Y(x[1])-10}" text-anchor="${n>1&&i==0?'start':n>1&&last?'end':'middle'}">${f(x[1])}</text>`});
 return s+`<text class="t" x="0" y="${H+10}">${p[0][0]}</text><text class="t" x="${W}" y="${H+10}" text-anchor="end">${p[n-1][0]}</text></svg>`}
function rHome(){
 const h=logs(),L=h[h.length-1]||{},w=hv(L,'weight'),pl=h.slice(0,-1).reverse().find(x=>hv(x,'weight')!=null),d=w!=null&&pl?w-hv(pl,'weight'):null,g=S.profile,gs=g.weeklyWorkoutGoal||4,sc=hv(L,'score');
 const cl=x=>Math.max(0,Math.min(100,Math.round(x)));
 const prog=(k,cur,tg)=>{if(cur==null||!tg)return null;if(cur<=tg)return 100;const st=Math.max(cur,...h.map(x=>hv(x,k)).filter(x=>x!=null));return st<=tg?100:cl((st-cur)/(st-tg)*100)};
 const ring=sc!=null?(()=>{const R0=26,C=2*Math.PI*R0,v=cl(sc);return`<div class="ring" aria-label="Điểm ${sc}/100"><svg viewBox="0 0 64 64"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9f1c"/><stop offset="1" stop-color="#ff5fa2"/></linearGradient></defs><circle cx="32" cy="32" r="${R0}" class="ring-bg"/><circle cx="32" cy="32" r="${R0}" class="ring-fg" stroke-dasharray="${C*v/100} ${C}"/></svg><div class="ring-v"><b>${f(sc)}</b><span>điểm</span></div></div>`})():'';
 const wp=prog('weight',w,g.targetWeight);
 const bf=hv(L,'bodyFat'),fp=prog('bodyFat',bf,g.targetBodyFat);
 const gline=(lb,rt,pc)=>`<div class="hg-l"><div class="gl"><span>${lb}</span><span>${rt}</span></div><div class="bar"><i style="width:${Math.max(pc,2)}%"></i></div></div>`;
 $('#hh').innerHTML=`<div class="hero-top"><div class="hero-m"><div class="hero-l">Cân nặng${L.date?' · đo '+fd(L.date):''}</div><div class="big">${w!=null?f(w):'—'}<small>kg</small></div>${d!=null?`<span class="p ${tr('weight',d,w)}">${d>0?'▲':'▼'} ${f(Math.abs(d))} kg so với ${fd(pl.date)}</span>`:''}</div>${ring}</div>`
  +((wp!=null||fp!=null)?`<div class="hero-goal">${wp!=null?gline('🎯 Cân <b>'+f(g.targetWeight)+'</b>',w>g.targetWeight?'còn <b>'+f(w-g.targetWeight)+' kg</b>':'Đạt 🎉',wp):''}${fp!=null?gline('🔥 Mỡ <b>'+f(g.targetBodyFat)+'%</b>',bf>g.targetBodyFat?'còn <b>'+f(bf-g.targetBodyFat)+'%</b>':'Đạt 🎉',fp):''}</div>`:'');
 // Tuần này: T2 → CN
 const td=new Date(T+'T00:00:00'),dow=(td.getDay()+6)%7,done=new Set(S.workouts.map(x=>x.date)),iso=x=>new Date(x-x.getTimezoneOffset()*6e4).toISOString().slice(0,10);
 const days=Array.from({length:7},(_,i)=>{const x=new Date(td);x.setDate(td.getDate()-dow+i);return iso(x)});
 const wk=days.filter(x=>done.has(x)).length,stk=streak(),WD=['T2','T3','T4','T5','T6','T7','CN'];
 $('#hw').innerHTML=`<div class="row"><div><b>Tuần này</b> <span class="mut">${wk} / ${gs} buổi</span></div><span class="stk${stk?' on':''}">🔥 ${stk} ngày</span></div><div class="wk-d">${days.map((x,i)=>`<div class="wk-c${done.has(x)?' on':''}${x===T?' tod':''}${x>T?' fut':''}"><span>${WD[i]}</span><i>${done.has(x)?'✓':+x.slice(8)}</i></div>`).join('')}</div>`;
 const ic={bodyFat:'💧',muscle:'💪',bmi:'⚖️',visceralFat:'🫀'};
 const cell=(k,l,u)=>{const v=hv(L,k),pv=h.slice(0,-1).reverse().map(x=>hv(x,k)).find(x=>x!=null);return`<div class="st"><div class="st-h"><span class="st-i">${ic[k]||''}</span><span class="mut">${l}</span></div><div class="st-v"><span class="sv">${v!=null?f(v):'—'}<small>${u}</small></span>${dchip(k,v,pv,u)}</div>${chip(k,v)||'<span class="p n">—</span>'}</div>`};
 $('#hs').innerHTML=cell('bodyFat','Mỡ','%')+cell('muscle','Cơ','%')+cell('bmi','BMI','')+cell('visceralFat','Nội tạng','');
 const k=$('#hm').value,hc=$('#hc'),cw=Math.round(hc.clientWidth)||320,ch=Math.max(90,Math.round(hc.clientHeight)||124);
 hc.innerHTML=chart(h.filter(x=>hv(x,k)!=null).map(x=>[fd(x.date),hv(x,k)]),1,dirOf(k,hv(L,k)),cw,ch);
}
const wi=(w,x)=>`<div class="it"><div class="l"><b>${esc(w.name)}</b><span class="mut">${x===undefined?fd(w.date)+(w.group?' · '+esc(w.group):'')+' · ':''}${esc(sum(w))}</span></div><div style="display:flex;align-items:center;gap:2px"><span class="mut">${vol(w)?vol(w).toLocaleString('vi-VN')+' kg':reps(w)+(isTimeEx(w.name)?'s':isRepOnly(w.name)?' lần':' rep')}</span>${x?`<button class="x" data-a="delwo" data-id="${esc(w.id)}" aria-label="Xoá">×</button>`:''}</div></div>`;
let selBodyId=null;
function bodyGridHtml(L,prevs){
 return M.filter(m=>hv(L,m[0])!=null).map(m=>{
  const k=m[0],v=hv(L,k),pv=[...prevs].reverse().map(x=>hv(x,k)).find(x=>x!=null),dl=dchip(k,v,pv,'');
  return`<div class="mc"><div class="mut">${m[1]}</div><div class="v">${f(v)}<small>${m[2]}</small></div><div>${chip(k,v)}${dl}</div></div>`;
 }).join('');
}
function rBody(){
 const h=logs(),L=(selBodyId&&h.find(x=>x.id===selBodyId))||h[h.length-1];
 if(!L){$('#bt').textContent='Chưa có lần đo';if($('#bt-sub'))$('#bt-sub').textContent='';$('#bm').innerHTML='<div class="mut">Chưa có lần đo.</div>';$('#bh').innerHTML='';return}
 const idx=h.indexOf(L);
 $('#bt').textContent='Lần đo '+fl(L.date);
 if($('#bt-sub'))$('#bt-sub').textContent=hv(L,'weight')!=null?'· '+f(L.weight)+' kg':'';
 $('#bs').innerHTML=L.somatotype?`<span class="p w">${esc(L.somatotype)}</span>`:'';
 $('#bm').innerHTML=bodyGridHtml(L,h.slice(0,idx));
 $('#bh').innerHTML=[...h].reverse().map(l=>{
  const li=h.indexOf(l),soma=l.somatotype?`<span class="p w" style="margin-left:4px">${esc(l.somatotype)}</span>`:'';
  return`<details class="gp"><summary><div class="l" style="min-width:0;flex:1"><b>${fl(l.date)} ${soma}</b><span class="mut">${hv(l,'weight')!=null?f(l.weight)+' kg':''}${hv(l,'bodyFat')!=null?' · mỡ '+f(l.bodyFat)+'%':''}${hv(l,'score')!=null?' · '+l.score+' điểm':''}</span></div><button type="button" class="x" data-a="delml" data-id="${esc(l.id)}" aria-label="Xoá">×</button></summary><div class="mg" style="padding-bottom:8px">${bodyGridHtml(l,h.slice(0,li))}</div></details>`;
 }).join('');
}

function rPr(){
 const names=[...new Set(S.workouts.map(w=>w.name))];
 const groups=[...new Set(S.workouts.map(w=>(w.group||'').trim()).filter(Boolean))];
 const se=$('#pe'),pv=se.value;
 const exShow=names.length?names:(S.exercises||[]);const opts=[...groups.map(g=>({val:'G:'+g,lbl:'📁 Nhóm: '+g})),...exShow.map(n=>({val:'E:'+n,lbl:n}))];
 se.innerHTML=opts.length?opts.map(o=>`<option value="${esc(o.val)}">${esc(o.lbl)}</option>`).join(''):'<option value="">Chưa có bài tập</option>';
 if(opts.some(o=>o.val===pv))se.value=pv;
 const cur=se.value||'';
 if($('#pr-chips')){
  $('#pr-chips').innerHTML=opts.map(o=>`<button type="button" class="pr-chip${cur===o.val?' on':''}" data-a="prpick" data-v="${esc(o.val)}">${esc(o.lbl)}</button>`).join('');
 }
 const isGrp=cur.startsWith('G:'),target=cur.slice(2);
 const m=$('#pm').value;
 const mainSets=w=>{const st=sets(w),m0=st.filter(t=>!t.wu);return m0.length?m0:st};
 let pts=[],histHtml='';
 if(isGrp){
  const bySess=new Map();
  S.workouts.filter(w=>(w.group||'').trim()===target).forEach(w=>{
   const k=(w.gid||w.date+'|'+target);
   if(!bySess.has(k))bySess.set(k,{date:w.date,ex:[]});
   bySess.get(k).ex.push(w);
  });
  const sess=[...bySess.values()].sort((a,b)=>a.date.localeCompare(b.date));
  const gFn={
   w:g=>Math.max(0,...g.ex.map(mxw)),
   e:g=>Math.max(0,...g.ex.map(e1)),
   v:g=>g.ex.reduce((a,w)=>a+vol(w),0),
   r:g=>g.ex.reduce((a,w)=>a+reps(w),0),
   s:g=>g.ex.reduce((a,w)=>a+mainSets(w).length,0)
  }[m];
  pts=sess.map(g=>({date:g.date,val:gFn(g),g}));
  histHtml=sess.slice().reverse().map(g=>{
   const tv=g.ex.reduce((a,w)=>a+vol(w),0),tr=g.ex.reduce((a,w)=>a+reps(w),0),ts=g.ex.reduce((a,w)=>a+mainSets(w).length,0);
   const wu=Math.max(0,...g.ex.map(w=>num(w.warmupSec))),dur=Math.max(0,...g.ex.map(w=>num(w.durationSec)));
   return`<div class="it"><div class="l" style="width:100%"><b>📅 ${fl(g.date)} · ${g.ex.length} bài · ${ts} set${tv?' · '+tv.toLocaleString('vi-VN')+' kg':''}${tr&&!tv?' · '+tr.toLocaleString('vi-VN')+' lần':''}${dur?' · ⏱ '+fmtT(dur):''}</b>${g.ex.map(w=>`<div class="mut" style="margin-top:2px">• <b>${esc(w.name)}</b>: ${esc(sum(w))}</div>`).join('')}</div></div>`;
  }).join('');
 }else if(cur.startsWith('E:')){
  const lg=S.workouts.filter(w=>w.name===target).sort((a,b)=>a.date.localeCompare(b.date));
  const fn={w:mxw,e:e1,v:vol,r:reps,s:w=>mainSets(w).length}[m];
  pts=lg.map(w=>({date:w.date,val:fn(w),w}));
  histHtml=lg.slice().reverse().map(w=>{
   const st=mainSets(w),tv=vol(w),tr=reps(w),mw=mxw(w);
   return`<div class="it"><div class="l" style="width:100%"><b>📅 ${fl(w.date)}${w.group?' · '+esc(w.group):''} <span class="mut">(${st.length} set${mw>0?' · max '+f(mw)+' kg':''}${tv?' · '+tv.toLocaleString('vi-VN')+' kg':''}${!tv&&tr?' · tổng '+tr.toLocaleString('vi-VN')+(isTimeEx(w.name)?'s':' lần'):''})</span></b><div class="mut" style="margin-top:2px">${esc(sum(w))}</div></div></div>`;
  }).join('');
 }
 const vals=pts.map(p=>p.val);
 $('#pd').innerHTML=pts.length>1?(()=>{const d=+(vals[vals.length-1]-vals[0]).toFixed(1),pc=vals[0]?Math.round(d/vals[0]*100):0;return`<b style="color:${d>=0?'var(--g)':'var(--w)'}">${d>=0?'+':''}${f(d)} (${pc}%)</b> qua ${pts.length} buổi (${fd(pts[0].date)} → ${fd(pts[pts.length-1].date)})`})():pts.length===1?`Đã ghi nhận 1 buổi (${fd(pts[0].date)}).`:(S.workouts.length?'Chưa có buổi tập cho mục này.':'Chưa có dữ liệu buổi tập ở bản xem trước này — hãy lưu thử 1 buổi ở tab Tập luyện hoặc Nhập file JSON cũ ở tab Chỉ số.');
 $('#pc').innerHTML=chart(pts.map(p=>[fd(p.date),p.val]));
 if($('#pr-hist'))$('#pr-hist').innerHTML=pts.length?`<div class="mut" style="margin-bottom:4px">📋 Tất cả ${pts.length} buổi đã tập (không giới hạn):</div><div class="pr-hist-list">${histHtml}</div>`:'';
 $('#pr').innerHTML=names.map(n=>{
  const a=S.workouts.filter(w=>w.name===n),mw=Math.max(0,...a.map(mxw)),b=a.find(w=>mxw(w)===mw),be=Math.max(0,...a.map(e1));
  const maxSetInSess=Math.max(0,...a.map(w=>mainSets(w).length));
  const maxSingleRep=Math.max(0,...a.map(mxr));
  const maxSessReps=Math.max(0,...a.map(reps));
  const maxSessVol=Math.max(0,...a.map(vol));
  let sub='',badge='';
  if(mw>0){
   sub=`${a.length} buổi · e1RM ${f(be)} kg · Nhiều nhất ${maxSetInSess} set/buổi · Tổng buổi cao nhất ${maxSessVol.toLocaleString('vi-VN')} kg`;
   badge=`${f(mw)} kg · ${fd(b.date)}`;
  }else if(isTimeEx(n)){
   const bt=a.find(w=>mxr(w)===maxSingleRep);
   sub=`${a.length} buổi · Nhiều nhất ${maxSetInSess} set/buổi · Tổng buổi cao nhất ${maxSessReps}s`;
   badge=`${maxSingleRep}s/lần${bt?' · '+fd(bt.date):''}`;
  }else{
   const br=a.find(w=>mxr(w)===maxSingleRep);
   sub=`${a.length} buổi · Nhiều nhất ${maxSetInSess} set/buổi · Tổng buổi cao nhất ${maxSessReps.toLocaleString('vi-VN')} lần`;
   badge=`${maxSingleRep.toLocaleString('vi-VN')} lần/hiệp${br?' · '+fd(br.date):''}`;
  }
  return`<div class="it pr-item" data-a="prpick" data-v="E:${esc(n)}"><div class="l"><b>${esc(n)}</b><span class="mut">${sub}</span></div><span class="p g" style="flex:none">${badge}</span></div>`;
 }).join('')||'<div class="mut">Chưa có kỷ lục.</div>';
}
const R=()=>{rHome();rBody();rWeighRem();rWo();rS();rPr()};
function setRow(i,w,r){return`<div class="sr"><span class="mut">${i}</span><input class="sw" type="number" inputmode="decimal" placeholder="kg" value="${w}" aria-label="Tạ"><input class="sx" type="number" inputmode="numeric" placeholder="rep" value="${r}" aria-label="Rep"><button class="x" data-a="rmset" aria-label="Bỏ set">×</button></div>`}
function fillSets(list){$('#sets').innerHTML=list.map((s,i)=>setRow(i+1,s.weight||'',s.reps||'')).join('')}
const readSets=()=>$$('#sets .sr').map(r=>({weight:num(r.querySelector('.sw').value),reps:num(r.querySelector('.sx').value)}));
const nm=(a,s)=>{const n=a.length;if(!n)return;a.length=0};
function tab(t){$$('.tab').forEach(e=>e.classList.toggle('on',e.id==='t-'+t));$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));window.scrollTo(0,0)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-t],[data-a]');if(!b)return;
 if(b.dataset.t){tab(b.dataset.t);const op=b.dataset.open&&document.getElementById(b.dataset.open);if(op){op.open=true;setTimeout(()=>op.scrollIntoView({behavior:'smooth',block:'start'}),50)}return}
 const a=b.dataset.a,id=b.dataset.id;
 if(SA(a,b,e))return;
 if(a==='fixexact'){const LN=getLN();if(LN&&LN.changeExactNotificationSetting)LN.changeExactNotificationSetting().catch(()=>{});return}
 if(a==='resttest'){lnSetup().then(LN=>{if(!LN)return toast(getLN()?'Bạn chưa cho phép thông báo':'Chỉ thử được trong app APK');LN.schedule({notifications:[{id:709,channelId:'gym_rest_v3',title:'🔔 HẾT GIỜ NGHỈ! (thử)',body:'Bạn nhận được báo này là đã cài đặt đúng 👍',schedule:{at:new Date(Date.now()+8000),allowWhileIdle:true}}]}).then(()=>toast('Thoát ra màn hình chính ngay — 8 giây nữa sẽ có thông báo')).catch(()=>toast('Không hẹn được thông báo'))});return}
 if(a==='zbell'){const nb=$('#notif-box');nb.hidden=!nb.hidden;if(!nb.hidden){rNotifBadge()}return}
 if(a==='zclear'){S.notifs.forEach(n=>n.read=true);S.lastReadWeigh=T;save();rNotifBadge();$('#notif-box').hidden=true;toast('Đã đọc hết thông báo');return}
 if(a==='wrtest'){beepDone();pushZaloNotif('Nhắc cân đo MovingLife','Lịch hẹn '+VN_WD[S.weighRem.day]+' lúc '+S.weighRem.time+' — Lên cân và chụp ảnh báo cáo nhé!');const LN=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;if(LN){LN.requestPermissions().then(()=>LN.schedule({notifications:[{id:607,channelId:'gym_weigh_channel',title:'GYM · Nhắc cân đo MovingLife',body:'Thử thông báo nhắc cân đo Thứ 6 lúc '+S.weighRem.time,schedule:{at:new Date(Date.now()+1500)}}]}));toast('Thông báo APK kèm huy hiệu sẽ hiện sau 1,5 giây!')}else{try{if('Notification' in window){Notification.requestPermission().then(p=>{if(p==='granted')new Notification('GYM · Nhắc cân đo MovingLife',{body:'Đến giờ lên cân đo chỉ số rồi!'})})}}catch(e){}toast('Đã bật huy hiệu thông báo như Zalo!')}return}
 if(a==='wrics'){downloadWeighIcs();return}
 if(a==='pick')$('#ml-img').click();
 else if(a==='gear'){const s=$('#set');s.hidden=!s.hidden;const st=$('#bk-status');if(st)st.textContent=S.lastBackupAt?'Sao lưu tệp gần nhất: '+new Date(S.lastBackupAt).toLocaleString('vi-VN'):'Tự động lưu cục bộ đang bật';const p=S.profile;$('#gw').value=p.targetWeight||'';$('#gf').value=p.targetBodyFat||'';$('#gs').value=p.weeklyWorkoutGoal||'';$('#gh').value=p.heightCm||''}
 else if(a==='goals'){S.profile={...S.profile,targetWeight:num($('#gw').value),targetBodyFat:num($('#gf').value),weeklyWorkoutGoal:num($('#gs').value)||4,heightCm:num($('#gh').value)};save();R();toast('Đã lưu mục tiêu')}
 else if(a==='bkfile'){
  const data=JSON.stringify(S,null,2),fn='gym_backup_'+T+'.json',blob=new Blob([data],{type:'application/json'});
  const file=typeof File==='function'?new File([blob],fn,{type:'application/json'}):null;
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
   navigator.share({files:[file],title:'GYM Backup '+T,text:'Lưu file backup vào Google Drive'}).then(()=>toast('Đã mở chia sẻ để lưu vào Drive!')).catch(()=>{});
  }else{
   const u=URL.createObjectURL(blob),el=document.createElement('a');el.href=u;el.download=fn;document.body.appendChild(el);el.click();el.remove();URL.revokeObjectURL(u);
   toast('Đã tải '+fn+' — bạn có thể lưu lên Google Drive');
  }
  S.lastBackupAt=Date.now();save();const st=$('#bk-status');if(st)st.textContent='Đã sao lưu lúc '+new Date().toLocaleTimeString('vi-VN');
 }
 else if(a==='rsfile'){$('#rs-file').click()}
 else if(a==='exp'){$('#imp').value=JSON.stringify(S);$('#imp').select();toast('Đã xuất, hãy sao chép')}
 else if(a==='imp'){try{const p=JSON.parse($('#imp').value);if(!(p&&p.profile&&Array.isArray(p.healthLogs)&&Array.isArray(p.workouts)))throw 0;S=p;S.workouts=S.workouts.map(w=>Array.isArray(w.setsList)&&w.setsList.length?w:{id:w.id,date:w.date||T,name:w.name||'Bài tập',setsList:Array.from({length:Math.max(1,num(w.sets))},()=>({weight:num(w.weight),reps:num(w.reps)}))});save();R();toast('Đã nhập dữ liệu')}catch(x){toast('JSON không hợp lệ')}}
 else if(a==='addset'){const l=readSets();l.push(l.length?{...l[l.length-1]}:{});fillSets(l)}
 else if(a==='rmset'){const l=readSets();l.splice($$('#sets .sr').indexOf(b.parentNode),1);fillSets(l.length?l:[{}])}
 else if(a==='chip'){const q=QUICK[+b.dataset.i];$('#wn').value=q[0];fillSets([{weight:q[1],reps:q[2]}])}
 else if(a==='savewo'){const n=$('#wn').value.trim(),l=readSets().filter(s=>s.reps>0);if(!n||!l.length)return toast('Nhập tên bài và ít nhất 1 set có rep');S.workouts.push({id:'wo-'+Date.now(),date:$('#wd').value||T,name:n,setsList:l});save();$('#wn').value='';fillSets([{}]);R();toast('Đã lưu '+n)}
 else if(a==='saveml'){const l={id:'ml-'+Date.now(),date:$('#f-date').value||T};M.forEach(m=>{l[m[0]]=$('#f-'+m[0]).value===''?'':num($('#f-'+m[0]).value)});l.somatotype=$('#f-soma').value.trim();if(l.weight==='')return toast('Cần nhập cân nặng');S.healthLogs.push(l);S.notifs.forEach(n=>n.read=true);S.lastReadWeigh=T;save();R();$$('#bf input').forEach(i=>i.value='');toast('Đã lưu lần đo')}
 else if(a==='viewml'){selBodyId=id;rBody();const bv=$('#bd-view');if(bv){bv.open=true;bv.scrollIntoView({behavior:'smooth',block:'nearest'})}return}
 else if(a==='delwo'||a==='delml'){e.preventDefault();e.stopPropagation();if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Xoá?';setTimeout(()=>{b.dataset.arm='';b.textContent='×'},2500);return}
  if(a==='delwo')S.workouts=S.workouts.filter(w=>w.id!==id);else S.healthLogs=S.healthLogs.filter(l=>l.id!==id);save();R();toast('Đã xoá')}
});
['#hm','#pe','#pm'].forEach(s=>$(s).addEventListener('change',e=>{if(e.target.id==='pe'){const v=e.target.value,pm=$('#pm');if(pm&&v.startsWith('E:')&&isRepOnly(v.slice(2))&&pm.value==='w')pm.value='r';if(pm&&v.startsWith('G:')&&pm.value==='w')pm.value='v';}rHome();rPr()}));
$('#wq').addEventListener('input',rWo);
async function prepOcrImage(file){
 return new Promise(resolve=>{
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{
   const scale=Math.max(2,Math.min(3.5,1100/Math.max(1,img.width)));
   const cv=document.createElement('canvas');
   cv.width=Math.round(img.width*scale);cv.height=Math.round(img.height*scale);
   const ctx=cv.getContext('2d');
   ctx.fillStyle='#ffffff';ctx.fillRect(0,0,cv.width,cv.height);
   ctx.drawImage(img,0,0,cv.width,cv.height);
   const im=ctx.getImageData(0,0,cv.width,cv.height),d=im.data;
   for(let i=0;i<d.length;i+=4){
    const g=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
    const c=Math.max(0,Math.min(255,(g-140)*1.9+140));
    d[i]=d[i+1]=d[i+2]=c;
   }
   ctx.putImageData(im,0,0);
   URL.revokeObjectURL(url);
   cv.toBlob(b=>resolve(b||file),'image/png');
  };
  img.onerror=()=>{URL.revokeObjectURL(url);resolve(file)};
  img.src=url;
 });
}
async function ocrRead(file,us){
 if(!window.Tesseract){us.textContent='Chưa tải được bộ đọc ảnh. Hãy nhập tay bên dưới.';return}
 us.textContent='Đang xử lý ảnh cho nét hơn…';
 const prepped=await prepOcrImage(file);
 const w=await window.Tesseract.createWorker('vie+eng',1,{logger:m=>{if(m.status==='recognizing text')us.textContent='Đang đọc ảnh: '+Math.round((m.progress||0)*100)+'%'}});
 const{data:{text}}=await w.recognize(prepped);await w.terminate();
 const rawLines=text.split(/\r?\n/).map(x=>x.replace(/\u00a0/g,' ').replace(/[|]/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean);
 const windows=rawLines.map((ln,idx)=>ln+(rawLines[idx+1]?' '+rawLines[idx+1]:''));
 const full=rawLines.join(' ');
 const findNum=(linePats,mn,mx,excludePat)=>{
  for(const win of windows){
   if(excludePat&&excludePat.test(win))continue;
   for(const pat of linePats){
    const m=win.match(pat);
    if(m&&m[1]){const v=parseFloat(m[1].replace(',','.'));if(isFinite(v)&&v>=mn&&v<=mx)return v;}
   }
  }
  for(const pat of linePats){
   const m=full.match(pat);
   if(m&&m[1]){const v=parseFloat(m[1].replace(',','.'));if(isFinite(v)&&v>=mn&&v<=mx)return v;}
  }
  return null;
 };
 const res={
  weight:findNum([/(?:cân\s*nặng|weight)\D{0,18}(\d{2,3}(?:[.,]\d{1,2})?)\s*(?:kg)?/i],20,250,/tiêu\s*chuẩn|kiểm\s*soát/i),
  bmi:findNum([/\bbmi\b\D{0,12}(\d{2}(?:[.,]\d{1,2})?)/i],10,60),
  score:findNum([/(?:điểm\s*số|score)\D{0,12}(\d{2,3})/i],1,100),
  bodyFat:findNum([/(?:mỡ\s*cơ\s*thể|body\s*fat)\D{0,18}(\d{1,2}(?:[.,]\d{1,2})?)\s*%?/i],3,65),
  bodyWater:findNum([/(?:nước\s*trong\s*cơ\s*thể|lượng\s*nước|water)\D{0,18}(\d{2}(?:[.,]\d{1,2})?)\s*%?/i],25,85),
  skeletalMuscle:findNum([/(?:cơ\s*xương|skeletal)\D{0,18}(\d{1,2}(?:[.,]\d{1,2})?)\s*%?/i],15,75),
  bonePct:findNum([/(?:^|\s)xương\s*(?:\(%\))?\D{0,12}(\d(?:[.,]\d{1,2})?)\s*%?/i],1,15,/cơ\s*xương/i),
  boneMass:findNum([/(?:muối\s*vô\s*cơ|bone\s*mass)\D{0,18}(\d(?:[.,]\d{1,2})?)\s*(?:kg)?/i],0.5,8),
  protein:findNum([/(?:protein|đạm)\D{0,18}(\d{1,2}(?:[.,]\d{1,2})?)\s*%?/i],5,35),
  muscle:findNum([/(?:^|\s)cơ\s*\(%\)\D{0,15}(\d{2}(?:[.,]\d{1,2})?)\s*%?/i,/(?:tỷ\s*lệ\s*cơ|khối\s*lượng\s*cơ)\D{0,18}(\d{2}(?:[.,]\d{1,2})?)/i],20,90,/cơ\s*xương|cơ\s*nạc|dự\s*trữ|cơ\s*thể/i),
  muscleReserve:findNum([/(?:dự\s*trữ\s*cơ\s*bắp|dự\s*trữ\s*cơ)\D{0,18}(\d(?:[.,]\d{1,2})?)/i],0.1,10),
  visceralFat:findNum([/(?:chỉ\s*số\s*mỡ\s*nội\s*tạng|mỡ\s*nội\s*tạng|visceral)\D{0,18}(\d{1,2}(?:[.,]\d)?)/i],1,35),
  subcutaneousFat:findNum([/(?:mỡ\s*dưới\s*da|subcutaneous)\D{0,18}(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:kg|%)?/i],2,55),
  leanBodyMass:findNum([/(?:khối\s*lượng\s*cơ\s*nạc|cơ\s*nạc|lean)\D{0,18}(\d{2,3}(?:[.,]\d{1,2})?)\s*(?:kg)?/i],15,150),
  bodyAge:findNum([/(?:tuổi\s*cơ\s*thể|body\s*age)\D{0,15}(\d{1,2})(?:[.,]0)?/i],10,95),
  bmr:findNum([/\bbmr\b\D{0,18}(\d{3,4})/i],600,4500),
  amr:findNum([/\bamr\b\D{0,18}(\d{3,4})/i],800,6000)
 };
 let n=0;M.forEach(m=>{const v=res[m[0]];if(v!=null){$('#f-'+m[0]).value=v;n++}});
 const somaM=full.match(/tạng\s*người\s+([A-Za-zÀ-ỹ\s]{2,20}?)(?:\s|>|$|bmr)/i);
 if(somaM&&somaM[1])$('#f-soma').value=somaM[1].trim();
 $('#bd').open=true;
 us.textContent=n?'Đã điền '+n+' chỉ số từ ảnh. Kiểm tra lại rồi bấm “Lưu lần đo”.':'Chưa tách được số tự động từ ảnh. Bạn hãy nhập tay bên dưới.';
}
$('#ml-img').addEventListener('change',async e=>{
 const fs=[...e.target.files].slice(0,4),us=$('#us');e.target.value='';if(!fs.length)return;
 us.textContent='Đang đọc ảnh, vui lòng chờ…';
 try{
  await ocrRead(fs[0],us);
 }catch(x){
  us.textContent='Không đọc được ảnh. Thử lại hoặc nhập tay bên dưới.';
 }
});
let LF=null;
const ses=()=>S.session||(S.session={gid:'g'+Date.now(),name:'',date:T,ex:[]});
function sync(){const s=S.session;if(!s)return;S.workouts=S.workouts.filter(w=>w.gid!==s.gid);s.ex.forEach((x,i)=>{const l=x.sets.filter(t=>t.done&&num(t.reps)>0).map(t=>({weight:num(t.weight),reps:num(t.reps),...(t.sec?{sec:num(t.sec)}:{}),...(t.wu?{wu:true}:{}),...(t.name&&t.name!==x.name?{name:t.name}:{})}));if(l.length)S.workouts.push({id:s.gid+'-'+i,gid:s.gid,group:s.name,date:s.date,name:x.name,pair:!!x.pair,supGoal:x.supGoal||null,warmupSec:getWuSec(),workSec:getWorkSec(),durationSec:getSesSec(),...(s.rating?{rating:s.rating}:{}),setsList:l})});save()}
function getGroupTemplates(){
 const seen=new Map();
 const sorted=[...S.workouts].filter(w=>(w.group||'').trim()).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 for(const w of sorted){
  const k=w.group.trim().toLowerCase();
  if(seen.has(k))continue;
  const gid=w.gid;
  const batch=gid?S.workouts.filter(x=>x.gid===gid):S.workouts.filter(x=>(x.group||'').trim().toLowerCase()===k&&x.date===w.date);
  seen.set(k,{name:w.group.trim(),count:batch.length,date:w.date});
 }
 return[...seen.values()];
}
function loadGroupTemplate(name){
 const k=String(name||'').trim().toLowerCase();if(!k)return[];
 const matches=S.workouts.filter(w=>(w.group||'').trim().toLowerCase()===k);
 if(!matches.length)return[];
 const sorted=[...matches].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const latestGid=sorted[0].gid,latestDate=sorted[0].date;
 const batch=latestGid?matches.filter(w=>w.gid===latestGid):matches.filter(w=>w.date===latestDate);
 return batch.map(w=>{
  const raw=sets(w),main=raw.filter(t=>!t.wu),use=main.length?main:raw,isRO=isRepOnly(w.name),cfg=getCfg(w.name);
  return{name:w.name,pair:!!w.pair,supGoal:w.supGoal?{...w.supGoal}:(cfg?{sets:cfg.sets,reps:cfg.reps,weight:cfg.weight}:{sets:'',reps:'',weight:''}),sets:use.map(t=>({weight:isRO?'':(t.weight||''),reps:t.reps||'',done:false,...(t.name?{name:t.name}:{})}))};
 });
}
function rS(){const winY=window.scrollY,scPos=$$('#ss .sets-scroll').map(el=>el.scrollTop);const s=S.session;
 $('#gl-names').innerHTML=[...new Set(S.workouts.map(w=>w.group).filter(Boolean))].map(n=>`<option value="${esc(n)}">`).join('');
 const isActive=!!(s&&(s.phase==='warmup'||s.phase==='work'));
 $('#ad').hidden=!s||isActive;
 const wlCard=$('#wl')&&$('#wl').closest('.c');if(wlCard)wlCard.hidden=isActive;
 $('#fr').innerHTML=(!s||s.rate||!s.ex.length)?'':(()=>{const a=s.ex.flatMap(x=>x.sets).filter(t=>t.done&&!t.wu&&num(t.reps)>0),v=a.reduce((m,t)=>m+(num(t.weight)>0?num(t.weight)*num(t.reps):0),0);return`<div class="mut" style="margin:4px 0 0">${s.ex.length} bài · ${a.length} set đã xong${v?' · '+Math.round(v).toLocaleString('vi-VN')+' kg':''}</div>`})();
 const tpls=!s?getGroupTemplates():[];
 $('#wo-gp-hdr').innerHTML=!s?(LF?`<div style="background:var(--gb);border-radius:10px;padding:8px 10px;margin-bottom:8px"><div class="row" style="margin:0"><span>Đã lưu <b>${esc(LF.name)}</b>${LF.rating?(()=>{const ri=ratingInfo(LF.rating);return ri?` <span class="p g" style="font-size:11px;margin-left:4px">${ri.em} ${ri.lb}</span>`:''})():''}</span><button class="lnk" data-a="reopen" data-id="${esc(LF.id)}">✎ Chỉnh sửa lại</button></div>${LF.rating?'':`<div class="lf-rate"><span class="mut" style="font-size:11.5px">Cảm nhận:</span>${RATINGS.map(r=>`<button type="button" class="lf-rbtn" data-a="ratelf" data-v="${r.v}">${r.em} ${r.lb}</button>`).join('')}</div>`}</div>`:'')+(tpls.length?`<div style="margin-bottom:10px"><div class="mut" style="margin-bottom:5px">⚡ Chọn nhanh nhóm cũ (tự mở sẵn bài tập):</div><div class="gp-chips">${tpls.map(t=>`<button type="button" class="gp-chip" data-a="qgp" data-g="${esc(t.name)}"><b>${esc(t.name)}</b><span>${t.count} bài</span></button>`).join('')}</div></div>`:'')+`<div class="gp-new"><input id="gn" list="gl-names" placeholder="${tpls.length?'Hoặc tên nhóm mới...':'Tên nhóm bài tập, VD: Ngực – Tay sau'}"><input id="wd" type="date" value="${T}"><button class="btn" data-a="mkgp">Tạo</button></div>`:s.edit?`<div class="g2"><div><label>Tên nhóm</label><input id="gn" list="gl-names" value="${esc(s.name)}"></div><div><label>Ngày</label><input id="wd" type="date" value="${s.date}"></div></div><button class="btn s" data-a="rngp" style="margin-top:8px">Xong</button>`:`<div class="row" style="margin-bottom:4px"><div><div style="font-size:18px;font-weight:700;letter-spacing:-.01em">${esc(s.name||'Nhóm chưa đặt tên')} <span class="mut" style="font-weight:500">· ${fl(s.date)} · ${s.ex.length} bài</span></div></div><div style="display:flex;gap:10px;align-items:center;flex:none"><button type="button" class="lnk" data-a="rngp">Đổi tên</button><button type="button" class="lnk" data-a="backgp" style="color:var(--mut)">← Chọn lại</button></div></div>`
    +(getLN()&&exactOk===false?`<div class="warn-b"><span>⚠️ Báo hết giờ nghỉ có thể bị <b>trễ</b> vì chưa bật quyền “Báo thức &amp; lời nhắc”.</span><button type="button" class="btn" data-a="fixexact">Bật ngay</button></div>`:'')+`<div class="ses-bar" style="gap:6px">${(s.phase==='work'||s.phase==='wu_done')?'':`<div class="phase-box wu"><span class="wu-clk" id="wu-clock">🔥 KĐ ${fmtT(getWuSec())}</span><div>${s.phase==='warmup'?`<button type="button" class="btn s" data-a="sesendwu" style="min-height:32px;padding:4px 10px;font-size:12px;border-color:var(--w);color:var(--w)">⏹ Xong KĐ</button>`:`<button type="button" class="btn s" data-a="seswu" style="min-height:32px;padding:4px 10px;font-size:12px;border-color:var(--w);color:var(--w)">🔥 ${getWuSec()>0?'KĐ tiếp':'Khởi động'}</button>`}</div></div>`}<div class="phase-box main"><div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center"><span class="ses-clk" id="wk-clock">💪 Chính ${fmtT(getWorkSec())}</span><span class="p b" id="ses-clock" style="margin:0;font-size:11px">⏱ Tổng ${fmtT(getSesSec())}</span></div><div style="display:flex;gap:5px;flex-wrap:wrap">${s.phase==='work'?`<button type="button" class="btn s" data-a="sespause" style="min-height:32px;padding:4px 9px;font-size:12px">⏸ Tạm dừng</button><button type="button" class="btn s" data-a="sesend" style="min-height:32px;padding:4px 10px;font-size:12px;border-color:var(--r);color:var(--r)">⏹ Kết thúc</button>`:`<button type="button" class="btn" data-a="sesgo" style="min-height:32px;padding:4px 12px;font-size:12px">▶ ${s.phase==='paused'?'Tiếp tục':'Bắt đầu'}</button>`}</div></div><div class="ses-bar-sub"><span class="mut" style="font-size:11.5px">⏱ Nghỉ giữa set:</span><div class="rt-chips">${[30,60,90,120].map(v=>`<button type="button" class="${RT.sec===v?'on':''}" data-a="rtset" data-v="${v}">${v}s</button>`).join('')}</div></div></div>`;
 const swapBox=(x,i,j)=>{const t=x.sets[j];if(!t.sw)return'';return`<div class="row" style="gap:4px;margin:3px 0 6px"><input data-sw-in="${i}-${j}" placeholder="Gõ tên bài mới..." style="flex:1;min-height:36px;font-size:13px"><button type="button" class="btn" data-a="doswap" data-e="${i}" data-s="${j}" style="min-height:36px;padding:4px 10px;font-size:12.5px;flex:none">Lưu</button><button type="button" class="x" data-a="cswap" data-e="${i}" data-s="${j}">×</button></div>`};
 const rowHtml=(x,i,j,showNm,lbl,locked)=>{const t=x.sets[j],nm=t.name||x.name||'',timeEx=isTimeEx(nm),repOnly=isRepOnly(nm),cntEx=isCountEx(nm),opts=[...new Set([...S.exercises,nm])],numLbl=lbl||(repOnly?'Set '+(j+1):(j+1)),htRun=HT.run&&HT.e===i&&HT.s===j,dis=locked?' disabled':'';let jrCum=0,jrGoal=0;if(cntEx){jrGoal=nm!==x.name?num((getCfg(nm)||{}).reps):num((x.supGoal||{}).reps);for(let k=0;k<=j;k++){const st=x.sets[k];if(st&&isCountEx(st.name||x.name)&&num(st.reps)>0&&(!t.done||st.done))jrCum+=num(st.reps)}}const jrHit=jrGoal>0&&jrCum>=jrGoal;const jrHtml=cntEx?`<div class="jr-sum${t.done||jrHit?' done':''}" data-jr-sum="${i}-${j}"${jrCum>0?'':' hidden'}>${t.done?'✓ Tổng sau set này:':'Tổng đến set này:'} <b>${jrCum.toLocaleString('vi-VN')}${jrGoal>0?' / '+jrGoal.toLocaleString('vi-VN'):''} lần</b>${jrHit?' 🎉 Đạt mốc!':''}</div>`:'';return(showNm?`<div style="margin:2px 0"><select class="ex-sel" data-sw-direct="1" data-e="${i}" data-s="${j}" aria-label="Đổi bài tập"${dis}>${opts.map(n=>`<option value="${esc(n)}"${n===nm?' selected':''}>${esc(n)}</option>`).join('')}<option value="__NEW__">+ Nhập bài mới...</option></select></div>`:'')+swapBox(x,i,j)+`<div class="sr ss${timeEx?' trow':repOnly?' nokg':''}${t.done?' dn':''}"><span class="mut">${numLbl}</span>${repOnly?'':`<input data-e="${i}" data-s="${j}" data-f="weight" type="number" inputmode="decimal" placeholder="kg" value="${t.weight}" aria-label="Tạ"${dis}>`}<input data-e="${i}" data-s="${j}" data-f="reps" type="number" inputmode="numeric" placeholder="${timeEx?'Giây (s)':repOnly?'Số lần':'rep'}" value="${t.reps}" aria-label="${timeEx?'Giây':repOnly?'Số lần':'Rep'}"${dis}>${timeEx?`<button type="button" class="ht-btn${htRun?' run':''}" data-a="${htRun?'htstop':'htgo'}" data-e="${i}" data-s="${j}"${dis}>${htRun?'⏹ Lưu '+fmtT(getHtSec()):'⏱ Bấm'}</button>`:''}<button class="ok" data-a="tick" data-e="${i}" data-s="${j}" aria-label="Lưu set" aria-pressed="${!!t.done}"${dis}>✓</button><button class="x" data-a="rset" data-e="${i}" data-s="${j}" aria-label="Bỏ set"${dis}>×</button></div>`+jrHtml};
 let ssHtml='';
 if(s&&s.rate){
  $('#ad').hidden=true;$('#fr').innerHTML='';
  ssHtml=`<div class="rate-card"><div style="font-size:16px;font-weight:700;margin-bottom:2px">🏁 Hoàn thành “${esc(s.name||'Buổi tập')}”!</div><div class="mut">⏱ Tổng: ${fmtT(getSesSec())} (🔥 Khởi động ${fmtT(getWuSec())} · 💪 Tập chính ${fmtT(getWorkSec())})</div><div style="font-size:14px;font-weight:600;margin-top:10px">Hôm nay bạn cảm nhận buổi tập thế nào?</div><div class="rate-grid">${RATINGS.map(r=>`<button type="button" class="rate-btn" data-a="rateres" data-v="${r.v}"><span class="em">${r.em}</span><span class="lb">${r.lb}</span></button>`).join('')}</div><div style="text-align:right"><button type="button" class="lnk" data-a="rateres" data-v="0" style="color:var(--mut);font-size:12px">Bỏ qua & Lưu luôn →</button></div></div>`;
 }else if(s&&s.ex.length){
  const hideGoals=(s.phase==='warmup'||s.phase==='work');
  const goalRowHtml=(ex,idx)=>{const g=ex.supGoal||(ex.supGoal={sets:'',reps:'',weight:''}),tEx=isTimeEx(ex.name),rOnly=isRepOnly(ex.name);return`<div style="padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.03);border:1px dashed var(--line);margin:5px 0"><div class="row" style="margin:0 0 4px"><span style="font-size:11.5px;font-weight:700;color:var(--ac)">Mục tiêu ${esc(ex.name)}</span><button type="button" class="btn s" data-a="applysg" data-part="all" data-e="${idx}" style="min-height:28px;padding:3px 10px;font-size:11.5px">Áp dụng</button></div>${cmpBadge(ex.name,g,s.date,s.gid)}<div class="sg-row" style="margin:4px 0 0;grid-template-columns:${rOnly?'1fr 1fr':'1fr 1fr 1fr'}"><div><label>Số set</label><input type="number" min="1" inputmode="numeric" placeholder="10" value="${g.sets||''}" data-sg-e="${idx}" data-sg-f="sets"></div><div><label>${tEx?'Giây / set':rOnly?'Tổng số lần':'Rep / set'}</label><input type="number" min="1" inputmode="numeric" placeholder="${tEx?'60':rOnly?'4000':'10'}" value="${g.reps||''}" data-sg-e="${idx}" data-sg-f="reps"></div>${rOnly?'':`<div><label>Tạ (kg)</label><input type="number" step="0.5" inputmode="decimal" placeholder="40" value="${g.weight||''}" data-sg-e="${idx}" data-sg-f="weight"></div>`}</div></div>`};
  if(!hideGoals){
   ssHtml+=`<details class="xs goal-box"${s.goalOpen?' open':''} id="goals-panel"><summary><span>🎯 <b>Mục tiêu buổi tập</b> <span class="mut">(${s.ex.length} bài)</span></span></summary><div style="padding:0 10px 8px">${s.ex.map((ex,idx)=>goalRowHtml(ex,idx)).join('')}</div></details>`;
  }
  let wuSecHtml='';
  for(let i=0;i<s.ex.length;i++){
   const x=s.ex[i];
   const swapGoalHint=(ex,st)=>{const nm=st.name;if(!nm||nm===ex.name)return'';const c=getCfg(nm),pv=getPrevEx(nm,s.date,s.gid);const p1=c&&c.reps?`Mục tiêu ${esc(nm)}: ${c.sets||'?'}×${c.reps}${!isRepOnly(nm)&&c.weight?' · '+c.weight+'kg':''}`:'';const p2=pv?`Hôm trước: ${isTimeEx(nm)?pv.maxR+'s':isRepOnly(nm)?pv.maxR+' lần':pv.maxW+'kg·'+pv.maxR+' rep'}`:'';return(p1||p2)?`<div class="cmp-line" style="margin:1px 0 3px">${[p1,p2].filter(Boolean).join(' · ')}</div>`:''};
   if(x.pair&&i+1<s.ex.length){
    let end=i;while(end+1<s.ex.length&&s.ex[end].pair)end++;
    const grp=[];for(let k=i;k<=end;k++){const ex=s.ex[k];ex.supGoal=ex.supGoal||{sets:'',reps:'',weight:''};grp.push({ex,idx:k,g:ex.supGoal})}
    const tSets=Math.max(0,...grp.map(o=>num(o.g.sets))),mx=Math.max(0,...grp.map(o=>o.ex.sets.length));
    let wuPairs='',mainPairs='',passCnt=0,wuNo=0,mainNo=0,firstActiveSeen=false;
    let firstPend=-1;
    for(let q=0;q<mx;q++){if(grp.some(o=>o.ex.sets[q]&&!o.ex.sets[q].done)){firstPend=q;break;}}
    for(let j=0;j<mx;j++){
     const sts=grp.map(o=>o.ex.sets[j]);
     if(firstPend>=0&&j>firstPend&&sts.every(st=>!st||!st.done))continue;
     const isLocked=!!(RT.run&&RT.headIdx===i&&RT.setIdx!=null&&j>RT.setIdx&&sts.some(st=>st&&!st.done));
     const anyWu=sts.some(st=>st&&st.wu),anyMainDone=sts.some(st=>st&&st.done&&!st.wu),anyDone=sts.some(st=>st&&st.done);
     const bothWu=anyWu&&!anyMainDone;
     const isPendingWu=!bothWu&&!anyDone&&s.phase==='warmup';
     const isWuSet=bothWu||isPendingWu;
     if(isWuSet)wuNo++;else mainNo++;
     const hasGoal=grp.some((o,gi)=>{const st=sts[gi];const tr=st&&st.name&&st.name!==o.ex.name?num((getCfg(st.name)||{}).reps):num(o.g.reps);return tr>0});
     const allOk=grp.every((o,gi)=>{const st=sts[gi];if(!st)return true;const tr=st.name&&st.name!==o.ex.name?num((getCfg(st.name)||{}).reps):num(o.g.reps);return st.done&&!st.wu&&(!tr||num(st.reps)>=tr)});
     let cls='';
     if(bothWu){cls=' wu'}
     else if(hasGoal&&(anyDone||x.supDone)){if(allOk){cls=' pass';passCnt++}else cls=' fail'}
     else if(anyDone&&sts.every(st=>!st||(st.done&&!st.wu))){cls=' pass';passCnt++}
     const setSec=Math.max(0,...sts.map(st=>num(st&&st.sec)));
     const isLive=(!anyDone&&!firstActiveSeen&&!RT.run&&((isWuSet&&s.phase==='warmup')||(!isWuSet&&s.phase==='work')));
     if(!anyDone&&!firstActiveSeen)firstActiveSeen=true;
     const timeBadge=setSec>0?`<span class="p b" style="margin:0;font-size:10px">⏱ ${fmtT(setSec)}</span>`:(isLive?`<span class="p b live-set-clk" style="margin:0;font-size:10px">⏱ ${fmtT(getCurSetSec())}</span>`:'');
     const statusBadge=cls===' wu'?'<span class="p w" style="margin:0;font-size:10px">🔥 KHỞI ĐỘNG</span>':cls===' pass'?'<span class="p g" style="margin:0;font-size:10px">✓ ĐẠT</span>':cls===' fail'?'<span class="p" style="margin:0;font-size:10px;background:var(--rb);color:var(--r)">✗ CHƯA ĐẠT</span>':'';
     const titleTxt=isWuSet?`Khởi động ${wuNo}`:`Set ${mainNo}`;
     const rowLbl=isWuSet?`KĐ${wuNo}`:String(mainNo);
     const lockTag=isLocked?'<span class="p" style="margin:0;font-size:10px;background:var(--bb);color:var(--b)">🔒 Đang nghỉ</span>':'';
     let blk=`<div class="set-blk${cls}${isLocked?' locked':''}"><div class="row" style="margin:0 0 3px"><div class="sup-lbl" style="margin:0">${titleTxt}</div><span style="display:flex;gap:4px;align-items:center">${lockTag}${timeBadge}${statusBadge}</span></div>`;
     grp.forEach((o,gi)=>{const st=sts[gi];if(st)blk+=rowHtml(o.ex,o.idx,j,true,isRepOnly(st.name||o.ex.name)?titleTxt:rowLbl,isLocked)+swapGoalHint(o.ex,st)});
     if(RT.run&&RT.headIdx===i&&RT.setIdx===j)blk+=inlineRtHtml(titleTxt);
     blk+=`</div>`;
     if(isWuSet)wuPairs+=`<div class="mut" style="font-size:11px;margin:2px 0"><b>${grp.map(o=>esc(o.ex.name)).join(' + ')}</b></div>`+blk;else mainPairs+=blk;
    }
    if(wuPairs)wuSecHtml+=wuPairs;
    const pairs=mainPairs||(s.phase==='warmup'?'<div class="mut" style="padding:4px 0">Đang ở chế độ Khởi động — bấm ▶ Bắt đầu để vào set chính.</div>':'<div class="mut" style="padding:4px 0">Chưa có set chính — bấm + Set nhóm bên dưới.</div>');
    const supDone=x.supDone,goalProg=tSets>0?` · ${passCnt}/${tSets} đạt`:'',canAddMore=end+1<s.ex.length;
    ssHtml+=`<details class="xs sup" data-e="${i}"${x.o===false?'':' open'}><summary><span><span class="p g" style="margin-right:5px">${supDone?'✓ Xong Superset':'Superset '+grp.length+' bài'}</span><b>${grp.map(o=>esc(o.ex.name)).join(' + ')}</b> <span class="mut">${goalProg}</span></span><span style="display:flex;align-items:center;gap:4px"><button type="button" class="lnk" data-a="unpair" data-e="${i}" style="font-size:12px">Tách</button><button class="x" data-a="rex" data-e="${i}" aria-label="Bỏ bài">×</button></span></summary><div style="padding:0 10px 8px"><div class="sets-scroll">${pairs}</div><div class="row" style="margin:6px 0 0;gap:8px;flex-wrap:wrap"><button type="button" class="lnk" data-a="asetpair" data-e="${i}">+ Set nhóm</button>${canAddMore?`<button type="button" class="lnk" data-a="pairmore" data-e="${end}">+ Ghép thêm (${s.ex.length-1-end} bài)</button>`:''}<button type="button" class="btn s" data-a="endsup" data-e="${i}" style="min-height:34px;padding:5px 10px;font-size:12px">Kết thúc Superset →</button></div></div></details>`;
    i=end;
   }else{
    const sg=x.supGoal||(x.supGoal={sets:'',reps:'',weight:''}),tSets=num(sg.sets),tReps=num(sg.reps);
    let passCnt=0,wuHtml='',mainHtml='',wuNo=0,mainNo=0,firstActiveSeen=false;
    const firstPend=x.sets.findIndex(t=>!t.done);
    x.sets.forEach((t,j)=>{
     if(firstPend>=0&&j>firstPend&&!t.done)return;
     const isLocked=!!(RT.run&&RT.headIdx===i&&RT.setIdx!=null&&j>RT.setIdx&&!t.done);
     const isWuSet=(t.done&&t.wu)||(!t.done&&s.phase==='warmup');
     if(isWuSet)wuNo++;else mainNo++;
     const nm=t.name||x.name||'';
     const tr=isCountEx(nm)?0:(t.name&&t.name!==x.name?num((getCfg(t.name)||{}).reps):tReps);
     let cls='';
     if(t.done&&t.wu){cls=' wu'}
     else if(tr>0&&t.done){if(num(t.reps)>=tr){cls=' pass';passCnt++}else cls=' fail'}
     else if(t.done){cls=' pass';passCnt++}
     const isLive=(!t.done&&!firstActiveSeen&&!RT.run&&((isWuSet&&s.phase==='warmup')||(!isWuSet&&s.phase==='work')));
     if(!t.done&&!firstActiveSeen)firstActiveSeen=true;
     const timeBadge=num(t.sec)>0?`<span class="p b" style="margin:0;font-size:10px">⏱ ${fmtT(t.sec)}</span>`:(isLive?`<span class="p b live-set-clk" style="margin:0;font-size:10px">⏱ ${fmtT(getCurSetSec())}</span>`:'');
     const badge=cls===' wu'?'<span class="p w" style="margin:0;font-size:10px">🔥 KHỞI ĐỘNG</span>':cls===' pass'?'<span class="p g" style="margin:0;font-size:10px">✓ ĐẠT</span>':cls===' fail'?'<span class="p" style="margin:0;font-size:10px;background:var(--rb);color:var(--r)">✗ CHƯA ĐẠT</span>':'';
     const titleTxt=isWuSet?`Khởi động ${wuNo}`:`Set ${mainNo}`;
     const rowLbl=isWuSet?`KĐ${wuNo}`:(isRepOnly(t.name||x.name)?`Set ${mainNo}`:String(mainNo));
     const lockTag=isLocked?'<span class="p" style="margin:0;font-size:10px;background:var(--bb);color:var(--b)">🔒 Đang nghỉ — hết giờ sẽ mở</span>':'';
     const blk=`<div class="set-blk${cls}${isLocked?' locked':''}">${(lockTag||timeBadge||badge)?`<div style="display:flex;justify-content:flex-end;gap:4px;margin-bottom:2px">${lockTag}${timeBadge}${badge}</div>`:''}${rowHtml(x,i,j,true,rowLbl,isLocked)}${swapGoalHint(x,t)}${(RT.run&&RT.headIdx===i&&RT.setIdx===j)?inlineRtHtml(titleTxt):''}</div>`;
     if(isWuSet)wuHtml+=blk;else mainHtml+=blk;
    });
    if(wuHtml)wuSecHtml+=`<div class="mut" style="font-size:11.5px;margin:4px 0 2px"><b>${esc(x.name)}</b></div>`+wuHtml;
    const setsHtml=mainHtml||(s.phase==='warmup'?'<div class="mut" style="padding:4px 0">Đang ở chế độ Khởi động — bấm ▶ Bắt đầu để vào set chính.</div>':'<div class="mut" style="padding:4px 0">Chưa có set chính — bấm + Set bên dưới.</div>');
    const dn=x.sets.filter(t=>t.done&&!t.wu).length,canPair=i+1<s.ex.length;
    const goalProg=(!isCountEx(x.name)&&tSets>0)?` · Đạt ${passCnt}/${tSets}`:'';
    const hasJr=isCountEx(x.name)||x.sets.some(t=>isCountEx(t.name));const doneCntEx=x.sets.filter(t=>t.done&&isCountEx(t.name||x.name)&&num(t.reps)>0);const jrTot=hasJr?(doneCntEx.length?doneCntEx:x.sets.filter(t=>isCountEx(t.name||x.name)&&num(t.reps)>0)).reduce((m,t)=>m+num(t.reps),0):0;
    const jrTotHtml=hasJr?`<span data-jr-tot="${i}"${jrTot>0||tReps>0?'':' hidden'}> · Tổng ${jrTot.toLocaleString('vi-VN')}${tReps>0?' / '+tReps.toLocaleString('vi-VN'):''} lần${tReps>0&&jrTot>=tReps?' ✓':''}</span>`:'';
    ssHtml+=`<details class="xs" data-e="${i}"${x.o===false?'':' open'}><summary><span><b>${esc(x.name)}</b> <span class="mut">${dn}/${x.sets.filter(t=>!t.wu).length} set${goalProg}${jrTotHtml}</span></span><span style="display:flex;align-items:center;gap:4px">${canPair?`<button type="button" class="lnk" data-a="pair" data-e="${i}" style="font-size:12px">Ghép Superset (${s.ex.length-i} bài)</button>`:''}<button class="x" data-a="rex" data-e="${i}" aria-label="Bỏ bài">×</button></span></summary><div style="padding:0 10px 8px"><div class="sets-scroll">${setsHtml}</div><button class="lnk" data-a="aset" data-e="${i}">+ Set</button></div></details>`;
   }
  }
  if(s.phase!=='work'&&s.phase!=='wu_done'&&wuSecHtml){
   ssHtml=`<details class="xs wu-sec"${s.phase==='warmup'||s.wuOpen?' open':''} id="wu-panel"><summary><span>🔥 <b>Khởi động</b> <span class="mut">· ${fmtT(getWuSec())}</span></span></summary><div style="padding:0 10px 8px"><div class="sets-scroll">${wuSecHtml}</div></div></details>`+ssHtml;
  }
 }else if(s){ssHtml='<div class="mut">Nhóm chưa có bài nào. Mở thanh “Thêm bài tập” bên dưới.</div>'}
 $('#ss').innerHTML=ssHtml;
 $$('#ss .sets-scroll').forEach((el,idx)=>{if(scPos[idx]!=null)el.scrollTop=scPos[idx]});
 rTimer();
 window.scrollTo(0,winY);requestAnimationFrame(()=>window.scrollTo(0,winY));}
let wfdVal='',wCalOpen=false,wCalYM=T.slice(0,7);
function rWCal(){
 const box=$('#wcal'),btn=$('#wcal-btn');if(!box)return;
 if(btn)btn.textContent=wfdVal?'📅 '+fd(wfdVal):'📅 Lịch';
 if($('#wfd-clr'))$('#wfd-clr').hidden=!wfdVal;
 box.hidden=!wCalOpen;if(!wCalOpen)return;
 const[y,m]=wCalYM.split('-').map(Number);
 const first=new Date(y,m-1,1),daysInM=new Date(y,m,0).getDate();
 const startWd=(first.getDay()+6)%7;
 const hasSet=new Set(S.workouts.map(w=>w.date));
 const wds=['T2','T3','T4','T5','T6','T7','CN'];
 let cells=wds.map(d=>`<div class="cal-wd">${d}</div>`).join('');
 for(let i=0;i<startWd;i++)cells+='<div></div>';
 for(let d=1;d<=daysInM;d++){
  const ds=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const cls=['cal-day',hasSet.has(ds)?'has':'',wfdVal===ds?'on':'',ds===T?'tod':''].filter(Boolean).join(' ');
  cells+=`<button type="button" class="${cls}" data-cal-d="${ds}">${d}</button>`;
 }
 box.innerHTML=`<div class="cal"><div class="cal-hdr"><button type="button" data-cal-nav="-1">‹</button><b>Tháng ${m}/${y}</b><button type="button" data-cal-nav="1">›</button></div><div class="cal-grid">${cells}</div></div>`;
}
function rWo(){
 rWCal();
 const q=$('#wq').value.trim().toLowerCase(),fdVal=wfdVal,all=[...S.workouts].sort((a,b)=>b.date.localeCompare(a.date)),gs={};
 all.forEach(w=>{const k=w.gid||w.id;(gs[k]=gs[k]||{id:k,date:w.date,name:w.group||'',ex:[]}).ex.push(w)});
 const l=Object.values(gs).filter(g=>(!fdVal||g.date===fdVal)&&(!q||g.name.toLowerCase().includes(q)||g.ex.some(w=>w.name.toLowerCase().includes(q))));
 $('#ws').textContent=l.length+' nhóm · '+new Set(all.map(w=>w.date)).size+' ngày';
 $('#wl-names').innerHTML=[...new Set(S.workouts.map(w=>w.name))].map(n=>`<option value="${esc(n)}">`).join('');
 const byDate={};
 l.forEach(g=>{(byDate[g.date]=byDate[g.date]||[]).push(g)});
 const dates=Object.keys(byDate).sort((a,b)=>b.localeCompare(a));
 let o='';
 dates.forEach(dt=>{
  const dgs=byDate[dt],dv=dgs.reduce((a,g)=>a+g.ex.reduce((b,w)=>b+vol(w),0),0),ds=dgs.reduce((a,g)=>a+g.ex.reduce((b,w)=>b+sets(w).filter(t=>!t.wu).length,0),0);
  let dayHtml='';
  dgs.forEach((g,n)=>{
  const v=g.ex.reduce((a,w)=>a+vol(w),0),wu=Math.max(0,...g.ex.map(w=>num(w.warmupSec))),hasWk=g.ex.some(w=>w.workSec!=null),wk=hasWk?Math.max(0,...g.ex.map(w=>num(w.workSec))):Math.max(0,...g.ex.map(w=>num(w.durationSec))),totDur=hasWk?Math.max(0,...g.ex.map(w=>num(w.durationSec))):(wu+wk),rt=ratingInfo(Math.max(0,...g.ex.map(w=>num(w.rating)))),t=g.name||(g.ex.length>1?'Buổi tập':g.ex[0].name);
  let itemsHtml='';
  for(let k=0;k<g.ex.length;k++){
   const w=g.ex[k];
   if(w.pair&&k+1<g.ex.length){
    let end=k;while(end+1<g.ex.length&&g.ex[end].pair)end++;
    const grp=g.ex.slice(k,end+1),allSets=grp.map(ex=>sets(ex));
    const tSets=Math.max(0,...grp.map(ex=>num((ex.supGoal||{}).sets))),tReps=num((w.supGoal||{}).reps);
    const mx=Math.max(tSets,...allSets.map(s=>s.length)),pv=grp.reduce((a,ex)=>a+vol(ex),0),pr=grp.reduce((a,ex)=>a+reps(ex),0);
    const fmtOne=(ex,st)=>{const nm=st.name||ex.name||'',isT=isTimeEx(nm),isR=isRepOnly(nm);return esc(nm)+' '+(isT?st.reps+'s':isR?st.reps+' lần':num(st.weight)+'kg · '+st.reps+' rep')};
    let setLines=[],passCnt=0,wuNo=0,mainNo=0;
    for(let j=0;j<mx;j++){
     const sts=allSets.map(s=>s[j]),parts=[];
     grp.forEach((ex,gi)=>{if(sts[gi])parts.push(fmtOne(ex,sts[gi]))});
     const isWu=sts.some(st=>st&&st.wu);
     if(isWu)wuNo++;else mainNo++;
     const stSec=Math.max(0,...sts.map(st=>num(st&&st.sec)));
     const secTxt=stSec>0?` (⏱ ${fmtT(stSec)})`:'';
     const hasGoal=tSets>0||grp.some(ex=>num((ex.supGoal||{}).reps)>0);
     let cls='';
     if(isWu){cls=' fail" style="background:var(--wb);color:var(--w);border-left-color:var(--w)'}
     else if(hasGoal){
      const anySet=sts.some(Boolean);
      const allOk=grp.every((ex,gi)=>{const st=sts[gi],tr=num((ex.supGoal||{}).reps)||tReps;return !st||(!tr||num(st.reps)>=tr)});
      if(anySet&&allOk){cls=' pass';passCnt++}else cls=' fail';
     }
     const lbl=isWu?`🔥 Khởi động ${wuNo}`:`Set ${mainNo}`;
     setLines.push(`<span class="log-set${cls}">${lbl}${secTxt}: ${parts.length?parts.join(' + '):'Chưa tập'}</span>`);
    }
    const goalTag=(tSets||tReps)?` <span class="p ${tSets&&passCnt>=tSets?'g':'b'}" style="font-size:10.5px;padding:1px 7px">Mục tiêu ${tSets&&tReps?tSets+'×'+tReps:tSets?tSets+' set':tReps+' rep'} · Đạt ${passCnt}</span>`:'';
    itemsHtml+=`<div class="it"><div class="l" style="width:100%"><b>${grp.map(ex=>esc(ex.name)).join(' + ')} <span class="p g" style="font-size:10.5px;padding:1px 7px">Superset ${grp.length} bài</span>${goalTag}</b>${setLines.join('')}</div><span class="mut" style="flex:none">${pv?pv.toLocaleString('vi-VN')+' kg':pr+' rep'}</span></div>`;
    k=end;
   }else{
    const sg=w.supGoal||{},tSets=num(sg.sets),tReps=num(sg.reps);
    if(tSets>0||tReps>0){
     const s1=sets(w),isCnt=isCountEx(w.name),mx=isCnt?s1.length:Math.max(s1.length,tSets),isR=isRepOnly(w.name);
     let lines=[],passCnt=0,wuNo=0,mainNo=0,cntTot=0;
     for(let j=0;j<mx;j++){
      const a=s1[j],isWu=a&&a.wu;
      if(isWu)wuNo++;else mainNo++;
      if(a&&!isWu&&isCnt)cntTot+=num(a.reps);
      const ok=a&&!isWu&&(isCnt||!tReps||num(a.reps)>=tReps);
      if(ok)passCnt++;
      const stSec=num(a&&a.sec),secTxt=stSec>0?` (⏱ ${fmtT(stSec)})`:'';
      const isT=isTimeEx(w.name);const txt=a?(isT?a.reps+'s':isR?a.reps+' lần':num(a.weight)+'kg · '+a.reps+' rep'):'Chưa tập';
      const cls=isWu?'fail" style="background:var(--wb);color:var(--w);border-left-color:var(--w)':(ok?'pass':'fail');
      lines.push(`<span class="log-set ${cls}">${isWu?'🔥 Khởi động '+wuNo:'Set '+mainNo}${secTxt}: ${txt}</span>`);
     }
     const cntOk=isCnt&&tReps>0&&cntTot>=tReps;
     const badgeTxt=isCnt&&tReps>0?`Mục tiêu ${tReps.toLocaleString('vi-VN')} lần · Tổng ${cntTot.toLocaleString('vi-VN')} lần${cntOk?' ✓':''}`:`Mục tiêu ${tSets&&tReps?tSets+'×'+tReps:tSets?tSets+' set':tReps+' rep'} · Đạt ${passCnt}`;
     itemsHtml+=`<div class="it"><div class="l" style="width:100%"><b>${esc(w.name)} <span class="p ${cntOk||(tSets&&passCnt>=tSets)?'g':'b'}" style="font-size:10.5px;padding:1px 7px">${badgeTxt}</span></b>${lines.join('')}</div><span class="mut" style="flex:none">${vol(w)?vol(w).toLocaleString('vi-VN')+' kg':reps(w)+(isTimeEx(w.name)?'s':' lần')}</span></div>`;
    }else{
     itemsHtml+=wi(w,0);
    }
   }
  }
  dayHtml+=`<details class="gp"><summary><span><b>${esc(t)}</b> <span class="mut">${g.ex.length} bài · ${g.ex.reduce((a,w)=>a+sets(w).filter(t=>!t.wu).length,0)} set${v?' · '+v.toLocaleString('vi-VN')+' kg':''}${totDur?' · ⏱ Tổng '+fmtT(totDur):''}${wu?' (🔥 KĐ '+fmtT(wu)+(wk?' · 💪 Chính '+fmtT(wk):'')+')':''}${rt?` <span class="p g" style="font-size:10.5px;padding:1px 7px;margin-left:4px">${rt.em} ${rt.v}/5 ${rt.lb}</span>`:''}</span></span><span style="display:flex;align-items:center;gap:6px"><button type="button" class="lnk" data-a="reopen" data-id="${esc(g.id)}" style="font-size:12px">Chỉnh sửa</button><button class="x" data-a="delgp" data-id="${esc(g.id)}" aria-label="Xoá nhóm">×</button></span></summary>${itemsHtml}<button class="lnk" data-a="reopen" data-id="${esc(g.id)}" style="padding-left:10px;margin-bottom:6px">✎ Chỉnh sửa / Thêm bài</button></details>`});
  o+=`<details class="dh-gp"${fdVal===dt?' open':''}><summary><span style="flex:1"><b>📅 ${fl(dt)}</b> <span class="mut">${dgs.length} nhóm · ${ds} set${dv?' · '+dv.toLocaleString('vi-VN')+' kg':''}</span></span></summary><div class="dh-body">${dayHtml}</div></details>`;
 });
 $('#wl').innerHTML=o||'<div class="mut">Không có bài tập phù hợp.</div>'}
let HT={run:false,e:null,s:null,startAt:0,goalSec:0,reached:false,iv:null};
function getHtSec(){return HT.run&&HT.startAt?Math.max(0,Math.floor((Date.now()-HT.startAt)/1000)):0}
function stopHoldTimer(){clearInterval(HT.iv);HT.run=false;HT.e=null;HT.s=null;HT.startAt=0;HT.goalSec=0;HT.reached=false;}
let RT={sec:60,left:0,endAt:0,warned10:false,warned5:false,run:false,iv:null,exIdx:null,headIdx:null,setIdx:null};
const getLN=()=>(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications)||null;
const REST_IDS=[700,701,702,703,704];
let lnReady=null,exactOk=null;
async function checkExact(){const LN=getLN();if(!LN||!LN.checkExactNotificationSetting)return;try{const r=await LN.checkExactNotificationSetting();const ok=!r||r.exact_alarm==null||r.exact_alarm==='granted';if(ok!==exactOk){exactOk=ok;if(S.session)rS()}}catch(e){}}
function lnSetup(){
 const LN=getLN();if(!LN)return Promise.resolve(null);if(lnReady)return lnReady;
 lnReady=(async()=>{try{
  let p=await LN.checkPermissions();if(p.display!=='granted')p=await LN.requestPermissions();
  if(p.display!=='granted'){lnReady=null;return null}
  if(LN.createChannel){
   await LN.createChannel({id:'gym_rest_v3',name:'Hết giờ nghỉ set',description:'Báo, rung khi sắp hết và khi hết giờ nghỉ',importance:5,visibility:1,vibration:true,lights:true,lightColor:'#A6F23C'});
   await LN.createChannel({id:'gym_rest_live',name:'Đang nghỉ giữa set',description:'Hiện giờ kết thúc nghỉ trên thanh thông báo',importance:2,visibility:1,vibration:false});
  }
  checkExact();return LN;
 }catch(e){lnReady=null;return null}})();
 return lnReady;
}
function reqNotifPerm(){lnSetup()}
const hhmmss=t=>new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
let restSchedSeq=0;
async function schedRestNotifs(endAt){
 const LN=await lnSetup();if(!LN)return;
 const seq=++restSchedSeq,s=S.session,ex=(s&&s.ex[RT.exIdx]&&s.ex[RT.exIdx].name)||'set tiếp theo';
 try{
  await LN.cancel({notifications:REST_IDS.map(id=>({id}))});
  if(seq!==restSchedSeq||!RT.run)return;
  const now=Date.now(),ch='gym_rest_v3',n=[];
  n.push({id:700,channelId:'gym_rest_live',title:'⏱ Đang nghỉ giữa set',body:`Hết giờ lúc ${hhmmss(endAt)} · Tiếp theo: ${ex}`,ongoing:true,autoCancel:true});
  if(endAt-10000>now+1000)n.push({id:701,channelId:ch,title:'⏳ Còn 10 giây!',body:`Chuẩn bị vào ${ex}`,schedule:{at:new Date(endAt-10000),allowWhileIdle:true}});
  if(endAt>now+500)n.push({id:702,channelId:ch,title:'🔔 HẾT GIỜ NGHỈ!',body:`Quay lại tập: ${ex} 💪`,schedule:{at:new Date(endAt),allowWhileIdle:true}});
  n.push({id:703,channelId:ch,title:'⚠️ Quá giờ nghỉ 30 giây',body:`Vào set tiếp: ${ex}`,schedule:{at:new Date(endAt+30000),allowWhileIdle:true}});
  n.push({id:704,channelId:ch,title:'⚠️ Quá giờ nghỉ 1 phút 30',body:'Cơ đang nguội dần, quay lại tập thôi!',schedule:{at:new Date(endAt+90000),allowWhileIdle:true}});
  await LN.schedule({notifications:n});
 }catch(e){}
}
async function cancelRestNotifs(ids){
 restSchedSeq++;const LN=getLN();if(!LN)return;
 try{await LN.cancel({notifications:(ids||REST_IDS).map(id=>({id}))})}catch(e){}
}
const inlineRtHtml=(lbl)=>`<div class="rt run inline-rt" style="margin:6px 0 2px"><div><div class="mut" style="font-size:11px">Đang nghỉ sau ${lbl}…</div><div class="rt-time">${fmtT(RT.left)}</div></div><div style="display:flex;gap:6px"><button type="button" class="btn s" data-a="rtplus" style="min-height:34px;padding:5px 10px;font-size:12.5px">+15s</button><button type="button" class="btn s" data-a="rtstop" style="min-height:34px;padding:5px 10px;font-size:12.5px">Bỏ qua</button></div></div>`;
try{const rs=num(localStorage.getItem('gym_rest_sec'));if(rs>=10)RT.sec=rs}catch(e){}
function getWuSec(){const s=S.session;if(!s)return 0;return Math.max(0,(s.wuAcc||0)+(s.phase==='warmup'&&s.wuStart?Math.floor((Date.now()-s.wuStart)/1000):0))}
function getWorkSec(){const s=S.session;if(!s)return 0;if(s.startedAt&&s.wkAcc==null)return Math.max(0,Math.floor((Date.now()-s.startedAt)/1000));return Math.max(0,(s.wkAcc||0)+(s.phase==='work'&&s.wkStart?Math.floor((Date.now()-s.wkStart)/1000):0))}
function getSesSec(){return getWuSec()+getWorkSec()}
function getCurSetSec(){const s=S.session;if(!s||!s.setStart||(s.phase!=='warmup'&&s.phase!=='work'))return 0;return Math.max(0,Math.floor((Date.now()-s.setStart)/1000))}
setInterval(()=>{if(!S.session)return;const wu=$('#wu-clock'),wk=$('#wk-clock'),tot=$('#ses-clock');if(wu)wu.textContent='🔥 KĐ '+fmtT(getWuSec());if(wk)wk.textContent='💪 Chính '+fmtT(getWorkSec());if(tot)tot.textContent='⏱ Tổng '+fmtT(getSesSec());$$('.live-set-clk').forEach(el=>{el.textContent='⏱ '+fmtT(getCurSetSec())});},1000);
let AC=null;
function ac(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!AC)AC=new C();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
document.addEventListener('pointerdown',ac,{passive:true});
function beepWarn(){
 try{if(navigator.vibrate)navigator.vibrate(180)}catch(e){}
 try{const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(620,c.currentTime);g.gain.setValueAtTime(0.11,c.currentTime);g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.11);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+0.11)}catch(e){}
}
function beepDone(){
 try{if(navigator.vibrate)navigator.vibrate([300,120,300,120,500])}catch(e){}
 try{const c=ac();if(!c)return;[0,0.22,0.44].forEach(t=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(880,c.currentTime+t);g.gain.setValueAtTime(0.16,c.currentTime+t);g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+t+0.18);o.connect(g);g.connect(c.destination);o.start(c.currentTime+t);o.stop(c.currentTime+t+0.18)})}catch(e){}
}
function fmtT(sec){sec=Math.max(0,Math.floor(sec));const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),sc=sec%60;return(h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(sc).padStart(2,'0')}
function ensureNextSet(s,i,j){
 let hd=i;while(hd>0&&s.ex[hd-1]&&s.ex[hd-1].pair)hd--;
 if(s.ex[hd]&&s.ex[hd].pair&&hd+1<s.ex.length){
  let end=hd;while(end+1<s.ex.length&&s.ex[end].pair)end++;
  const grp=s.ex.slice(hd,end+1);
  if(grp.every(ex=>!ex.sets.some((st,k)=>k>j&&!st.done))){
   grp.forEach(ex=>{const lx=ex.sets[j]||ex.sets[ex.sets.length-1]||{};ex.sets.push({weight:isRepOnly(ex.name)?'':(lx.weight||''),reps:lx.reps||'',done:false})});
  }
 }else{
  const x=s.ex[i];
  if(x&&!x.sets.some((st,k)=>k>j&&!st.done)){
   const lx=x.sets[j]||x.sets[x.sets.length-1]||{};
   x.sets.push({weight:isRepOnly(x.name)?'':(lx.weight||''),reps:lx.reps||'',done:false});
  }
 }
}
function advanceNextSet(){
 const s=S.session;if(!s||!s.ex.length)return;s.setStart=Date.now();
 let idx=RT.exIdx!=null&&s.ex[RT.exIdx]?RT.exIdx:0;
 while(idx>0&&s.ex[idx-1]&&s.ex[idx-1].pair)idx--;
 const x=s.ex[idx];if(!x)return;
 let targetSetIdx=x.sets.findIndex(t=>!t.done);
 if(targetSetIdx<0){
  let end=idx;while(end+1<s.ex.length&&s.ex[end].pair)end++;
  for(let k=idx;k<=end;k++){
   const ex=s.ex[k],lx=ex.sets[ex.sets.length-1]||{};
   ex.sets.push({weight:isRepOnly(ex.name)?'':(lx.weight||''),reps:lx.reps||'',done:false});
  }
  targetSetIdx=x.sets.length-1;
  save();rS();
 }
 setTimeout(()=>{
  const inp=$(`#ss input[data-e="${idx}"][data-s="${targetSetIdx}"][data-f="reps"]`)||$(`#ss input[data-e="${idx}"][data-s="${targetSetIdx}"]`);
  if(inp){
   const sc=inp.closest('.sets-scroll');
   if(sc)sc.scrollTop=sc.scrollHeight;
   inp.scrollIntoView({block:'nearest',behavior:'smooth'});
   inp.focus();inp.select&&inp.select();
  }
 },60);
 toast('Bắt đầu '+(s.phase==='warmup'?'Khởi động '+x.sets.slice(0,targetSetIdx+1).filter(q=>q.wu||!q.done).length:'Set '+x.sets.slice(0,targetSetIdx+1).filter(q=>!q.wu).length)+' · '+x.name);
}
function tickRestClock(){
 if(!RT.run)return;
 RT.left=Math.max(0,Math.ceil((RT.endAt-Date.now())/1000));
 if(RT.left<=0){
  clearInterval(RT.iv);RT.left=0;RT.run=false;RT.setIdx=null;RT.endAt=0;
  cancelRestNotifs(document.hidden?[700,701]:null);beepDone();rS();advanceNextSet();return;
 }
 if(RT.left<=10&&!RT.warned10){RT.warned10=true;beepWarn();toast('Còn 10 giây chuẩn bị vào set tiếp!')}
 else if(RT.left<=5){beepWarn();if(RT.left===5&&!RT.warned5){RT.warned5=true;toast('Còn 5 giây!')}}
 rTimer();
}
function startTimer(sec,exIdx,setIdx){
 clearInterval(RT.iv);
 if(exIdx!=null){RT.exIdx=exIdx;RT.headIdx=exIdx;}
 if(setIdx!=null)RT.setIdx=setIdx;
 RT.sec=sec||RT.sec;RT.left=RT.sec;RT.endAt=Date.now()+RT.sec*1000;
 RT.warned10=RT.sec<=10;RT.warned5=false;RT.run=true;
 schedRestNotifs(RT.endAt);
 rS();
 RT.iv=setInterval(tickRestClock,500);
}
function stopTimer(advance){clearInterval(RT.iv);const wasRun=RT.run;RT.run=false;RT.left=0;RT.endAt=0;RT.setIdx=null;cancelRestNotifs();rS();if(advance&&wasRun)advanceNextSet();}
function rTimer(){
 $$('.inline-rt .rt-time').forEach(el=>{el.textContent=fmtT(RT.left)});
 const box=$('#rt-box');if(box)box.innerHTML='';
}
function SA(a,b,ev){const d=b.dataset,i=+d.e,j=+d.s;
 if(a==='rex'||a==='delgp'||a==='reopen')ev.preventDefault();
 if(a==='prpick'){const se=$('#pe');if(se){se.value=d.v;const pm=$('#pm');if(pm&&d.v.startsWith('E:')){const nm=d.v.slice(2);if(isRepOnly(nm)&&pm.value==='w')pm.value='r';}if(pm&&d.v.startsWith('G:')&&pm.value==='w')pm.value='v';rPr();window.scrollTo({top:0,behavior:'smooth'})}return 1}
 if(a==='pickex'||a==='addex'){const nm=a==='pickex'?S.exercises[+d.i]:$('#wn').value.trim();if(!nm)return toast('Nhập tên bài tập'),1;if(a==='addex'){if(!S.exercises.some(x=>x.toLowerCase()===nm.toLowerCase())){S.exercises.push(nm);rExDd();toast('Đã lưu bài “'+nm+'” vào danh sách')}$('#wn').value='';}const isRope=/nhảy\s*dây/i.test(nm),cfg=getCfg(nm),cnt=cfg&&num(cfg.sets)>0?Math.min(30,num(cfg.sets)):1;const initSets=Array.from({length:cnt},()=>({weight:isRepOnly(nm)?'':(cfg&&cfg.weight?cfg.weight:''),reps:cfg&&cfg.reps?cfg.reps:(isRope?200:''),done:false}));ses().ex.push({name:nm,supGoal:cfg?{sets:cfg.sets,reps:cfg.reps,weight:cfg.weight}:{sets:'',reps:'',weight:''},sets:initSets});const dd=$('#ex-dd-wrap .exdd');if(dd)dd.open=false;save();rS();return 1}
if(a==='delex'){ev.stopPropagation();const nm=S.exercises[+d.i];S.exercises.splice(+d.i,1);save();rExDd();toast('Đã xoá “'+nm+'” khỏi danh sách');return 1}
 if(a==='reopen'){if(S.session&&S.session.ex.length)return toast('Hãy kết thúc nhóm đang tập trước'),1;const en=S.workouts.filter(w=>(w.gid||w.id)===d.id).sort((x,y)=>(parseInt(String(x.id).split('-').pop())||0)-(parseInt(String(y.id).split('-').pop())||0));if(!en.length)return 1;
  S.workouts=S.workouts.filter(w=>(w.gid||w.id)!==d.id);
  const prevWu=Math.max(0,...en.map(w=>num(w.warmupSec))),hasWk=en.some(w=>w.workSec!=null),prevDur=hasWk?Math.max(0,...en.map(w=>num(w.workSec))):Math.max(0,...en.map(w=>num(w.durationSec))),prevRate=Math.max(0,...en.map(w=>num(w.rating)));S.session={gid:en[0].gid||'g'+Date.now(),name:en[0].group||'',date:en[0].date,phase:'paused',wuAcc:prevWu,wuStart:0,wkAcc:prevDur,wkStart:0,...(prevRate?{rating:prevRate}:{}),ex:en.map(w=>({name:w.name,pair:!!w.pair,supGoal:w.supGoal||null,sets:w.setsList.map(t=>({weight:t.weight||'',reps:t.reps,done:true,...(t.sec?{sec:num(t.sec)}:{}),...(t.wu?{wu:true}:{}),...(t.name?{name:t.name}:{})}))}))};LF=null;sync();R();tab('wo');$('#ad').open=true;toast('Đã mở lại nhóm, thêm bài tập tiếp');return 1}
 if(a==='qgp'||a==='mkgp'){const n=a==='qgp'?d.g:$('#gn').value.trim();if(!n)return toast('Nhập tên nhóm trước'),1;LF=null;const loaded=loadGroupTemplate(n);S.session={gid:'g'+Date.now(),name:n,date:($('#wd')&&$('#wd').value)||T,phase:'idle',wuAcc:0,wuStart:0,wkAcc:0,wkStart:0,ex:loaded};save();R();$('#ad').open=!loaded.length;toast(loaded.length?`Đã mở nhóm “${n}” (${loaded.length} bài)`:'Đã tạo nhóm “'+n+'”');return 1}
 if(a==='rngp'){const s=S.session;if(s.edit){s.name=$('#gn').value.trim();s.date=$('#wd').value||T;s.edit=false;sync()}else s.edit=true;R();return 1}
 if(a==='aset'){const x=S.session.ex[i],l=x.sets[x.sets.length-1]||{};x.sets.push({weight:l.weight||'',reps:l.reps||'',done:false});save();rS();return 1}
 if(a==='rset'){const x=S.session.ex[i];x.sets.splice(j,1);if(!x.sets.length)x.sets.push({weight:'',reps:'',done:false});sync();R();return 1}
 if(a==='rex'){const s=S.session;if(i>0&&s.ex[i-1]&&s.ex[i-1].pair&&!s.ex[i].pair)s.ex[i-1].pair=false;s.ex.splice(i,1);sync();R();return 1}
 if(a==='seswu'){reqNotifPerm();const s=S.session;if(s){if(s.phase==='work'&&s.wkStart){s.wkAcc=(s.wkAcc||0)+Math.floor((Date.now()-s.wkStart)/1000);s.wkStart=0}s.phase='warmup';s.wuStart=Date.now();s.setStart=Date.now();save();rS();toast('Bắt đầu tính giờ Khởi động')}return 1}
 if(a==='sesendwu'){const s=S.session;if(s){if(s.phase==='warmup'&&s.wuStart){s.wuAcc=(s.wuAcc||0)+Math.floor((Date.now()-s.wuStart)/1000);s.wuStart=0}s.phase='wu_done';s.setStart=0;save();rS();toast('Đã kết thúc khởi động! Bấm ▶ Bắt đầu để vào set chính')}return 1}
 if(a==='sesgo'){reqNotifPerm();stopTimer(false);const s=S.session;if(s){if(s.phase==='warmup'&&s.wuStart){s.wuAcc=(s.wuAcc||0)+Math.floor((Date.now()-s.wuStart)/1000);s.wuStart=0}s.phase='work';s.wkStart=Date.now();s.setStart=Date.now();for(let k=0;k<s.ex.length;k++){if(s.ex[k].pair&&k+1<s.ex.length){let end=k;while(end+1<s.ex.length&&s.ex[end].pair)end++;const grp=s.ex.slice(k,end+1);const need=Math.max(1,...grp.map(ex=>ex.sets.filter(t=>!t.done).length));grp.forEach(ex=>{while(ex.sets.filter(t=>!t.done).length<need){const lx=ex.sets[ex.sets.length-1]||{};ex.sets.push({weight:isRepOnly(ex.name)?'':(lx.weight||''),reps:lx.reps||'',done:false})}});k=end}else{const ex=s.ex[k];if(!ex.sets.some(t=>!t.done)){const lx=ex.sets[ex.sets.length-1]||{};ex.sets.push({weight:isRepOnly(ex.name)?'':(lx.weight||''),reps:lx.reps||'',done:false})}}}save();rS();toast('Bắt đầu tính giờ Tập chính!')}return 1}
 if(a==='backgp'){
  const s=S.session;if(!s)return 1;
  const hasDone=s.ex.some(x=>x.sets.some(t=>t.done));
  if(hasDone&&!b.dataset.arm){b.dataset.arm=1;b.textContent='Bỏ buổi này?';setTimeout(()=>{if(b){b.dataset.arm='';b.textContent='← Chọn lại'}},2500);return 1}
  stopTimer(false);stopHoldTimer();
  if(s.gid)S.workouts=S.workouts.filter(w=>w.gid!==s.gid);
  S.session=null;save();R();toast('Đã quay lại chọn nhóm');return 1;
 }
 if(a==='sespause'){const s=S.session;if(s){if(s.phase==='warmup'&&s.wuStart){s.wuAcc=(s.wuAcc||0)+Math.floor((Date.now()-s.wuStart)/1000);s.wuStart=0}if(s.phase==='work'&&s.wkStart){s.wkAcc=(s.wkAcc||0)+Math.floor((Date.now()-s.wkStart)/1000);s.wkStart=0}s.phase='paused';save();rS();toast('Đã tạm dừng đồng hồ')}return 1}
 if(a==='sesend'){
  stopTimer(false);
  const s=S.session;
  if(s){
   if(HT.run&&s.ex[HT.e]&&s.ex[HT.e].sets[HT.s]){const htSet=s.ex[HT.e].sets[HT.s],sec=Math.max(1,getHtSec());htSet.reps=sec;htSet.done=true;htSet.wu=(s.phase!=='work');htSet.sec=sec;stopHoldTimer();}
   if(s.phase==='warmup'&&s.wuStart){s.wuAcc=(s.wuAcc||0)+Math.floor((Date.now()-s.wuStart)/1000);s.wuStart=0}
   if(s.phase==='work'&&s.wkStart){s.wkAcc=(s.wkAcc||0)+Math.floor((Date.now()-s.wkStart)/1000);s.wkStart=0}
   const anyDone=s.ex.some(x=>x.sets.some(t=>t.done&&num(t.reps)>0));
   if(anyDone||s.ex.some(x=>x.sets.some(t=>num(t.reps)>0))){
    if(!anyDone)s.ex.forEach(x=>x.sets.forEach(t=>{if(num(t.reps)>0)t.done=true}));
    sync();LF={id:s.gid,name:s.name||'Nhóm chưa đặt tên'};S.session=null;save();R();
    toast('Đã kết thúc & lưu buổi tập “'+LF.name+'”');return 1;
   }
   S.session=null;save();R();toast('Đã kết thúc (chưa có set nào để lưu)');
  }
  return 1
 }
 if(a==='ratelf'){
  const v=+d.v;if(!LF||!v)return 1;
  const gid=LF.id;
  S.workouts.forEach(w=>{if((w.gid||w.id)===gid)w.rating=v});
  LF=null;save();R();
  const ri=ratingInfo(v);
  toast('Đã lưu đánh giá: '+(ri?ri.em+' '+ri.lb:''));return 1;
 }
 if(a==='rateres'){
  const s=S.session;if(!s)return 1;
  const v=+d.v;
  if(v>0)s.rating=v;else delete s.rating;
  delete s.rate;
  sync();LF={id:s.gid,name:s.name||'Nhóm chưa đặt tên'};S.session=null;save();R();
  const ri=ratingInfo(v);
  toast('Đã lưu “'+LF.name+'”'+(ri?' · '+ri.em+' '+ri.v+'/5 '+ri.lb:''));return 1;
 }
 if(a==='rtset'){RT.sec=+d.v;try{localStorage.setItem('gym_rest_sec',String(RT.sec))}catch(e){}if(RT.run)startTimer(RT.sec);else rS();return 1}
 if(a==='rtgo'){startTimer(RT.sec);return 1}
 if(a==='rtplus'){if(RT.run){RT.endAt=Math.max(Date.now(),RT.endAt)+15000;RT.left=Math.ceil((RT.endAt-Date.now())/1000);RT.warned10=RT.left<=10;RT.warned5=RT.left<=5;schedRestNotifs(RT.endAt);rTimer()}return 1}
 if(a==='rtstop'){stopTimer(true);return 1}
 if(a==='htgo'){
  const s=S.session,x=s&&s.ex[i],t=x&&x.sets[j];if(!t)return 1;
  stopHoldTimer();
  const nm=t.name||x.name||'',g=x.supGoal||{};
  const gSec=nm!==x.name?num((getCfg(nm)||{}).reps):num(g.reps);
  HT.run=true;HT.e=i;HT.s=j;HT.startAt=Date.now();HT.goalSec=gSec||num(t.reps)||0;HT.reached=false;
  HT.iv=setInterval(()=>{
   const sec=getHtSec();
   $$('.ht-btn.run').forEach(btn=>{btn.textContent='⏹ Lưu '+fmtT(sec)});
   if(HT.goalSec>0&&sec>=HT.goalSec&&!HT.reached){HT.reached=true;beepDone();toast('Đạt mục tiêu '+HT.goalSec+'s! Bấm ⏹ để lưu')}
  },300);
  rS();toast('Bắt đầu bấm giờ '+(nm||'giữ thế')+'!');return 1
 }
 if(a==='htstop'){
  const s=S.session,x=s&&s.ex[i],t=x&&x.sets[j];if(!t)return 1;
  const sec=Math.max(1,getHtSec());
  stopHoldTimer();
  t.reps=sec;t.done=true;t.wu=(s.phase!=='work');t.sec=sec;if(s.setStart)s.setStart=Date.now();
  sync();R();
  let hd=i;while(hd>0&&s.ex[hd-1]&&s.ex[hd-1].pair)hd--;
  startTimer(RT.sec,hd,j);
  toast('Đã lưu '+sec+'s · Nghỉ '+RT.sec+'s');return 1
 }
 if(a==='swapset'){const t=S.session.ex[i].sets[j];t.sw=!t.sw;rS();return 1}
 if(a==='cswap'){S.session.ex[i].sets[j].sw=false;rS();return 1}
 if(a==='doswap'){
  const inp=$(`[data-sw-in="${i}-${j}"]`);
  const newName=(inp&&inp.value.trim())||'';
  if(!newName)return toast('Nhập tên bài mới'),1;
  if(!S.exercises.some(n=>n.toLowerCase()===newName.toLowerCase())){S.exercises.push(newName);rExDd()}
  const t=S.session.ex[i].sets[j];t.name=newName;t.sw=false;
  if(isRepOnly(newName)){t.weight='';if(/nhảy\s*dây/i.test(newName)&&!num(t.reps))t.reps=200}
  if(t.done)sync();else save();
  rS();toast('Đã đổi Set '+(j+1)+' sang “'+newName+'”');return 1
 }
 if(a==='endsup'){
  ev.preventDefault();stopTimer(false);
  const s=S.session;
  if(s.phase==='warmup'&&s.wuStart){s.wuAcc=(s.wuAcc||0)+Math.floor((Date.now()-s.wuStart)/1000);s.wuStart=0}
  if(s.phase==='work'&&s.wkStart){s.wkAcc=(s.wkAcc||0)+Math.floor((Date.now()-s.wkStart)/1000);s.wkStart=0}
  s.phase='paused';
  let end=i;while(end+1<s.ex.length&&s.ex[end].pair)end++;
  const anyTicked=s.ex.slice(i,end+1).some(ex=>ex.sets.some(t=>t.done));
  for(let k=i;k<=end;k++){
   if(anyTicked)s.ex[k].sets=s.ex[k].sets.filter(t=>t.done);
   else s.ex[k].sets.forEach(t=>{if(num(t.reps)>0)t.done=true});
  }
  s.ex[i].supDone=true;s.ex[i].o=false;sync();R();
  const ad=$('#ad');if(ad){ad.open=true;ad.scrollIntoView({behavior:'smooth',block:'nearest'})}
  toast('Đã hoàn thành Superset! Bạn có thể chọn bài/nhóm cơ tiếp theo');return 1
 }
 if(a==='pair'||a==='pairmore'){
  ev.preventDefault();const s=S.session;
  if(s&&i+1<s.ex.length){
   for(let p=i;p<s.ex.length-1;p++)s.ex[p].pair=true;
   let head=i;while(head>0&&s.ex[head-1].pair)head--;
   let end=s.ex.length-1;
   s.ex[head].supDone=false;
   const grp=s.ex.slice(head,end+1);
   const target=Math.max(...grp.map(ex=>Math.max(ex.sets.length,num((ex.supGoal||{}).sets))));
   grp.forEach(ex=>{
    const g=ex.supGoal||{},rO=isRepOnly(ex.name);
    while(ex.sets.length<target){const l=ex.sets[ex.sets.length-1]||{};ex.sets.push({weight:rO?'':(g.weight||l.weight||''),reps:g.reps||l.reps||'',done:false})}
   });
   if(s.phase==='idle'){s.phase='warmup';s.wuStart=Date.now();s.setStart=Date.now()}
   save();rS();toast('Đã ghép Superset '+grp.length+' bài!');
  }
  return 1
 }
 if(a==='unpair'){
  ev.preventDefault();const s=S.session;
  if(s&&s.ex[i]){
   let end=i;while(end+1<s.ex.length&&s.ex[end].pair)end++;
   for(let k=i;k<=end;k++)s.ex[k].pair=false;
   save();rS();toast('Đã tách các bài');
  }
  return 1
 }
 if(a==='applysg'){
  const s=S.session,x=s.ex[i];if(!x)return 1;
  const part=d.part||'all';
  const g=x.supGoal||(x.supGoal={sets:'',reps:'',weight:''});
  setCfg(x.name,g);
  if(part==='sets'){
   const cnt=Math.min(30,num(g.sets));
   if(!cnt)return toast('Nhập số set muốn tạo trước'),1;
   let head=i;while(head>0&&s.ex[head-1]&&s.ex[head-1].pair)head--;
   let end=head;while(end+1<s.ex.length&&s.ex[end].pair)end++;
   const grp=(end>head)?s.ex.slice(head,end+1):[x];
   grp.forEach(ex=>{
    const eg=ex.supGoal||{},rO=isRepOnly(ex.name);
    while(ex.sets.filter(t=>!t.wu).length<cnt){const l=ex.sets[ex.sets.length-1]||{};ex.sets.push({weight:rO?'':(eg.weight||l.weight||''),reps:eg.reps||l.reps||'',done:false})}
    while(ex.sets.filter(t=>!t.wu).length>cnt&&!ex.sets[ex.sets.length-1].done&&!ex.sets[ex.sets.length-1].wu){ex.sets.pop()}
   });
   save();rS();toast('Đã tạo đủ '+cnt+' set cho “'+x.name+'”');return 1;
  }
  if(part==='reps'){
   const r=num(g.reps);if(!r)return toast('Nhập số lần/rep mục tiêu trước'),1;
   if(isCountEx(x.name)){
    save();rS();toast('Đã đặt mục tiêu tổng '+r.toLocaleString('vi-VN')+' lần cho “'+x.name+'”');return 1;
   }
   x.sets.forEach(t=>{if(!t.done&&!t.wu)t.reps=r});
   save();rS();toast('Đã đặt mục tiêu '+r+(isTimeEx(x.name)?'s':' rep')+' cho “'+x.name+'”');return 1;
  }
  if(part==='weight'){
   const w=num(g.weight);if(!w)return toast('Nhập mức tạ mục tiêu trước'),1;
   x.sets.forEach(t=>{if(!t.done&&!t.wu)t.weight=w});
   save();rS();toast('Đã đặt mục tiêu '+w+'kg cho “'+x.name+'”');return 1;
  }
  const msgs=[];
  if(num(g.sets)>0){
   const cnt=Math.min(30,num(g.sets));
   let head=i;while(head>0&&s.ex[head-1]&&s.ex[head-1].pair)head--;
   let end=head;while(end+1<s.ex.length&&s.ex[end].pair)end++;
   const grp=(end>head)?s.ex.slice(head,end+1):[x];
   grp.forEach(ex=>{
    const eg=ex.supGoal||{},rO=isRepOnly(ex.name);
    while(ex.sets.filter(t=>!t.wu).length<cnt){const l=ex.sets[ex.sets.length-1]||{};ex.sets.push({weight:rO?'':(eg.weight||l.weight||''),reps:(!isCountEx(ex.name)&&eg.reps)?eg.reps:(l.reps||''),done:false})}
    while(ex.sets.filter(t=>!t.wu).length>cnt&&!ex.sets[ex.sets.length-1].done&&!ex.sets[ex.sets.length-1].wu){ex.sets.pop()}
   });
   msgs.push(cnt+' set');
  }
  if(num(g.reps)>0){
   const r=num(g.reps);
   if(!isCountEx(x.name))x.sets.forEach(t=>{if(!t.done&&!t.wu)t.reps=r});
   msgs.push((isCountEx(x.name)?'tổng ':'')+r.toLocaleString('vi-VN')+(isTimeEx(x.name)?'s':isRepOnly(x.name)?' lần':' rep'));
  }
  if(!isRepOnly(x.name)&&num(g.weight)>0){
   const w=num(g.weight);
   x.sets.forEach(t=>{if(!t.done&&!t.wu)t.weight=w});
   msgs.push(w+'kg');
  }
  if(!msgs.length)return toast('Nhập ít nhất 1 mục tiêu trước'),1;
  save();rS();toast('Đã áp dụng: '+msgs.join(' · '));return 1
 }
 if(a==='asetpair'){
  const s=S.session;let end=i;while(end+1<s.ex.length&&s.ex[end].pair)end++;
  for(let k=i;k<=end;k++){const ex=s.ex[k],lx=ex.sets[ex.sets.length-1]||{};ex.sets.push({weight:isRepOnly(ex.name)?'':(lx.weight||''),reps:lx.reps||'',done:false})}
  save();rS();return 1
 }
 if(a==='tick'){
  const s=S.session,x=s.ex[i],t=x.sets[j],nm=t.name||x.name||'';
  if(HT.run&&HT.e===i&&HT.s===j){const sec=Math.max(1,getHtSec());stopHoldTimer();t.reps=sec;t.done=true;t.wu=(s.phase!=='work');t.sec=sec;if(s.setStart)s.setStart=Date.now();ensureNextSet(s,i,j);sync();R();let hd=i;while(hd>0&&s.ex[hd-1]&&s.ex[hd-1].pair)hd--;startTimer(RT.sec,hd,j);toast('Đã lưu '+sec+'s · Nghỉ '+RT.sec+'s');return 1}
  if(!t.done&&!(num(t.reps)>0))return toast('Nhập số lần/rep trước'),1;
  t.done=!t.done;
  if(t.done){t.wu=(s.phase!=='work');if(s.setStart){t.sec=Math.max(1,Math.floor((Date.now()-s.setStart)/1000));s.setStart=Date.now()}else if(!t.sec){t.sec=0}ensureNextSet(s,i,j);}else{delete t.wu;delete t.sec}
  sync();R();
  if(t.done){
   let hd=i;while(hd>0&&s.ex[hd-1]&&s.ex[hd-1].pair)hd--;
   startTimer(RT.sec,hd,j);
   let extra='';
   if(isCountEx(nm)){let cDone=0;for(let k=0;k<=j;k++){const st=x.sets[k];if(st&&st.done&&isCountEx(st.name||x.name))cDone+=num(st.reps)}const gRep=nm!==x.name?num((getCfg(nm)||{}).reps):num((x.supGoal||{}).reps);if(cDone>0)extra=' · Tổng '+cDone.toLocaleString('vi-VN')+(gRep>0?'/'+gRep.toLocaleString('vi-VN'):'')+' lần'+(gRep>0&&cDone>=gRep?' 🎉':'')}
   toast((t.wu?'🔥 Khởi động ':'Đã lưu set ')+x.sets.slice(0,j+1).filter(q=>!!q.wu===!!t.wu).length+extra+' · Nghỉ '+RT.sec+'s');
  }else toast('Đã bỏ lưu set '+(j+1));
  return 1
 }
 if(a==='fin'){const s=S.session;if(!s||!s.ex.some(x=>x.sets.some(t=>num(t.reps)>0)))return toast('Chưa có set nào để lưu'),1;s.fin=true;R();return 1}
 if(a==='fcan'){S.session.fin=false;R();return 1}
 if(a==='cancelgp'){stopTimer(false);if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Chắc chắn huỷ?';setTimeout(()=>{if(b){b.dataset.arm='';b.textContent='Huỷ nhóm'}},2500);return 1}const gid=S.session&&S.session.gid;if(gid)S.workouts=S.workouts.filter(w=>w.gid!==gid);S.session=null;save();R();toast('Đã huỷ nhóm đang nhập');return 1}
 if(a==='fsave'){stopTimer(false);const s=S.session;if(!s||!s.ex.some(x=>x.sets.some(t=>num(t.reps)>0)))return toast('Hãy thêm bài và nhập số rep trước khi lưu'),1;if(s.phase==='warmup'&&s.wuStart){s.wuAcc=(s.wuAcc||0)+Math.floor((Date.now()-s.wuStart)/1000);s.wuStart=0}if(s.phase==='work'&&s.wkStart){s.wkAcc=(s.wkAcc||0)+Math.floor((Date.now()-s.wkStart)/1000);s.wkStart=0}s.phase='paused';s.ex.forEach(x=>x.sets.forEach(t=>{if(num(t.reps)>0)t.done=true}));s.rate=true;sync();R();return 1}
 if(a==='delgp'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Xoá?';setTimeout(()=>{b.dataset.arm='';b.textContent='×'},2500);return 1}S.workouts=S.workouts.filter(w=>(w.gid||w.id)!==d.id);if(S.session&&S.session.gid===d.id)S.session=null;save();R();toast('Đã xoá nhóm');return 1}}
$('#ss').addEventListener('input',e=>{const d=e.target.dataset;if(d.sgE!=null){const x=S.session.ex[+d.sgE];if(x){x.supGoal=x.supGoal||{};x.supGoal[d.sgF]=e.target.value;setCfg(x.name,x.supGoal);sync();}return}if(d.f==null)return;const t=S.session.ex[+d.e].sets[+d.s];t[d.f]=e.target.value;if(t.done)sync();else save();const s=S.session;if(s){const a=s.ex.flatMap(x=>x.sets).filter(x=>x.done&&!x.wu&&num(x.reps)>0),v=a.reduce((m,x)=>m+(num(x.weight)>0?num(x.weight)*num(x.reps):0),0),lbl=$('#fr .mut');if(lbl)lbl.textContent=`${s.ex.length} bài · ${a.length} set đã xong${v?' · '+Math.round(v).toLocaleString('vi-VN')+' kg':''}`;const ex=s.ex[+d.e];if(ex){let cum=0,cumDone=0;ex.sets.forEach((st,k)=>{const ok=isCountEx(st.name||ex.name)&&num(st.reps)>0;if(ok){cum+=num(st.reps);if(st.done)cumDone+=num(st.reps)}const gRep=num((ex.supGoal||{}).reps);const el=$(`[data-jr-sum="${d.e}-${k}"]`);if(el){const v=st.done?cumDone:cum,hit=gRep>0&&v>=gRep;el.hidden=v<=0;el.className='jr-sum'+(st.done||hit?' done':'');el.innerHTML=`${st.done?'✓ Tổng sau set này:':'Tổng đến set này:'} <b>${v.toLocaleString('vi-VN')}${gRep>0?' / '+gRep.toLocaleString('vi-VN'):''} lần</b>${hit?' 🎉 Đạt mốc!':''}`;}});const gRep=num((ex.supGoal||{}).reps);const totEl=$(`[data-jr-tot="${d.e}"]`);if(totEl){const tv=cumDone>0?cumDone:cum;totEl.hidden=tv<=0&&gRep<=0;totEl.textContent=` · Tổng ${tv.toLocaleString('vi-VN')}${gRep>0?' / '+gRep.toLocaleString('vi-VN'):''} lần${gRep>0&&tv>=gRep?' ✓':''}`;}}}});
$('#ss').addEventListener('toggle',e=>{const d=e.target.dataset;if(e.target.id==='goals-panel'&&S.session)S.session.goalOpen=e.target.open;if(e.target.id==='wu-panel'&&S.session)S.session.wuOpen=e.target.open;if(d.e!=null&&S.session)S.session.ex[+d.e].o=e.target.open},true);
$('#ss').addEventListener('change',e=>{const el=e.target,d=el.dataset;if(!d.swDirect)return;const i=+d.e,j=+d.s,val=el.value,t=S.session.ex[i].sets[j];if(val==='__NEW__'){t.sw=true;rS();const inp=$(`[data-sw-in="${i}-${j}"]`);if(inp)inp.focus();return}t.name=val;t.sw=false;if(isRepOnly(val)){t.weight='';if(/nhảy\s*dây/i.test(val)&&!num(t.reps))t.reps=200}if(t.done)sync();else save();rS();toast('Đã đổi Set '+(j+1)+' sang “'+val+'”');});
$('#wn').addEventListener('keydown',e=>{if(e.key==='Enter')SA('addex',$('#wn'),e)});
const DEF_EX=['Squat','Bench Press','Deadlift','Nhảy dây','Hít đất','Kéo xà','Plank','Wall Sit'];
if(!Array.isArray(S.exercises))S.exercises=[...new Set([...DEF_EX,...S.workouts.map(w=>w.name)])];else{['Plank','Wall Sit'].forEach(n=>{if(!S.exercises.some(x=>x.toLowerCase()===n.toLowerCase()))S.exercises.push(n)})}
if(!S.exConfigs||typeof S.exConfigs!=='object')S.exConfigs={};
const getCfg=nm=>S.exConfigs[String(nm||'').trim().toLowerCase()]||null;
const setCfg=(nm,cfg)=>{const k=String(nm||'').trim().toLowerCase();if(!k)return;S.exConfigs[k]={sets:num(cfg.sets)||'',reps:num(cfg.reps)||'',weight:num(cfg.weight)||''};save()};
function getPrevEx(nm,curDate,curGid){
 const k=String(nm||'').trim().toLowerCase();if(!k)return null;
 const list=S.workouts.filter(w=>w.gid!==curGid&&(w.name||'').toLowerCase()===k&&(!curDate||w.date<=curDate)).sort((a,b)=>b.date.localeCompare(a.date));
 if(!list.length)return null;
 const w=list[0],st=sets(w).filter(t=>!t.wu);
 const use=st.length?st:sets(w);
 return{date:w.date,sets:use.length,maxW:Math.max(0,...use.map(t=>num(t.weight))),maxR:Math.max(0,...use.map(t=>num(t.reps)))};
}
function cmpBadge(nm,goal,curDate,curGid){
 const pv=getPrevEx(nm,curDate,curGid);
 if(!pv)return `<div class="cmp-line"><span class="mut">Chưa có buổi trước cho ${esc(nm)}</span></div>`;
 const tEx=isTimeEx(nm),rOnly=isRepOnly(nm),tw=num(goal&&goal.weight),tr=num(goal&&goal.reps);
 const prevTxt=tEx?`${pv.maxR}s (${pv.sets} set)`:rOnly?`${pv.maxR} lần (${pv.sets} set)`:`${pv.maxW}kg · ${pv.maxR} rep (${pv.sets} set)`;
 let diff='';
 if(rOnly&&tr>0){const d=tr-pv.maxR;if(d!==0)diff=` · <b style="color:${d>0?'var(--g)':'var(--w)'}">${d>0?'+':''}${d}${tEx?'s':' lần'}</b>`}
 else if(!rOnly&&(tw>0||tr>0)){const dw=tw>0?tw-pv.maxW:0,dr=tr>0?tr-pv.maxR:0;const pts=[];if(dw)pts.push((dw>0?'+':'')+dw+'kg');if(dr)pts.push((dr>0?'+':'')+dr+' rep');if(pts.length)diff=` · <b style="color:var(--g)">${pts.join(', ')}</b>`}
 return `<div class="cmp-line"><span>📊 Hôm trước (${fd(pv.date)}): <b>${prevTxt}</b></span>${diff}</div>`;
}
function rExDd(){const w=$('#ex-dd-wrap');if(!w)return;const wasOpen=w.querySelector('.exdd')?.open;w.innerHTML=`<details class="exdd"${wasOpen?' open':''}><summary>Chọn nhanh bài tập (${S.exercises.length})</summary><div class="exlist">`+(S.exercises.length?S.exercises.map((n,i)=>`<div class="exitem"><button type="button" class="expick" data-a="pickex" data-i="${i}">${esc(n)}</button><button type="button" class="x" data-a="delex" data-i="${i}" aria-label="Xoá bài khỏi danh sách">×</button></div>`).join(''):'<div class="mut" style="padding:10px 12px">Chưa có bài nào. Gõ tên bài bên dưới để thêm và lưu.</div>')+`</div></details>`;}
rExDd();
if($('#wcal-btn'))$('#wcal-btn').addEventListener('click',()=>{wCalOpen=!wCalOpen;rWCal()});
if($('#wfd-clr'))$('#wfd-clr').addEventListener('click',()=>{wfdVal='';rWo()});
if($('#wcal'))$('#wcal').addEventListener('click',e=>{
 const nav=e.target.closest('[data-cal-nav]');
 if(nav){const[y,m]=wCalYM.split('-').map(Number);const d=new Date(y,m-1+(+nav.dataset.calNav),1);wCalYM=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;rWCal();return}
 const day=e.target.closest('[data-cal-d]');
 if(day){const ds=day.dataset.calD;wfdVal=(wfdVal===ds?'':ds);rWo()}
});

$('#bf').innerHTML=`<div><label>Ngày đo</label><input id="f-date" type="date" value="${T}"></div><div><label>Dáng người</label><input id="f-soma" placeholder="VD: Cân đối"></div>`+M.map(m=>`<div><label>${m[1]}${m[2]?' ('+m[2]+')':''}</label><input id="f-${m[0]}" type="number" step="0.1" inputmode="decimal"></div>`).join('');

// ==================== NHẮC CÂN ĐO CHỈ SỐ (THỨ 6 - 06:00 SÁNG) ====================
if(!S.weighRem||typeof S.weighRem!=='object')S.weighRem={enabled:true,day:5,time:'06:00'};
const CAP_WD={0:1,1:2,2:3,3:4,4:5,5:6,6:7}; // Capacitor weekday: 1=Sun .. 6=Fri .. 7=Sat
const VN_WD={1:'Thứ 2',2:'Thứ 3',3:'Thứ 4',4:'Thứ 5',5:'Thứ 6',6:'Thứ 7',0:'Chủ nhật'};
const ICS_WD={1:'MO',2:'TU',3:'WE',4:'TH',5:'FR',6:'SA',0:'SU'};

async function scheduleApkWeighReminder(notify){
 const wr=S.weighRem,LN=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;
 if(!LN)return false;
 try{
  const perm=await LN.requestPermissions();
  if(perm&&perm.display==='denied'){if(notify)toast('Bạn chưa cấp quyền thông báo cho app GYM');return false}
  if(LN.createChannel){
   await LN.createChannel({id:'gym_weigh_channel',name:'Nhắc cân đo MovingLife',description:'Thông báo nhắc cân đo định kỳ kèm huy hiệu',importance:4,vibration:true,lights:true});
  }
  await LN.cancel({notifications:[{id:606}]});
  if(wr.enabled){
   const[hh,mm]=(wr.time||'06:00').split(':').map(x=>parseInt(x,10)||0);
   await LN.schedule({notifications:[{
    id:606,
    channelId:'gym_weigh_channel',
    title:'GYM · Đến giờ cân đo chỉ số MovingLife!',
    body:'Sáng nay hãy lên cân đo và chụp ảnh báo cáo cập nhật chỉ số cơ thể nhé!',
    schedule:{on:{weekday:CAP_WD[wr.day]??6,hour:hh,minute:mm},repeats:true,allowWhileIdle:true}
   }]});
   if(notify)toast(`Đã đặt thông báo APK: ${VN_WD[wr.day]} lúc ${wr.time}`);
  }else if(notify){
   toast('Đã tắt thông báo nhắc cân đo trên điện thoại');
  }
  return true;
 }catch(e){return false}
}

function downloadWeighIcs(){
 const wr=S.weighRem,[hh,mm]=(wr.time||'06:00').split(':');
 const st=T.replace(/-/g,'')+'T'+(hh||'06')+(mm||'00')+'00';
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//GYM//VN','BEGIN:VEVENT','SUMMARY:Cân đo chỉ số MovingLife','DESCRIPTION:Lên cân MovingLife và chụp ảnh báo cáo vào app GYM!','DTSTART:'+st,'DURATION:PT15M','RRULE:FREQ=WEEKLY;BYDAY='+(ICS_WD[wr.day]||'FR'),'BEGIN:VALARM','TRIGGER:-PT0M','ACTION:DISPLAY','DESCRIPTION:Đến giờ cân đo MovingLife!','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const b=new Blob([ics],{type:'text/calendar;charset=utf-8;'}),u=URL.createObjectURL(b),a=document.createElement('a');
 a.href=u;a.download='nhac_can_do_movinglife.ics';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(u);
 toast('Đã tải file lịch nhac_can_do_movinglife.ics');
}

function rWeighRem(){
 const box=$('#weigh-rem-card');if(!box)return;
 const wasOpen=!!(box.querySelector('#wr-dd')&&box.querySelector('#wr-dd').open);
 const wr=S.weighRem;
 const isApk=!!(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications);
 const subTxt=wr.enabled?`${VN_WD[wr.day]} hàng tuần lúc ${wr.time}${isApk?' · Thông báo APK':' · Trên trình duyệt'}`:'Đang tắt';
 box.innerHTML=`<details id="wr-dd"${wasOpen?' open':''}><summary class="row" style="margin-bottom:0"><div><b>🔔 Nhắc cân đo chỉ số</b><div class="mut" style="font-weight:400">${subTxt}</div></div><span class="mut" id="wr-chev">${wasOpen?'▴':'▾'}</span></summary><div style="margin-top:10px"><div class="row" style="margin-bottom:8px"><span class="mut">Bật nhắc lịch hàng tuần</span><label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer"><input id="wr-on" type="checkbox" ${wr.enabled?'checked':''} style="width:20px;min-height:20px;accent-color:var(--ac)"></label></div>`
 +`<div class="g2" style="margin-bottom:8px"><div><label>Ngày nhắc</label><select id="wr-day" style="width:100%;max-width:none">${[5,6,0,1,2,3,4].map(d=>`<option value="${d}"${wr.day===d?' selected':''}>${VN_WD[d]}</option>`).join('')}</select></div><div><label>Giờ nhắc</label><input id="wr-time" type="time" value="${wr.time||'06:00'}"></div></div>`
 +`<div class="row" style="margin:0;gap:6px;justify-content:flex-start"><button type="button" class="btn s" data-a="wrtest" style="min-height:36px;padding:6px 12px;font-size:13px">Thử thông báo</button><button type="button" class="btn s" data-a="wrics" style="min-height:36px;padding:6px 12px;font-size:13px">Thêm vào Lịch (.ics)</button></div></div></details>`;
 $('#wr-dd').addEventListener('toggle',()=>{const c=$('#wr-chev');if(c)c.textContent=$('#wr-dd').open?'▴':'▾'});
 $('#wr-on').addEventListener('change',e=>{S.weighRem.enabled=e.target.checked;save();rWeighRem();scheduleApkWeighReminder(true)});
 $('#wr-day').addEventListener('change',e=>{S.weighRem.day=+e.target.value;save();rWeighRem();scheduleApkWeighReminder(true)});
 $('#wr-time').addEventListener('change',e=>{S.weighRem.time=e.target.value||'06:00';save();rWeighRem();scheduleApkWeighReminder(true)});
 rNotifBadge();
}
if(!Array.isArray(S.notifs))S.notifs=[];
function pushZaloNotif(title,body){
 const id='n-'+T;
 if(!S.notifs.some(n=>n.id===id&&!n.read)){
  S.notifs.unshift({id,title,body,date:T,read:false});
  if(S.notifs.length>10)S.notifs.length=10;
  save();
 }
 rNotifBadge();
}
function checkTodayWeighNotif(){
 const wr=S.weighRem;if(!wr||!wr.enabled)return;
 const dow=new Date(T+'T00:00:00').getDay();
 const weighedToday=S.healthLogs.some(l=>l.date===T);
 if(dow===wr.day&&!weighedToday&&S.lastReadWeigh!==T){
  pushZaloNotif('Đến giờ cân đo MovingLife!','Hôm nay là '+VN_WD[wr.day]+' ('+wr.time+'). Hãy lên cân và chụp ảnh báo cáo nhé!');
 }
}
function rNotifBadge(){
 const unread=S.notifs.filter(n=>!n.read).length;
 ['#hdr-badge','#nav-badge'].forEach(sel=>{const el=$(sel);if(!el)return;el.hidden=!unread;el.textContent=unread>9?'9+':String(unread)});
 const nl=$('#notif-list');if(!nl)return;
 nl.innerHTML=S.notifs.length?S.notifs.map(n=>`<div class="it"><div class="l"><b>${n.read?'':'<span style="color:#ff2d55">● </span>'}${esc(n.title)}</b><span class="mut">${esc(n.body)} · ${fd(n.date)}</span></div></div>`).join(''):'<div class="mut">Không có thông báo mới.</div>';
}

{const VWD=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'],hr=new Date().getHours();$('#today').textContent=VWD[new Date(T+'T00:00:00').getDay()]+', '+fd(T)+' · No pain no gain';$('#hello').textContent=(hr<11?'Chào buổi sáng':hr<14?'Chào buổi trưa':hr<18?'Chào buổi chiều':'Chào buổi tối')+' 💪'}checkTodayWeighNotif();R();scheduleApkWeighReminder(false);

if($('#bd-view'))$('#bd-view').addEventListener('toggle',()=>{const c=$('#bd-chev');if(c)c.textContent=$('#bd-view').open?'▴':'▾'});

document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(RT.run)tickRestClock();if(!RT.run)cancelRestNotifs();checkExact()});
window.addEventListener('focus',()=>{if(RT.run)tickRestClock()});

if($('#rs-file'))$('#rs-file').addEventListener('change',async e=>{
 const f0=e.target.files&&e.target.files[0];e.target.value='';if(!f0)return;
 try{
  const txt=await f0.text(),p=JSON.parse(txt);
  if(!(p&&p.profile&&Array.isArray(p.healthLogs)&&Array.isArray(p.workouts)))throw 0;
  S=p;
  S.workouts=S.workouts.map(w=>Array.isArray(w.setsList)&&w.setsList.length?w:{id:w.id,date:w.date||T,name:w.name||'Bài tập',setsList:Array.from({length:Math.max(1,num(w.sets))},()=>({weight:num(w.weight),reps:num(w.reps)}))});
  save();R();toast('Đã khôi phục dữ liệu thành công!');
 }catch(err){toast('Tệp backup không hợp lệ')}
});

function fitHome(){const hm=$('#t-home');if(!hm||!hm.classList.contains('on'))return;const nav=document.querySelector('nav'),top=hm.getBoundingClientRect().top+window.scrollY,wr=$('.wrap'),pb=wr?parseFloat(getComputedStyle(wr).paddingBottom)||0:0,av=Math.floor(window.innerHeight-top-pb);hm.style.setProperty('--hh',Math.max(av,560)+'px');const hc=$('#hc');if(hc&&Math.abs((hc._h||0)-hc.clientHeight)>4){hc._h=hc.clientHeight;rHome()}}
let fitT=0;const fitSoon=()=>{clearTimeout(fitT);fitT=setTimeout(fitHome,60)};
window.addEventListener('resize',fitSoon);document.addEventListener('click',fitSoon);document.addEventListener('toggle',fitSoon,true);
fitHome();setTimeout(fitHome,300);
})();
