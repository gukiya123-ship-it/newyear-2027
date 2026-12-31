/* 재무관리 핵심 공식·함정·계산기 마스터 — app.js (v1.0.0) */
(function () {
  'use strict';

  var DATA = window.MASTER_DATA;
  var META = DATA.meta;
  var CARDS = DATA.cards;
  var CALC = window.FM_CALC;
  var byId = {};
  CARDS.forEach(function (c) { byId[c.id] = c; });
  var unitMap = {};
  META.units.forEach(function (u) { unitMap[u.id] = u; });

  var STORAGE_KEY = 'fmMasterState.v1';
  var QUIZ_SECONDS = 300;
  var DAILY_TARGET = 6;
  var VIEWS = ['home', 'cards', 'calc', 'check', 'quiz', 'review'];
  var GRADE_LABEL = { perfect: '완벽', unsure: '애매', again: '다시 보기' };

  /* ───────── utils ───────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function todayStr() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  }
  function todayLabel() {
    try {
      return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short' }).format(new Date());
    } catch (e) { return todayStr(); }
  }
  function dateAddDays(s, n) {
    var p = s.split('-').map(Number);
    var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    dt.setUTCDate(dt.getUTCDate() + n);
    return dt.toISOString().slice(0, 10);
  }
  function daysUntil(dateStr) {
    var t = todayStr().split('-').map(Number);
    var d = dateStr.split('-').map(Number);
    return Math.round((Date.UTC(d[0], d[1] - 1, d[2]) - Date.UTC(t[0], t[1] - 1, t[2])) / 86400000);
  }
  function fmtClock(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  function fmtNum(v, dec) {
    if (typeof v !== 'number' || !isFinite(v)) return '–';
    try {
      return v.toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    } catch (e) { return v.toFixed(dec); }
  }
  function pct(v, dec) { return (v * 100).toFixed(dec) + '%'; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 2100);
  }

  /* ───────── state ───────── */
  function defaultCalc() {
    return {
      tab: 'bond',
      bond: { F: 100000, c: 8, y: 6, n: 5, m: 1 },
      binom: { S: 100, K: 100, r: 5, T: 1, u: 1.2, d: 0.8, n: 1, q: 0, mode: 'continuous' },
      mm: { mode: 'U2L', beta: 1.2, D: 400, E: 600, T: 22, rf: 4, mrp: 6, rd: 6, VU: 1000 }
    };
  }
  function defaultState() {
    return {
      v: 1,
      prefs: { theme: 'auto', blind: true },
      streak: { count: 0, best: 0, last: '' },
      daily: { date: '', cards: [], quizCount: 0, quizCorrect: 0, quizTotal: 0 },
      progress: {},
      bookmarks: [],
      quizWrong: {},
      quizHistory: [],
      totals: { grades: 0, quizzes: 0 },
      checklist: { items: {} },
      calc: defaultCalc()
    };
  }
  function loadState() {
    var d = defaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return d;
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return d;
      d.prefs = Object.assign(d.prefs, s.prefs || {});
      d.streak = Object.assign(d.streak, s.streak || {});
      d.daily = Object.assign(d.daily, s.daily || {});
      d.totals = Object.assign(d.totals, s.totals || {});
      d.progress = (s.progress && typeof s.progress === 'object') ? s.progress : {};
      d.quizWrong = (s.quizWrong && typeof s.quizWrong === 'object') ? s.quizWrong : {};
      d.bookmarks = Array.isArray(s.bookmarks) ? s.bookmarks : [];
      d.quizHistory = Array.isArray(s.quizHistory) ? s.quizHistory : [];
      if (s.checklist && s.checklist.items && typeof s.checklist.items === 'object') d.checklist.items = s.checklist.items;
      if (s.calc && typeof s.calc === 'object') {
        var dc = defaultCalc();
        d.calc = {
          tab: ['bond', 'binom', 'mm'].indexOf(s.calc.tab) >= 0 ? s.calc.tab : 'bond',
          bond: Object.assign(dc.bond, s.calc.bond || {}),
          binom: Object.assign(dc.binom, s.calc.binom || {}),
          mm: Object.assign(dc.mm, s.calc.mm || {})
        };
      }
      if (!d.prefs.theme || ['auto', 'light', 'dark'].indexOf(d.prefs.theme) < 0) d.prefs.theme = 'auto';
      d.prefs.blind = d.prefs.blind !== false;
      return d;
    } catch (e) { return d; }
  }
  var state = loadState();
  function ensureDaily() {
    var t = todayStr();
    if (!state.daily || state.daily.date !== t) {
      state.daily = { date: t, cards: [], quizCount: 0, quizCorrect: 0, quizTotal: 0 };
    }
    if (!Array.isArray(state.daily.cards)) state.daily.cards = [];
  }
  ensureDaily();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore quota */ }
  }
  function markActivity() {
    var t = todayStr();
    var st = state.streak;
    if (st.last === t) return;
    if (st.last && dateAddDays(st.last, 1) === t) st.count = (st.count || 0) + 1;
    else st.count = 1;
    st.last = t;
    if ((st.best || 0) < st.count) st.best = st.count;
  }

  /* ───────── theme ───────── */
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  function applyTheme() {
    var pref = state.prefs.theme;
    var dark = pref === 'dark' || (pref === 'auto' && mq.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0f1220' : '#f4f6fb');
    var btn = $('#themeBtn');
    if (btn) {
      btn.setAttribute('aria-label', dark ? '라이트 테마로 바꾸기' : '다크 테마로 바꾸기');
      btn.setAttribute('title', '테마: ' + (pref === 'auto' ? '시스템' : pref === 'dark' ? '다크' : '라이트'));
    }
  }
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (state.prefs.theme === 'auto') applyTheme(); });

  /* ───────── stats helpers ───────── */
  function mastery() {
    var counts = { perfect: 0, unsure: 0, again: 0, none: 0 };
    var score = 0;
    CARDS.forEach(function (c) {
      var p = state.progress[c.id];
      var g = p && p.g;
      if (g && counts.hasOwnProperty(g)) {
        counts[g]++;
        score += g === 'perfect' ? 1 : g === 'unsure' ? 0.5 : 0;
      } else counts.none++;
    });
    var pctv = CARDS.length ? Math.round((score / CARDS.length) * 100) : 0;
    return { total: CARDS.length, counts: counts, pct: pctv, studied: CARDS.length - counts.none };
  }
  function unitMastery(unit) {
    var list = CARDS.filter(function (c) { return c.unit === unit; });
    var score = 0, studied = 0;
    list.forEach(function (c) {
      var p = state.progress[c.id];
      if (p && p.g) {
        studied++;
        score += p.g === 'perfect' ? 1 : p.g === 'unsure' ? 0.5 : 0;
      }
    });
    return { total: list.length, pct: list.length ? Math.round((score / list.length) * 100) : 0, studied: studied };
  }
  function checkStats() {
    var items = state.checklist.items || {};
    var done = 0, wrong = 0, noted = 0, untagged = 0;
    for (var i = 1; i <= META.checklist.count; i++) {
      var it = items[String(i)];
      if (!it) continue;
      if (it.done) done++;
      if (it.wrong) wrong++;
      if (it.note && it.note.trim()) noted++;
      if (it.wrong && !it.unit) untagged++;
    }
    return { done: done, wrong: wrong, noted: noted, untagged: untagged, total: META.checklist.count };
  }
  function totalStudyState() {
    var studied = 0, counts = { perfect: 0, unsure: 0, again: 0 };
    CARDS.forEach(function (c) {
      var p = state.progress[c.id];
      if (p && p.g) { studied++; if (counts.hasOwnProperty(p.g)) counts[p.g]++; }
    });
    var qTotal = 0, qCorrect = 0;
    (state.quizHistory || []).forEach(function (h) { qTotal += h.total || 0; qCorrect += h.correct || 0; });
    return { studied: studied, counts: counts, quizAcc: qTotal ? Math.round((qCorrect / qTotal) * 100) : 0, quizzes: state.totals.quizzes || 0 };
  }

  /* ───────── routing ───────── */
  var currentTab = 'home';
  function goTab(tab) {
    if (VIEWS.indexOf(tab) < 0) tab = 'home';
    if (location.hash === '#' + tab) { showView(tab); }
    else { location.hash = tab; }
  }
  function showView(tab) {
    if (VIEWS.indexOf(tab) < 0) tab = 'home';
    currentTab = tab;
    $$('.view').forEach(function (v) { v.classList.toggle('active', v.getAttribute('data-view') === tab); });
    $$('#tabbar .tab').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === tab ? 'true' : 'false'); });
    renderView(tab);
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
  }
  function renderView(tab) {
    if (tab === 'home') renderHome();
    else if (tab === 'cards') { updateChips(); renderList(); }
    else if (tab === 'calc') renderCalc();
    else if (tab === 'check') renderCheck();
    else if (tab === 'quiz') renderQuiz();
    else if (tab === 'review') renderReview();
  }
  function renderAll() {
    applyTheme();
    syncBlindBoxes();
    renderView(currentTab);
  }

  /* ───────── HOME ───────── */
  function renderHome() {
    var view = $('#view-home');
    var dExam = daysUntil(META.examDate);
    var dApply = daysUntil(META.applyDate);
    var ddayExam = dExam > 0 ? 'D-' + dExam : dExam === 0 ? 'D-DAY' : 'D+' + (-dExam);
    var ddayApply = dApply > 0 ? 'D-' + dApply : dApply === 0 ? 'D-DAY' : 'D+' + (-dApply);
    var m = mastery();
    var cs = checkStats();
    var daily = state.daily;
    var todayCards = daily.cards.length;
    var targetPct = Math.min(100, Math.round((todayCards / DAILY_TARGET) * 100));
    var streak = state.streak.count || 0;
    var againList = CARDS.filter(function (c) { return state.progress[c.id] && state.progress[c.id].g === 'again'; })
      .sort(function (a, b) { return ((state.progress[b.id] && state.progress[b.id].t) || 0) - ((state.progress[a.id] && state.progress[a.id].t) || 0); });
    var wrongCount = Object.keys(state.quizWrong).length;
    var quizAcc = totalStudyState().quizAcc;
    var kwTotal = CARDS.reduce(function (n, c) { return n + c.keywords.length; }, 0);
    var checkPct = Math.round((cs.done / cs.total) * 100);

    var unitTiles = META.units.map(function (u) {
      var um = unitMastery(u.id);
      return '<button class="unit-tile" type="button" data-unit-jump="' + u.id + '" aria-label="' + esc(u.name + ' 카드 보기') + '">' +
        '<div class="u-top"><span class="u-code">' + esc(u.id.toUpperCase()) + '</span><span class="u-pct">' + um.pct + '%</span></div>' +
        '<div class="u-name">' + esc(u.name) + '</div>' +
        '<div class="u-bar"><i style="width:' + um.pct + '%"></i></div>' +
        '<div class="tiny muted">' + um.studied + '/' + um.total + '장 학습</div></button>';
    }).join('');

    var reviewHtml;
    if (againList.length) {
      reviewHtml = '<div class="review-mini">' + againList.slice(0, 3).map(function (c) {
        return '<button class="review-mini-item" type="button" data-open="' + c.id + '"><span class="r-dot"></span><span class="grow"><span class="r-title">' + esc(c.title) + '</span><br><span class="r-unit">' + esc(unitMap[c.unit].name) + '</span></span><span class="tiny muted">열기 →</span></button>';
      }).join('') + '</div>' +
        '<button class="btn soft block small" type="button" data-action="goto-again" style="margin-top:9px">다시 보기 ' + againList.length + '장 전부 복습</button>';
    } else {
      reviewHtml = '<p class="small muted" style="line-height:1.6">아직 ‘다시 보기’ 카드가 없어. 블라인드 모드로 카드를 열어 채점하면 ‘다시 보기’가 여기에 자동으로 쌓여.</p>' +
        '<button class="btn ghost block small" type="button" data-action="random-card" style="margin-top:9px">랜덤 카드 1장 열기</button>';
    }

    var notesHtml = META.revisionNotes.map(function (n) {
      return '<li class="note-item"><span class="n-dot"></span><span>' + esc(n) + '</span></li>';
    }).join('');

    view.innerHTML =
      '<div class="stack">' +
        '<section class="hero" aria-label="시험 요약">' +
          '<div class="hero-top"><div><div class="hero-eyebrow">CPA 2차 · 2027 제62회</div><div class="hero-date">' + esc(todayLabel()) + ' · KST</div></div>' +
            '<span class="pill fm">취약 3위 재무관리</span></div>' +
          '<div class="hero-dday-row"><span class="hero-dday" id="heroDday">' + ddayExam + '</span><span class="hero-dday-label">2차 시험 ' + esc(META.examDate) + '까지</span></div>' +
          '<div class="hero-sub"><span class="pill">원서접수 ' + ddayApply + '</span><span class="pill amber">70제 ' + cs.done + '/' + cs.total + ' 완료</span><span class="pill">' + CARDS.length + '장 · ' + kwTotal + '키워드</span></div>' +
        '</section>' +

        '<div class="home-cols">' +
          '<div class="home-col">' +
            '<section class="card today-card" aria-label="오늘의 학습">' +
              '<div class="between"><h2 style="font-size:14.5px;font-weight:800">오늘의 학습</h2><span class="pill ' + (streak > 0 ? 'amber' : '') + '">' + (streak > 0 ? '🔥 연속 ' + streak + '일' : '🌱 오늘부터 시작') + '</span></div>' +
              '<div class="today-grid">' +
                '<div class="today-cell"><b>' + todayCards + '/' + DAILY_TARGET + '</b><span>오늘 채점한 카드</span></div>' +
                '<div class="today-cell"><b>' + (daily.quizCount || 0) + '</b><span>오늘 퀴즈</span></div>' +
                '<div class="today-cell"><b>' + (quizAcc ? quizAcc + '%' : '–') + '</b><span>퀴즈 정답률</span></div>' +
              '</div>' +
              '<div class="progress-track"><div class="progress-fill amber" style="width:' + targetPct + '%"></div></div>' +
              '<p class="tiny muted" style="margin-top:6px">하루 목표: 카드 ' + DAILY_TARGET + '장. 오늘 ' + (todayCards >= DAILY_TARGET ? '목표 달성! 🎉' : (DAILY_TARGET - todayCards) + '장 남았어.') + '</p>' +
            '</section>' +
            '<div class="card mastery-card fm">' +
              '<div class="mastery-head"><div><div class="mastery-name">재무관리 숙달률</div><div class="mastery-tag">14단원 ' + CARDS.length + '장 · 공식·조건·함정·말문제</div></div>' +
              '<div class="mastery-pct">' + m.pct + '%</div></div>' +
              '<div class="progress-track" style="margin-top:10px"><div class="progress-fill teal" style="width:' + m.pct + '%"></div></div>' +
              '<div class="mastery-bd"><span>완벽 <b>' + m.counts.perfect + '</b></span><span>애매 <b>' + m.counts.unsure + '</b></span><span>다시 보기 <b>' + m.counts.again + '</b></span><span>미학습 <b>' + m.counts.none + '</b></span><span class="nowrap">총 ' + m.total + '장</span></div>' +
              '<div class="mastery-actions"><button class="btn soft teal" type="button" data-tab="cards">카드 ' + m.total + '장 보기</button>' +
              '<button class="btn ghost" type="button" data-tab="quiz">5분 퀴즈</button></div></div>' +
            '<section class="card tight">' +
              '<div class="between" style="margin-bottom:8px"><h2 style="font-size:14px;font-weight:800">오늘의 복습 — 다시 보기</h2><span class="pill rose">' + againList.length + '장</span></div>' +
              reviewHtml +
            '</section>' +
          '</div>' +

          '<div class="home-col">' +
            '<section class="card tight check-home" aria-label="70제 체크리스트">' +
              '<div class="between"><div><h2 style="font-size:14px;font-weight:800">70제 체크리스트</h2><div class="tiny muted" style="margin-top:2px">' + esc(META.checklist.rule) + '</div></div><span class="pill amber">' + cs.done + '/' + cs.total + '</span></div>' +
              '<div class="progress-track" style="margin-top:10px"><div class="progress-fill" style="width:' + checkPct + '%"></div></div>' +
              '<div class="today-grid" style="grid-template-columns:repeat(3,1fr);margin:11px 0 10px">' +
                '<div class="today-cell"><b>' + cs.done + '</b><span>완료</span></div>' +
                '<div class="today-cell"><b>' + cs.wrong + '</b><span>오답 표시</span></div>' +
                '<div class="today-cell"><b>' + cs.noted + '</b><span>메모</span></div>' +
              '</div>' +
              '<button class="btn soft block small" type="button" data-tab="check">70제 체크·오답 메모 열기</button>' +
            '</section>' +

            '<button class="quiz-cta calc-cta" type="button" data-tab="calc">' +
              '<span class="q-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg></span>' +
              '<span class="grow"><b>실전 계산기 3종 (검산용)</b><span>채권 가격·듀레이션·볼록성 / 이항옵션·풋콜 패리티 / MM·함마다 β·WACC·APV</span></span>' +
              '<span aria-hidden="true" style="color:var(--muted);font-size:20px">›</span>' +
            '</button>' +

            '<button class="quiz-cta" type="button" data-tab="quiz">' +
              '<span class="q-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg></span>' +
              '<span class="grow"><b>실전 5분 미니 퀴즈</b><span>함정 OX 10문제 · 단원 선택 · 즉시 채점·해설 · 틀린 문제만 다시 보기' + (wrongCount ? ' · 퀴즈 오답 ' + wrongCount + '개' : '') + '</span></span>' +
              '<span aria-hidden="true" style="color:var(--muted);font-size:20px">›</span>' +
            '</button>' +

            '<section class="card tight"><div class="between" style="margin-bottom:9px"><h2 style="font-size:14px;font-weight:800">단원별 숙달률</h2><span class="tiny muted">눌러서 바로 복습</span></div>' +
              '<div class="unit-grid">' + unitTiles + '</div></section>' +

            '<section class="card tight"><h2 style="font-size:14px;font-weight:800;margin-bottom:9px">수험 규칙 · 기준</h2><ul class="note-list">' + notesHtml + '</ul></section>' +

            '<section class="card tight"><h2 style="font-size:14px;font-weight:800;margin-bottom:8px">이렇게 쓰면 좋아</h2><ul class="tips-list">' +
              '<li>카드를 열면 공식·조건·키워드·검산이 가려져 있어. 먼저 공식을 떠올리고 ‘정답·키워드 보기’로 맞춰 봐.</li>' +
              '<li>채점은 <b>완벽 / 애매 / 다시 보기</b>. ‘다시 보기’는 오답 목록에 자동으로 쌓여.</li>' +
              '<li>70제를 풀며 <b>번호·단원·오답 메모</b>를 남기면, 틀린 단원만 종길 실전필수에서 발췌할 때 그대로 써.</li>' +
              '<li>계산기는 답이 안 맞을 때 <b>검산용</b>으로만 써. 시험장에서는 손으로 세워야 해.</li>' +
            '</ul></section>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ───────── CARDS ───────── */
  var filters = { q: '', unit: 'all', diff: 'all', freq: 'all', kind: 'all', sort: 'default' };
  var visibleIds = [];

  function buildCardsShell() {
    var view = $('#view-cards');
    var kinds = [];
    CARDS.forEach(function (c) { if (kinds.indexOf(c.kind) < 0) kinds.push(c.kind); });
    var chips = '<button class="chip active" type="button" data-unit="all">전체<span class="c-count">' + CARDS.length + '</span></button>' +
      META.units.map(function (u) {
        var n = CARDS.filter(function (c) { return c.unit === u.id; }).length;
        return '<button class="chip" type="button" data-unit="' + u.id + '">' + esc(u.name) + '<span class="c-count">' + n + '</span></button>';
      }).join('');
    view.innerHTML =
      '<div class="toolbar">' +
        '<div class="search-wrap">' +
          '<span class="search-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg></span>' +
          '<input class="search-input" id="search-cards" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="검색 (예: 듀레이션, 함마다, 패리티, APV)" aria-label="재무관리 카드 검색">' +
          '<button class="search-clear" type="button" data-action="clear-search" aria-label="검색어 지우기">✕</button>' +
        '</div>' +
        '<div class="chips" id="chips-cards" role="group" aria-label="단원 필터">' + chips + '</div>' +
        '<div class="filter-row">' +
          '<select class="select" id="diff-cards" aria-label="난이도 필터"><option value="all">난이도 전체</option><option value="1">기본 ●</option><option value="2">심화 ●●</option><option value="3">킬러 ●●●</option></select>' +
          '<select class="select" id="freq-cards" aria-label="빈출도 필터"><option value="all">빈출도 전체</option><option value="3">★ 빈출만</option><option value="2">보통</option><option value="1">낮음</option></select>' +
          '<select class="select" id="kind-cards" aria-label="유형 필터"><option value="all">유형 전체</option>' + kinds.map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('') + '</select>' +
          '<select class="select" id="sort-cards" aria-label="정렬"><option value="default">기본순</option><option value="freq">빈출 우선</option><option value="diff">어려운 순</option><option value="todo">미학습 우선</option></select>' +
        '</div>' +
        '<div class="result-line"><span id="count-cards"></span>' +
          '<label class="switch" title="공식·키워드를 먼저 가리고 떠올린 뒤 채점"><input type="checkbox" id="blind-cards"><span class="track"></span>블라인드</label></div>' +
      '</div>' +
      '<div class="card-grid" id="list-cards"></div>';

    var search = $('#search-cards', view);
    search.addEventListener('input', function () {
      filters.q = search.value;
      updateClear();
      renderList();
    });
    $('#chips-cards', view).addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      filters.unit = b.getAttribute('data-unit');
      updateChips();
      renderList();
    });
    $('#diff-cards', view).addEventListener('change', function (e) { filters.diff = e.target.value; renderList(); });
    $('#freq-cards', view).addEventListener('change', function (e) { filters.freq = e.target.value; renderList(); });
    $('#kind-cards', view).addEventListener('change', function (e) { filters.kind = e.target.value; renderList(); });
    $('#sort-cards', view).addEventListener('change', function (e) { filters.sort = e.target.value; renderList(); });
    $('#blind-cards', view).addEventListener('change', function (e) {
      state.prefs.blind = !!e.target.checked;
      saveState();
      syncBlindBoxes();
      if (modalCard) { modalRevealed = !state.prefs.blind; renderCardModal(); }
      toast(state.prefs.blind ? '블라인드 모드 ON — 공식·키워드를 먼저 가려.' : '블라인드 모드 OFF — 공식·키워드를 항상 보여줘.');
    });
    $('#list-cards', view).addEventListener('click', function (e) {
      var bm = e.target.closest('[data-bm]');
      if (bm) { e.stopPropagation(); toggleBookmark(bm.getAttribute('data-bm')); return; }
      var op = e.target.closest('[data-open]');
      if (op) { e.stopPropagation(); openCard(op.getAttribute('data-open'), visibleIds); }
    });
  }
  function syncBlindBoxes() {
    var el = $('#blind-cards');
    if (el) el.checked = !!state.prefs.blind;
    var sb = $('#settingsBlind');
    if (sb) sb.checked = !!state.prefs.blind;
  }
  function updateClear() {
    var btn = $('#view-cards .search-clear');
    if (btn) btn.classList.toggle('show', !!filters.q);
  }
  function updateChips() {
    $$('#chips-cards .chip').forEach(function (b) {
      var on = b.getAttribute('data-unit') === filters.unit;
      b.classList.toggle('active', on);
      if (on && b.scrollIntoView) { try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
    });
  }
  function filterCards() {
    var q = (filters.q || '').trim().toLowerCase();
    var list = CARDS.filter(function (c) {
      if (filters.unit !== 'all' && c.unit !== filters.unit) return false;
      if (filters.diff !== 'all' && String(c.diff) !== filters.diff) return false;
      if (filters.freq !== 'all' && String(c.freq) !== filters.freq) return false;
      if (filters.kind !== 'all' && c.kind !== filters.kind) return false;
      if (q) {
        var hay = [c.id, c.title, c.question, c.formula, c.cond, c.trap, c.answer, c.point, c.check, c.keywords.join(' '), unitMap[c.unit].name].join(' ').toLowerCase();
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
        '<span class="badge badge-fm">' + esc(c.id) + '</span>' +
        '<span class="badge badge-kind">' + esc(c.kind) + '</span>' +
        (c.freq === 3 ? '<span class="badge badge-freq">★ 빈출</span>' : '') +
        diffDots(c.diff) +
      '</div>' +
      '<h3 class="c-title">' + esc(c.title) + '</h3>' +
      '<p class="c-q">' + esc(c.question) + '</p>' +
      '<div class="c-foot"><span class="tiny" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(u.short) + ' · 키워드 ' + c.keywords.length + '</span>' + statusHtml + '</div>' +
    '</article>';
  }
  function renderList() {
    var list = filterCards();
    visibleIds = list.map(function (c) { return c.id; });
    var grid = $('#list-cards');
    var countEl = $('#count-cards');
    if (!grid) return;
    if (countEl) countEl.textContent = list.length + '개 카드' + (filters.q ? ' · “' + filters.q.trim() + '” 검색' : '');
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state card" style="grid-column:1/-1"><div class="e-emoji">🔎</div><b>조건에 맞는 카드가 없어</b><p>검색어를 줄이거나 필터를 ‘전체’로 바꿔 봐.</p><button class="btn soft small" type="button" data-action="reset-filters">필터 초기화</button></div>';
      return;
    }
    grid.innerHTML = list.map(cardItemHTML).join('');
  }
  function resetFilters() {
    filters = { q: '', unit: 'all', diff: 'all', freq: 'all', kind: 'all', sort: 'default' };
    var view = $('#view-cards');
    var s = $('#search-cards', view); if (s) s.value = '';
    var d = $('#diff-cards', view); if (d) d.value = 'all';
    var fr = $('#freq-cards', view); if (fr) fr.value = 'all';
    var k = $('#kind-cards', view); if (k) k.value = 'all';
    var so = $('#sort-cards', view); if (so) so.value = 'default';
    updateClear(); updateChips(); renderList();
  }
  function toggleBookmark(id) {
    var i = state.bookmarks.indexOf(id);
    if (i >= 0) { state.bookmarks.splice(i, 1); toast('찜 해제했어'); }
    else { state.bookmarks.push(id); toast('찜했어 — 오답·찜에서 모아 볼 수 있어'); }
    saveState();
    if (currentTab === 'cards') renderList();
    else if (currentTab === 'review') renderReview();
    if (modalCard) renderCardModal();
  }

  /* ───────── CARD MODAL ───────── */
  var modalCard = null, modalList = [], modalIdx = 0, modalRevealed = false;
  function openCard(id, list) {
    var c = byId[id];
    if (!c) return;
    modalCard = c;
    modalList = (Array.isArray(list) && list.indexOf(id) >= 0) ? list.slice() : [id];
    modalIdx = modalList.indexOf(id);
    modalRevealed = !state.prefs.blind;
    renderCardModal();
    var m = $('#cardModal');
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    var body = $('#cardModalBody');
    if (body) body.scrollTop = 0;
  }
  function closeCard() {
    var m = $('#cardModal');
    if (!m || m.hidden) return;
    m.hidden = true;
    document.body.style.overflow = '';
    modalCard = null;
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
  }
  function answerBoxes(c) {
    var html = '';
    html += '<div class="sec"><div class="sec-label">핵심 공식 · 풀이</div><div class="formula-box">' + esc(c.formula) + '</div></div>';
    html += '<div class="sec"><div class="sec-label">조건 · 가정 체크</div><div class="cond-box">' + esc(c.cond) + '</div></div>';
    html += '<div class="sec"><div class="sec-label">서술형(말문제) 키워드 답안</div><div class="essay-box">' + esc(c.answer) + '</div></div>';
    html += '<div class="sec"><div class="sec-label">반드시 들어가야 할 채점 키워드 ' + c.keywords.length + '개</div><div class="kw-wrap">' +
      c.keywords.map(function (k) { return '<span class="kw">' + esc(k) + '</span>'; }).join('') + '</div></div>';
    html += '<div class="sec"><div class="sec-label">검산 팁</div><div class="check-box">' + esc(c.check) + '</div></div>';
    html += '<div class="sec"><div class="sec-label">한눈에 요약 포인트</div><div class="point-box">' + esc(c.point) + '</div></div>';
    html += '<div class="sec"><div class="sec-label">실전 OX</div><div class="ox-box"><div class="ox-statement">' + esc(c.ox.statement) + '</div>' +
      '<div class="ox-answer ' + c.ox.answer + '">정답 ' + c.ox.answer + '</div><div class="ox-why">' + esc(c.ox.why) + '</div></div></div>';
    return html;
  }
  function renderCardModal() {
    var c = modalCard;
    if (!c) return;
    var u = unitMap[c.unit];
    var p = state.progress[c.id];
    var g = p && p.g;
    var bm = state.bookmarks.indexOf(c.id) >= 0;
    $('#cardModalHead').innerHTML =
      '<span class="badge badge-fm">' + esc(c.id) + '</span>' +
      '<span class="badge badge-kind">' + esc(c.kind) + '</span>' +
      (c.freq === 3 ? '<span class="badge badge-freq">★ 빈출</span>' : '') +
      '<span class="spacer"></span>' +
      '<button class="icon-btn small" type="button" id="modalBm" aria-label="' + (bm ? '찜 해제' : '찜하기') + '" aria-pressed="' + (bm ? 'true' : 'false') + '" style="color:' + (bm ? '#f2a51f' : 'var(--faint)') + '">' + (bm ? '★' : '☆') + '</button>' +
      '<button class="icon-btn small" type="button" data-close="cardModal" aria-label="닫기">✕</button>';

    var bodyHtml =
      '<div class="cm-meta"><span class="pill fm">' + esc(u.name) + '</span>' + diffDots(c.diff) +
        (g ? '<span class="status-chip status-' + g + '">' + GRADE_LABEL[g] + '</span>' : '<span class="status-chip status-none">미학습</span>') +
        (p && p.n ? '<span class="tiny muted">채점 ' + p.n + '회</span>' : '') + '</div>' +
      '<h2 class="cm-title" id="cardModalTitle">' + esc(c.title) + '</h2>' +
      '<div class="sec"><div class="sec-label">빈출 질문 · 상황</div><div class="q-box">' + esc(c.question) + '</div></div>' +
      '<div class="sec"><div class="sec-label">최빈출 함정 (오답 패턴)</div><div class="trap-box">' + esc(c.trap) + '</div></div>';

    if (modalRevealed) {
      bodyHtml += answerBoxes(c);
    } else {
      bodyHtml += '<div class="blind-zone" id="blindZone">' +
        '<div class="bz-title">🔒 공식·조건·키워드·검산이 가려져 있어</div>' +
        '<div class="bz-sub">핵심 공식·풀이 · 조건·가정 체크 · 서술형 키워드 답안 · 채점 키워드 ' + c.keywords.length + '개 · 검산 팁 · 요약 포인트 · 실전 OX<br>먼저 머릿속으로 공식을 세워 본 뒤 눌러서 확인하고 채점해.</div>' +
        '<button class="btn" type="button" id="revealBtn">정답 · 키워드 보기</button></div>';
    }
    $('#cardModalBody').innerHTML = bodyHtml;

    var footHtml = '';
    if (modalRevealed) {
      footHtml += '<div class="grade-row" role="group" aria-label="채점">' +
        '<button class="grade-btn' + (g === 'perfect' ? ' active' : '') + '" type="button" data-grade="perfect" aria-pressed="' + (g === 'perfect') + '">완벽<small>공식·키워드 다 나옴</small></button>' +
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
      '<button class="btn teal" type="button" id="nextCard"' + (modalIdx >= modalList.length - 1 ? ' disabled' : '') + '>다음 →</button>' +
    '</div>';
    $('#cardModalFoot').innerHTML = footHtml;

    var revealBtn = $('#revealBtn');
    if (revealBtn) revealBtn.addEventListener('click', function () {
      modalRevealed = true;
      renderCardModal();
      toast('정답 공개 — 이제 채점해.');
    });
    var bmBtn = $('#modalBm');
    if (bmBtn) bmBtn.addEventListener('click', function () { toggleBookmark(c.id); });
    $$('#cardModalFoot [data-grade]').forEach(function (b) {
      b.addEventListener('click', function () { gradeCard(c.id, b.getAttribute('data-grade')); });
    });
    var prev = $('#prevCard'), next = $('#nextCard');
    if (prev) prev.addEventListener('click', function () { if (modalIdx > 0) openCard(modalList[modalIdx - 1], modalList); });
    if (next) next.addEventListener('click', function () { if (modalIdx < modalList.length - 1) openCard(modalList[modalIdx + 1], modalList); });
  }

  /* ───────── CALCULATORS ───────── */
  function numOr(v, d) { var n = Number(v); return (v === '' || isNaN(n)) ? d : n; }
  function setCalcInput(id, val) { var el = document.getElementById(id); if (el && document.activeElement !== el && String(el.value) !== String(val)) el.value = val; }

  function renderCalc() {
    var view = $('#view-calc');
    var tab = state.calc.tab;
    view.innerHTML =
      '<div class="calc-shell">' +
        '<div class="seg calc-seg" role="tablist" aria-label="계산기 선택">' +
          '<button type="button" role="tab" data-calctab="bond" aria-selected="' + (tab === 'bond') + '">채권·듀레이션</button>' +
          '<button type="button" role="tab" data-calctab="binom" aria-selected="' + (tab === 'binom') + '">이항옵션·패리티</button>' +
          '<button type="button" role="tab" data-calctab="mm" aria-selected="' + (tab === 'mm') + '">MM·함마다</button>' +
        '</div>' +
        '<div id="calcPanel"></div>' +
      '</div>';
    renderCalcPanel();
  }
  function renderCalcPanel() {
    var panel = $('#calcPanel');
    if (!panel) return;
    var tab = state.calc.tab;
    if (tab === 'bond') panel.innerHTML = bondPanelHTML();
    else if (tab === 'binom') panel.innerHTML = binomPanelHTML();
    else panel.innerHTML = mmPanelHTML();
    bindCalcInputs();
    updateCalcOut();
  }
  function field(id, label, value, hint, step) {
    return '<label class="calc-field"><span class="cf-label">' + esc(label) + '</span>' +
      '<span class="cf-input"><input id="' + id + '" type="number" inputmode="decimal" step="' + (step || 'any') + '" value="' + esc(value) + '">' + (hint ? '<span class="cf-unit">' + esc(hint) + '</span>' : '') + '</span></label>';
  }
  function bondPanelHTML() {
    var b = state.calc.bond;
    return '<section class="card calc-card">' +
      '<div class="between"><h2 class="calc-title">채권 가격 · 듀레이션 · 볼록성</h2><button class="btn-sm" type="button" data-calctool="reset">초기화</button></div>' +
      '<p class="tiny muted calc-note">액면·표시이자율·YTM·만기를 넣으면 가격, 맥컬리/수정 듀레이션, 볼록성, ±1%p 충격 근사를 계산해.</p>' +
      '<div class="calc-grid">' +
        field('bF', '액면가 F', b.F, '원') +
        field('bc', '표시이자율', b.c, '%') +
        field('by', 'YTM y', b.y, '%') +
        field('bn', '만기 n', b.n, '년') +
        '<label class="calc-field"><span class="cf-label">연간 지급횟수 m</span><span class="cf-input"><select id="bm" class="calc-select">' +
          '<option value="1"' + (Number(b.m) === 1 ? ' selected' : '') + '>1 (연 1회)</option>' +
          '<option value="2"' + (Number(b.m) === 2 ? ' selected' : '') + '>2 (반기)</option>' +
          '<option value="4"' + (Number(b.m) === 4 ? ' selected' : '') + '>4 (분기)</option>' +
          '<option value="12"' + (Number(b.m) === 12 ? ' selected' : '') + '>12 (월)</option>' +
        '</select></span></label>' +
      '</div>' +
      '<div id="calcOut" class="calc-out" aria-live="polite"></div>' +
      '<details class="calc-formula"><summary>공식 메모</summary><div class="formula-box">• P = Σ C_t/(1+y/m)^t + F/(1+y/m)^{mn}\n• D_Mac = Σ[(t/m)×PV(CF_t)]/P ,  D_mod = D_Mac/(1+y/m)\n• Convexity = Σ[t(t+1)×CF_t/(1+y/m)^{t+2}]/P ÷ m²\n• ΔP/P ≈ −D_mod·Δy + ½C(Δy)²  (연속복리 아님·기간이자율 y/m 기준)</div></details>' +
    '</section>';
  }
  function binomPanelHTML() {
    var o = state.calc.binom;
    return '<section class="card calc-card">' +
      '<div class="between"><h2 class="calc-title">이항옵션 · 풋-콜 패리티 검증</h2><button class="btn-sm" type="button" data-calctool="reset">초기화</button></div>' +
      '<p class="tiny muted calc-note">S·K·r·T·u·d로 위험중립확률 p와 콜·풋 가격(n기간 트리)을 구하고, 풋-콜 패리티(C−P = S·e^{−qT}−K·e^{−rT})를 검증해.</p>' +
      '<div class="calc-grid">' +
        field('oS', '기초자산 S', o.S, '원') +
        field('oK', '행사가격 K', o.K, '원') +
        field('or', '무위험이자율 r', o.r, '%') +
        field('oT', '만기 T', o.T, '년') +
        field('ou', '상승계수 u', o.u, '') +
        field('od', '하락계수 d', o.d, '') +
        field('on', '기간 수 n', o.n, '회', '1') +
        field('oq', '배당수익률 q', o.q, '%') +
        '<label class="calc-field"><span class="cf-label">할인 방식</span><span class="cf-input"><select id="omode" class="calc-select">' +
          '<option value="continuous"' + (o.mode !== 'discrete' ? ' selected' : '') + '>연속 e^{{rT}} (기본)</option>' +
          '<option value="discrete"' + (o.mode === 'discrete' ? ' selected' : '') + '>이산 1+r (단순)</option>' +
        '</select></span></label>' +
      '</div>' +
      '<div id="calcOut" class="calc-out" aria-live="polite"></div>' +
      '<details class="calc-formula"><summary>공식 메모</summary><div class="formula-box">• p = (e^{(r−q)Δt} − d)/(u − d)  (이산: ((1+r)^{1/n} − d)/(u − d), q=0)\n• C = e^{−rΔt}[p·C_u + (1−p)·C_d] 를 n기간 역산\n• Δ = (C_u − C_d)/(S·u − S·d)\n• 패리티: C − P = S·e^{−qT} − K·e^{−rT}</div></details>' +
    '</section>';
  }
  function mmPanelHTML() {
    var m = state.calc.mm;
    return '<section class="card calc-card">' +
      '<div class="between"><h2 class="calc-title">MM(유세) · 함마다 β·WACC·APV</h2><button class="btn-sm" type="button" data-calctool="reset">초기화</button></div>' +
      '<p class="tiny muted calc-note">β_U↔β_L 변환과 r_E·r_U·WACC(CAPM/MM)·PV(세금절감)=T·D·V_L(APV)를 한 번에 검산해.</p>' +
      '<div class="calc-grid">' +
        '<label class="calc-field"><span class="cf-label">변환 방향</span><span class="cf-input"><select id="mMode" class="calc-select">' +
          '<option value="U2L"' + (m.mode !== 'L2U' ? ' selected' : '') + '>β_U → β_L (레버링)</option>' +
          '<option value="L2U"' + (m.mode === 'L2U' ? ' selected' : '') + '>β_L → β_U (언레버링)</option>' +
        '</select></span></label>' +
        field('mBeta', m.mode === 'L2U' ? '유부채 베타 β_L' : '무부채 베타 β_U', m.beta, '') +
        field('mD', '부채 D', m.D, '') +
        field('mE', '자기자본 E', m.E, '') +
        field('mT', '법인세율 T', m.T, '%') +
        field('mrf', '무위험이자율 rf', m.rf, '%') +
        field('mmrp', '시장위험프리미엄', m.mrp, '%') +
        field('mrd', '부채비용 r_D', m.rd, '%') +
        field('mVU', '무부채기업가치 V_U', m.VU, '') +
      '</div>' +
      '<div id="calcOut" class="calc-out" aria-live="polite"></div>' +
      '<details class="calc-formula"><summary>공식 메모</summary><div class="formula-box">• β_L = β_U[1 + (1−T)(D/E)] ,  β_U = β_L / [1 + (1−T)(D/E)]\n• r_E(CAPM) = r_f + β_L·MRP ,  r_U = r_f + β_U·MRP\n• WACC = (E/V)r_E + (D/V)r_D(1−T)\n• MM 유세: r_E = r_U + (1−T)(r_U−r_D)(D/E),  WACC = r_U[1 − T·D/V]\n• V_L = V_U + T·D (영구부채),  APV = V_U + PV(세금절감) − 비용</div></details>' +
    '</section>';
  }
  function bindCalcInputs() {
    var map = {
      bF: ['bond', 'F', 'num'], bc: ['bond', 'c', 'num'], by: ['bond', 'y', 'num'], bn: ['bond', 'n', 'num'], bm: ['bond', 'm', 'num'],
      oS: ['binom', 'S', 'num'], oK: ['binom', 'K', 'num'], or: ['binom', 'r', 'num'], oT: ['binom', 'T', 'num'],
      ou: ['binom', 'u', 'num'], od: ['binom', 'd', 'num'], on: ['binom', 'n', 'num'], oq: ['binom', 'q', 'num'], omode: ['binom', 'mode', 'str'],
      mMode: ['mm', 'mode', 'str'], mBeta: ['mm', 'beta', 'num'], mD: ['mm', 'D', 'num'], mE: ['mm', 'E', 'num'], mT: ['mm', 'T', 'num'],
      mrf: ['mm', 'rf', 'num'], mmrp: ['mm', 'mrp', 'num'], mrd: ['mm', 'rd', 'num'], mVU: ['mm', 'VU', 'num']
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var spec = map[id];
      el.addEventListener(id === 'omode' || id === 'mMode' ? 'change' : 'input', function () {
        var v = spec[2] === 'str' ? el.value : (el.value === '' ? '' : Number(el.value));
        state.calc[spec[0]][spec[1]] = v;
        saveState();
        updateCalcOut();
      });
      if (id === 'omode' || id === 'mMode') {
        el.addEventListener('change', function () {
          if (id === 'mMode') {
            var lbl = $('#mBeta');
            if (lbl && lbl.closest('.calc-field')) lbl.closest('.calc-field').querySelector('.cf-label').textContent = el.value === 'L2U' ? '유부채 베타 β_L' : '무부채 베타 β_U';
          }
        });
      }
    });
  }
  function outTile(label, value, sub, cls) {
    return '<div class="out-tile' + (cls ? ' ' + cls : '') + '"><span class="ot-label">' + esc(label) + '</span><b class="ot-val">' + value + '</b>' + (sub ? '<span class="ot-sub">' + sub + '</span>' : '') + '</div>';
  }
  function updateCalcOut() {
    var out = $('#calcOut');
    if (!out) return;
    if (state.calc.tab === 'bond') {
      var r = CALC.bondCalc(state.calc.bond);
      if (!r.ok) { out.innerHTML = '<div class="calc-err">' + esc(r.err) + '</div>'; return; }
      var s = r.shock;
      var flowRows = r.flows.slice(0, 16).map(function (f) {
        return '<tr><td>' + f.period + '</td><td>' + fmtNum(f.year, 2) + '</td><td>' + fmtNum(f.cf, 0) + '</td><td>' + fmtNum(f.pv, 1) + '</td></tr>';
      }).join('');
      out.innerHTML =
        '<div class="out-grid">' +
          outTile('채권가격 P', fmtNum(r.price, 1) + '<small>원</small>', r.premium, 'wide') +
          outTile('표시이자율', pct(r.c, 2), '쿠폰 ' + fmtNum(r.coupon, 0) + '원×' + r.m + '/년') +
          outTile('현재수익률', pct(r.currentYield, 2), '연간쿠폰/가격') +
          outTile('YTM', pct(r.y, 2), '만기수익률') +
          outTile('맥컬리 듀레이션', fmtNum(r.macD, 3) + '<small>년</small>', 'D_Mac') +
          outTile('수정 듀레이션', fmtNum(r.modD, 3), 'D_Mac/(1+y/m)') +
          outTile('볼록성', fmtNum(r.convexity, 3), '연 단위 C') +
        '</div>' +
        '<div class="out-block"><div class="ob-title">금리 ±1%p 충격 — 듀레이션·볼록성 근사 vs 실제 가격</div>' +
          '<div class="out-grid two">' +
            outTile('금리 +1%p (근사)', pct(s.upPctApprox, 3) + ' → ' + fmtNum(s.upApprox, 1), '실제 ' + pct(s.upPctExact, 3) + ' → ' + fmtNum(s.upExact, 1)) +
            outTile('금리 −1%p (근사)', pct(s.downPctApprox, 3) + ' → ' + fmtNum(s.downApprox, 1), '실제 ' + pct(s.downPctExact, 3) + ' → ' + fmtNum(s.downExact, 1)) +
          '</div></div>' +
        '<details class="calc-detail"><summary>기간별 현금흐름 · 현재가치 내역</summary>' +
          '<div class="table-wrap"><table class="calc-table"><thead><tr><th>기</th><th>년</th><th>현금흐름</th><th>PV</th></tr></thead><tbody>' + flowRows + '</tbody></table></div></details>';
    } else if (state.calc.tab === 'binom') {
      var o = CALC.binomCalc(state.calc.binom);
      if (!o.ok) { out.innerHTML = '<div class="calc-err">' + esc(o.err) + '</div>'; return; }
      var gapOk = Math.abs(o.parityGap) < 1e-6;
      out.innerHTML =
        '<div class="out-grid">' +
          outTile('위험중립확률 p', fmtNum(o.p, 6), '기간 Δt=' + fmtNum(o.dt, 4) + '년') +
          outTile('콜 가격 C', fmtNum(o.call, 4) + '<small>원</small>', 'n=' + o.n + '기간', 'wide') +
          outTile('풋 가격 P', fmtNum(o.put, 4) + '<small>원</small>', '패리티 P = C − S·PV + K·PV') +
          outTile('콜 델타 Δ', fmtNum(o.callDelta, 4), '풋 델타 ' + fmtNum(o.putDelta, 4)) +
          outTile('콜 내재가치', fmtNum(o.intrinsicCall, 2), '시간가치 ' + fmtNum(o.call - o.intrinsicCall, 4)) +
          outTile('풋 내재가치', fmtNum(o.intrinsicPut, 2), '시간가치 ' + fmtNum(o.put - o.intrinsicPut, 4)) +
        '</div>' +
        '<div class="out-block"><div class="ob-title">풋-콜 패리티 검증' + (gapOk ? ' <span class="pill green">일치</span>' : ' <span class="pill rose">불일치</span>') + '</div>' +
          '<div class="parity-row"><span>C − P</span><b>' + fmtNum(o.parityL, 4) + '</b><span>S·PV − K·PV</span><b>' + fmtNum(o.parityR, 4) + '</b><span>차이</span><b>' + o.parityGap.toExponential(2) + '</b></div>' +
          '<div class="tiny muted" style="margin-top:6px">S 현재가치 = ' + fmtNum(o.pvS, 4) + ' , K 현재가치 = ' + fmtNum(o.pvK, 4) + '</div></div>';
    } else {
      var m = CALC.mmCalc(state.calc.mm);
      if (!m.ok) { out.innerHTML = '<div class="calc-err">' + esc(m.err) + '</div>'; return; }
      var diffFlag = Math.abs(m.rE_capm - m.rE_mm) > 1e-4;
      out.innerHTML =
        '<div class="out-grid">' +
          outTile('유부채 베타 β_L', fmtNum(m.betaL, 4), 'D/E = ' + fmtNum(m.leverage, 4)) +
          outTile('무부채 베타 β_U', fmtNum(m.betaU, 4), '영업위험(자산) 베타') +
          outTile('자기자본비용 r_E (CAPM)', pct(m.rE_capm, 3), 'rf + β_L×MRP', 'wide') +
          outTile('무부채 자본비용 r_U', pct(m.rU, 3), 'rf + β_U×MRP') +
          outTile('WACC (CAPM r_E 기준)', pct(m.waccCapm, 3), 'E/V·r_E + D/V·r_D(1−T)', 'wide') +
          outTile('r_E (MM 유세)', pct(m.rE_mm, 3), 'r_U+(1−T)(r_U−r_D)D/E') +
          outTile('WACC (MM 공식)', pct(m.waccMM, 3), 'r_U(1−T·D/V)') +
          outTile('WACC 검산', pct(m.waccMM_fromRE, 3), 'E/V·r_E(MM)+D/V·r_D(1−T)') +
          outTile('PV(세금절감) = T·D', fmtNum(m.taxShield, 2), '영구부채 가정') +
          (m.vL != null ? outTile('V_L = APV (V_U + T·D)', fmtNum(m.vL, 2), 'V_U=' + fmtNum(m.VU, 0), 'wide') : '') +
        '</div>' +
        '<div class="out-block"><div class="ob-title">' + (m.debtBetaZero ? '함마다·MM 정합성 <span class="pill green">일치</span>' : '함마다·MM 정합성 <span class="pill amber">r_D≠r_f 주의</span>') + '</div>' +
          '<div class="tiny muted" style="line-height:1.65">' + (m.debtBetaZero
            ? 'r_D = r_f이므로 부채베타 0 가정이 성립해 CAPM r_E(' + pct(m.rE_capm, 3) + ')와 MM r_E(' + pct(m.rE_mm, 3) + '), WACC 두 값이 일치해.'
            : '입력한 r_D(' + pct(m.rd, 2) + ')가 r_f(' + pct(m.rf, 2) + ')와 달라 CAPM r_E(' + pct(m.rE_capm, 3) + ')와 MM r_E(' + pct(m.rE_mm, 3) + ')가 달라. 함마다 β는 부채베타 0(r_D=r_f) 가정에서 유도되므로, 부채에 위험이 있으면 r_E는 MM 공식(r_D 반영)을 쓰고 β_L = β_U + (1−T)(β_U−β_D)(D/E)로 확장해야 해.') +
          '</div></div>';
    }
  }
  function resetCalcTool() {
    var dc = defaultCalc()[state.calc.tab];
    state.calc[state.calc.tab] = dc;
    saveState();
    renderCalcPanel();
    toast('입력을 기본값으로 되돌렸어.');
  }

  /* ───────── 70제 CHECKLIST ───────── */
  var checkFilter = 'all';
  function checkItem(no) {
    var it = state.checklist.items[String(no)];
    return it ? { done: !!it.done, wrong: !!it.wrong, unit: it.unit || '', note: it.note || '' } : { done: false, wrong: false, unit: '', note: '' };
  }
  function setCheckItem(no, patch) {
    var cur = checkItem(no);
    var next = Object.assign(cur, patch);
    if (!next.done && !next.wrong && !next.unit && !next.note.trim()) delete state.checklist.items[String(no)];
    else state.checklist.items[String(no)] = next;
    saveState();
  }
  function renderCheck() {
    var view = $('#view-check');
    var cs = checkStats();
    var pctv = Math.round((cs.done / cs.total) * 100);
    var segs = [['all', '전체'], ['wrong', '오답만'], ['todo', '미완료'], ['done', '완료']].map(function (s) {
      return '<button type="button" role="tab" data-cseg="' + s[0] + '" aria-selected="' + (checkFilter === s[0]) + '">' + s[1] + '</button>';
    }).join('');
    var rows = [];
    for (var i = 1; i <= cs.total; i++) {
      var it = checkItem(i);
      if (checkFilter === 'wrong' && !it.wrong) continue;
      if (checkFilter === 'todo' && it.done) continue;
      if (checkFilter === 'done' && !it.done) continue;
      rows.push(checkRowHTML(i, it));
    }
    view.innerHTML =
      '<div class="check-shell">' +
        '<section class="card check-hero">' +
          '<div class="between"><div><h2 style="font-size:16px;font-weight:900;letter-spacing:-0.02em">' + esc(META.checklist.title) + '</h2>' +
          '<p class="tiny muted" style="margin-top:3px">번호·단원·오답 메모를 직접 남기는 체크리스트 · 70칸</p></div><span class="pill amber">' + cs.done + '/' + cs.total + '</span></div>' +
          '<div class="rule-banner">📌 ' + esc(META.checklist.rule) + '</div>' +
          '<div class="progress-track" style="margin-top:10px"><div class="progress-fill amber" style="width:' + pctv + '%"></div></div>' +
          '<div class="today-grid" style="margin:12px 0 2px">' +
            '<div class="today-cell"><b id="csDone">' + cs.done + '</b><span>완료</span></div>' +
            '<div class="today-cell"><b id="csWrong">' + cs.wrong + '</b><span>오답 표시</span></div>' +
            '<div class="today-cell"><b id="csNoted">' + cs.noted + '</b><span>메모</span></div>' +
          '</div>' +
          '<p class="tiny muted" style="margin-top:8px;line-height:1.6">문제 내용·번호 매칭은 지어내지 않았어. 70제를 풀면서 <b>틀린 번호</b>에 오답을 켜고 <b>단원</b>을 고르면, 그 단원만 종길 실전필수 발췌 대상으로 모여(오답만 필터).</p>' +
        '</section>' +
        '<div class="seg" role="tablist" aria-label="70제 필터">' + segs + '</div>' +
        '<div class="check-list" id="checkList">' + (rows.length ? rows.join('') : '<div class="empty-state card"><div class="e-emoji">✅</div><b>조건에 맞는 항목이 없어</b><p>다른 필터를 눌러 봐.</p></div>') + '</div>' +
      '</div>';

    // set select values (avoid huge attribute escaping)
    $$('#checkList .ck-row').forEach(function (row) {
      var no = row.getAttribute('data-no');
      var it = checkItem(no);
      var sel = row.querySelector('.ck-unit');
      if (sel) sel.value = it.unit || '';
      var note = row.querySelector('.ck-note');
      if (note && note.value !== it.note) note.value = it.note;
    });
    $$('#view-check [data-cseg]').forEach(function (b) {
      b.addEventListener('click', function () { checkFilter = b.getAttribute('data-cseg'); renderCheck(); });
    });
    bindCheckList();
  }
  function checkRowHTML(no, it) {
    var num = (no < 10 ? '0' : '') + no;
    var unitOpts = '<option value="">단원 미지정</option>' + META.units.map(function (u) { return '<option value="' + u.id + '">' + esc(u.name.slice(0, 1) + ' ' + u.short) + '</option>'; }).join('');
    return '<div class="ck-row' + (it.wrong ? ' is-wrong' : '') + (it.done ? ' is-done' : '') + '" data-no="' + no + '">' +
      '<div class="ck-top">' +
        '<label class="ck-done"><input type="checkbox" class="ck-done-box"' + (it.done ? ' checked' : '') + '><span class="ck-box" aria-hidden="true"></span><span class="ck-num">' + num + '</span>제<span class="tiny">완료</span></label>' +
        '<button class="ck-wrong' + (it.wrong ? ' on' : '') + '" type="button" aria-pressed="' + (it.wrong ? 'true' : 'false') + '">' + (it.wrong ? '❌ 오답' : '오답 표시') + '</button>' +
      '</div>' +
      '<div class="ck-mid">' +
        '<select class="ck-unit" aria-label="70제 ' + no + '번 단원">' + unitOpts + '</select>' +
        '<input class="ck-note" type="text" maxlength="120" placeholder="틀린 이유·함정 메모 (예: 함마다 (1−T) 누락)" aria-label="70제 ' + no + '번 메모" value="' + esc(it.note) + '">' +
      '</div>' +
    '</div>';
  }
  function updateCheckStatsDom() {
    var cs = checkStats();
    var d = $('#csDone'), w = $('#csWrong'), n = $('#csNoted');
    if (d) d.textContent = cs.done;
    if (w) w.textContent = cs.wrong;
    if (n) n.textContent = cs.noted;
    var pill = $('#view-check .check-hero .pill');
    if (pill) pill.textContent = cs.done + '/' + cs.total;
    var bar = $('#view-check .check-hero .progress-fill');
    if (bar) bar.style.width = Math.round((cs.done / cs.total) * 100) + '%';
  }
  function bindCheckList() {
    var list = $('#checkList');
    if (!list) return;
    list.addEventListener('change', function (e) {
      var row = e.target.closest('.ck-row');
      if (!row) return;
      var no = row.getAttribute('data-no');
      if (e.target.classList.contains('ck-done-box')) {
        setCheckItem(no, { done: e.target.checked });
        row.classList.toggle('is-done', e.target.checked);
        markActivity();
        updateCheckStatsDom();
      } else if (e.target.classList.contains('ck-unit')) {
        setCheckItem(no, { unit: e.target.value });
        updateCheckStatsDom();
      }
    });
    list.addEventListener('click', function (e) {
      var btn = e.target.closest('.ck-wrong');
      if (!btn) return;
      var row = btn.closest('.ck-row');
      var no = row.getAttribute('data-no');
      var cur = checkItem(no);
      var next = !cur.wrong;
      setCheckItem(no, { wrong: next });
      row.classList.toggle('is-wrong', next);
      btn.classList.toggle('on', next);
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
      btn.textContent = next ? '❌ 오답' : '오답 표시';
      markActivity();
      updateCheckStatsDom();
      if (checkFilter === 'wrong' && !next) { /* keep row visible until re-render */ }
    });
    var noteTimer = null;
    list.addEventListener('input', function (e) {
      if (!e.target.classList.contains('ck-note')) return;
      var row = e.target.closest('.ck-row');
      var no = row.getAttribute('data-no');
      var val = e.target.value;
      setCheckItem(no, { note: val });
      clearTimeout(noteTimer);
      noteTimer = setTimeout(updateCheckStatsDom, 200);
    });
  }

  /* ───────── QUIZ ───────── */
  var quiz = null;
  var quizScreen = 'setup';
  var quizUnits = {};
  META.units.forEach(function (u) { quizUnits[u.id] = true; });

  function poolForSelected() {
    return CARDS.filter(function (c) { return !!quizUnits[c.unit]; });
  }
  function renderQuiz() {
    var view = $('#view-quiz');
    if (quizScreen === 'run' && quiz) { view.innerHTML = quizRunHTML(); bindQuizRun(); updateTimerDisplay(); return; }
    if (quizScreen === 'result' && quiz) { view.innerHTML = quizResultHTML(); bindQuizResult(); return; }
    view.innerHTML = quizSetupHTML();
    bindQuizSetup();
  }
  function quizSetupHTML() {
    var pool = poolForSelected();
    var n = Math.min(10, pool.length);
    var picks = META.units.map(function (u) {
      var cnt = CARDS.filter(function (c) { return c.unit === u.id; }).length;
      var on = !!quizUnits[u.id];
      return '<button class="pick-chip fm' + (on ? ' on' : '') + '" type="button" data-pick="' + u.id + '" aria-pressed="' + on + '"><span class="pc-box" aria-hidden="true"></span>' + esc(u.name) + ' <span class="tiny muted">' + cnt + '</span></button>';
    }).join('');
    var hist = (state.quizHistory || []).slice(-5).reverse();
    var histHtml = hist.length
      ? '<div class="history-list">' + hist.map(function (h) {
          var dt = new Date(h.t);
          var when = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(dt);
          return '<div class="history-row"><span>' + esc(when) + ' · ' + esc(h.mode === 'retry' ? '틀린 문제 다시 보기' : '5분 퀴즈') + '</span><b>' + h.correct + '/' + h.total + '</b></div>';
        }).join('') + '</div>'
      : '<p class="small muted">아직 퀴즈 기록이 없어. 첫 5분 퀴즈를 시작해 봐.</p>';
    var wrongCount = Object.keys(state.quizWrong).length;
    return '<div class="quiz-shell">' +
      '<section class="card">' +
        '<div class="row wrap"><span class="pill amber">⏱ 5분</span><span class="pill fm">OX 10문제</span><span class="pill">랜덤</span></div>' +
        '<h2 style="font-size:18px;font-weight:900;letter-spacing:-0.03em;margin-top:10px">실전 5분 미니 퀴즈</h2>' +
        '<p class="small muted" style="margin-top:4px;line-height:1.6">단원을 골라 함정 OX를 풀어. 답을 고르면 <b>즉시 채점 + 해설</b>, 끝나면 <b>틀린 문제만 다시 보기</b>로 이어져.</p>' +
        '<div class="quiz-setup-group"><h3><span class="pill fm">재무관리</span> 단원 선택</h3><div class="pick-grid">' + picks + '</div></div>' +
        '<div class="row wrap" style="margin-top:10px"><button class="btn-sm" type="button" data-qact="pick-all">전체 선택</button><button class="btn-sm" type="button" data-qact="pick-none">전체 해제</button></div>' +
        '<div class="quiz-start-row"><span class="small muted">출제 가능 <b>' + pool.length + '</b>문항 · 이번 퀴즈 <b>' + n + '</b>문제</span>' +
          '<button class="btn" type="button" id="quizStartBtn"' + (pool.length ? '' : ' disabled') + '>5분 퀴즈 시작 →</button></div>' +
        (wrongCount ? '<p class="tiny muted" style="margin-top:8px">지난 퀴즈 오답 ' + wrongCount + '개가 ‘오답·찜’에 쌓여 있어.</p>' : '') +
      '</section>' +
      '<section class="card tight"><div class="between" style="margin-bottom:8px"><h2 style="font-size:14px;font-weight:800">최근 퀴즈 기록</h2><span class="tiny muted">최근 5회</span></div>' + histHtml + '</section>' +
    '</div>';
  }
  function bindQuizSetup() {
    var view = $('#view-quiz .quiz-shell');
    if (!view) return;
    view.addEventListener('click', function handler(e) {
      var pick = e.target.closest('[data-pick]');
      if (pick) {
        var id = pick.getAttribute('data-pick');
        quizUnits[id] = !quizUnits[id];
        renderQuiz();
        return;
      }
      var qa = e.target.closest('[data-qact]');
      if (qa) {
        var act = qa.getAttribute('data-qact');
        if (act === 'pick-all') META.units.forEach(function (u) { quizUnits[u.id] = true; });
        else if (act === 'pick-none') META.units.forEach(function (u) { quizUnits[u.id] = false; });
        renderQuiz();
      }
    });
    var startBtn = $('#quizStartBtn');
    if (startBtn) startBtn.addEventListener('click', function () { startQuiz(null, null, 'normal'); });
  }
  function quizRunHTML() {
    var q = quiz;
    var c = q.picked[q.idx];
    var ans = q.answers.length > q.idx ? q.answers[q.idx] : null;
    var u = unitMap[c.unit];
    var answered = !!ans;
    var isLast = q.idx === q.picked.length - 1;
    var pctv = Math.round(((q.idx + (answered ? 1 : 0)) / q.picked.length) * 100);
    var oxHtml = '';
    ['O', 'X'].forEach(function (ch) {
      var cls = 'ox-btn';
      if (answered) {
        if (ch === c.ox.answer) cls += ' correct';
        else if (ch === ans.chosen) cls += ' wrong';
        else cls += ' dim';
      }
      oxHtml += '<button class="' + cls + '" type="button" data-choice="' + ch + '"' + (answered ? ' disabled aria-disabled="true"' : '') + '>' + ch + '<small>' + (ch === 'O' ? '맞다' : '틀리다') + '</small></button>';
    });
    var fbHtml = '';
    if (answered) {
      var ok = ans.correct;
      fbHtml = '<div class="feedback ' + (ok ? 'ok' : 'no') + '" id="quizFeedback">' +
        '<div class="fb-head">' + (ok ? '⭕ 정답이야!' : '❌ 아쉽다 — 함정에 걸렸어') + '</div>' +
        '<div class="fb-line"><b>정답 ' + c.ox.answer + '</b>' + (ans.chosen ? ' · 내 답 ' + ans.chosen : '') + '</div>' +
        '<div class="fb-line">' + esc(c.ox.why) + '</div>' +
        '<div class="fb-actions"><button class="btn-sm" type="button" data-open="' + c.id + '">이 카드 자세히 보기</button></div>' +
      '</div>';
    }
    return '<div class="quiz-shell">' +
      '<section class="card tight">' +
        '<div class="quiz-run-head"><span class="quiz-progress-text">Q ' + (q.idx + 1) + ' / ' + q.picked.length + '</span>' +
          '<span class="quiz-timer" id="quizTimer">' + fmtClock(q.timeLeft) + '</span>' +
          '<button class="btn-sm danger" type="button" data-qact="quit">그만두기</button></div>' +
        '<div class="progress-track" style="margin-top:9px"><div class="progress-fill" style="width:' + pctv + '%"></div></div>' +
      '</section>' +
      '<section class="card quiz-q-card">' +
        '<div class="quiz-q-meta"><span class="badge badge-fm">' + esc(c.id) + '</span><span class="badge badge-kind">' + esc(c.kind) + '</span><span class="badge badge-id">' + esc(u.name) + '</span></div>' +
        '<div class="quiz-q-title">다음 문장이 맞으면 O, 틀리면 X</div>' +
        '<div class="quiz-statement">' + esc(c.ox.statement) + '</div>' +
        '<div class="ox-row">' + oxHtml + '</div>' +
        fbHtml +
        (answered ? '<div class="quiz-next-row"><button class="btn" type="button" data-qact="next">' + (isLast ? '결과 보기 →' : '다음 문제 →') + '</button></div>' : '') +
      '</section>' +
      (q.mode === 'retry' ? '<p class="tiny muted" style="text-align:center">틀린 문제만 다시 보는 중 · 맞히면 퀴즈 오답에서 빠져</p>' : '') +
    '</div>';
  }
  function bindQuizRun() {
    var view = $('#view-quiz');
    $$('.ox-btn', view).forEach(function (b) {
      b.addEventListener('click', function () { quizAnswer(b.getAttribute('data-choice')); });
    });
    $$('[data-qact]', view).forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.getAttribute('data-qact');
        if (act === 'next') quizNext();
        else if (act === 'quit') quitQuiz();
      });
    });
    $$('[data-open]', view).forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openCard(b.getAttribute('data-open')); });
    });
  }
  function startTimer() {
    if (quiz && quiz.timer) clearInterval(quiz.timer);
    var myQuiz = quiz;
    myQuiz.timer = setInterval(function () {
      if (quiz !== myQuiz) { clearInterval(myQuiz.timer); return; }
      myQuiz.timeLeft -= 1;
      updateTimerDisplay();
      if (myQuiz.timeLeft <= 0) {
        clearInterval(myQuiz.timer); myQuiz.timer = null;
        finishQuiz(true);
      }
    }, 1000);
  }
  function updateTimerDisplay() {
    var el = $('#quizTimer');
    if (!el || !quiz) return;
    el.textContent = fmtClock(quiz.timeLeft);
    el.classList.toggle('warn', quiz.timeLeft <= 60);
  }
  function startQuiz(unitIds, cardIds, mode) {
    var pool;
    if (cardIds) pool = cardIds.map(function (id) { return byId[id]; }).filter(Boolean);
    else pool = CARDS.filter(function (c) { return unitIds ? unitIds.indexOf(c.unit) >= 0 : !!quizUnits[c.unit]; });
    if (!pool.length) { toast('선택한 단원에 출제할 카드가 없어.'); return; }
    var picked = shuffle(pool).slice(0, Math.min(10, pool.length));
    quiz = { picked: picked, idx: 0, answers: [], mode: mode || 'normal', timeLeft: QUIZ_SECONDS, duration: QUIZ_SECONDS, timer: null };
    quizScreen = 'run';
    renderQuiz();
    startTimer();
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
  }
  function quizAnswer(choice) {
    if (!quiz) return;
    if (quiz.answers.length > quiz.idx) return;
    var c = quiz.picked[quiz.idx];
    var correct = choice === c.ox.answer;
    quiz.answers.push({ id: c.id, chosen: choice, correct: correct });
    ensureDaily();
    state.daily.quizTotal = (state.daily.quizTotal || 0) + 1;
    if (correct) {
      state.daily.quizCorrect = (state.daily.quizCorrect || 0) + 1;
      if (state.quizWrong[c.id]) delete state.quizWrong[c.id];
    } else {
      var prev = state.quizWrong[c.id];
      state.quizWrong[c.id] = { n: ((prev && prev.n) || 0) + 1, t: Date.now() };
    }
    markActivity();
    saveState();
    renderQuiz();
  }
  function quizNext() {
    if (!quiz) return;
    if (quiz.idx < quiz.picked.length - 1) {
      quiz.idx += 1;
      renderQuiz();
      var card = $('.quiz-q-card');
      if (card && card.scrollIntoView) { try { card.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
    } else {
      finishQuiz(false);
    }
  }
  function quitQuiz() {
    if (quiz && quiz.timer) clearInterval(quiz.timer);
    quiz = null; quizScreen = 'setup';
    renderQuiz();
    toast('퀴즈를 그만뒀어. 기록은 저장하지 않았어.');
  }
  function finishQuiz(timedOut) {
    if (!quiz) return;
    if (quiz.timer) { clearInterval(quiz.timer); quiz.timer = null; }
    ensureDaily();
    if (timedOut) {
      for (var i = quiz.answers.length; i < quiz.picked.length; i++) {
        var c = quiz.picked[i];
        quiz.answers.push({ id: c.id, chosen: null, correct: false });
        var prev = state.quizWrong[c.id];
        state.quizWrong[c.id] = { n: ((prev && prev.n) || 0) + 1, t: Date.now() };
      }
    }
    var correct = quiz.answers.filter(function (a) { return a.correct; }).length;
    var total = quiz.picked.length;
    var sec = Math.max(1, quiz.duration - Math.max(0, quiz.timeLeft));
    quiz.correct = correct;
    quiz.total = total;
    quiz.sec = sec;
    quiz.timedOut = !!timedOut;
    state.daily.quizCount = (state.daily.quizCount || 0) + 1;
    state.totals.quizzes = (state.totals.quizzes || 0) + 1;
    state.quizHistory.push({ t: Date.now(), total: total, correct: correct, sec: sec, mode: quiz.mode });
    if (state.quizHistory.length > 30) state.quizHistory = state.quizHistory.slice(-30);
    saveState();
    quizScreen = 'result';
    renderQuiz();
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
  }
  function quizResultHTML() {
    var q = quiz;
    var pctv = q.total ? Math.round((q.correct / q.total) * 100) : 0;
    var wrong = q.answers.filter(function (a) { return !a.correct; });
    var msg = pctv === 100 ? '오늘 함정 완전 정복! 이대로면 재무관리 함정은 안전해.' :
      pctv >= 80 ? '좋아! 틀린 문제만 한 번 더 보면 완벽해.' :
      pctv >= 60 ? '절반 넘게 맞혔어. 틀린 함정을 ‘다시 보기’로 묶어 두자.' :
      '함정이 아직 낯설어. 해설을 읽고 해당 카드로 바로 들어가자.';
    var items = q.answers.map(function (a) {
      var c = byId[a.id];
      var u = unitMap[c.unit];
      return '<div class="result-item ' + (a.correct ? 'ok' : 'no') + '">' +
        '<div class="between"><span class="ri-state">' + (a.correct ? '⭕ 정답' : (a.chosen ? '❌ 오답' : '⏱ 시간초과 · 미응답')) + ' · 정답 ' + c.ox.answer + (a.chosen ? ' / 내 답 ' + a.chosen : '') + '</span><span class="tiny muted">' + esc(c.id) + '</span></div>' +
        '<div class="ri-stmt">' + esc(c.ox.statement) + '</div>' +
        '<div class="ri-why">' + esc(c.ox.why) + '</div>' +
        '<div class="row wrap" style="margin-top:7px"><span class="tiny muted">' + esc(u.name) + '</span><button class="btn-sm" type="button" data-open="' + c.id + '">카드 열기</button></div>' +
      '</div>';
    }).join('');
    return '<div class="quiz-shell">' +
      '<section class="card quiz-result-hero">' +
        '<div class="tiny muted" style="font-weight:800;letter-spacing:.04em">' + (q.timedOut ? '시간 종료!' : '퀴즈 완료') + ' · ' + (q.mode === 'retry' ? '틀린 문제 다시 보기' : '실전 5분 미니 퀴즈') + '</div>' +
        '<div class="result-score" style="margin-top:8px">' + q.correct + '<small> / ' + q.total + '</small></div>' +
        '<div class="result-msg">' + esc(msg) + '</div>' +
        '<div class="result-stats"><span class="pill green">정답률 ' + pctv + '%</span><span class="pill">걸린 시간 ' + fmtClock(q.sec) + '</span><span class="pill rose">오답 ' + wrong.length + '</span></div>' +
        '<div class="quiz-next-row"><button class="btn" type="button" id="quizRetryWrong"' + (wrong.length ? '' : ' disabled') + '>틀린 문제만 다시 보기 (' + wrong.length + ')</button>' +
          '<button class="btn ghost" type="button" id="quizNewBtn">새 퀴즈</button></div>' +
      '</section>' +
      '<section class="card tight"><h2 style="font-size:14.5px;font-weight:800;margin-bottom:9px">문제별 채점 · 해설</h2><div class="result-list">' + items + '</div></section>' +
    '</div>';
  }
  function bindQuizResult() {
    var view = $('#view-quiz');
    var retry = $('#quizRetryWrong', view);
    if (retry) retry.addEventListener('click', function () {
      if (!quiz) return;
      var wrongIds = quiz.answers.filter(function (a) { return !a.correct; }).map(function (a) { return a.id; });
      if (!wrongIds.length) return;
      startQuiz(null, wrongIds, 'retry');
    });
    var nw = $('#quizNewBtn', view);
    if (nw) nw.addEventListener('click', function () { quizScreen = 'setup'; quiz = null; renderQuiz(); });
    $$('[data-open]', view).forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openCard(b.getAttribute('data-open')); });
    });
  }

  /* ───────── REVIEW (오답·찜) ───────── */
  var reviewSeg = 'again';
  function renderReview() {
    var view = $('#view-review');
    var again = CARDS.filter(function (c) { return state.progress[c.id] && state.progress[c.id].g === 'again'; })
      .sort(function (a, b) { return ((state.progress[b.id] && state.progress[b.id].t) || 0) - ((state.progress[a.id] && state.progress[a.id].t) || 0); });
    var bm = CARDS.filter(function (c) { return state.bookmarks.indexOf(c.id) >= 0; });
    var wrong = Object.keys(state.quizWrong).map(function (id) { return byId[id]; }).filter(Boolean)
      .sort(function (a, b) { return ((state.quizWrong[b.id] && state.quizWrong[b.id].t) || 0) - ((state.quizWrong[a.id] && state.quizWrong[a.id].t) || 0); });
    if (['again', 'bookmark', 'wrong'].indexOf(reviewSeg) < 0) reviewSeg = 'again';
    var html = '<div class="seg" role="tablist" aria-label="오답·찜 구분">' +
      '<button type="button" role="tab" data-seg="again" aria-selected="' + (reviewSeg === 'again') + '">다시 보기 <span class="seg-n">' + again.length + '</span></button>' +
      '<button type="button" role="tab" data-seg="bookmark" aria-selected="' + (reviewSeg === 'bookmark') + '">찜 <span class="seg-n">' + bm.length + '</span></button>' +
      '<button type="button" role="tab" data-seg="wrong" aria-selected="' + (reviewSeg === 'wrong') + '">퀴즈 오답 <span class="seg-n">' + wrong.length + '</span></button>' +
    '</div>';
    if (reviewSeg === 'again') {
      if (!again.length) {
        html += '<div class="empty-state card"><div class="e-emoji">🌱</div><b>다시 볼 카드가 없어</b><p>카드를 열어 ‘다시 보기’로 채점하면 여기에 자동으로 쌓여. 오늘 재무관리 6장부터 시작해 봐.</p><button class="btn soft small" type="button" data-open="' + CARDS[0].id + '">첫 카드 열기</button></div>';
      } else {
        html += '<p class="small muted" style="margin:2px 2px 9px">‘다시 보기’는 자동 누적돼. 복습 후 <b>완벽</b>으로 바꾸면 목록에서 빠져.</p><div class="list-stack">' + again.map(function (c) {
          var p = state.progress[c.id];
          return '<div class="row-card">' +
            '<div class="rc-top"><span class="badge badge-fm">' + esc(c.id) + '</span><span class="badge badge-kind">' + esc(c.kind) + '</span><span class="status-chip status-again">다시 보기</span>' + (p && p.n ? '<span class="tiny muted">' + p.n + '회 채점</span>' : '') + '</div>' +
            '<div class="rc-title">' + esc(c.title) + '</div>' +
            '<div class="rc-q">' + esc(c.question) + '</div>' +
            '<div class="row-actions"><button class="btn-sm primary" type="button" data-open="' + c.id + '">다시 풀기</button><button class="btn-sm" type="button" data-unagain="' + c.id + '">목록에서 빼기</button></div>' +
          '</div>';
        }).join('') + '</div>';
      }
    } else if (reviewSeg === 'bookmark') {
      if (!bm.length) {
        html += '<div class="empty-state card"><div class="e-emoji">☆</div><b>찜한 카드가 없어</b><p>카드 오른쪽 위 ☆를 누르면 여기에 모여. 시험 직전에 훑을 카드에 표시해 둬.</p></div>';
      } else {
        html += '<div class="list-stack">' + bm.map(function (c) {
          return '<div class="row-card">' +
            '<div class="rc-top"><span class="badge badge-fm">' + esc(c.id) + '</span><span class="badge badge-kind">' + esc(c.kind) + '</span>' + (c.freq === 3 ? '<span class="badge badge-freq">★ 빈출</span>' : '') + '</div>' +
            '<div class="rc-title">' + esc(c.title) + '</div>' +
            '<div class="rc-q">' + esc(c.question) + '</div>' +
            '<div class="row-actions"><button class="btn-sm primary" type="button" data-open="' + c.id + '">열기</button><button class="btn-sm" type="button" data-unbm="' + c.id + '">찜 해제</button></div>' +
          '</div>';
        }).join('') + '</div>';
      }
    } else {
      if (!wrong.length) {
        html += '<div class="empty-state card"><div class="e-emoji">⭕</div><b>틀린 OX가 없어</b><p>5분 미니 퀴즈에서 틀린 문제가 여기에 모여. ‘틀린 문제만 다시 보기’로 맞히면 자동으로 빠져.</p><button class="btn soft small" type="button" data-tab="quiz">5분 퀴즈 시작</button></div>';
      } else {
        html += '<div class="list-stack">' + wrong.map(function (c) {
          var w = state.quizWrong[c.id] || {};
          return '<div class="row-card">' +
            '<div class="rc-top"><span class="badge badge-fm">' + esc(c.id) + '</span><span class="badge badge-kind">' + esc(unitMap[c.unit].short) + '</span><span class="status-chip status-again">' + (w.n || 1) + '번 틀림</span></div>' +
            '<div class="rc-title" style="font-weight:700">' + esc(c.ox.statement) + '</div>' +
            '<div class="rc-q"><b>정답 ' + c.ox.answer + '</b> · ' + esc(c.ox.why) + '</div>' +
            '<div class="row-actions"><button class="btn-sm primary" type="button" data-open="' + c.id + '">카드 열기</button><button class="btn-sm" type="button" data-unwrong="' + c.id + '">오답에서 빼기</button></div>' +
          '</div>';
        }).join('') + '</div>';
      }
    }
    view.innerHTML = html;
    $$('[data-seg]', view).forEach(function (b) {
      b.addEventListener('click', function () { reviewSeg = b.getAttribute('data-seg'); renderReview(); });
    });
  }

  /* ───────── SETTINGS / BACKUP / PRINT ───────── */
  function openSettings() {
    renderSettings();
    var m = $('#settingsModal');
    m.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModalById(id) {
    if (id === 'cardModal') { closeCard(); return; }
    var m = document.getElementById(id);
    if (m) m.hidden = true;
    if ($('#cardModal').hidden) document.body.style.overflow = '';
  }
  function renderSettings() {
    var body = $('#settingsBody');
    if (!body) return;
    var ts = totalStudyState();
    var cs = checkStats();
    var pref = state.prefs.theme;
    body.innerHTML =
      '<div class="set-block"><div class="set-title">테마</div>' +
        '<div class="seg small" role="group" aria-label="테마">' +
          '<button type="button" data-theme-pref="auto" aria-selected="' + (pref === 'auto') + '">시스템</button>' +
          '<button type="button" data-theme-pref="light" aria-selected="' + (pref === 'light') + '">라이트</button>' +
          '<button type="button" data-theme-pref="dark" aria-selected="' + (pref === 'dark') + '">다크</button>' +
        '</div></div>' +
      '<div class="set-block"><div class="set-title">학습 설정</div>' +
        '<label class="switch" style="font-size:13px"><input type="checkbox" id="settingsBlind"><span class="track"></span>공식·키워드 블라인드 모드</label>' +
        '<p class="set-note">ON이면 카드를 열 때 공식·조건·키워드·검산이 가려져 있고, ‘정답·키워드 보기’를 눌러야 채점할 수 있어.</p></div>' +
      '<div class="set-block"><div class="set-title">학습 현황</div>' +
        '<div class="stat-row"><div class="stat-box"><b>' + ts.studied + '/' + CARDS.length + '</b><span>학습 카드</span></div>' +
        '<div class="stat-box"><b>' + ts.quizzes + '</b><span>퀴즈 횟수</span></div>' +
        '<div class="stat-box"><b>' + (ts.quizAcc ? ts.quizAcc + '%' : '–') + '</b><span>퀴즈 정답률</span></div></div>' +
        '<p class="set-note">완벽 ' + ts.counts.perfect + ' · 애매 ' + ts.counts.unsure + ' · 다시 보기 ' + ts.counts.again + ' · 연속 ' + (state.streak.count || 0) + '일(최고 ' + (state.streak.best || 0) + '일)<br>70제 완료 ' + cs.done + '/' + cs.total + ' · 오답 ' + cs.wrong + ' · 메모 ' + cs.noted + '</p></div>' +
      '<div class="set-block"><div class="set-title">백업 · 복원</div>' +
        '<div class="set-actions"><button class="btn soft" type="button" data-set="export">JSON 백업 내보내기</button>' +
        '<button class="btn ghost" type="button" data-set="import">JSON 복원</button></div>' +
        '<p class="set-note">진도·숙달률·오답·찜·70제 체크리스트·계산기 입력값은 이 기기의 localStorage에만 저장돼. 백업 JSON은 다른 기기·브라우저에서 복원할 수 있어.</p></div>' +
      '<div class="set-block"><div class="set-title">인쇄 · 뷰어 저장</div>' +
        '<button class="btn ghost small block" type="button" data-set="print-all">전체 카드 인쇄 (PDF 저장용)</button></div>' +
      '<div class="set-block"><div class="set-title">초기화</div>' +
        '<button class="btn ghost small" type="button" data-set="reset" style="color:var(--rose-ink);border-color:var(--rose-line)">진행 데이터 초기화</button></div>' +
      '<div class="set-block"><div class="set-title">정보</div>' +
        '<p class="set-note">재무관리 핵심 공식·함정·계산기 마스터 v' + esc(META.version) + ' · 기준일 ' + esc(META.updated) + '<br>학습 보조용 요약이며 최신 교재·기출 원문 대조를 권장합니다. 외부 서버 없이 오프라인으로 동작하고 개인정보를 수집하지 않습니다.</p></div>';
    var sb = $('#settingsBlind');
    if (sb) {
      sb.checked = !!state.prefs.blind;
      sb.addEventListener('change', function () {
        state.prefs.blind = !!sb.checked; saveState(); syncBlindBoxes();
        toast(state.prefs.blind ? '블라인드 모드 ON' : '블라인드 모드 OFF');
      });
    }
    $$('[data-theme-pref]', body).forEach(function (b) {
      b.addEventListener('click', function () {
        state.prefs.theme = b.getAttribute('data-theme-pref'); saveState(); applyTheme(); renderSettings();
      });
    });
    $$('[data-set]', body).forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.getAttribute('data-set');
        if (act === 'export') exportBackup();
        else if (act === 'import') $('#restoreFile').click();
        else if (act === 'print-all') printCards();
        else if (act === 'reset') resetProgress();
      });
    });
  }
  function exportBackup() {
    var payload = { app: 'fm-master', version: 1, exportedAt: new Date().toISOString(), state: state };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'fm-master-backup-' + todayStr().replace(/-/g, '') + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    toast('백업 JSON 파일을 내려받았어.');
  }
  function importBackupFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));
        var incoming = parsed && parsed.state ? parsed.state : parsed;
        if (!incoming || typeof incoming !== 'object' || !incoming.progress) { toast('백업 파일 형식이 아니야.'); return; }
        if (!confirm('이 백업으로 현재 진도를 덮어쓸까? (지금 기록은 사라져)')) return;
        var d = defaultState();
        d.prefs = Object.assign(d.prefs, incoming.prefs || {});
        d.streak = Object.assign(d.streak, incoming.streak || {});
        d.daily = Object.assign(d.daily, incoming.daily || {});
        d.totals = Object.assign(d.totals, incoming.totals || {});
        d.progress = incoming.progress || {};
        d.quizWrong = incoming.quizWrong || {};
        d.bookmarks = Array.isArray(incoming.bookmarks) ? incoming.bookmarks : [];
        d.quizHistory = Array.isArray(incoming.quizHistory) ? incoming.quizHistory : [];
        if (incoming.checklist && incoming.checklist.items && typeof incoming.checklist.items === 'object') d.checklist.items = incoming.checklist.items;
        if (incoming.calc && typeof incoming.calc === 'object') {
          d.calc.bond = Object.assign(d.calc.bond, incoming.calc.bond || {});
          d.calc.binom = Object.assign(d.calc.binom, incoming.calc.binom || {});
          d.calc.mm = Object.assign(d.calc.mm, incoming.calc.mm || {});
          if (['bond', 'binom', 'mm'].indexOf(incoming.calc.tab) >= 0) d.calc.tab = incoming.calc.tab;
        }
        if (!d.prefs.theme || ['auto', 'light', 'dark'].indexOf(d.prefs.theme) < 0) d.prefs.theme = 'auto';
        state = d;
        ensureDaily();
        saveState();
        renderAll();
        renderSettings();
        toast('백업을 복원했어!');
      } catch (e) { toast('백업 파일을 읽지 못했어. JSON 파일인지 확인해 줘.'); }
    };
    reader.readAsText(file);
  }
  function resetProgress() {
    if (!confirm('학습 진도·오답·찜·퀴즈 기록·70제 체크를 모두 지울까? 되돌릴 수 없어.')) return;
    var keepPrefs = state.prefs;
    state = defaultState();
    state.prefs = keepPrefs;
    ensureDaily();
    saveState();
    renderAll();
    renderSettings();
    toast('진행 데이터를 초기화했어.');
  }
  function printCards() {
    var list = CARDS;
    var html = '<div class="print-cover"><h1>재무관리 핵심 공식·함정·계산기 마스터</h1><p>CPA 2차 재무관리 · ' + list.length + '장 · 기준일 ' + esc(META.updated) + '</p></div>' +
      list.map(function (c) {
        return '<div class="print-card"><h3>' + esc(c.id) + ' · ' + esc(c.title) + '</h3>' +
          '<div class="print-meta">' + esc(unitMap[c.unit].name) + ' · 난이도 ' + '●'.repeat(c.diff) + ' · ' + esc(c.kind) + (c.freq === 3 ? ' · 빈출' : '') + '</div>' +
          '<div class="print-row" style="white-space:pre-line"><span class="print-label">질문: </span>' + esc(c.question) + '</div>' +
          '<div class="print-row" style="white-space:pre-line"><span class="print-label">공식: </span>' + esc(c.formula) + '</div>' +
          '<div class="print-row" style="white-space:pre-line"><span class="print-label">조건·가정: </span>' + esc(c.cond) + '</div>' +
          '<div class="print-row" style="white-space:pre-line"><span class="print-label">함정: </span>' + esc(c.trap) + '</div>' +
          '<div class="print-row" style="white-space:pre-line"><span class="print-label">서술형 키워드 답안: </span>' + esc(c.answer) + '</div>' +
          '<div class="print-row"><span class="print-label">채점 키워드: </span>' + esc(c.keywords.join(', ')) + '</div>' +
          '<div class="print-row"><span class="print-label">검산 팁: </span>' + esc(c.check) + '</div>' +
          '<div class="print-row" style="white-space:pre-line"><span class="print-label">요약: </span>' + esc(c.point) + '</div></div>';
      }).join('');
    $('#printSheet').innerHTML = html;
    try { $('#settingsModal').hidden = true; document.body.style.overflow = ''; } catch (e) {}
    setTimeout(function () { window.print(); }, 80);
  }

  /* ───────── GLOBAL EVENTS & INIT ───────── */
  function init() {
    buildCardsShell();
    syncBlindBoxes();
    applyTheme();

    $('#tabbar').addEventListener('click', function (e) {
      var b = e.target.closest('.tab');
      if (b) goTab(b.getAttribute('data-tab'));
    });
    $('#themeBtn').addEventListener('click', function () {
      var order = ['auto', 'light', 'dark'];
      var next = order[(order.indexOf(state.prefs.theme) + 1) % order.length];
      state.prefs.theme = next; saveState(); applyTheme();
      toast('테마: ' + (next === 'auto' ? '시스템 설정 따라가기' : next === 'dark' ? '다크 모드' : '라이트 모드'));
    });
    $('#settingsBtn').addEventListener('click', openSettings);
    $('#restoreFile').addEventListener('change', function (e) {
      importBackupFile(e.target.files && e.target.files[0]);
      e.target.value = '';
    });

    document.addEventListener('click', function (e) {
      var tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) { goTab(tabBtn.getAttribute('data-tab')); return; }
      var closeBtn = e.target.closest('[data-close]');
      if (closeBtn) { closeModalById(closeBtn.getAttribute('data-close')); return; }
      var calctab = e.target.closest('[data-calctab]');
      if (calctab) { state.calc.tab = calctab.getAttribute('data-calctab'); saveState(); renderCalc(); return; }
      var calctool = e.target.closest('[data-calctool]');
      if (calctool) { if (calctool.getAttribute('data-calctool') === 'reset') resetCalcTool(); return; }
      var action = e.target.closest('[data-action]');
      if (action) {
        var act = action.getAttribute('data-action');
        if (act === 'clear-search') {
          filters.q = ''; var inp = $('#search-cards'); if (inp) inp.value = '';
          updateClear(); renderList(); return;
        }
        if (act === 'reset-filters') { resetFilters(); return; }
        if (act === 'goto-again') { reviewSeg = 'again'; goTab('review'); return; }
        if (act === 'random-card') {
          var none = CARDS.filter(function (c) { return !state.progress[c.id]; });
          var pick = shuffle(none.length ? none : CARDS)[0];
          openCard(pick.id, null);
          return;
        }
      }
      var jump = e.target.closest('[data-unit-jump]');
      if (jump) {
        var uid = jump.getAttribute('data-unit-jump');
        filters.unit = uid; filters.q = '';
        var s = $('#search-cards'); if (s) s.value = '';
        updateClear();
        goTab('cards');
        return;
      }
      var openBtn = e.target.closest('[data-open]');
      if (openBtn) {
        if (e.target.closest('#list-cards')) return; // handled by list
        openCard(openBtn.getAttribute('data-open'), null);
        return;
      }
      var unbm = e.target.closest('[data-unbm]');
      if (unbm) { toggleBookmark(unbm.getAttribute('data-unbm')); return; }
      var unagain = e.target.closest('[data-unagain]');
      if (unagain) {
        delete state.progress[unagain.getAttribute('data-unagain')];
        saveState(); renderReview(); toast('목록에서 뺐어.');
        return;
      }
      var unwrong = e.target.closest('[data-unwrong]');
      if (unwrong) {
        delete state.quizWrong[unwrong.getAttribute('data-unwrong')];
        saveState(); renderReview(); toast('퀴즈 오답에서 뺐어.');
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!$('#cardModal').hidden) closeCard();
        else if (!$('#settingsModal').hidden) closeModalById('settingsModal');
        return;
      }
      var m = $('#cardModal');
      if (!m.hidden && modalCard) {
        var tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'ArrowLeft' && modalIdx > 0) { e.preventDefault(); openCard(modalList[modalIdx - 1], modalList); }
        else if (e.key === 'ArrowRight' && modalIdx < modalList.length - 1) { e.preventDefault(); openCard(modalList[modalIdx + 1], modalList); }
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('card-item')) {
        e.preventDefault();
        e.target.click();
      }
    });

    window.addEventListener('hashchange', function () {
      var tab = (location.hash || '#home').slice(1);
      showView(VIEWS.indexOf(tab) >= 0 ? tab : 'home');
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { ensureDaily(); if (currentTab === 'home') renderHome(); }
    });

    var initial = (location.hash || '#home').slice(1);
    showView(VIEWS.indexOf(initial) >= 0 ? initial : 'home');

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
