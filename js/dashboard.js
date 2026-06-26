/* dashboard.js - FIXED */
const _sess=(()=>{
  try{
    const s=JSON.parse(localStorage.getItem('al_session')||'null');
    if(!s){window.location.href='login.html';return null;}
    if(s.expiry&&new Date(s.expiry)<new Date())s.plan='free';
    return s;
  }catch(e){window.location.href='login.html';return null;}
})();
const _login=_sess?.login||'';
const _name=_sess?.name||'Foydalanuvchi';
const _plan=_sess?.plan||'free';

document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.u-name').forEach(e=>e.textContent=_name);
  document.querySelectorAll('.u-initial').forEach(e=>e.textContent=(_name[0]||'U').toUpperCase());
  document.querySelectorAll('.u-plan').forEach(e=>{e.textContent=_plan.toUpperCase();e.className='sb-plan-tag u-plan tag-'+_plan;});
  loadStats();
  loadModules('english');
  document.getElementById('aiInput')?.addEventListener('keydown',e=>{if(e.key==='Enter')sendChat();});
});

function canAccess(i){return _plan==='pro'||_plan==='premium'||i<2;}
function resultsKey(s){return 'al_results_'+_login+'_'+s;}
function getResults(s){try{return JSON.parse(localStorage.getItem(resultsKey(s))||'[]');}catch{return[];}}
function logout(){localStorage.removeItem('al_session');window.location.href='../index.html';}
function toggleSidebar(){document.getElementById('sidebar')?.classList.toggle('open');}

function loadStats(){
  let total=0,scores=[];
  ['english','math','history'].forEach(s=>{
    const r=getResults(s);total+=r.length;
    r.forEach(x=>{if(typeof x.percent==='number')scores.push(x.percent);});
  });
  const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):null;
  const best=scores.length?Math.max(...scores):null;
  setEl('statTests',total);setEl('statAvg',avg!==null?avg+'%':'—');
  setEl('statBest',best!==null?best+'%':'—');setEl('statPlan',_plan.toUpperCase());
  ['english','math','history'].forEach(s=>{
    const el=document.getElementById('bar_'+s);
    if(el)el.style.width=Math.min(getResults(s).length/20,1)*100+'%';
  });
  const ub=document.getElementById('upgradeBanner');
  if(ub)ub.style.display=_plan==='free'?'':'none';
  renderRecent();
}

function renderRecent(){
  const c=document.getElementById('recentResults');if(!c)return;
  let all=[];
  ['english','math','history'].forEach(s=>getResults(s).forEach(r=>all.push({...r,subj:s})));
  all.sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));
  all=all.slice(0,10);
  if(!all.length){c.innerHTML='<div style="padding:2rem;text-align:center;color:var(--text2)">Hali test ishlanmagan 🚀</div>';return;}
  const icons={english:'🇬🇧',math:'📐',history:'📜'};
  c.innerHTML='<div class="rt-head"><div>Test</div><div>Sana</div><div>Natija</div><div>%</div></div>'+
    all.map(r=>{const cls=r.percent>=70?'pill-high':r.percent>=40?'pill-mid':'pill-low';
      return '<div class="rt-row"><div style="font-weight:600">'+icons[r.subj]+' '+(r.name||'Test')+'</div><div style="color:var(--text2);font-size:12px">'+(r.date||'—')+'</div><div>'+(r.correct||0)+'/'+(r.total||30)+'</div><div><span class="pill '+cls+'">'+(r.percent||0)+'%</span></div></div>';
    }).join('');
}

function setEl(id,v){const e=document.getElementById(id);if(e)e.textContent=v;}

let _currentSubj='english';
function loadModules(subj){
  _currentSubj=subj||'english';
  // Update tab styles
  document.querySelectorAll('.subj-tab').forEach(t=>{
    const active=t.dataset.subj===_currentSubj;
    t.style.cssText='border:2px solid '+(active?'var(--purple)':'var(--border)')+';background:'+(active?'var(--purpleD)':'transparent')+';color:'+(active?'var(--purple)':'var(--text2)')+';font-weight:'+(active?'700':'500')+';padding:6px 14px;border-radius:9px;cursor:pointer;font-size:13px;transition:all .2s;';
  });
  const grid=document.getElementById('modulesGrid');
  if(!grid)return;
  if(typeof SUBJECTS==='undefined'){
    grid.innerHTML='<div style="color:var(--red);padding:20px;grid-column:1/-1">❌ Savollar yuklanmadi. Sahifani yangilang (F5).</div>';
    return;
  }
  const sd=SUBJECTS[_currentSubj];if(!sd){return;}
  const color=sd.color;
  const results=getResults(_currentSubj);
  const doneMap={};
  results.forEach(r=>{if(!doneMap[r.mod]||r.percent>doneMap[r.mod])doneMap[r.mod]=r.percent;});
  grid.innerHTML='';
  for(let i=1;i<=20;i++){
    const locked=!canAccess(i-1);
    const pct=doneMap[i]||0;
    const card=document.createElement('div');
    card.style.cssText='background:var(--card);border:1.5px solid '+(locked?'var(--border)':color+'33')+';border-radius:12px;padding:16px;cursor:'+(locked?'not-allowed':'pointer')+';transition:all .2s;position:relative;'+(locked?'opacity:0.6':'');
    card.innerHTML=
      '<div style="color:'+color+';font-size:11px;font-weight:700;letter-spacing:.05em;margin-bottom:6px">MOD '+String(i).padStart(2,'0')+'</div>'+
      '<div style="font-size:14px;font-weight:700;color:var(--text);margin-bottom:6px;line-height:1.3">'+(sd.modules[i]||'Modul '+i)+'</div>'+
      '<div style="font-size:12px;color:var(--text3);margin-bottom:10px">30 savol · 30 daqiqa'+(pct?' · <span style="color:var(--green);font-weight:700">'+pct+'%</span>':'')+'</div>'+
      '<div style="height:4px;background:var(--border);border-radius:2px;overflow:hidden"><div style="width:'+pct+'%;height:100%;background:'+color+';border-radius:2px"></div></div>'+
      (locked?'<div style="position:absolute;top:10px;right:12px;font-size:16px">🔒</div>':'');
    if(!locked){
      card.addEventListener('mouseenter',()=>card.style.transform='translateY(-3px)');
      card.addEventListener('mouseleave',()=>card.style.transform='');
      card.addEventListener('click',()=>window.location.href='test.html?s='+_currentSubj+'&m='+i);
    } else {
      card.addEventListener('click',()=>showToast('🔒 Pro yoki Premium kerak!','err'));
    }
    grid.appendChild(card);
  }
  const fw=document.getElementById('freeWarning');
  if(fw)fw.style.display=_plan==='free'?'':'none';
}

