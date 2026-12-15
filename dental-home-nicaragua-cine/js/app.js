'use strict';
(() => {
const WA = 'https://wa.me/50558269885';
const waLink = m => WA + '?text=' + encodeURIComponent(m);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const body = document.body;

/* ---------- Loader ---------- */
const bar = document.getElementById('loader-bar');
let pct = 0;
const tick = setInterval(() => { pct = Math.min(pct + 7 + Math.random() * 12, 92); if (bar) bar.style.width = pct + '%'; }, 120);
let done = false;
function finish() {
  if (done) return; done = true; clearInterval(tick);
  if (bar) bar.style.width = '100%';
  setTimeout(() => { body.classList.add('loaded'); body.classList.remove('is-loading'); }, reduced ? 0 : 280);
}
const t0 = performance.now();
window.addEventListener('load', () => setTimeout(finish, reduced ? 0 : Math.max(0, 1300 - (performance.now() - t0))));
setTimeout(finish, 2600);

/* ---------- Banner ---------- */
document.getElementById('dismiss-demo').addEventListener('click', () => { document.getElementById('demo-banner').hidden = true; });

/* ---------- WhatsApp links por servicio ---------- */
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* ---------- Reveal ---------- */
const revealEls = document.querySelectorAll('.step, .serv, .stat, .gal-track figure, .agenda-grid > *, .asis-grid > *, .test-grid > *, .contact-grid > *');
if ('IntersectionObserver' in window && !reduced) {
  revealEls.forEach((el, i) => { el.classList.add('reveal'); el.style.transitionDelay = ((i % 4) * 90) + 'ms'; });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  revealEls.forEach(el => io.observe(el));
}

/* ---------- Contadores ---------- */
const fmt = new Intl.NumberFormat('es-NI');
function runCount(el) {
  const end = Number(el.dataset.count), miles = el.dataset.format === 'miles';
  if (reduced) { el.textContent = miles ? fmt.format(end) : end; return; }
  const t0 = performance.now(), dur = 1600;
  const step = t => { const p = Math.min((t - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3))); el.textContent = miles ? fmt.format(v) : v; if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const counters = document.querySelectorAll('[data-count]');
if ('IntersectionObserver' in window) {
  const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } }), { threshold: .6 });
  counters.forEach(c => co.observe(c));
} else counters.forEach(runCount);

/* ---------- Parallax de objetos + scroll-scrubbing ---------- */
const floats = [...document.querySelectorAll('.float')];
const scrub = document.getElementById('recorrido');
const video = document.getElementById('scrub-video');
const sbar = document.getElementById('scrub-bar');
const caps = [...document.querySelectorAll('.scrub-captions li')];
let ticking = false, target = 0, current = 0, vReady = false;

if (reduced) {
  scrub.classList.add('static'); video.controls = true; video.preload = 'metadata';
  caps.forEach(c => c.classList.add('on'));
} else {
  const prime = () => { if (vReady) return; vReady = true; const p = video.play(); if (p) p.then(() => video.pause()).catch(() => {}); };
  video.addEventListener('loadedmetadata', () => { vReady = false; prime(); });
  window.addEventListener('touchstart', prime, { once: true, passive: true });
}

