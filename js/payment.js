/* payment.js */
const PROMO_CODES={'ARISE10':10,'DTM2025':15,'WELCOME20':20,'ARISELABS':25};
let _baseprice=36000, _finalprice=36000, _plan='pro';

function selectPlanTab(plan){
  _plan=plan;
  _baseprice=plan==='premium'?76000:36000;
  _finalprice=_baseprice;
  document.querySelectorAll('.plan-tab').forEach(t=>t.classList.toggle('active',t.dataset.plan===plan));
  document.querySelectorAll('.plan-tab').forEach(t=>t.classList.toggle('premium',t.dataset.plan==='premium'&&t.classList.contains('active')));
  const n=document.getElementById('pbName');
  const p=document.getElementById('pbPrice');
  const desc=document.getElementById('payDesc');
  const amnt=document.getElementById('amountVal');
  if(n) n.textContent=plan==='premium'?'Premium':'Pro';
  if(p) p.textContent=_baseprice.toLocaleString('uz-UZ')+' UZS/oy';
  if(desc) desc.textContent=`Kartaga aynan ${_baseprice.toLocaleString('uz-UZ')} UZS yuboring`;
  if(amnt) amnt.textContent=_baseprice.toLocaleString('uz-UZ')+' UZS';

  // update telegram button
  const sess=JSON.parse(localStorage.getItem('al_session')||'null');
  const login=sess?.login||'login';
  const tgMsg=encodeURIComponent(`Salom! ${plan==='premium'?'Premium':'Pro'} rejani to'ladim.\nLogin: ${login}\nIltimos, hisobimni faollashtiring.`);
  const tgBtn=document.getElementById('tgBtn');
  if(tgBtn) tgBtn.href=`https://t.me/meloneex?text=${tgMsg}`;

  document.getElementById('promoMsg').textContent='';
  document.getElementById('promoInput').value='';
}

function applyPromo(){
  const code=document.getElementById('promoInput')?.value?.trim()?.toUpperCase();
  const msg=document.getElementById('promoMsg');
  if(!code){msg.textContent='Promo kodni kiriting!';msg.style.color='var(--red)';return;}
  if(PROMO_CODES[code]){
    const disc=PROMO_CODES[code];
    _finalprice=Math.round(_baseprice*(1-disc/100));
    msg.textContent=`✅ ${disc}% chegirma! Yangi narx: ${_finalprice.toLocaleString('uz-UZ')} UZS`;
    msg.style.color='var(--green)';
    const amnt=document.getElementById('amountVal');
    if(amnt) amnt.textContent=_finalprice.toLocaleString('uz-UZ')+' UZS';
  } else {
    msg.textContent='Promo kod topilmadi ✗';
    msg.style.color='var(--red)';
  }
}

function copyText(text,btnId){
  navigator.clipboard.writeText(text).then(()=>{
    const b=document.getElementById(btnId);
    if(!b) return;
    const orig=b.textContent;
    b.textContent='✓ Nusxalandi';
    b.classList.add('copied');
    setTimeout(()=>{b.textContent=orig;b.classList.remove('copied');},2000);
  }).catch(()=>{
    const ta=document.createElement('textarea');
    ta.value=text;document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);
    showToast('Nusxalandi ✓','ok');
  });
}

document.addEventListener('DOMContentLoaded',()=>selectPlanTab('pro'));
