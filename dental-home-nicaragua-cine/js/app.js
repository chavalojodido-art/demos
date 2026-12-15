/* Dental Home · Demo privada cinemática (GSAP + ScrollTrigger + Lenis) */
(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA = '50558269885';
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const hasG = !!(window.gsap && window.ScrollTrigger);
document.documentElement.classList.add(hasG && !reduced ? 'fx' : 'nofx');

/* ---------- Banner + enlaces WhatsApp por servicio ---------- */
$('#dismiss-demo').addEventListener('click', () => $('#demo-banner').classList.add('hide'));
$$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* ---------- Contadores ---------- */
const fmt = new Intl.NumberFormat('en-US');
const setNum = (el, v) => { el.textContent = el.hasAttribute('data-sep') ? fmt.format(v) : v; };

/* ---------- Loader + intro ---------- */
const loader = $('#loader');
setTimeout(() => loader && loader.isConnected && loader.remove(), 6000);
function intro() {
  if (!hasG || reduced) { loader.remove(); return; }
  const n = $('#loader-num'), o = { v: 0 };
  const tl = gsap.timeline();
  tl.to(o, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { n.textContent = Math.round(o.v); } })
    .to('.loader-logo, .loader-count, .loader-sub', { y: -30, opacity: 0, duration: .45, stagger: .05, ease: 'power2.in' })
    .to(loader, { yPercent: -100, duration: .9, ease: 'expo.inOut' }, '-=.1')
    .from('.hero-bg img', { scale: 1.18, duration: 1.8, ease: 'expo.out' }, '-=.7')
    .from('.hero-title .ln > span', { yPercent: 110, duration: 1.1, stagger: .09, ease: 'expo.out' }, '-=1.5')
    .from('.hero .kicker, .hero-lede, .hero-cta > *, .hero-foot > *, .nav > *', { y: 24, opacity: 0, duration: .8, stagger: .05, ease: 'power3.out' }, '-=.9')
    .from('.fl', { y: 80, opacity: 0, scale: .7, duration: 1.2, stagger: .1, ease: 'back.out(1.6)' }, '-=1')
    .add(() => loader.remove());
}

/* ---------- Movimiento ligado al scroll ---------- */
function motion() {
  if (!hasG || reduced) { $$('[data-count]').forEach(el => setNum(el, +el.dataset.count)); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = a.getAttribute('href').length > 1 && $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -10 }); } }));
  }
  ScrollTrigger.create({ start: () => innerHeight * .8, end: 'max', toggleClass: { targets: '#nav', className: 'solid' } });

  // Hero: parallax por capas
  const hs = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero-bg img', { yPercent: 10, ease: 'none', scrollTrigger: hs });
  gsap.to('.hero-inner', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { ...hs, end: '70% top' } });
  gsap.to('.fl-a', { y: -260, rotate: -28, ease: 'none', scrollTrigger: hs });
  gsap.to('.fl-b', { y: -380, rotate: 22, ease: 'none', scrollTrigger: hs });
  gsap.to('.fl-c', { y: -180, rotate: 14, ease: 'none', scrollTrigger: hs });
  // Los objetos se desvanecen antes de llegar a la barra de navegación
  gsap.to('.fl', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '8% top', end: '20% top', scrub: true } });

  // Manifiesto: palabra por palabra
  const mt = $('#man-text');
  mt.innerHTML = mt.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  gsap.fromTo('#man-text .w', { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top 70%', end: 'bottom 75%', scrub: true } });
  gsap.fromTo('.man-obj', { y: 120, rotate: -18 }, { y: -120, rotate: 12, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Video scrub fijado + marco que se expande
  const v = $('#scrub-video'), caps = $$('#caps li'), bar = $('#scrub-bar');
  let dur = 0; const md = () => { dur = v.duration || 0; };
  v.addEventListener('loadedmetadata', md); if (v.readyState >= 1) md();
  caps[0].classList.add('on');
  ScrollTrigger.create({
    trigger: '.scrub', start: 'top top', end: '+=260%', pin: '.scrub-stage', scrub: true,
    onUpdate: s => {
      const p = s.progress;
      if (dur) { const t = Math.min(dur - .05, p * dur); if (Math.abs(v.currentTime - t) > .03) v.currentTime = t; }
      bar.style.transform = `scaleX(${p})`;
      const i = p < .34 ? 0 : p < .67 ? 1 : 2; caps.forEach((c, k) => c.classList.toggle('on', k === i));
    }
  });
  gsap.fromTo('#scrub-frame', { clipPath: 'inset(8% 8% 8% 8% round 36px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.scrub', start: 'top top', end: '+=60%', scrub: true } });

  // Contadores
  $$('[data-count]').forEach(el => {
    const o = { v: 0 }, end = +el.dataset.count; setNum(el, 0);
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => setNum(el, Math.round(o.v)), scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  gsap.from('.stat', { y: 50, opacity: 0, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 85%', once: true } });

  // Proceso: horizontal fijado en escritorio; revelado en móvil
  const mm = gsap.matchMedia();
  mm.add('(min-width: 860px)', () => {
    const tr = $('#proc-track');
    const dist = () => Math.max(0, tr.scrollWidth - innerWidth);
    gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.process', start: 'top top', end: () => '+=' + dist(), pin: '.proc-pin', scrub: 1, invalidateOnRefresh: true } });
    gsap.fromTo('.pcard img', { rotate: -10 }, { rotate: 10, ease: 'none', scrollTrigger: { trigger: '.process', start: 'top top', end: () => '+=' + dist(), scrub: true } });
  });
  mm.add('(max-width: 859px)', () => {
    $$('.pcard').forEach(c => gsap.from(c, { y: 70, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }));
  });

  // Títulos y bloques
  $$('section h2').forEach(h => gsap.from(h, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%', once: true } }));
  ScrollTrigger.batch('.b, .agenda-grid > *, .asis-grid > *, .test-grid > *, .contact-grid > *', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.from(els, { y: 60, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out' })
  });
  $$('.b img').forEach(im => gsap.fromTo(im, { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: im.closest('.b'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  // Galería: deriva horizontal + revelado con máscara
  mm.add('(min-width: 860px)', () => { gsap.fromTo('.gal', { x: 0 }, { x: () => -Math.min(260, innerWidth * .2), ease: 'none', scrollTrigger: { trigger: '.gallery', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }); });
  ScrollTrigger.batch('.gal figure', { start: 'top 92%', once: true, onEnter: els => gsap.from(els, { clipPath: 'inset(100% 0% 0% 0% round 28px)', duration: 1.3, stagger: .08, ease: 'expo.out' }) });
  gsap.from('.foot-big', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'top 45%', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
}

/* ---------- Agenda por WhatsApp ---------- */
const form = $('#booking-form'), day = $('#day');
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

intro(); motion();

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator && window.isSecureContext) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
})();
