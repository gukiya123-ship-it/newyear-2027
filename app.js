/* 2027 통합 런처 — D-day · 테마 토글 · PWA */
(() => {
  'use strict';

  /* ── Theme (dark default, light toggle) ─────────────── */
  const THEME_KEY = 'minkkung-2027-launcher-theme';
  const THEME_COLOR = { dark: '#070b16', light: '#f2f5fd' };
  const THEME_ICON = { dark: '🌙', light: '☀️' };
  const THEME_LABEL = { dark: '다크', light: '라이트' };
  const root = document.documentElement;
  const metaTheme = document.getElementById('themeColorMeta');
  const toggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const themeLabel = document.getElementById('themeLabel');

  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = t;
    if (metaTheme) metaTheme.setAttribute('content', THEME_COLOR[t]);
    if (toggle) toggle.dataset.theme = t;
    if (themeIcon) themeIcon.textContent = THEME_ICON[t];
    if (themeLabel) themeLabel.textContent = THEME_LABEL[t];
  }

  let theme = 'dark';
  try {
    theme = window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch (e) {
    /* storage blocked → dark default */
  }
  applyTheme(theme);

  if (toggle) {
    toggle.addEventListener('click', () => {
      theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem(THEME_KEY, theme);
      } catch (e) {
        /* ignore */
      }
      applyTheme(theme);
    });
  }

  /* ── D-day (KST, live calculation) ──────────────────── */
  const TZ = 'Asia/Seoul';
  const dateFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  function kstTodayUtc() {
    const parts = {};
    for (const part of dateFmt.formatToParts(new Date())) parts[part.type] = part.value;
    return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  }

  function renderDday() {
    const today = kstTodayUtc();
    document.querySelectorAll('[data-dday-date]').forEach((el) => {
      const bits = String(el.dataset.ddayDate || '').split('-').map(Number);
      if (bits.length !== 3 || bits.some((n) => !Number.isFinite(n))) return;
      const target = Date.UTC(bits[0], bits[1] - 1, bits[2]);
      const diff = Math.round((target - today) / 86400000);
      let text;
      let state;
      if (diff > 0) {
        text = `D-${diff}`;
        state = 'upcoming';
      } else if (diff === 0) {
        text = 'D-DAY';
        state = 'today';
      } else {
        text = `D+${Math.abs(diff)}`;
        state = 'passed';
      }
      const count = el.querySelector('[data-dday-count]');
      if (count) count.textContent = text;
      el.dataset.state = state;
      el.setAttribute('aria-label', `${el.dataset.ddayName || 'D-day'} ${text}, ${el.dataset.ddayDate}`);
    });
  }

  renderDday();
  window.setInterval(renderDday, 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) renderDday();
  });

  /* ── Service worker ─────────────────────────────────── */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let reloading = false;

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || reloading) return;
        reloading = true;
        window.location.reload();
      });

      navigator.serviceWorker
        .register('./sw.js')
        .then((registration) => {
          if (typeof registration.update === 'function') registration.update().catch(() => {});
        })
        .catch(() => {});
    });
  }
})();
