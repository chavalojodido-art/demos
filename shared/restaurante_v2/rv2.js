/* Plantilla restaurante v2 — JS compartido: carrito, pedido estructurado (WhatsApp/SMS), reservas, horario, PWA. */
(function(){
const D=JSON.parse(document.getElementById('rdata').textContent);
const T=D.t; const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='rv2cart:'+D.slug; let cart={};
try{cart=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const items={}; D.items.forEach(i=>items[i.id]=i);
const money=v=>D.moneda+(Math.round(v*100)/100).toFixed(2);
function save(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
function count(){return Object.values(cart).reduce((a,b)=>a+b,0)}
function total(){let t=0,np=false;for(const id in cart){const it=items[id];if(!it)continue;if(it.precio==null)np=true;else t+=it.precio*cart[id]}return{t,np}}
function toast(m){const e=$('.toast');e.textContent=m;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1600)}
function ctrl(id){const q=cart[id]||0;return q?`<div class="qty"><button data-dec="${id}" aria-label="-">−</button><span>${q}</span><button data-inc="${id}" aria-label="+">+</button></div>`:`<button class="add" data-inc="${id}">${T.add}</button>`}
function paint(){
  $$('[data-ctrl]').forEach(el=>el.innerHTML=ctrl(el.dataset.ctrl));
  const n=count(),{t,np}=total(); const bar=$('.cartbar');
  bar.classList.toggle('show',n>0); $('.dock').classList.toggle('hide',n>0);
  bar.querySelector('.n').textContent=n+' '+(n==1?T.item:T.items);
  bar.querySelector('.pill').textContent=(t?money(t):'')+(np?(t?' + ':'')+T.tbd:'');
}
document.addEventListener('click',e=>{
  const inc=e.target.closest('[data-inc]'),dec=e.target.closest('[data-dec]');
  if(inc){const id=inc.dataset.inc;cart[id]=(cart[id]||0)+1;save();paint();if(cart[id]==1)toast('✓ '+items[id].nombre);if($('#cart').classList.contains('open'))renderCart();}
  if(dec){const id=dec.dataset.dec;cart[id]=(cart[id]||0)-1;if(cart[id]<=0)delete cart[id];save();paint();if($('#cart').classList.contains('open'))renderCart();}
  const op=e.target.closest('[data-open]');if(op){e.preventDefault();openSheet(op.dataset.open)}
  if(e.target.closest('[data-close]'))closeSheets();
});
function openSheet(id){if(id=='cart')renderCart();$('#'+id).classList.add('open');document.body.style.overflow='hidden'}
function closeSheets(){$$('.sheet').forEach(s=>s.classList.remove('open'));document.body.style.overflow=''}
let mode='pickup';
function renderCart(){
  const box=$('#cartlines');const ids=Object.keys(cart);
  if(!ids.length){box.innerHTML=`<p class="note">${T.empty}</p>`;$('#carttot').textContent='';return}
  box.innerHTML=ids.map(id=>{const it=items[id];const q=cart[id];return `<div class="ln"><div><div class="nm">${it.nombre}</div><small>${it.precio!=null?money(it.precio)+' × '+q:T.tbd}</small></div><div data-ctrl="${id}">${ctrl(id)}</div></div>`}).join('');
  const {t,np}=total();$('#carttot').innerHTML=`<span>${T.subtotal}</span><span>${t?money(t):''}${np?(t?' + ':'')+T.tbd:''}</span>`;
}
$$('#cart .seg button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;$$('#cart .seg button').forEach(x=>x.classList.toggle('on',x==b));$('#addrf').style.display=mode=='delivery'?'block':'none'});
function orderText(){
  const L=[`${T.neworder} — ${D.nombre}`,''];
  for(const id in cart){const it=items[id];L.push(`${cart[id]}× ${it.nombre}${it.precio!=null?' — '+money(it.precio*cart[id]):' — '+T.tbd}`)}
  const {t,np}=total();L.push('',`${T.subtotal}: ${t?money(t):''}${np?(t?' + ':'')+T.tbd:''}`);
  L.push(`${T.type}: ${mode=='pickup'?T.pickup:T.delivery}`);
  const loc=$('#cloc');if(loc&&loc.value)L.push(`${T.location}: ${loc.value}`);
  const nm=$('#cname').value.trim(),ph=$('#cphone').value.trim(),ad=$('#caddr').value.trim(),nt=$('#cnotes').value.trim();
  if(nm)L.push(`${T.name}: ${nm}`);if(ph)L.push(`${T.phone}: ${ph}`);if(mode=='delivery'&&ad)L.push(`${T.address}: ${ad}`);if(nt)L.push(`${T.notes}: ${nt}`);
  L.push('',T.sentfrom);return L.join('\n');
}
function sendTo(canal,text){
  if(canal=='tel'){
    const num=(D.telefono||'').replace(/\D/g,'');
    try{navigator.clipboard.writeText(text).catch(()=>{})}catch(e){}
    toast(T.copied||'Order copied');
    setTimeout(()=>{location.href='tel:+'+num},900);
    return;
  }
  const num=(canal=='whatsapp'?D.whatsapp:D.sms||D.telefono||'').replace(/[^\d+]/g,'');
  if(canal=='whatsapp'){location.href='https://wa.me/'+num.replace('+','')+'?text='+encodeURIComponent(text)}
  else{const sep=/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?';location.href='sms:'+num+sep+'body='+encodeURIComponent(text)}
}
$('#sendorder').onclick=()=>{if(!count()){toast(T.empty);return}sendTo(D.canal,orderText())};
const rf=$('#rform');if(rf)rf.onsubmit=e=>{e.preventDefault();const f=new FormData(rf);
  const L=[`${T.newres} — ${D.nombre}`,'',`${T.name}: ${f.get('n')||''}`,`${T.date}: ${f.get('d')||''}`,`${T.time}: ${f.get('h')||''}`,`${T.guests}: ${f.get('g')||''}`];
  if(f.get('l'))L.push(`${T.location}: ${f.get('l')}`);if(f.get('c'))L.push(`${T.notes}: ${f.get('c')}`);L.push('',T.sentfrom);sendTo(D.canal,L.join('\n'))};
/* horario: abierto/cerrado hoy */
const days=['sun','mon','tue','wed','thu','fri','sat'];
function fmt(h){let [a,b]=h.split(':').map(Number);const ap=a>=12?'pm':'am';a=a%12||12;return a+(b?':'+String(b).padStart(2,'0'):'')+ap}
$$('[data-hours]').forEach(el=>{const H=JSON.parse(el.dataset.hours);const now=new Date();const k=days[now.getDay()];const v=H[k];
  if(!v||v=='closed'){el.innerHTML=`<span class="dot off"></span>${T.closedtoday}`;return}
  const [o,c]=v.split('-');const m=now.getHours()*60+now.getMinutes();const toM=s=>{const[a,b]=s.split(':').map(Number);return a*60+b};
  const open=m>=toM(o)&&m<toM(c);el.innerHTML=`<span class="dot ${open?'':'off'}"></span>${open?T.opennow:T.closednow} · ${T.today} ${fmt(o)}–${fmt(c)}`});
$$('table.hours tr[data-d]').forEach(tr=>{if(tr.dataset.d==days[new Date().getDay()])tr.classList.add('today')});
/* tabs activos */
const tabs=$$('.tab');tabs.forEach(t=>t.onclick=()=>{document.getElementById(t.dataset.go).scrollIntoView({behavior:'smooth'})});
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){tabs.forEach(t=>t.classList.toggle('on',t.dataset.go==en.target.id));const on=$('.tab.on');on&&on.scrollIntoView({inline:'center',block:'nearest'})}}),{rootMargin:'-120px 0px -70% 0px'});
  $$('.cat').forEach(c=>io.observe(c));
  const rv=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');rv.unobserve(en.target)}}),{threshold:.12});
  $$('.reveal').forEach(e=>rv.observe(e));
}else $$('.reveal').forEach(e=>e.classList.add('in'));
/* PWA */
let dp;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e});
const ib=$('#install');if(ib)ib.onclick=()=>{if(dp){dp.prompt();dp=null}else toast(/iPhone|iPad/.test(navigator.userAgent)?T.ioshint:T.installhint)};
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
paint();
})();
