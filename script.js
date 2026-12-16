/* ============================================
   ACCELERATOR — SCRIPT
   Contactos · WhatsApp prellenado · Formulario · Menú · Animaciones
   ============================================ */

(function () {
  'use strict';

  // ---------- CONFIGURACIÓN: tus datos de contacto (cambia solo esto) ----------
  const CONFIG = {
    whatsapp: '56982315955',          // 56 + 9 + 8 dígitos, sin espacios ni "+"
    email: 'accelerator@gmail.com',
    instagram: 'acceleratorchile'      // Usuario de Instagram, sin "@"
  };

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => ctx.querySelectorAll(s);

  // Enlace de WhatsApp con el texto bien codificado (tildes, $, &, saltos de línea)
  const waLink = (text) =>
    `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

  // +56 9 XXXX XXXX
  const formatPhone = (n) => {
    const rest = n.replace(/^569/, '');
    return rest.length === 8
      ? `+56 9 ${rest.slice(0, 4)} ${rest.slice(4)}`
      : `+56 9 ${rest}`;
  };

  // ---------- CONTACTOS EN TODA LA PÁGINA ----------
  const contactText = {
    phone: formatPhone(CONFIG.whatsapp),
    email: CONFIG.email,
    instagram: '@' + CONFIG.instagram
  };
  const contactHref = {
    email: `mailto:${CONFIG.email}`,
    instagram: `https://instagram.com/${CONFIG.instagram}`
  };
  $$('[data-contact]').forEach((el) => { el.textContent = contactText[el.dataset.contact]; });
  $$('[data-contact-link]').forEach((el) => { el.href = contactHref[el.dataset.contactLink]; });

  // ---------- BOTONES DE WHATSAPP ----------
  // Cualquier elemento con data-wa="mensaje" abre WhatsApp con ese texto
  $$('[data-wa]').forEach((el) => {
    el.href = waLink(el.dataset.wa);
    el.target = '_blank';
    el.rel = 'noopener';
  });

  // ---------- FORMULARIO → WHATSAPP ----------
  const form = $('#contactForm');
  const formError = $('#formError');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const nombre = (data.get('nombre') || '').trim();
    const negocio = (data.get('negocio') || '').trim();

    form.nombre.classList.toggle('invalid', !nombre);
    form.negocio.classList.toggle('invalid', !negocio);
    if (!nombre || !negocio) {
      formError.hidden = false;
      (nombre ? form.negocio : form.nombre).focus();
      return;
    }
    formError.hidden = true;

    const comuna = (data.get('comuna') || '').trim();
    const lineas = [
      'Hola Accelerator, quiero una propuesta para mi web.',
      '',
      `Nombre: ${nombre}`,
      `Negocio: ${negocio}`,
      `Tipo de negocio: ${data.get('tipo')}`,
      comuna ? `Comuna: ${comuna}` : null,
      `Plan de interés: ${data.get('plan')}`
    ].filter((l) => l !== null);

    window.open(waLink(lineas.join('\n')), '_blank', 'noopener');
  });

  // ---------- MENÚ MÓVIL ----------
  const toggle = $('#menuToggle');
  const links = $('#navLinks');
  const setMenu = (open) => {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('a', links).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // ---------- MENÚ: SOMBRA Y SECCIÓN ACTIVA ----------
  const nav = $('#nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

  const navMap = new Map();
  $$('.nav-links a[href^="#"]').forEach((a) => {
    const sec = document.getElementById(a.getAttribute('href').slice(1));
    if (sec) navMap.set(sec, a);
  });

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navMap.forEach((a) => a.classList.remove('active'));
          navMap.get(entry.target).classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navMap.forEach((_, sec) => spy.observe(sec));

    // ---------- APARICIÓN AL HACER SCROLL ----------
    const items = $$('.section-head, .path, .ba-card, .svc, .case, .case-next, .feature, .plan, .extra, .faq-intro, .faq details, .contact-card, .contact-form');
    items.forEach((el) => el.classList.add('reveal'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }


  // ---------- SERVICIOS EN DETALLE (pestañas) ----------
  const svcTabs = $$('.svc-tab');
  const selectSvc = (tab, focus) => {
    svcTabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  svcTabs.forEach((tab, i) => {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener('click', () => selectSvc(tab));
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      selectSvc(svcTabs[(i + keys[e.key] + svcTabs.length) % svcTabs.length], true);
    });
  });

  // ---------- AÑO DEL FOOTER ----------
  $('#year').textContent = new Date().getFullYear();
})();