function onScroll() {
  const y = window.scrollY;
  if (!reduced) floats.forEach(f => { f.style.transform = `translate3d(0, ${-y * Number(f.dataset.depth)}px, 0)`; });
  if (!reduced && scrub) {
    const r = scrub.getBoundingClientRect(), total = r.height - window.innerHeight;
    target = Math.min(Math.max(-r.top / total, 0), 1);
  }
  ticking = false;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

function loop() {
  if (!reduced && video.duration) {
    current += (target - current) * 0.18;
    const t = current * (video.duration - 0.05);
    if (Math.abs(video.currentTime - t) > 0.03 && !video.seeking) video.currentTime = t;
    sbar.style.width = (current * 100).toFixed(1) + '%';
    caps.forEach(c => c.classList.toggle('on', current >= Number(c.dataset.at)));
  }
  requestAnimationFrame(loop);
}
if (!reduced) requestAnimationFrame(loop);

/* ---------- Agenda ---------- */
const form = document.getElementById('booking-form');
const day = document.getElementById('day');
const preview = document.getElementById('message-preview');
const dl = new Intl.DateTimeFormat('es-NI', { timeZone: 'America/Managua', weekday: 'long', day: 'numeric', month: 'long' });
const base = new Date();
for (let i = 1, n = 0; n < 7 && i < 14; i++) {
  const d = new Date(base.getTime() + i * 864e5);
  const wd = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Managua', weekday: 'short' }).format(d);
  if (wd === 'Sun') continue;
  const l = dl.format(d); day.add(new Option(l.charAt(0).toUpperCase() + l.slice(1), l)); n++;
}
function msg() {
  const f = new FormData(form), v = (k, fb = 'Por elegir') => (f.get(k) || '').trim() || fb;
  return ['Hola Dental Home 👋 Quiero agendar una cita.', '• Tratamiento: ' + v('treatment'), '• Día preferido: ' + v('day'), '• Horario preferido: ' + v('slot'), '• Nombre: ' + v('name', 'Por completar'), '• Teléfono: ' + v('phone', 'No indicado'), 'Gracias.'].join('\n');
}
const upd = () => { preview.textContent = msg(); };
form.addEventListener('input', upd); form.addEventListener('change', upd); upd();
form.addEventListener('submit', e => { e.preventDefault(); if (form.reportValidity()) window.open(waLink(msg()), '_blank', 'noopener'); });

/* ---------- Asistente 24/7 (demo local) ---------- */
const log = document.getElementById('chat-log'), typing = document.getElementById('typing');
const quick = document.getElementById('chat-quick'), cform = document.getElementById('chat-form');
const cin = document.getElementById('chat-input'), clabel = document.getElementById('chat-label');
const mapsHref = document.getElementById('maps-link').href;
const qs = [
  { p: 'Con gusto 🌙 ¿Cuál es tu nombre?', l: 'Tu nombre', t: 'text' },
  { p: '¿A qué número puede escribirte recepción?', l: 'Tu teléfono', t: 'tel' },
  { p: '¿Qué tratamiento te interesa? (ej.: brackets, limpieza, implantes)', l: 'Tratamiento', t: 'text' }
];
let ans = [], busy = false;
function bubble(text, me, link) {
  const p = document.createElement('p'); p.className = 'bubble' + (me ? ' me' : ''); p.textContent = text;
  if (link) { const a = document.createElement('a'); a.href = link.href; a.textContent = link.label; a.target = '_blank'; a.rel = 'noopener'; p.append(document.createElement('br'), a); }
  log.append(p); log.scrollTop = log.scrollHeight;
}
function reply(fn) { busy = true; typing.hidden = false; setTimeout(() => { typing.hidden = true; busy = false; fn(); }, reduced ? 0 : 650); }
function ask() { const q = qs[ans.length]; bubble(q.p); clabel.textContent = q.l; cin.type = q.t; cin.value = ''; cform.hidden = false; cin.focus({ preventScroll: true }); }
quick.addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (!b || busy) return;
  bubble(b.textContent, true);
  if (b.dataset.q === 'brackets') reply(() => bubble('¡Hola! 😊 Nuestra promoción de ortodoncia: puedes pagar tus brackets en cuotas de US$50 por mes. El costo total y las condiciones se confirman en la consulta inicial. ¿Quieres que te ayude a reservarla?'));
  if (b.dataset.q === 'location') reply(() => bubble('Estamos de Pizza Hut Villa Fontana, 2 cuadras al oeste y 1 al norte, Managua.', false, { href: mapsHref, label: 'Abrir en Google Maps' }));
  if (b.dataset.q === 'night') { ans = []; quick.hidden = true; reply(ask); }
});
cform.addEventListener('submit', e => {
  e.preventDefault(); if (busy) return;
  const v = cin.value.trim(); if (!v) return;
  if (ans.length === 1 && v.replace(/\D/g, '').length < 7) { cin.setCustomValidity('Escribe un número válido.'); cin.reportValidity(); return; }
  cin.setCustomValidity(''); ans.push(v); bubble(v, true); cform.hidden = true;
  reply(() => {
    if (ans.length < qs.length) return ask();
    const [n, t, tr] = ans;
    const sum = `• Tratamiento: ${tr}\n• Horario: noche (pendiente de confirmación)\n• Nombre: ${n}\n• Teléfono: ${t}`;
    bubble('Solicitud registrada ✅\nRecepción te confirma el horario mañana a primera hora.\n\n' + sum + '\n\n(Simulación de la demo)', false, { href: waLink('Hola Dental Home 👋 Quiero solicitar una cita.\n' + sum), label: 'Enviar solicitud por WhatsApp' });
    ans = []; quick.hidden = false;
  });
});
cin.addEventListener('input', () => cin.setCustomValidity(''));

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator && window.isSecureContext) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
})();
