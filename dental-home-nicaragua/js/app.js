'use strict';

document.documentElement.classList.add('has-js');

const whatsapp = 'https://wa.me/50558269885';
const booking = document.querySelector('#booking-form');
const day = document.querySelector('#day');
const preview = document.querySelector('#message-preview');
const menu = document.querySelector('#menu-toggle');
const nav = document.querySelector('#nav');

function whatsappLink(message) {
  return whatsapp + '?text=' + encodeURIComponent(message);
}

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a') && nav.classList.contains('open')) {
    setMenu(false);
    if (event.target.hash) {
      const destination = document.getElementById(event.target.hash.slice(1));
      destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    } else {
      menu.focus();
    }
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.querySelector('#dismiss-demo').addEventListener('click', () => {
  document.querySelector('#demo-banner').hidden = true;
  document.querySelector('.brand').focus();
});

const managuaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Managua', year: 'numeric', month: 'numeric', day: 'numeric'
});
const dayLabel = new Intl.DateTimeFormat('es-NI', {
  timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
});
const dateParts = Object.fromEntries(managuaDate.formatToParts(new Date()).map(({type, value}) => [type, Number(value)]));
const calendarDay = new Date(Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day));
for (let count = 0; count < 7;) {
  calendarDay.setUTCDate(calendarDay.getUTCDate() + 1);
  if (calendarDay.getUTCDay() === 0) continue;
  const label = dayLabel.format(calendarDay);
  day.add(new Option(label.charAt(0).toUpperCase() + label.slice(1), label));
  count++;
}

function bookingMessage() {
  const fields = new FormData(booking);
  const value = (key, fallback = 'Por elegir') => fields.get(key).trim() || fallback;
  return [
    'Hola Dental Home 👋 Quiero agendar una cita.',
    '• Tratamiento: ' + value('treatment'),
    '• Día preferido: ' + value('day'),
    '• Horario preferido: ' + value('slot'),
    '• Nombre: ' + value('name', 'Por completar'),
    '• Teléfono: ' + value('phone', 'No indicado'),
    'Gracias.'
  ].join('\n');
}

const nameInput = booking.elements.namedItem('name');
function updatePreview() {
  nameInput.setCustomValidity(nameInput.value && !nameInput.value.trim() ? 'Escribe tu nombre.' : '');
  preview.textContent = bookingMessage();
}
booking.addEventListener('input', updatePreview);
booking.addEventListener('change', updatePreview);
window.addEventListener('pageshow', updatePreview);
booking.addEventListener('submit', event => {
  event.preventDefault();
  updatePreview();
  if (booking.reportValidity()) {
    window.open(whatsappLink(bookingMessage()), '_blank', 'noopener');
  }
});
updatePreview();
document.querySelector('[form="booking-form"]').disabled = false;

const chatLog = document.querySelector('#chat-log');
const typing = document.querySelector('#typing');
const quick = document.querySelector('#chat-quick');
const chatForm = document.querySelector('#chat-form');
const chatInput = document.querySelector('#chat-input');
const chatLabel = document.querySelector('#chat-label');
const questions = [
  { label: 'Tu nombre', prompt: 'Con gusto. ¿Cuál es tu nombre?', autocomplete: 'name', type: 'text' },
  { label: 'Tu teléfono', prompt: '¿A qué número de teléfono puede contactarte recepción?', autocomplete: 'tel', type: 'tel' },
  { label: 'Tratamiento', prompt: '¿Qué tratamiento te gustaría consultar?', autocomplete: 'off', type: 'text' }
];
let answers = [];
let replyTimer;

function addBubble(message, { user = false, link, label } = {}) {
  const bubble = document.createElement('p');
  bubble.className = user ? 'bubble user' : 'bubble';
  bubble.textContent = message;
  if (link) {
    const action = document.createElement('a');
    action.className = 'button';
    action.href = link;
    action.target = '_blank';
    action.rel = 'noopener';
    action.textContent = label;
    bubble.append(action);
  }
  chatLog.append(bubble);
  chatLog.scrollTop = chatLog.scrollHeight;
  return bubble;
}

