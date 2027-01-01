/* 2027 통합 런처 — D-day · 테마 토글 · 앱 모음집(필터·검색) · PWA */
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

  /* ── App collection: tabs · search · cards ──────────── */
  const CATEGORIES = Array.isArray(window.LAUNCHER_CATEGORIES) ? window.LAUNCHER_CATEGORIES : [];
  const APPS = Array.isArray(window.LAUNCHER_APPS) ? window.LAUNCHER_APPS : [];
  const labelOf = {};
  CATEGORIES.forEach((c) => {
    labelOf[c.id] = c.label;
  });

  const grid = document.getElementById('appGrid');
  const tabsBox = document.getElementById('catTabs');
  const searchInput = document.getElementById('appSearch');
  const searchClear = document.getElementById('searchClear');
  const countEl = document.getElementById('appsCount');
  const emptyEl = document.getElementById('emptyState');

  const pad2 = (n) => String(n).padStart(2, '0');

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function haystack(app) {
    return [
      app.name,
      app.desc,
      (app.tags || []).join(' '),
      (app.types || []).join(' '),
      labelOf[app.cat] || '',
      app.version || '',
      app.id || '',
    ]
      .join(' ')
      .toLowerCase();
  }

  function buildCard(app, index) {
    const li = el('li', 'app-item');
    li.style.setProperty('--tint', app.tint || '#79a8ff');
    li.dataset.cat = app.cat;
    li.dataset.id = app.id;
    li.dataset.search = haystack(app);

    const types = Array.isArray(app.types) ? app.types : [];
    const apkOnly = types.length === 1 && types[0] === 'APK';
    const external = /^https?:\/\//i.test(app.href || '');

    const card = el('div', 'app-card');

    const icon = el('span', 'app-icon', app.icon || '📦');
    icon.setAttribute('aria-hidden', 'true');
    card.appendChild(icon);

    const main = el('span', 'app-main');

    const head = el('span', 'app-head');
    head.appendChild(el('span', 'app-num', pad2(index + 1)));

    const title = el('strong', 'app-title');
    const link = el('a', 'app-link', app.name);
    link.href = app.href;
    if (external) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
    title.appendChild(link);
    head.appendChild(title);

    types.forEach((t) => {
      const cls = t === 'PWA' ? 'type-pwa' : t === '웹앱' ? 'type-web' : t === 'APK' ? 'type-apk' : 'type-game';
      head.appendChild(el('span', `type-badge ${cls}`, t));
    });

    if (app.version) head.appendChild(el('span', 'app-ver', app.version));
    if (app.isNew) head.appendChild(el('span', 'app-new', 'NEW'));
    if (app.badge) head.appendChild(el('span', 'app-state', app.badge));
    if (app.alert) head.appendChild(el('span', 'app-alert', app.alert));
    main.appendChild(head);

    main.appendChild(el('span', 'app-desc', app.desc || ''));

    const foot = el('span', 'app-foot');
    const tags = el('span', 'app-tags');
    (app.tags || []).forEach((t) => tags.appendChild(el('span', 'tag', t)));
    foot.appendChild(tags);

    if (app.apk && app.apk.href) {
      const alt = el('a', 'app-alt', `APK${app.apk.version ? ' ' + app.apk.version : ''} 받기 ↓`);
      alt.href = app.apk.href;
      alt.target = '_blank';
      alt.rel = 'noopener';
      foot.appendChild(alt);
    }

    const go = el('span', 'app-go');
    go.appendChild(document.createTextNode(apkOnly ? 'APK 받기' : '바로 열기'));
    const arrow = el('span', 'app-arrow', '→');
    arrow.setAttribute('aria-hidden', 'true');
    go.appendChild(document.createTextNode(' '));
    go.appendChild(arrow);
    foot.appendChild(go);

    main.appendChild(foot);
    card.appendChild(main);
    li.appendChild(card);
    return li;
  }

  let activeCat = 'all';

  function buildTabs() {
    if (!tabsBox) return;
    tabsBox.textContent = '';
    CATEGORIES.forEach((c) => {
      const btn = el('button', 'cat-tab');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.dataset.cat = c.id;
      btn.appendChild(el('span', 'cat-label', c.label));
      const n = c.id === 'all' ? APPS.length : APPS.filter((a) => a.cat === c.id).length;
      btn.appendChild(el('span', 'cat-count', String(n)));
      const selected = c.id === activeCat;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      if (selected) btn.classList.add('is-active');
      btn.addEventListener('click', () => setCategory(c.id));
      btn.addEventListener('keydown', (ev) => {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
        ev.preventDefault();
        const order = CATEGORIES.map((x) => x.id);
        const at = order.indexOf(activeCat);
        const next = order[(at + (ev.key === 'ArrowRight' ? 1 : -1) + order.length) % order.length];
        setCategory(next);
        const target = tabsBox.querySelector(`[data-cat="${next}"]`);
        if (target) target.focus();
      });
      tabsBox.appendChild(btn);
    });
  }

  function setCategory(id) {
    if (!labelOf[id]) return;
    activeCat = id;
    if (tabsBox) {
      tabsBox.querySelectorAll('.cat-tab').forEach((b) => {
        const on = b.dataset.cat === id;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    applyFilter();
  }

  function applyFilter() {
    if (!grid) return;
    const raw = searchInput ? searchInput.value : '';
    const tokens = raw.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (searchClear) searchClear.hidden = tokens.length === 0;

    let shown = 0;
    grid.querySelectorAll('.app-item').forEach((li) => {
      const inCat = activeCat === 'all' || li.dataset.cat === activeCat;
      const hay = li.dataset.search || '';
      const inQuery = tokens.every((t) => hay.includes(t));
      const visible = inCat && inQuery;
      li.hidden = !visible;
      if (visible) shown += 1;
    });

    if (emptyEl) emptyEl.hidden = shown !== 0;
    if (countEl) {
      const catLabel = activeCat === 'all' ? '전체' : labelOf[activeCat] || '';
      const q = raw.trim();
      countEl.textContent = q
        ? `“${q}” 검색 결과 ${shown}개 · ${catLabel}`
        : `${catLabel} ${shown}개 · 카드를 누르면 바로 열려.`;
    }
  }

  function renderApps() {
    if (!grid) return;
    grid.textContent = '';
    APPS.forEach((app, i) => grid.appendChild(buildCard(app, i)));
    buildTabs();
    applyFilter();
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilter);
    searchInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        searchInput.value = '';
        applyFilter();
      }
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      applyFilter();
    });
  }

  renderApps();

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