function loadStatsView(){
  const c=document.getElementById('statsContent');if(!c)return;
  let html='';
  const labels={english:'🇬🇧 Ingliz tili',math:'📐 Matematika',history:'📜 Tarix'};
  ['english','math','history'].forEach(s=>{
    const r=getResults(s);if(!r.length)return;
    const avg=Math.round(r.reduce((a,x)=>a+(x.percent||0),0)/r.length);
    const best=Math.max(...r.map(x=>x.percent||0));
    html+='<div style="margin-bottom:28px"><div class="section-h">'+labels[s]+'</div>'+
      '<div class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:14px">'+
      '<div class="stat-card"><div class="stat-val">'+r.length+'</div><div class="stat-lbl">Testlar</div></div>'+
      '<div class="stat-card"><div class="stat-val">'+avg+'%</div><div class="stat-lbl">O\'rtacha</div></div>'+
      '<div class="stat-card"><div class="stat-val">'+best+'%</div><div class="stat-lbl">Eng yaxshi</div></div></div>'+
      '<div class="results-table"><div class="rt-head"><div>Test</div><div>Sana</div><div>Natija</div><div>%</div></div>'+
      r.slice().reverse().slice(0,8).map(x=>{const cls=x.percent>=70?'pill-high':x.percent>=40?'pill-mid':'pill-low';
        return '<div class="rt-row"><div style="font-size:13px;font-weight:600">'+(x.name||'Test')+'</div><div style="font-size:12px;color:var(--text2)">'+(x.date||'—')+'</div><div>'+(x.correct||0)+'/'+(x.total||30)+'</div><div><span class="pill '+cls+'">'+(x.percent||0)+'%</span></div></div>';
      }).join('')+'</div></div>';
  });
  c.innerHTML=html||'<div style="color:var(--text2);text-align:center;padding:3rem">Hali natijalar yo\'q 📊</div>';
}

const GROQ_KEY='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';
let chatHistory=[{role:'system',content:'Sen AriseLabs AI yordamchisisisan. DTM imtihoniga tayyorlanayotgan o\'quvchilarga Matematika, Ingliz tili va Tarix bo\'yicha yordam ber. Qisqa va aniq javob ber.'}];
async function sendChat(){
  const inp=document.getElementById('aiInput');
  const msg=inp?.value?.trim();if(!msg)return;inp.value='';
  addAiMsg(msg,'user');const tid='t'+Date.now();addAiMsg('⏳...','bot',tid);
  chatHistory.push({role:'user',content:msg});
  try{
    const res=await fetch('https://api.groq.com/openai/v1/chat/completions',{
      method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+GROQ_KEY},
      body:JSON.stringify({model:'llama-3.3-70b-versatile',messages:chatHistory,max_tokens:600})
    });
    const data=await res.json();const reply=data.choices?.[0]?.message?.content;
    document.getElementById(tid)?.remove();
    if(reply){addAiMsg(reply,'bot');chatHistory.push({role:'assistant',content:reply});}
    else addAiMsg('Xatolik. Qayta urining.','bot');
  }catch(e){document.getElementById(tid)?.remove();addAiMsg('Internet xatoligi.','bot');}
}
function addAiMsg(text,type,id){
  const c=document.getElementById('aiMsgs');if(!c)return;
  const d=document.createElement('div');
  d.style.cssText='max-width:85%;padding:10px 14px;border-radius:'+(type==='user'?'12px 4px 12px 12px':'4px 12px 12px 12px')+';font-size:13px;line-height:1.6;align-self:'+(type==='user'?'flex-end':'flex-start')+';background:'+(type==='user'?'var(--purple)':'var(--purpleD)')+';color:'+(type==='user'?'#fff':'var(--text)')+';word-break:break-word;margin-bottom:4px;';
  d.textContent=text;if(id)d.id=id;c.appendChild(d);c.scrollTop=c.scrollHeight;
}