function reply(run) {
  typing.hidden = false;
  replyTimer = window.setTimeout(() => {
    typing.hidden = true;
    run();
  }, 420);
}

function ask() {
  const question = questions[answers.length];
  addBubble(question.prompt);
  chatLabel.textContent = question.label;
  chatInput.type = question.type;
  chatInput.autocomplete = question.autocomplete;
  chatInput.value = '';
  chatInput.setCustomValidity('');
  chatInput.readOnly = false;
  chatForm.querySelector('[type="submit"]').disabled = false;
  chatForm.hidden = false;
  chatInput.focus({ preventScroll: true });
}

quick.addEventListener('click', event => {
  const button = event.target.closest('[data-question]');
  if (!button || !typing.hidden) return;
  addBubble(button.textContent, { user: true });
  switch (button.dataset.question) {
    case 'brackets':
      reply(() => addBubble('¡Hola! 😊 Nuestra promoción de ortodoncia: puedes pagar tus brackets en cuotas de US$50 por mes. El costo total y las condiciones se confirman en la consulta inicial. ¿Quieres que te reserve una?'));
      break;
    case 'location':
      reply(() => addBubble('De Pizza Hut Villa Fontana, 2 cuadras al oeste y 1 al norte, Managua, Nicaragua. Código plus 4P7P+G8C.', {
        link: document.querySelector('#maps-link').href,
        label: 'Abrir en Google Maps'
      }));
      break;
    case 'night':
      answers = [];
      reply(() => {
        quick.hidden = true;
        ask();
      });
      break;
  }
});

chatInput.addEventListener('input', () => chatInput.setCustomValidity(''));
chatForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!typing.hidden) return;
  const value = chatInput.value.trim();
  if (!value) {
    chatInput.setCustomValidity('Escribe tu respuesta.');
    chatInput.reportValidity();
    return;
  }
  if (answers.length === 1 && value.replace(/[^0-9]/g, '').length < 7) {
    chatInput.setCustomValidity('Escribe un número de teléfono válido.');
    chatInput.reportValidity();
    return;
  }
  answers.push(value);
  addBubble(value, { user: true });
  chatInput.readOnly = true;
  chatForm.querySelector('[type="submit"]').disabled = true;

  reply(() => {
    if (answers.length < questions.length) {
      ask();
      return;
    }
    const [name, phone, treatment] = answers;
    const summary = [
      '• Tratamiento: ' + treatment,
      '• Horario preferido: Noche (fuera de horario, pendiente de confirmación)',
      '• Nombre: ' + name,
      '• Teléfono: ' + phone
    ].join('\n');
    const message = 'Hola Dental Home 👋 Quiero solicitar una cita de noche.\n' + summary + '\nGracias.';
    const bubble = addBubble('Solicitud registrada ✅ — Recepción te confirma el horario mañana a primera hora\n\n' + summary + '\n\nSimulación de la demo. Abre WhatsApp para compartir la solicitud.', {
      link: whatsappLink(message),
      label: 'Abrir solicitud en WhatsApp'
    });
    answers = [];
    chatForm.hidden = true;
    quick.hidden = false;
    bubble.querySelector('a').focus({ preventScroll: true });

  });
});

document.querySelector('#chat-cancel').addEventListener('click', () => {
  window.clearTimeout(replyTimer);
  typing.hidden = true;
  answers = [];
  chatInput.value = '';
  chatForm.hidden = true;
  addBubble('Solicitud cancelada. Puedes volver a empezar cuando quieras.');
  quick.hidden = false;
  quick.querySelector('[data-question="night"]').focus({ preventScroll: true });
});

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('main .section > .wrap').forEach(element => reveal.observe(element));
}

if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn('La demo no pudo activar la caché sin conexión.', error);
    });
  });
}
