'use strict';
/* NewEra — núcleo do app: navegação, tema, relógio e avisos compartilhados. */
(function () {
  const VIEWS = ['inicio', 'criador', 'relatorio', 'sumarios'];
  const root = document.documentElement;

  /* ---------- Avisos (toast) ---------- */
  let toastTimer = null;
  function toast(message, type = 'success') {
    const el = document.getElementById('toast');
    const icon = document.getElementById('toastIcon');
    document.getElementById('toastMessage').textContent = message;
    const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
    icon.className = 'fa-solid ' + (icons[type] || icons.info);
    el.className = 'toast show ' + type;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), type === 'error' ? 5000 : 3000);
  }

  /* ---------- Tema claro / escuro ---------- */
  function setupTheme() {
    document.getElementById('themeToggle').addEventListener('click', () => {
      const dark = root.classList.toggle('dark');
      try { localStorage.setItem('newera_theme', dark ? 'dark' : 'light'); } catch (e) {}
    });
  }

  /* ---------- Relógio ---------- */
  function setupClock() {
    const span = document.querySelector('#liveClock span');
    const fmt = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long', day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    const tick = () => { span.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 30000);
  }

  /* ---------- Navegação por # (botão "voltar" do navegador funciona) ---------- */
  function currentView() {
    const h = location.hash.replace('#', '');
    return VIEWS.includes(h) ? h : 'inicio';
  }

  function showView(name) {
    VIEWS.forEach((v) => {
      const sec = document.getElementById('view-' + v);
      const on = v === name;
      sec.hidden = !on;
      if (on) {
        sec.classList.remove('view-enter');
        void sec.offsetWidth;
        sec.classList.add('view-enter');
        sec.scrollTop = 0;
        document.title = sec.dataset.title + ' · NewEra — Biblioteca Irmãos Guimarães';
      }
    });
    document.querySelectorAll('[data-nav]').forEach((a) => {
      const active = a.dataset.nav === name;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.body.classList.toggle('rail', name === 'criador');
    closeNav();
    window.dispatchEvent(new CustomEvent('ne:view', { detail: name }));
  }

  /* ---------- Menu no celular ---------- */
  function openNav() {
    document.body.classList.add('nav-open');
    document.getElementById('navToggle').setAttribute('aria-expanded', 'true');
  }
  function closeNav() {
    document.body.classList.remove('nav-open');
    document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
  }

  function setupNav() {
    document.getElementById('navToggle').addEventListener('click', () => {
      document.body.classList.contains('nav-open') ? closeNav() : openNav();
    });
    document.addEventListener('click', (e) => {
      if (document.body.classList.contains('nav-open') && !e.target.closest('#sidenav, #navToggle')) closeNav();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNav(); });
    window.addEventListener('hashchange', () => showView(currentView()));
    showView(currentView());
  }

  window.NE = { toast, showView };

  setupTheme();
  setupClock();
  setupNav();
})();
