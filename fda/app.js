/* FDA 2급 합격 트레이너 — app.js (탭 라우팅 · 카드 · 블라인드 채점 · 5분 퀴즈 · 계산기 · 백업) */
(function () {
  'use strict';

  var DATA = window.FDA_DATA || null;
  if (!DATA) return;
  var META = DATA.meta, UNITS = DATA.units, CARDS = DATA.cards, QUIZ = DATA.quiz, FORMULAS = DATA.formulas;
  var unitMap = {};
  UNITS.forEach(function (u) { unitMap[u.id] = u; });
  var quizMap = {};
  QUIZ.forEach(function (q) { quizMap[q.id] = q; });
  var cardMap = {};
  CARDS.forEach(function (c) { cardMap[c.id] = c; });

  var STORE_KEY = 'fda-master-v1';
  var BLIND_ID = 'blindCards';
  var GRADE_LABEL = { perfect: '완벽', unsure: '애매', again: '다시 보기' };
  var state = null;
  var currentTab = 'home';
  var filters = { q: '', unit: 'all', kind: 'all', diff: 'all', freq: 'all', sort: 'default' };
  var modalCard = null, modalList = [], modalIdx = 0, modalRevealed = true;
  var quiz = null, quizScreen = 'setup';
  var quizType = 'all';
  var quizUnits = {};
  UNITS.forEach(function (u) { quizUnits[u.id] = true; });
  var calcMounted = false;
  var calcSeg = 'formula';
  var formulaCat = '전체';

  /* ───────── 유틸 ───────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function daysUntil(dateStr) {
    var p = dateStr.split('-').map(Number);
    var now = new Date(); var t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var t1 = new Date(p[0], p[1] - 1, p[2]);
    return Math.round((t1 - t0) / 86400000);
  }
  function fmtClock(sec) {
    sec = Math.max(0, sec | 0);
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ───────── 상태 ───────── */
  function defaultState() {
    return {
      v: 1,
      progress: {}, bookmarks: [],
      totals: { grades: 0, quizRuns: 0, quizFirst: 0, quizTotal: 0 },
      daily: { date: '', cards: [], quiz: 0 },
      streak: { last: '', count: 0 },
      prefs: { theme: 'auto', blind: false },
      wrongQuiz: [],
      quizHistory: []
    };
  }
  function loadState() {
    var st = defaultState();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          st.progress = p.progress || {};
          st.bookmarks = Array.isArray(p.bookmarks) ? p.bookmarks : [];
          st.totals = Object.assign(st.totals, p.totals || {});
          st.daily = Object.assign(st.daily, p.daily || {});
          st.streak = Object.assign(st.streak, p.streak || {});
          st.prefs = Object.assign(st.prefs, p.prefs || {});
          st.wrongQuiz = Array.isArray(p.wrongQuiz) ? p.wrongQuiz : [];
          st.quizHistory = Array.isArray(p.quizHistory) ? p.quizHistory : [];
        }
      }
    } catch (e) {}
    return st;
  }
  function ensureDaily() {
    var t = todayStr();
    if (state.daily.date !== t) state.daily = { date: t, cards: [], quiz: 0 };
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function markActivity() {
    var t = todayStr();
    var last = state.streak.last;
    if (last === t) return;
    var y = new Date(); y.setDate(y.getDate() - 1);
    var ys = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    state.streak.count = (last === ys) ? (state.streak.count || 0) + 1 : 1;
    state.streak.last = t;
  }

  /* ───────── 테마 ───────── */
  function applyTheme() {
    var mode = state.prefs.theme || 'auto';
    var dark = mode === 'dark' || (mode === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0f1220' : '#f6f7fb');
  }

  /* ───────── 진행률 ───────── */
  function mastery() {
    var out = { perfect: 0, unsure: 0, again: 0, studied: 0, pct: 0 };
    CARDS.forEach(function (c) {
      var g = state.progress[c.id] && state.progress[c.id].g;
      if (g) out.studied++;
      if (g === 'perfect') out.perfect++;
      else if (g === 'unsure') out.unsure++;
      else if (g === 'again') out.again++;
    });
    out.pct = CARDS.length ? Math.round(out.perfect / CARDS.length * 100) : 0;
    return out;
  }
  function unitStats(unitId) {
    var list = CARDS.filter(function (c) { return c.unit === unitId; });
    var p = 0, s = 0;
    list.forEach(function (c) {
      var g = state.progress[c.id] && state.progress[c.id].g;
      if (g) s++;
      if (g === 'perfect') p++;
    });
    return { total: list.length, perfect: p, studied: s, pct: list.length ? Math.round(p / list.length * 100) : 0 };
  }

  /* ───────── 탭 ───────── */
  function goTab(tab) {
    if (!document.getElementById('view-' + tab)) tab = 'home';
    currentTab = tab;
    $$('#tabbar .tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.view').forEach(function (v) { v.classList.toggle('active', v.getAttribute('data-view') === tab); });
    renderView(tab);
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
  }
  function renderView(tab) {
    if (tab === 'home') renderHome();
    else if (tab === 'cards') renderList();
    else if (tab === 'calc') renderCalc();
    else if (tab === 'quiz') renderQuiz();
    else if (tab === 'review') renderReview();
  }

  /* ───────── 홈 ───────── */
  function renderHome() {
    var view = $('#view-home'); if (!view) return;
    var m = mastery();
    var dday = daysUntil(META.nextExam);
    var ddayTxt = dday > 0 ? 'D-' + dday : dday === 0 ? 'D-DAY' : 'D+' + Math.abs(dday);
    var applyLeft = daysUntil(META.applyClose);
    var totalQuizzes = state.quizHistory.length;
    var avgScore = totalQuizzes ? Math.round(state.quizHistory.reduce(function (a, h) { return a + h.score; }, 0) / totalQuizzes * 10) / 10 : null;

    // 오늘의 카드: 날짜 기반 결정적 선택, 아직 ‘완벽’이 아닌 카드 우선
    var seed = parseInt(todayStr().replace(/-/g, ''), 10);
    var pool = CARDS.filter(function (c) { return !(state.progress[c.id] && state.progress[c.id].g === 'perfect'); });
    if (!pool.length) pool = CARDS;
    var todayCard = pool[seed % pool.length];

    var html = '';
    html += '<section class="hero">' +
      '<div class="hero-top"><div>' +
        '<div class="hero-eyebrow">한국공인회계사회 · 재무빅데이터분석사(FDA) 2급</div>' +
        '<h1 class="hero-title">FDA 2급 합격 트레이너</h1>' +
        '<p class="hero-date">' + esc(META.host) + '</p>' +
      '</div><div class="hero-dday-box"><b>' + esc(ddayTxt) + '</b><span>' + esc(META.nextExamLabel) + '</span></div></div>' +
      '<div class="hero-dday-row"><span class="pill teal2">원서 마감 2027-01-14' + (applyLeft >= 0 ? ' · ' + applyLeft + '일 남음' : ' · 마감') + '</span>' +
        '<span class="pill">이론 70 + 실기 30 = 100점</span><span class="pill amber">합격 70점 이상</span></div>' +
      '<div class="hero-stats">' +
        '<div class="hero-stat"><b>' + m.studied + '/' + CARDS.length + '</b><span>학습 카드</span></div>' +
        '<div class="hero-stat"><b>' + m.pct + '%</b><span>숙달률(완벽)</span></div>' +
        '<div class="hero-stat"><b>' + (avgScore == null ? '—' : avgScore + '/10') + '</b><span>5분 퀴즈 첫시도</span></div>' +
      '</div>' +
    '</section>';

    html += '<div class="row-actions" style="margin-top:10px">' +
      '<button class="btn teal" type="button" data-go="quiz">5분 10문항 퀴즈</button>' +
      '<button class="btn" type="button" data-go="cards">카드 학습</button>' +
      '<button class="btn soft" type="button" data-go="calc">공식·계산기</button>' +
      '</div>';

    // 공식 시험 구조
    html += '<section class="card tight" style="margin-top:12px"><div class="section-head"><h2>공식 시험 구조</h2><span class="tiny muted">fda.kicpa.or.kr · 2027-01-01 확인</span></div>' +
      '<div class="kv-list">' + META.facts.map(function (f) {
        return '<div class="kv-row"><span class="kv-k">' + esc(f.label) + '</span><span class="kv-v">' + esc(f.value) + '</span></div>';
      }).join('') + '</div>' +
      '<p class="tiny muted" style="margin-top:8px">문항 수는 공식 공고·FAQ·등급안내에 미공지입니다. 공개 기출 실측으로 제12회 39문항(이론 28 + 주관식 11), 제11회 38문항(이론 28 + 주관식 10)입니다.</p>' +
    '</section>';

    // 오늘의 카드
    html += '<section class="card today-card" style="margin-top:12px">' +
      '<div class="section-head"><h2>오늘의 카드</h2><span class="badge badge-fda">' + esc(todayCard.id) + '</span></div>' +
      '<h3 class="c-title" style="margin-top:4px">' + esc(todayCard.title) + '</h3>' +
      '<p class="c-q" style="margin-top:4px">' + esc(todayCard.question.split('\n')[0]) + '</p>' +
      '<div class="row-actions" style="margin-top:10px"><button class="btn soft small" type="button" data-open="' + todayCard.id + '" data-open-list="today">카드 열기</button>' +
      '<span class="tiny muted">' + esc(unitMap[todayCard.unit].name) + '</span></div>' +
    '</section>';

    // 단원별 숙달률
    html += '<section class="card mastery-card fda" style="margin-top:12px"><div class="section-head"><h2>단원별 숙달률</h2><span class="tiny muted">‘완벽’ 기준</span></div>' +
      '<div class="mastery-list">' + UNITS.map(function (u) {
        var s = unitStats(u.id);
        return '<button class="mastery-row" type="button" data-go-unit="' + u.id + '">' +
          '<span class="m-name">' + esc(u.name) + '</span>' +
          '<span class="progress-track"><span class="progress-fill teal" style="width:' + s.pct + '%"></span></span>' +
          '<span class="m-pct">' + s.perfect + '/' + s.total + ' · ' + s.pct + '%</span></button>';
      }).join('') + '</div></section>';

    // 2027 일정
    html += '<section class="card tight" style="margin-top:12px"><div class="section-head"><h2>2027년 시험 일정 (2급)</h2><span class="tiny muted">2026-12-07 공고</span></div>' +
      '<div class="sched-list">' + META.schedule.map(function (s) {
        var hl = s.round === '제13회';
        return '<div class="sched-item' + (hl ? ' hl' : '') + '">' +
          '<div class="sched-round">' + esc(s.round) + (hl ? '<span class="pill teal2">다음 시험</span>' : '') + '<span class="sched-time">2급 ' + esc(s.time) + ' (150분)</span></div>' +
          '<div class="kv-row"><span class="kv-k">원서접수</span><span class="kv-v">' + esc(s.apply) + '</span></div>' +
          '<div class="kv-row"><span class="kv-k">사전테스트</span><span class="kv-v">' + esc(s.pretest) + '</span></div>' +
          '<div class="kv-row"><span class="kv-k">시험일</span><span class="kv-v">' + esc(s.exam) + '</span></div>' +
          '<div class="kv-row"><span class="kv-k">합격발표</span><span class="kv-v">' + esc(s.result) + '</span></div>' +
        '</div>';
      }).join('') + '</div>' +
      '<p class="tiny muted" style="margin-top:6px">1급 일정은 공식 연간 수험일정에서 등급을 바꿔 확인하세요. 시험 시간은 2급 기준입니다.</p></section>';

    // 공지
    html += '<section class="card tight" style="margin-top:12px"><div class="section-head"><h2>꼭 챙길 공지</h2></div>' +
      '<div class="note-list">' + META.notices.map(function (n) { return '<div class="note-item"><span class="n-dot"></span><span>' + esc(n) + '</span></div>'; }).join('') + '</div></section>';

    // 출처
    html += '<section class="card tight" style="margin-top:12px"><div class="section-head"><h2>공식 출처</h2></div><div class="chips">' +
      META.sources.map(function (s) { return '<a class="chip" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + ' ↗</a>'; }).join('') +
      '</div><p class="tiny muted" style="margin-top:8px">이 앱은 개인 학습용 요약이며 공식 교재·공고가 우선합니다. 모든 기록은 이 기기에만 저장됩니다.</p></section>';

    view.innerHTML = html;
  }

  /* ───────── 카드 목록 ───────── */
  function buildCardsShell() {
    var view = $('#view-cards'); if (!view) return;
    var kinds = DATA.kinds || [];
    var chips = '<button class="chip active" type="button" data-unit="all">전체<span class="c-count">' + CARDS.length + '</span></button>' +
      UNITS.map(function (u) {
        var n = CARDS.filter(function (c) { return c.unit === u.id; }).length;
        return '<button class="chip" type="button" data-unit="' + u.id + '">' + esc(u.short) + '<span class="c-count">' + n + '</span></button>';
      }).join('');
    view.innerHTML =
      '<div class="toolbar">' +
        '<div class="search-wrap">' +
          '<span class="search-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg></span>' +
          '<input class="search-input" id="searchCards" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="검색 (예: HAVING, np.where, 정액법, 포아송)" aria-label="FDA 카드 검색">' +
          '<button class="search-clear" type="button" data-action="clear-search" aria-label="검색어 지우기">✕</button>' +
        '</div>' +
        '<div class="chips" id="unitChips" role="group" aria-label="단원 필터">' + chips + '</div>' +
        '<div class="filter-row">' +
          '<select class="select" id="kindFilter" aria-label="유형 필터"><option value="all">유형 전체</option>' + kinds.map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('') + '</select>' +
          '<select class="select" id="diffFilter" aria-label="난이도 필터"><option value="all">난이도 전체</option><option value="1">기본 ●</option><option value="2">심화 ●●</option><option value="3">킬러 ●●●</option></select>' +
          '<select class="select" id="freqFilter" aria-label="빈출도 필터"><option value="all">빈출도 전체</option><option value="3">★ 빈출만</option><option value="2">보통</option><option value="1">낮음</option></select>' +
          '<select class="select" id="sortFilter" aria-label="정렬"><option value="default">기본순</option><option value="freq">빈출 우선</option><option value="diff">어려운 순</option><option value="todo">미학습 우선</option></select>' +
        '</div>' +
        '<div class="result-line"><span id="cardCount"></span>' +
          '<label class="switch" title="정답·키워드를 먼저 가리고 떠올린 뒤 채점"><input type="checkbox" id="' + BLIND_ID + '"><span class="track"></span>블라인드</label></div>' +
      '</div>' +
      '<div class="card-grid" id="cardList"></div>';

    var search = $('#searchCards', view);
    search.addEventListener('input', function () { filters.q = search.value; updateClear(); renderList(); });
    $('#unitChips', view).addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      filters.unit = b.getAttribute('data-unit'); updateChips(); renderList();
    });
    $('#kindFilter', view).addEventListener('change', function (e) { filters.kind = e.target.value; renderList(); });
    $('#diffFilter', view).addEventListener('change', function (e) { filters.diff = e.target.value; renderList(); });
    $('#freqFilter', view).addEventListener('change', function (e) { filters.freq = e.target.value; renderList(); });
    $('#sortFilter', view).addEventListener('change', function (e) { filters.sort = e.target.value; renderList(); });
    $('#' + BLIND_ID, view).addEventListener('change', function (e) {
      state.prefs.blind = !!e.target.checked; saveState();
      syncBlindBoxes();
      if (modalCard) { modalRevealed = !state.prefs.blind; renderCardModal(); }
      toast(state.prefs.blind ? '블라인드 모드 ON — 정답·키워드를 먼저 가려.' : '블라인드 모드 OFF — 정답·키워드를 항상 보여줘.');
    });
    $('#cardList', view).addEventListener('click', function (e) {
      var bm = e.target.closest('[data-bm]');
      if (bm) { e.stopPropagation(); toggleBookmark(bm.getAttribute('data-bm')); return; }
      var op = e.target.closest('[data-open]');
      if (op) { e.stopPropagation(); openCard(op.getAttribute('data-open'), visibleIds); }
    });
  }
  var visibleIds = [];

  function syncBlindBoxes() {
    var el = $('#' + BLIND_ID); if (el) el.checked = !!state.prefs.blind;
    var sb = $('#settingsBlind'); if (sb) sb.checked = !!state.prefs.blind;
  }
  function updateClear() {
    var btn = $('#view-cards .search-clear'); if (btn) btn.classList.toggle('show', !!filters.q);
  }
  function updateChips() {
    $$('#unitChips .chip').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-unit') === filters.unit); });
  }
  function filterCards() {
    var q = (filters.q || '').trim().toLowerCase();
    var list = CARDS.filter(function (c) {
      if (filters.unit !== 'all' && c.unit !== filters.unit) return false;
      if (filters.kind !== 'all' && c.kind !== filters.kind) return false;
      if (filters.diff !== 'all' && String(c.diff) !== filters.diff) return false;
      if (filters.freq !== 'all' && String(c.freq) !== filters.freq) return false;
      if (q) {
        var hay = [c.id, c.title, c.question, c.code || '', c.trap, c.answer, c.output || '', c.point, c.keywords.join(' '), c.source || '', unitMap[c.unit].name].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    if (filters.sort === 'freq') list.sort(function (a, b) { return (b.freq - a.freq) || (b.diff - a.diff) || a.id.localeCompare(b.id); });
    else if (filters.sort === 'diff') list.sort(function (a, b) { return (b.diff - a.diff) || (b.freq - a.freq) || a.id.localeCompare(b.id); });
    else if (filters.sort === 'todo') {
      var rank = { none: 0, again: 1, unsure: 2, perfect: 3 };
      list.sort(function (a, b) {
        var ga = (state.progress[a.id] && state.progress[a.id].g) || 'none';
        var gb = (state.progress[b.id] && state.progress[b.id].g) || 'none';
        return (rank[ga] - rank[gb]) || (b.freq - a.freq) || a.id.localeCompare(b.id);
      });
    }
    return list;
  }
  function diffDots(n) {
    return '<span class="diff-dots" aria-label="난이도 ' + n + '/3">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= n ? 'on' : '') + '"></i>'; }).join('') + '</span>';
  }
  function cardItemHTML(c) {
    var p = state.progress[c.id];
    var g = p && p.g;
    var u = unitMap[c.unit];
    var bm = state.bookmarks.indexOf(c.id) >= 0;
    var statusHtml = g
      ? '<span class="status-chip status-' + g + '">' + GRADE_LABEL[g] + '</span>'
      : '<span class="status-chip status-none">미학습</span>';
    return '<article class="card-item' + (g ? ' g-' + g : '') + '" data-open="' + c.id + '" tabindex="0" role="button" aria-label="' + esc(c.id + ' ' + c.title + ' 카드 열기') + '">' +
      '<button class="bm-btn' + (bm ? ' on' : '') + '" type="button" data-bm="' + c.id + '" aria-label="' + (bm ? '찜 해제' : '찜하기') + '" aria-pressed="' + (bm ? 'true' : 'false') + '">' + (bm ? '★' : '☆') + '</button>' +
      '<div class="c-top">' +
        '<span class="badge badge-fda">' + esc(c.id) + '</span>' +
        '<span class="badge badge-kind">' + esc(c.kind) + '</span>' +
        (c.freq === 3 ? '<span class="badge badge-freq">★ 빈출</span>' : '') +
        (c.source ? '<span class="badge badge-note">기출</span>' : '') +
        diffDots(c.diff) +
      '</div>' +
      '<h3 class="c-title">' + esc(c.title) + '</h3>' +
      '<p class="c-q">' + esc(c.question.split('\n')[0]) + '</p>' +
      '<div class="c-foot"><span class="tiny" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(u.name) + ' · 키워드 ' + c.keywords.length + '</span>' + statusHtml + '</div>' +
    '</article>';
  }
  function renderList() {
    var list = filterCards();
    visibleIds = list.map(function (c) { return c.id; });
    var grid = $('#cardList'), countEl = $('#cardCount');
    if (!grid) return;
    if (countEl) countEl.textContent = list.length + '개 카드' + (filters.q ? ' · “' + filters.q.trim() + '” 검색' : '');
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state card" style="grid-column:1/-1"><div class="e-emoji">🔎</div><b>조건에 맞는 카드가 없어</b><p>검색어를 줄이거나 필터를 ‘전체’로 바꿔 봐.</p><button class="btn soft small" type="button" data-action="reset-filters">필터 초기화</button></div>';
      return;
    }
    grid.innerHTML = list.map(cardItemHTML).join('');
  }
  function resetFilters() {
    filters = { q: '', unit: 'all', kind: 'all', diff: 'all', freq: 'all', sort: 'default' };
    var view = $('#view-cards');
    var s = $('#searchCards', view); if (s) s.value = '';
    var k = $('#kindFilter', view); if (k) k.value = 'all';
    var d = $('#diffFilter', view); if (d) d.value = 'all';
    var f = $('#freqFilter', view); if (f) f.value = 'all';
    var so = $('#sortFilter', view); if (so) so.value = 'default';
    updateChips(); updateClear(); renderList();
  }
  function toggleBookmark(id) {
    var i = state.bookmarks.indexOf(id);
    if (i >= 0) { state.bookmarks.splice(i, 1); toast('찜 해제'); }
    else { state.bookmarks.push(id); toast('찜했어.'); }
    saveState();
    if (currentTab === 'cards') renderList();
    if (currentTab === 'review') renderReview();
    if (currentTab === 'home') renderHome();
    if (modalCard && modalCard.id === id) renderCardModal();
  }

  /* ───────── 카드 모달 ───────── */
  function openCard(id, list) {
    var c = cardMap[id]; if (!c) return;
    modalCard = c;
    modalList = (list && list.length ? list : CARDS.map(function (x) { return x.id; })).filter(function (x) { return !!cardMap[x]; });
    modalIdx = modalList.indexOf(id);
    if (modalIdx < 0) { modalList = CARDS.map(function (x) { return x.id; }); modalIdx = modalList.indexOf(id); }
    modalRevealed = !state.prefs.blind;
    renderCardModal();
    var m = $('#cardModal'); if (m) m.hidden = false;
    document.body.style.overflow = 'hidden';
    var sc = $('#cardModalBody'); if (sc) sc.scrollTop = 0;
  }
  function closeModalById(id) {
    var m = document.getElementById(id); if (m) m.hidden = true;
    if (id === 'cardModal') { modalCard = null; document.body.style.overflow = ''; }
  }
  function gradeCard(id, g) {
    var prev = state.progress[id];
    state.progress[id] = { g: g, n: ((prev && prev.n) || 0) + 1, t: Date.now() };
    state.totals.grades = (state.totals.grades || 0) + 1;
    ensureDaily();
    if (state.daily.cards.indexOf(id) < 0) state.daily.cards.push(id);
    markActivity();
    saveState();
    if (g === 'perfect') toast('완벽! 숙달률에 반영됐어.');
    else if (g === 'unsure') toast('애매 — 다시 보기로 이어서 점검해.');
    else toast('‘다시 보기’에 자동으로 담았어.');
    if (modalCard) renderCardModal();
    if (currentTab === 'cards') renderList();
    else if (currentTab === 'review') renderReview();
    else if (currentTab === 'home') renderHome();
  }
  function answerSections(c) {
    var html = '';
    if (c.code) html += '<div class="sec"><div class="sec-label">' + (c.kind === 'SQL' || c.kind === '코드' ? '코드' : '핵심 코드·수식') + '</div><pre class="code-blk">' + esc(c.code) + '</pre></div>';
    if (c.output) html += '<div class="sec"><div class="sec-label">실행 결과 · 정답</div><div class="out-box">' + esc(c.output) + '</div></div>';
    html += '<div class="sec"><div class="sec-label">정석 풀이 · 해설</div><div class="model-box">' + esc(c.answer) + '</div></div>';
    html += '<div class="sec"><div class="sec-label">핵심 키워드</div><div class="kw-wrap">' + c.keywords.map(function (k) { return '<span class="kw">' + esc(k) + '</span>'; }).join('') + '</div></div>';
    html += '<div class="sec"><div class="sec-label">한눈에 요약</div><div class="point-box">' + esc(c.point) + '</div></div>';
    html += '<div class="sec"><div class="sec-label">실전 OX</div><div class="ox-box"><div class="ox-statement">' + esc(c.ox.statement) + '</div>' +
      '<div class="ox-answer ' + c.ox.answer + '">정답 ' + c.ox.answer + '</div><div class="ox-why">' + esc(c.ox.why) + '</div></div></div>';
    if (c.source) html += '<div class="revision-note"><b>기출·공식 근거</b><span>' + esc(c.source) + '</span></div>';
    return html;
  }
  function renderCardModal() {
    var c = modalCard; if (!c) return;
    var u = unitMap[c.unit];
    var p = state.progress[c.id];
    var g = p && p.g;
    var bm = state.bookmarks.indexOf(c.id) >= 0;
    var sheet = $('#cardSheet'); if (sheet) sheet.className = 'modal-sheet view-cards';
    $('#cardModalHead').innerHTML =
      '<span class="badge badge-fda">' + esc(u.name) + ' · ' + esc(c.id) + '</span>' +
      '<span class="badge badge-kind">' + esc(c.kind) + '</span>' +
      (c.freq === 3 ? '<span class="badge badge-freq">★ 빈출</span>' : '') +
      '<span class="spacer"></span>' +
      '<button class="icon-btn small" type="button" id="modalBm" aria-label="' + (bm ? '찜 해제' : '찜하기') + '" aria-pressed="' + (bm ? 'true' : 'false') + '" style="color:' + (bm ? '#f2a51f' : 'var(--faint)') + '">' + (bm ? '★' : '☆') + '</button>' +
      '<button class="icon-btn small" type="button" data-close="cardModal" aria-label="닫기">✕</button>';

    var bodyHtml =
      '<div class="cm-meta"><span class="pill">' + esc(u.name) + '</span>' + diffDots(c.diff) +
        (g ? '<span class="status-chip status-' + g + '">' + GRADE_LABEL[g] + '</span>' : '<span class="status-chip status-none">미학습</span>') +
        (p && p.n ? '<span class="tiny muted">채점 ' + p.n + '회</span>' : '') + '</div>' +
      '<h2 class="cm-title" id="cardModalTitle">' + esc(c.title) + '</h2>' +
      '<div class="sec"><div class="sec-label">질문 · 상황</div><div class="q-box q-pre">' + esc(c.question) + '</div></div>' +
      (c.kind === 'SQL' || c.kind === '코드' ? '' : '') +
      '<div class="sec"><div class="sec-label">핵심 함정 · 오답 패턴</div><div class="trap-box">' + esc(c.trap) + '</div></div>';

    if (modalRevealed) {
      bodyHtml += answerSections(c);
    } else {
      bodyHtml += '<div class="blind-zone" id="blindZone">' +
        '<div class="bz-title">🔒 정답과 해설이 가려져 있어</div>' +
        '<div class="bz-sub">' + (c.code ? '코드 · ' : '') + '정석 풀이 · 핵심 키워드 ' + c.keywords.length + '개 · 한눈에 요약 · 실전 OX<br>먼저 머릿속으로 답을 말해 본 뒤 눌러서 확인하고 채점해.</div>' +
        '<button class="btn" type="button" id="revealBtn">정답 · 해설 보기</button></div>';
    }
    $('#cardModalBody').innerHTML = bodyHtml;

    var footHtml = '';
    if (modalRevealed) {
      footHtml += '<div class="grade-row" role="group" aria-label="채점">' +
        '<button class="grade-btn' + (g === 'perfect' ? ' active' : '') + '" type="button" data-grade="perfect" aria-pressed="' + (g === 'perfect') + '">완벽<small>다 맞힘</small></button>' +
        '<button class="grade-btn' + (g === 'unsure' ? ' active' : '') + '" type="button" data-grade="unsure" aria-pressed="' + (g === 'unsure') + '">애매<small>절반 정도</small></button>' +
        '<button class="grade-btn' + (g === 'again' ? ' active' : '') + '" type="button" data-grade="again" aria-pressed="' + (g === 'again') + '">다시 보기<small>오답에 자동 누적</small></button>' +
      '</div>';
    } else {
      footHtml += '<div class="grade-row" style="opacity:.55" aria-hidden="true">' +
        '<button class="grade-btn" type="button" disabled>완벽</button><button class="grade-btn" type="button" disabled>애매</button><button class="grade-btn" type="button" disabled>다시 보기</button>' +
      '</div>';
    }
    footHtml += '<div class="modal-nav">' +
      '<button class="btn ghost" type="button" id="prevCard"' + (modalIdx <= 0 ? ' disabled' : '') + '>← 이전</button>' +
      '<span class="nav-pos">' + (modalIdx + 1) + ' / ' + modalList.length + '</span>' +
      '<button class="btn" type="button" id="nextCard"' + (modalIdx >= modalList.length - 1 ? ' disabled' : '') + '>다음 →</button>' +
    '</div>';
    $('#cardModalFoot').innerHTML = footHtml;

    var revealBtn = $('#revealBtn');
    if (revealBtn) revealBtn.addEventListener('click', function () { modalRevealed = true; renderCardModal(); toast('정답 공개 — 이제 채점해.'); });
    var bmBtn = $('#modalBm');
    if (bmBtn) bmBtn.addEventListener('click', function () { toggleBookmark(c.id); });
    $$('#cardModalFoot [data-grade]').forEach(function (b) {
      b.addEventListener('click', function () { gradeCard(c.id, b.getAttribute('data-grade')); });
    });
    var prev = $('#prevCard'), next = $('#nextCard');
    if (prev) prev.addEventListener('click', function () { if (modalIdx > 0) openCard(modalList[modalIdx - 1], modalList); });
    if (next) next.addEventListener('click', function () { if (modalIdx < modalList.length - 1) openCard(modalList[modalIdx + 1], modalList); });
  }

  /* ───────── 퀴즈 ───────── */
  function poolForSelection() {
    return QUIZ.filter(function (q) {
      if (!quizUnits[q.unit]) return false;
      if (quizType !== 'all' && q.type !== quizType) return false;
      return true;
    });
  }
  function renderQuiz() {
    var view = $('#view-quiz'); if (!view) return;
    if (quizScreen === 'run' && quiz) { view.innerHTML = quizRunHTML(); bindQuizRun(); updateTimerDisplay(); return; }
    if (quizScreen === 'result' && quiz) { view.innerHTML = quizResultHTML(); bindQuizResult(); return; }
    view.innerHTML = quizSetupHTML(); bindQuizSetup();
  }
  function quizSetupHTML() {
    var pool = poolForSelection();
    var allCount = QUIZ.filter(function (q) { return quizUnits[q.unit]; }).length;
    var n = Math.min(10, pool.length);
    var typeSeg = '<div class="seg small" id="quizTypeSeg" role="tablist" aria-label="문제 유형">' +
      [['all', '전체'], ['ox', 'OX'], ['code', '코드']].map(function (t) {
        var c = QUIZ.filter(function (q) { return quizUnits[q.unit] && (t[0] === 'all' || q.type === t[0]); }).length;
        return '<button type="button" role="tab" data-type="' + t[0] + '" aria-selected="' + (quizType === t[0]) + '">' + t[1] + ' <span class="seg-n">' + c + '</span></button>';
      }).join('') + '</div>';
    var unitChips = UNITS.map(function (u) {
      var c = QUIZ.filter(function (q) { return q.unit === u.id; }).length;
      return '<button class="chip' + (quizUnits[u.id] ? ' active' : '') + '" type="button" data-quiz-unit="' + u.id + '">' + esc(u.short) + '<span class="c-count">' + c + '</span></button>';
    }).join('') + '<button class="chip" type="button" data-quiz-unit="all">전체 선택</button>';
    var hist = state.quizHistory.slice(-5).reverse();
    return '<div class="quiz-shell">' +
      '<div class="card quiz-q-card">' +
        '<div class="quiz-q-meta"><span class="badge badge-fda">5분 실전 퀴즈</span><span class="badge badge-freq">랜덤 ' + n + '문항</span><span class="badge badge-kind">오답 자동 반복</span></div>' +
        '<h2 class="quiz-statement" style="margin-top:8px">5분 안에 10문항 — 틀리면 자동으로 다시 나와</h2>' +
        '<p class="muted" style="font-size:12.5px;line-height:1.6;margin-top:6px">전체 문제 풀 ' + QUIZ.length + '문항(OX ' + QUIZ.filter(function (q) { return q.type === 'ox'; }).length + ' · 코드 ' + QUIZ.filter(function (q) { return q.type === 'code'; }).length + '). 틀린 문제는 큐 맨 뒤로 보내져 맞힐 때까지 반복되고, ‘오답·찜’에 남아 다음에도 다시 물어봐.</p>' +
        '<div class="sec"><div class="sec-label">문제 유형</div>' + typeSeg + '</div>' +
        '<div class="sec"><div class="sec-label">단원 선택 (지금 ' + allCount + '문항 풀)</div><div class="chips" id="quizUnitChips" style="flex-wrap:wrap;overflow:visible">' + unitChips + '</div></div>' +
        '<div class="quiz-start-row"><button class="btn teal block" type="button" id="quizStart"' + (pool.length ? '' : ' disabled') + '>5분 ' + n + '문항 시작</button></div>' +
        '<p class="tiny muted" style="margin-top:8px">시간이 끝나면 지금까지의 첫 시도 정답 수로 채점됩니다. 계산기·카드는 퀴즈 중에도 상단 탭에서 볼 수 있어.</p>' +
      '</div>' +
      (hist.length ? '<div class="card tight"><div class="section-head"><h2>최근 퀴즈 기록</h2><span class="tiny muted">첫 시도 정답 / 문항</span></div><div class="history-list">' +
        hist.map(function (h) { return '<div class="history-row"><span>' + esc(h.date || '') + '</span><b>' + h.score + ' / ' + h.total + '</b><span class="tiny muted">' + fmtClock(h.secs) + '</span></div>'; }).join('') +
        '</div></div>' : '') +
    '</div>';
  }
  function bindQuizSetup() {
    var view = $('#view-quiz');
    var seg = $('#quizTypeSeg', view);
    if (seg) seg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-type]'); if (!b) return;
      quizType = b.getAttribute('data-type'); renderQuiz();
    });
    var chips = $('#quizUnitChips', view);
    if (chips) chips.addEventListener('click', function (e) {
      var b = e.target.closest('[data-quiz-unit]'); if (!b) return;
      var k = b.getAttribute('data-quiz-unit');
      if (k === 'all') {
        var anyOff = UNITS.some(function (u) { return !quizUnits[u.id]; });
        UNITS.forEach(function (u) { quizUnits[u.id] = anyOff; });
      } else {
        quizUnits[k] = !quizUnits[k];
      }
      renderQuiz();
    });
    var start = $('#quizStart', view);
    if (start) start.addEventListener('click', function () { startQuiz(poolForSelection(), '5분 실전 퀴즈'); });
  }

  function startQuiz(pool, title) {
    if (!pool.length) { toast('선택한 조건에 맞는 문제가 없어.'); return; }
    var base = shuffle(pool).slice(0, Math.min(10, pool.length));
    quiz = {
      title: title || '5분 실전 퀴즈',
      base: base.map(function (q) { return q.id; }),
      queue: base.map(function (q) { return { id: q.id, attempt: 1 }; }),
      pos: 0, firstYes: {}, wrongIds: [], repeatCount: 0,
      answered: false, picked: null, wasCorrect: false,
      timeLeft: 300, timer: null, startTs: Date.now(), log: []
    };
    quizScreen = 'run';
    renderQuiz();
    quiz.timer = setInterval(function () {
      if (!quiz || quizScreen !== 'run') return;
      quiz.timeLeft -= 1;
      updateTimerDisplay();
      if (quiz.timeLeft <= 0) { finishQuiz(true); }
    }, 1000);
  }
  function currentItem() {
    if (!quiz) return null;
    var e = quiz.queue[quiz.pos];
    return e ? quizMap[e.id] : null;
  }
  function updateTimerDisplay() {
    var el = $('#quizTimer'); if (!el || !quiz) return;
    el.textContent = '⏱ ' + fmtClock(quiz.timeLeft);
    el.classList.toggle('warn', quiz.timeLeft <= 60);
  }
  function quizRunHTML() {
    var q = currentItem(); if (!q) return '';
    var entry = quiz.queue[quiz.pos];
    var pending = quiz.queue.slice(quiz.pos + 1).filter(function (x) { return x.attempt > 1; }).length;
    var baseTotal = quiz.base.length;
    var firstDone = Object.keys(quiz.firstYes).length;
    var head = '<div class="quiz-run-head">' +
      '<span class="quiz-progress-text">' + esc(quiz.title) + ' · 문제 ' + Math.min(quiz.pos + 1, quiz.queue.length) + ' · 첫 시도 정답 ' + firstDone + '/' + baseTotal + '</span>' +
      (pending > 0 ? '<span class="badge badge-freq">오답 반복 대기 ' + pending + '</span>' : '') +
      '<span class="quiz-timer" id="quizTimer">⏱ ' + fmtClock(quiz.timeLeft) + '</span>' +
    '</div>';
    var body = '<div class="card quiz-q-card">' +
      '<div class="quiz-q-meta"><span class="badge badge-fda">' + esc(unitMap[q.unit].short) + '</span>' +
        '<span class="badge badge-kind">' + (q.type === 'ox' ? 'OX' : '코드') + '</span>' +
        (entry.attempt > 1 ? '<span class="badge badge-freq">반복 ' + (entry.attempt - 1) + '회차</span>' : '') +
        (q.src ? '<span class="badge badge-note">' + esc(q.src) + '</span>' : '') + '</div>' +
      '<h2 class="quiz-statement" style="margin-top:8px">' + esc(q.q) + '</h2>';
    if (q.type === 'code') body += '<pre class="code-blk">' + esc(q.code) + '</pre>';
    if (!quiz.answered) {
      if (q.type === 'ox') {
        body += '<div class="ox-row"><button class="ox-btn" type="button" data-choice="O">O<span>맞다</span></button><button class="ox-btn" type="button" data-choice="X">X<span>틀리다</span></button></div>';
      } else {
        body += '<div class="choice-list">' + q.choices.map(function (c, i) {
          return '<button class="choice-btn" type="button" data-idx="' + i + '"><b>' + '①②③④⑤'.charAt(i) + '</b><span>' + esc(c) + '</span></button>';
        }).join('') + '</div>';
      }
    } else {
      var correctTxt = q.type === 'ox' ? q.a : ('①②③④⑤'.charAt(q.a) + ' ' + q.choices[q.a]);
      if (q.type === 'ox') {
        body += '<div class="ox-row"><button class="ox-btn' + (q.a === 'O' ? ' correct' : ' dim') + '" type="button" disabled>O<span>맞다</span></button><button class="ox-btn' + (q.a === 'X' ? ' correct' : ' dim') + '" type="button" disabled>X<span>틀리다</span></button></div>';
      } else {
        body += '<div class="choice-list">' + q.choices.map(function (c, i) {
          var cls = i === q.a ? ' correct' : (i === quiz.picked ? ' wrong' : ' dim');
          return '<button class="choice-btn' + cls + '" type="button" disabled><b>' + '①②③④⑤'.charAt(i) + '</b><span>' + esc(c) + '</span></button>';
        }).join('') + '</div>';
      }
      body += '<div class="feedback ' + (quiz.wasCorrect ? 'ok' : 'no') + '">' +
        '<div class="fb-head">' + (quiz.wasCorrect ? '✓ 정답' : (entry.attempt === 1 ? '✕ 오답 — 큐 맨 뒤로 보내서 다시 물어볼게' : '✕ 또 틀림 — 다시 한 번 더 나와')) + '</div>' +
        '<div class="fb-line"><b>정답 ' + esc(correctTxt) + '</b></div>' +
        '<div class="fb-line">' + esc(q.why) + '</div>' +
        '<div class="fb-actions"><button class="btn teal small" type="button" id="quizNext">' + (quiz.pos + 1 >= quiz.queue.length ? '결과 보기 →' : '다음 문제 →') + '</button>' +
        (quiz.wasCorrect ? '' : '<button class="btn soft small" type="button" id="quizQuit">퀴즈 그만두기</button>') + '</div>' +
      '</div>';
    }
    body += '</div>';
    return '<div class="quiz-shell">' + head + body + '</div>';
  }
  function bindQuizRun() {
    var view = $('#view-quiz');
    var item = currentItem(); if (!item) return;
    if (!quiz.answered) {
      if (item.type === 'ox') {
        $$('.ox-btn', view).forEach(function (b) {
          b.addEventListener('click', function () { answerQuiz(b.getAttribute('data-choice')); });
        });
      } else {
        $$('.choice-btn', view).forEach(function (b) {
          b.addEventListener('click', function () { answerQuiz(Number(b.getAttribute('data-idx'))); });
        });
      }
    } else {
      var nxt = $('#quizNext', view); if (nxt) nxt.addEventListener('click', quizNext);
      var quit = $('#quizQuit', view); if (quit) quit.addEventListener('click', function () { finishQuiz(false); });
    }
  }
  function answerQuiz(choice) {
    if (!quiz || quiz.answered) return;
    var q = currentItem(); var entry = quiz.queue[quiz.pos];
    var correct = q.type === 'ox' ? (choice === q.a) : (Number(choice) === Number(q.a));
    quiz.answered = true; quiz.picked = choice; quiz.wasCorrect = correct;
    quiz.log.push({ id: q.id, attempt: entry.attempt, correct: correct });
    if (correct) {
      if (entry.attempt === 1) quiz.firstYes[q.id] = true;
      var wi = state.wrongQuiz.indexOf(q.id);
      if (wi >= 0) state.wrongQuiz.splice(wi, 1);
    } else {
      if (state.wrongQuiz.indexOf(q.id) < 0) state.wrongQuiz.push(q.id);
      quiz.wrongIds.push(q.id);
      if (entry.attempt > 1) quiz.repeatCount += 1;
      quiz.queue.push({ id: q.id, attempt: entry.attempt + 1 });
    }
    saveState();
    renderQuiz();
  }
  function quizNext() {
    if (!quiz) return;
    quiz.pos += 1;
    quiz.answered = false; quiz.picked = null; quiz.wasCorrect = false;
    if (quiz.pos >= quiz.queue.length) { finishQuiz(false); return; }
    renderQuiz();
  }
  function finishQuiz(timedOut) {
    if (!quiz) return;
    if (quiz.timer) { clearInterval(quiz.timer); quiz.timer = null; }
    var secs = Math.max(0, 300 - quiz.timeLeft);
    var score = Object.keys(quiz.firstYes).length;
    var total = quiz.base.length;
    state.totals.quizRuns = (state.totals.quizRuns || 0) + 1;
    state.totals.quizFirst = (state.totals.quizFirst || 0) + score;
    state.totals.quizTotal = (state.totals.quizTotal || 0) + total;
    ensureDaily(); state.daily.quiz += total;
    markActivity();
    var now = new Date();
    state.quizHistory.push({ t: Date.now(), date: (now.getMonth() + 1) + '/' + now.getDate(), score: score, total: total, secs: secs });
    if (state.quizHistory.length > 30) state.quizHistory = state.quizHistory.slice(-30);
    saveState();
    quiz.timedOut = !!timedOut; quiz.secs = secs; quiz.score = score; quiz.total = total;
    quizScreen = 'result';
    renderQuiz();
  }
  function quizResultHTML() {
    var score = quiz.score, total = quiz.total;
    var pctv = total ? Math.round(score / total * 100) : 0;
    var msg = pctv >= 80 ? '합격권 페이스! 오답만 한 번 더 굳히자.' : pctv >= 60 ? '70점 라인 근처 — 오답 반복으로 올려.' : '약한 단원이 보여. 오답 카드로 다시 잡자.';
    var rows = quiz.base.map(function (id) {
      var q = quizMap[id]; var ok = !!quiz.firstYes[id];
      var correctTxt = q.type === 'ox' ? q.a : ('①②③④⑤'.charAt(q.a) + ' ' + q.choices[q.a]);
      return '<div class="result-item ' + (ok ? 'ok' : 'no') + '">' +
        '<div class="ri-state">' + (ok ? '✓ 첫 시도 정답' : '✕ 오답 · 다시 보기') + ' · ' + esc(unitMap[q.unit].short) + '</div>' +
        '<div class="c-title" style="margin-top:4px;font-size:13.5px">' + esc(q.q) + '</div>' +
        (q.type === 'code' ? '<pre class="code-blk small">' + esc(q.code) + '</pre>' : '') +
        '<div class="tiny" style="margin-top:4px"><b>정답 ' + esc(correctTxt) + '</b></div>' +
        '<div class="ox-why">' + esc(q.why) + '</div>' +
      '</div>';
    }).join('');
    var missed = quiz.base.filter(function (id) { return !quiz.firstYes[id]; });
    return '<div class="quiz-shell">' +
      '<div class="card quiz-q-card quiz-result-hero">' +
        '<div class="quiz-q-meta"><span class="badge badge-fda">' + esc(quiz.title) + '</span>' + (quiz.timedOut ? '<span class="badge badge-freq">시간 종료</span>' : '<span class="badge badge-note">완료</span>') + '</div>' +
        '<div class="result-score">' + score + ' / ' + total + '</div>' +
        '<div class="result-msg">첫 시도 정답률 ' + pctv + '% · ' + esc(msg) + '</div>' +
        '<div class="stat-row" style="margin-top:10px">' +
          '<div class="stat-box"><b>' + fmtClock(quiz.secs) + '</b><span>걸린 시간</span></div>' +
          '<div class="stat-box"><b>' + (quiz.repeatCount || 0) + '</b><span>오답 재도전</span></div>' +
          '<div class="stat-box"><b>' + state.wrongQuiz.length + '</b><span>누적 퀴즈 오답</span></div>' +
        '</div>' +
        '<div class="row-actions" style="margin-top:12px">' +
          (missed.length ? '<button class="btn teal" type="button" id="quizRetryWrong">틀린 ' + missed.length + '문항만 다시 풀기</button>' : '') +
          '<button class="btn" type="button" id="quizAgain">새 5분 퀴즈</button>' +
          '<button class="btn soft" type="button" id="quizToSetup">설정으로</button>' +
        '</div>' +
      '</div>' +
      '<div class="sec-label" style="margin-top:6px">문항별 결과</div>' +
      '<div class="result-list">' + rows + '</div>' +
    '</div>';
  }
  function bindQuizResult() {
    var view = $('#view-quiz');
    var wrongBtn = $('#quizRetryWrong', view);
    if (wrongBtn) wrongBtn.addEventListener('click', function () {
      var missed = quiz.base.filter(function (id) { return !quiz.firstYes[id]; });
      startQuiz(missed.map(function (id) { return quizMap[id]; }), '틀린 문제 다시 풀기');
    });
    var again = $('#quizAgain', view);
    if (again) again.addEventListener('click', function () { startQuiz(poolForSelection(), '5분 실전 퀴즈'); });
    var toSetup = $('#quizToSetup', view);
    if (toSetup) toSetup.addEventListener('click', function () { quizScreen = 'setup'; quiz = null; renderQuiz(); });
  }

  /* ───────── 공식·계산기 ───────── */
  function renderCalc() {
    var view = $('#view-calc'); if (!view) return;
    if (!calcMounted) {
      view.innerHTML =
        '<div class="seg small" id="calcSeg" role="tablist" aria-label="공식·계산기 전환">' +
          '<button type="button" role="tab" data-cseg="formula" aria-selected="' + (calcSeg === 'formula') + '">공식 치트시트 <span class="seg-n">' + FORMULAS.length + '</span></button>' +
          '<button type="button" role="tab" data-cseg="calc" aria-selected="' + (calcSeg === 'calc') + '">계산기 <span class="seg-n">6</span></button>' +
        '</div>' +
        '<div id="calcPaneFormula">' +
          '<section class="card tight">' +
            '<div class="section-head"><h2>실전 공식 치트시트</h2><button class="btn-sm soft" type="button" id="printFormula">인쇄·PDF</button></div>' +
            '<div class="chips" id="formulaCats" style="flex-wrap:wrap;overflow:visible"></div>' +
            '<div class="formula-list" id="formulaList"></div>' +
          '</section>' +
        '</div>' +
        '<div id="calcPaneCalc" hidden>' +
          '<section class="sec"><div class="section-head"><h2>오프라인 계산기 6종</h2><span class="tiny muted">입력값은 이 기기에만 저장</span></div>' +
          '<div id="calcMount"></div></section>' +
        '</div>';
      var cats = ['전체'].concat(FORMULAS.map(function (f) { return f.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
      $('#formulaCats', view).innerHTML = cats.map(function (c) {
        return '<button class="chip' + (formulaCat === c ? ' active' : '') + '" type="button" data-fcat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('');
      $('#formulaCats', view).addEventListener('click', function (e) {
        var b = e.target.closest('[data-fcat]'); if (!b) return;
        formulaCat = b.getAttribute('data-fcat');
        $$('#formulaCats .chip', view).forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-fcat') === formulaCat); });
        renderFormulaList();
      });
      $('#calcSeg', view).addEventListener('click', function (e) {
        var b = e.target.closest('[data-cseg]'); if (!b) return;
        calcSeg = b.getAttribute('data-cseg');
        $$('#calcSeg [data-cseg]', view).forEach(function (x) { x.setAttribute('aria-selected', x.getAttribute('data-cseg') === calcSeg ? 'true' : 'false'); });
        $('#calcPaneFormula', view).hidden = calcSeg !== 'formula';
        $('#calcPaneCalc', view).hidden = calcSeg !== 'calc';
      });
      $('#printFormula', view).addEventListener('click', printFormulaSheet);
      if (window.FDA_CALC) window.FDA_CALC.mount($('#calcMount'));
      calcMounted = true;
    }
    renderFormulaList();
    $('#calcPaneFormula', view).hidden = calcSeg !== 'formula';
    $('#calcPaneCalc', view).hidden = calcSeg !== 'calc';
    $$('#calcSeg [data-cseg]', view).forEach(function (x) { x.setAttribute('aria-selected', x.getAttribute('data-cseg') === calcSeg ? 'true' : 'false'); });
  }
  function renderFormulaList() {
    var list = FORMULAS.filter(function (f) { return formulaCat === '전체' || f.cat === formulaCat; });
    var el = $('#formulaList'); if (!el) return;
    el.innerHTML = list.map(function (f) {
      return '<div class="formula-item">' +
        '<div class="fm-head"><span class="fm-cat">' + esc(f.cat) + '</span><span class="fm-name">' + esc(f.name) + '</span></div>' +
        '<div class="fm-formula">' + esc(f.formula) + '</div>' +
        '<details class="fm-more"><summary>예시·메모</summary><div class="fm-example">예) ' + esc(f.example) + '</div><div class="fm-note">' + esc(f.note) + '</div></details>' +
      '</div>';
    }).join('');
  }
  function printFormulaSheet() {
    var sheet = $('#printSheet'); if (!sheet) return;
    sheet.innerHTML = '<h1>FDA 2급 실전 공식 치트시트</h1>' +
      FORMULAS.map(function (f) {
        return '<div class="p-fm"><b>[' + esc(f.cat) + '] ' + esc(f.name) + '</b><div>' + esc(f.formula) + '</div><div>예) ' + esc(f.example) + '</div><div>' + esc(f.note) + '</div></div>';
      }).join('');
    sheet.setAttribute('aria-hidden', 'false');
    window.print();
    setTimeout(function () { sheet.setAttribute('aria-hidden', 'true'); }, 500);
  }

  /* ───────── 오답·찜 ───────── */
  function renderReview() {
    var view = $('#view-review'); if (!view) return;
    var again = CARDS.filter(function (c) { return state.progress[c.id] && state.progress[c.id].g === 'again'; });
    var unsure = CARDS.filter(function (c) { return state.progress[c.id] && state.progress[c.id].g === 'unsure'; });
    var bm = state.bookmarks.map(function (id) { return cardMap[id]; }).filter(Boolean);
    var wrongQ = state.wrongQuiz.map(function (id) { return quizMap[id]; }).filter(Boolean);
    function cardRow(c, cls) {
      return '<button class="review-mini-item" type="button" data-open="' + c.id + '" data-open-list="review">' +
        '<span class="r-dot ' + cls + '"></span><span class="grow"><span class="r-title">' + esc(c.title) + '</span><br><span class="r-unit">' + esc(c.id + ' · ' + unitMap[c.unit].name) + '</span></span></button>';
    }
    var html = '<div class="sec-label">다시 보기 카드 ' + again.length + '</div>';
    html += again.length ? '<div class="review-mini">' + again.map(function (c) { return cardRow(c, 'rose'); }).join('') + '</div>'
      : '<div class="card tight empty-state" style="padding:16px"><span class="tiny muted">‘다시 보기’로 채점한 카드가 여기에 모여.</span></div>';
    html += '<div class="sec-label" style="margin-top:14px">애매 카드 ' + unsure.length + '</div>';
    html += unsure.length ? '<div class="review-mini">' + unsure.map(function (c) { return cardRow(c, 'amber'); }).join('') + '</div>'
      : '<div class="card tight empty-state" style="padding:16px"><span class="tiny muted">‘애매’로 채점한 카드가 여기에 모여.</span></div>';
    html += '<div class="sec-label" style="margin-top:14px">퀴즈 오답 ' + wrongQ.length + '</div>';
    if (wrongQ.length) {
      html += '<div class="row-actions" style="margin-bottom:8px"><button class="btn teal small" type="button" id="reviewWrongQuiz">퀴즈 오답만 다시 풀기</button></div>';
      html += '<div class="result-list">' + wrongQ.map(function (q) {
        var correctTxt = q.type === 'ox' ? q.a : ('①②③④⑤'.charAt(q.a) + ' ' + q.choices[q.a]);
        return '<div class="result-item no"><div class="ri-state">✕ ' + esc(unitMap[q.unit].short) + ' · ' + (q.type === 'ox' ? 'OX' : '코드') + '</div>' +
          '<div class="c-title" style="margin-top:4px;font-size:13.5px">' + esc(q.q) + '</div>' +
          (q.type === 'code' ? '<pre class="code-blk small">' + esc(q.code) + '</pre>' : '') +
          '<div class="tiny" style="margin-top:4px"><b>정답 ' + esc(correctTxt) + '</b></div><div class="ox-why">' + esc(q.why) + '</div></div>';
      }).join('') + '</div>';
    } else {
      html += '<div class="card tight empty-state" style="padding:16px"><span class="tiny muted">틀린 퀴즈가 여기에 쌓이고, 맞히면 자동으로 빠져.</span></div>';
    }
    html += '<div class="sec-label" style="margin-top:14px">찜한 카드 ' + bm.length + '</div>';
    html += bm.length ? '<div class="review-mini">' + bm.map(function (c) { return cardRow(c, 'accent'); }).join('') + '</div>'
      : '<div class="card tight empty-state" style="padding:16px"><span class="tiny muted">카드의 ☆를 눌러 찜하면 여기에 모여.</span></div>';
    view.innerHTML = html;

    view.querySelectorAll('[data-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        var list = (b.getAttribute('data-open-list') === 'review') ? Array.prototype.map.call(view.querySelectorAll('[data-open]'), function (x) { return x.getAttribute('data-open'); }) : null;
        openCard(b.getAttribute('data-open'), list);
      });
    });
    var wq = $('#reviewWrongQuiz', view);
    if (wq) wq.addEventListener('click', function () {
      quizScreen = 'setup';
      startQuiz(wrongQ.slice(0, 10), '퀴즈 오답 다시 풀기');
      goTab('quiz');
    });
  }

  /* ───────── 설정·백업 ───────── */
  function openSettings() {
    renderSettings();
    var m = $('#settingsModal'); if (m) m.hidden = false;
  }
  function renderSettings() {
    var body = $('#settingsBody'); if (!body) return;
    var theme = state.prefs.theme || 'auto';
    body.innerHTML =
      '<div class="set-block"><div class="set-title">테마</div><div class="seg small" id="setTheme">' +
        [['auto', '시스템'], ['light', '라이트'], ['dark', '다크']].map(function (t) {
          return '<button type="button" data-theme-set="' + t[0] + '" aria-selected="' + (theme === t[0]) + '">' + t[1] + '</button>';
        }).join('') + '</div></div>' +
      '<div class="set-block"><div class="set-title">블라인드 모드</div>' +
        '<label class="switch"><input type="checkbox" id="settingsBlind"' + (state.prefs.blind ? ' checked' : '') + '><span class="track"></span>카드를 열면 정답·해설을 먼저 가리기</label>' +
        '<p class="set-note">‘정답·해설 보기’를 누른 뒤 완벽 / 애매 / 다시 보기로 채점합니다.</p></div>' +
      '<div class="set-block"><div class="set-title">백업 · 복원 (JSON)</div>' +
        '<div class="set-actions"><button class="btn-sm primary" type="button" id="exportBtn">JSON 내보내기</button>' +
        '<button class="btn-sm" type="button" id="importBtn">JSON 복원</button></div>' +
        '<p class="set-note">학습 기록·오답·찜·퀴즈 기록이 이 파일에 담깁니다. 외부로 전송되지 않고 기기에만 저장됩니다.</p></div>' +
      '<div class="set-block"><div class="set-title">진행 초기화</div>' +
        '<div class="set-actions"><button class="btn-sm danger" type="button" id="resetBtn">학습 기록 전체 삭제</button></div>' +
        '<p class="set-note">삭제하면 되돌릴 수 없습니다. 먼저 JSON 내보내기를 권장합니다.</p></div>' +
      '<div class="set-block"><div class="set-title">앱 정보</div>' +
        '<p class="set-note">' + esc(META.title) + ' v' + esc(META.version) + ' · ' + esc(META.updated) + ' · 오프라인 PWA<br>시험 정보 근거: ' + esc(META.host) + ' (fda.kicpa.or.kr)<br>개인정보 수집 없음 · 외부 요청 없음 · 모든 기록은 localStorage에만</p></div>';

    $('#setTheme', body).addEventListener('click', function (e) {
      var b = e.target.closest('[data-theme-set]'); if (!b) return;
      state.prefs.theme = b.getAttribute('data-theme-set'); saveState(); applyTheme(); renderSettings();
      toast('테마: ' + (state.prefs.theme === 'auto' ? '시스템 설정' : state.prefs.theme === 'dark' ? '다크' : '라이트'));
    });
    $('#settingsBlind', body).addEventListener('change', function (e) {
      state.prefs.blind = !!e.target.checked; saveState(); syncBlindBoxes();
    });
    $('#exportBtn', body).addEventListener('click', exportBackup);
    $('#importBtn', body).addEventListener('click', function () { var f = $('#restoreFile'); if (f) f.click(); });
    $('#resetBtn', body).addEventListener('click', function () {
      if (!window.confirm('학습 기록을 모두 삭제할까? 되돌릴 수 없어.')) return;
      state = defaultState(); ensureDaily(); saveState(); applyTheme();
      closeModalById('settingsModal'); renderView(currentTab); renderHome();
      toast('학습 기록을 초기화했어.');
    });
  }
  function exportBackup() {
    var payload = { app: 'fda-master', version: META.version, exportedAt: new Date().toISOString(), state: state };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'fda-master-backup-' + todayStr() + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
    toast('백업 파일을 내려받았어.');
  }
  function importBackupFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var p = JSON.parse(String(reader.result));
        var st = p && p.state ? p.state : p;
        if (!st || typeof st !== 'object' || !st.progress) throw new Error('bad backup');
        state = Object.assign(defaultState(), st);
        state.prefs = Object.assign(defaultState().prefs, st.prefs || {});
        ensureDaily(); saveState(); applyTheme(); syncBlindBoxes();
        closeModalById('settingsModal');
        renderHome(); if (currentTab !== 'home') renderView(currentTab);
        toast('백업을 복원했어. (카드 ' + Object.keys(state.progress).length + '개 기록)');
      } catch (e) {
        toast('복원 실패 — 이 앱의 JSON 백업 파일인지 확인해.');
      }
    };
    reader.readAsText(file);
  }

  /* ───────── 전역 이벤트 ───────── */
  function bindGlobal() {
    $('#tabbar').addEventListener('click', function (e) {
      var b = e.target.closest('.tab'); if (b) goTab(b.getAttribute('data-tab'));
    });
    $('#themeBtn').addEventListener('click', function () {
      var order = ['auto', 'light', 'dark'];
      var next = order[(order.indexOf(state.prefs.theme) + 1) % order.length];
      state.prefs.theme = next; saveState(); applyTheme();
      toast('테마: ' + (next === 'auto' ? '시스템 설정' : next === 'dark' ? '다크' : '라이트'));
    });
    $('#settingsBtn').addEventListener('click', openSettings);
    $('#restoreFile').addEventListener('change', function (e) {
      importBackupFile(e.target.files && e.target.files[0]); e.target.value = '';
    });
    document.addEventListener('click', function (e) {
      var closeBtn = e.target.closest('[data-close]');
      if (closeBtn) { closeModalById(closeBtn.getAttribute('data-close')); return; }
      var go = e.target.closest('[data-go]');
      if (go) { goTab(go.getAttribute('data-go')); return; }
      var gu = e.target.closest('[data-go-unit]');
      if (gu) { filters.unit = gu.getAttribute('data-go-unit'); filters.q = ''; goTab('cards'); updateChips(); renderList(); return; }
      var act = e.target.closest('[data-action]');
      if (act && act.getAttribute('data-action') === 'clear-search') {
        filters.q = ''; var inp = $('#searchCards'); if (inp) inp.value = ''; updateClear(); renderList(); return;
      }
      if (act && act.getAttribute('data-action') === 'reset-filters') { resetFilters(); return; }
      var op = e.target.closest('[data-open]');
      if (op && !op.closest('#view-cards') && !op.closest('#view-review')) {
        openCard(op.getAttribute('data-open'));
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (modalCard) closeModalById('cardModal');
        var s = $('#settingsModal'); if (s && !s.hidden) closeModalById('settingsModal');
      }
      if (modalCard && !$('#settingsModal').hidden === false) {
        if (e.key === 'ArrowLeft' && modalIdx > 0) openCard(modalList[modalIdx - 1], modalList);
        if (e.key === 'ArrowRight' && modalIdx < modalList.length - 1) openCard(modalList[modalIdx + 1], modalList);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var it = e.target.closest && e.target.closest('#cardList .card-item');
        if (it) { e.preventDefault(); openCard(it.getAttribute('data-open'), visibleIds); }
      }
    });
  }

  function init() {
    state = loadState();
    ensureDaily();
    applyTheme();
    buildCardsShell();
    syncBlindBoxes();
    bindGlobal();
    goTab('home');
    var h = (location.hash || '').replace('#', '');
    if (h && document.getElementById('view-' + h)) goTab(h);
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {});
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
