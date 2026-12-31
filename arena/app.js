/* AI 4대장 토론 아레나 — app.js (no dependencies, no external requests) */
(function () {
  'use strict';

  var DATA = window.ARENA_DATA;
  if (!DATA) return;

  var STORE_THEME = 'ai-debate-arena-theme';
  var STORE_VOTES = 'ai-debate-arena-votes';
  var STORE_SPEED = 'ai-debate-arena-speed';
  var SPEEDS = [1, 1.5, 2];

  var AI_ICON = {
    chatgpt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.8l2.05 7.05L21.2 12l-7.15 3.15L12 22.2l-2.05-7.05L2.8 12l7.15-3.15z"></path></svg>',
    claude: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 3.6v16.8M4.7 7.8l14.6 8.4M19.3 7.8L4.7 16.2"></path></svg>',
    muse: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.6 3.1a9 9 0 1 0 5.3 13.3 7.5 7.5 0 0 1-5.3-13.3z"></path></svg>',
    kkugi: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 6.2A2.7 2.7 0 0 1 6.7 3.5h10.6A2.7 2.7 0 0 1 20 6.2v7.3a2.7 2.7 0 0 1-2.7 2.7H10l-5 3.8v-3.9A2.7 2.7 0 0 1 4 13.5z"></path><circle cx="8.6" cy="9.8" r="1.25" fill="var(--ai-on)"></circle><circle cx="12" cy="9.8" r="1.25" fill="var(--ai-on)"></circle><circle cx="15.4" cy="9.8" r="1.25" fill="var(--ai-on)"></circle></svg>'
  };

  var ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.6v14.8L19.4 12z"></path></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.4 4.6h4.2v14.8H6.4zM13.4 4.6h4.2v14.8h-4.2z"></path></svg>';
  var ICON_RESTART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 12a7.4 7.4 0 1 0 2.2-5.2"></path><path d="M4.2 4.4v4.4h4.4"></path></svg>';

  var TAG_CLASS = {
    '팩폭': 'zing',
    '결정적 반박': 'counter',
    '숫자 팩트': 'fact',
    '자기 칼': 'self'
  };

  var state = {
    roundId: null,
    speed: 1,
    playing: false,
    revealed: {},
    cardFilter: {},
    timer: null,
    timerStart: 0,
    timerFull: 0
  };
  var votes = {};

  var el = {};

  /* ---------------- helpers ---------------- */
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function inlineMd(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function formatBody(text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    var inList = false;
    function closeList() {
      if (inList) { out.push('</ul>'); inList = false; }
    }
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      if (!ln) { closeList(); continue; }
      var mH = /^(#{1,3})\s+(.*)$/.exec(ln);
      if (mH) { closeList(); out.push('<h5>' + inlineMd(mH[2]) + '</h5>'); continue; }
      if (/^■\s*/.test(ln)) { closeList(); out.push('<h5>' + inlineMd(ln.replace(/^■\s*/, '')) + '</h5>'); continue; }
      var mUl = /^[-•]\s+(.*)$/.exec(ln);
      if (mUl) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push('<li>' + inlineMd(mUl[1]) + '</li>');
        continue;
      }
      closeList();
      out.push('<p>' + inlineMd(ln) + '</p>');
    }
    closeList();
    return out.join('\n');
  }

  function avatar(ai, small) {
    return '<span class="avatar avatar--' + ai + (small ? ' avatar--sm' : '') + '" aria-hidden="true">' + AI_ICON[ai] + '</span>';
  }

  function aiName(ai) { return DATA.ais[ai] ? DATA.ais[ai].name : ai; }

  function roundById(id) {
    for (var i = 0; i < DATA.rounds.length; i++) if (DATA.rounds[i].id === id) return DATA.rounds[i];
    return null;
  }

  function currentRound() { return roundById(state.roundId); }

  function fmt(n) { return Number(n).toLocaleString('ko-KR'); }

  function storeGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function storeSet(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }
  function storeJSON(key, fb) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fb;
      var v = JSON.parse(raw);
      return v && typeof v === 'object' ? v : fb;
    } catch (e) { return fb; }
  }

  /* ---------------- static renders ---------------- */
  function renderRoster() {
    var order = ['chatgpt', 'claude', 'muse', 'kkugi'];
    el.roster.innerHTML = order.map(function (ai) {
      var a = DATA.ais[ai];
      return '<li class="roster-item roster--' + ai + '">' + avatar(ai, true) +
        '<span class="roster-text"><span class="roster-name">' + esc(a.name) + '</span>' +
        '<span class="roster-char">' + esc(a.character) + '</span></span></li>';
    }).join('');
  }

  function renderTabs() {
    el.tabs.innerHTML = DATA.rounds.map(function (r, i) {
      var on = r.id === state.roundId;
      return '<button type="button" class="tab tab--' + r.id + '" id="tab-' + r.id + '" role="tab" data-tab="' + r.id + '"' +
        ' aria-selected="' + (on ? 'true' : 'false') + '" aria-controls="round-panel" tabindex="' + (on ? '0' : '-1') + '">' +
        '<span class="tab-badge">' + esc(r.tabBadge) + '</span>' +
        '<span class="tab-text"><span class="tab-title">' + esc(r.tabTitle) + '</span>' +
        '<span class="tab-sub">' + esc(r.tabSub) + '</span></span></button>';
    }).join('');
  }

  function syncTabs() {
    Array.prototype.forEach.call(el.tabs.querySelectorAll('.tab'), function (b) {
      var on = b.getAttribute('data-tab') === state.roundId;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }

  function renderRoundHead(rd) {
    var s = rd.stats;
    var chips = [
      '<span class="chip">' + esc(rd.timeRange) + '</span>',
      '<span class="chip">발언 ' + s.posts + '개</span>',
      '<span class="chip">본문 ' + fmt(s.chars) + '자</span>',
      '<span class="chip">팩폭 카드 ' + rd.cards.length + '장</span>'
    ];
    if (s.steps > s.posts) chips.push('<span class="chip">+ 미도착 안내 ' + (s.steps - s.posts) + '</span>');
    el.roundHead.innerHTML =
      '<div class="round-title-row"><h2 id="round-title">' + esc(rd.title) + '</h2>' + chips.join('') + '</div>' +
      '<p class="round-summary">' + esc(rd.summary) + '</p>' +
      '<div class="round-outcome"><span class="outcome-label">' + esc(rd.outcomeLabel) + '</span><strong>' + esc(rd.outcome) + '</strong></div>' +
      '<p class="round-after">' + esc(rd.after) + '</p>' +
      '<div class="round-meta"><span class="chip">이 라운드 모델</span><span class="round-model">' + esc(rd.roundModel) + '</span></div>';
  }

  /* ---------------- chat turns ---------------- */
  function turnNode(turn, index) {
    var wrap = document.createElement('div');
    wrap.className = 'turn-wrap';
    wrap.setAttribute('data-turn', String(index));
    var isNotice = turn.kind === 'notice';
    var name = aiName(turn.author);

    var html = '';
    html += '<article class="turn turn--' + turn.author + (isNotice ? ' turn--notice' : '') + '" data-turn-id="' + esc(turn.id) + '" data-author="' + turn.author + '" data-kind="' + esc(turn.kind || 'post') + '" aria-label="' + esc(name + ' ' + turn.role + ' 발언') + '">';
    html += '<div class="turn-avatar">' + avatar(turn.author) + '</div>';
    html += '<div class="turn-body">';
    html += '<div class="turn-meta">';
    html += '<span class="turn-name">' + esc(name) + '</span>';
    if (isNotice) {
      html += '<span class="notice-flag">미도착</span>';
    } else {
      html += '<span class="model-tag">' + esc(turn.model) + '</span>';
      html += '<span class="turn-role">' + esc(turn.role) + '</span>';
      html += '<time class="turn-time">' + esc(turn.time) + '</time>';
    }
    html += '</div>';
    html += '<div class="bubble">';
    html += '<h4 class="turn-headline">' + esc(turn.headline) + '</h4>';
    html += '<p class="turn-highlight">' + esc(turn.highlight) + '</p>';
    if (turn.bullets && turn.bullets.length) {
      html += '<ul class="turn-points">' + turn.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
    }
    if (turn.note) {
      html += '<p class="turn-note"><span class="note-label">정리 메모</span>' + esc(turn.note) + '</p>';
    }
    if (!isNotice && turn.body) {
      html += '<details class="fulltext"><summary><span class="ft-open">원문 전문 보기</span><span class="ft-close">원문 접기</span>' +
        '<span class="ft-len">' + fmt(turn.chars) + '자 · #' + esc(turn.id) + '</span></summary>' +
        '<div class="fulltext-body">' + formatBody(turn.body) + '</div></details>';
    }
    html += '</div></div></article>';
    wrap.innerHTML = html;
    return wrap;
  }

  function typingNode(turn) {
    var wrap = document.createElement('div');
    wrap.className = 'turn-wrap typing-wrap';
    wrap.id = 'typing';
    wrap.innerHTML =
      '<div class="turn turn--' + turn.author + '">' +
      '<div class="turn-avatar">' + avatar(turn.author) + '</div>' +
      '<div class="turn-body"><div class="turn-meta"><span class="turn-name">' + esc(aiName(turn.author)) + '</span><span class="turn-role">' + esc(turn.role) + '</span></div>' +
      '<div class="bubble"><span class="typing-label">입력 중</span><span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>' +
      '</div></div>';
    return wrap;
  }

  function removeTyping() {
    var t = $('typing');
    if (t && t.parentNode) t.parentNode.removeChild(t);
  }

  function stickyCover() {
    var desktop = window.matchMedia && window.matchMedia('(min-width: 760px)').matches;
    var top = desktop ? el.topbar.offsetHeight + 8 : 8;
    return top + el.playbar.offsetHeight + 12;
  }

  function maybeScroll(node) {
    if (!node || !node.getBoundingClientRect) return;
    var r = node.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var cover = stickyCover();
    if (r.top < cover || r.top > vh - 150) {
      var delta = r.top - cover;
      var target = Math.max(0, window.pageYOffset + delta);
      try { window.scrollTo({ top: target, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, target); }
    }
  }

  /* ---------------- side cards ---------------- */
  function renderVoteCard(rd) {
    var html = '';
    html += '<h3 id="vote-title"><span class="h-num" aria-hidden="true">01</span> 이 라운드 MVP 투표</h3>';
    html += '<p class="side-hint">' + esc(rd.votePrompt) + ' 한 명을 찍어 봐 — 내 픽은 이 기기에 저장돼.</p>';
    html += '<div class="vote-list" role="group" aria-label="' + esc(rd.title) + ' MVP 투표">';
    html += rd.voteOrder.map(function (ai) {
      var a = DATA.ais[ai];
      var model = a[rd.id] || '';
      return '<button type="button" class="vote-opt vote-opt--' + ai + '" data-vote-ai="' + ai + '" aria-pressed="false">' +
        avatar(ai, true) +
        '<span class="vote-text"><span class="vote-name">' + esc(a.name) + '<span class="vote-model">' + esc(model) + '</span></span>' +
        '<span class="vote-prop">' + esc(rd.voteOptions[ai] || '') + '</span></span>' +
        '<span class="vote-check" aria-hidden="true">✓</span></button>';
    }).join('');
    html += '</div>';
    html += '<p class="vote-status" id="vote-status" aria-live="polite"></p>';
    html += '<p class="vote-both" id="vote-both"></p>';
    el.voteCard.innerHTML = html;
  }

  function buildModelCard() {
    var rows = DATA.modelCert.map(function (m) {
      var a = DATA.ais[m.ai];
      return '<div class="model-row" style="--ai: var(--ai-' + m.ai + ')">' + avatar(m.ai, true) +
        '<span class="model-row-text"><span class="model-row-name">' + esc(a.name) + '</span>' +
        '<span class="model-pair"><span class="m-v">v1</span>' + esc(m.v1) + '<span class="m-arrow" aria-hidden="true">→</span>' +
        '<span class="m-v">v2</span><span class="m-strong">' + esc(m.v2) + '</span></span></span></div>';
    }).join('');
    var notes = DATA.modelNotes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
    el.modelCard.innerHTML =
      '<h3 id="model-title"><span class="h-num" aria-hidden="true">02</span> 모델 인증</h3>' +
      '<p class="side-hint">두 판에서 실제로 쓰인 모델 — v1 → v2</p>' +
      '<div class="model-rows">' + rows + '</div>' +
      '<ul class="model-notes">' + notes + '</ul>';
  }

  /* ---------------- votes ---------------- */
  function updateVoteUI() {
    var rd = currentRound();
    if (!rd) return;
    var pick = votes[rd.id] || null;
    Array.prototype.forEach.call(el.voteCard.querySelectorAll('.vote-opt'), function (b) {
      var on = b.getAttribute('data-vote-ai') === pick;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var status = $('vote-status');
    if (status) {
      if (pick) {
        status.className = 'vote-status is-voted';
        status.textContent = '내 MVP: ' + aiName(pick) + ' (' + (DATA.ais[pick][rd.id] || '') + ') · ' + (rd.voteOptions[pick] || '');
      } else {
        status.className = 'vote-status';
        status.textContent = '아직 안 골랐어 — 위에서 한 명을 찍어 봐.';
      }
    }
    var both = $('vote-both');
    if (both) {
      var parts = DATA.rounds.map(function (r) {
        return r.id + ' ' + (votes[r.id] ? aiName(votes[r.id]) : '—');
      });
      var done = DATA.rounds.every(function (r) { return !!votes[r.id]; });
      both.textContent = '내 픽 현황: ' + parts.join(' · ') + (done ? ' · 두 라운드 모두 투표 완료' : '');
    }
  }

  function castVote(roundId, ai) {
    var rd = roundById(roundId);
    if (!rd || rd.voteOrder.indexOf(ai) < 0) return;
    votes[roundId] = ai;
    storeSet(STORE_VOTES, JSON.stringify(votes));
    updateVoteUI();
  }

  /* ---------------- highlight cards ---------------- */
  function cardNode(c) {
    var cls = TAG_CLASS[c.tag] || 'zing';
    var ref = c.ref ? '#' + c.ref : '';
    return '<article class="zinger zinger--' + c.frm + '" data-tag="' + esc(c.tag) + '" data-card-id="' + esc(c.id) + '">' +
      '<div class="zinger-top"><span class="zinger-from">' + avatar(c.frm, true) + esc(aiName(c.frm)) + '</span>' +
      '<span class="zinger-arrow" aria-hidden="true">→</span><span class="zinger-target">' + esc(c.target) + '</span>' +
      (c.featured ? '<span class="featured-flag">필독</span>' : '') +
      '<span class="tag tag--' + cls + '">' + esc(c.tag) + '</span></div>' +
      '<h4 class="zinger-title">' + esc(c.title) + '</h4>' +
      '<blockquote class="zinger-quote">“' + esc(c.quote) + '”</blockquote>' +
      '<p class="zinger-why"><strong>왜 팩폭?</strong> ' + esc(c.why) + '</p>' +
      '<div class="zinger-foot"><span>원문 발췌</span><span class="zinger-ref">' + esc(ref) + '</span></div>' +
      '</article>';
  }

  function renderCards(rd) {
    var tags = ['전체'];
    rd.cards.forEach(function (c) { if (tags.indexOf(c.tag) < 0) tags.push(c.tag); });
    if (!state.cardFilter[rd.id]) state.cardFilter[rd.id] = '전체';
    var html = '<div class="cards-head"><h3 id="cards-title">팩폭 · 결정적 반박 카드</h3><span class="count-badge">' + rd.cards.length + '장</span></div>' +
      '<p class="cards-sub">' + esc(rd.title) + '에서 나온 한 방들 — 인용문은 전부 원문 그대로야. 태그로 골라 봐.</p>' +
      '<div class="card-filters" role="group" aria-label="카드 태그 필터">' +
      tags.map(function (t) {
        return '<button type="button" class="filter-chip" data-filter="' + esc(t) + '" aria-pressed="' + (state.cardFilter[rd.id] === t ? 'true' : 'false') + '">' + esc(t) + '</button>';
      }).join('') + '</div>' +
      '<div class="cards-grid" id="cards-grid">' + rd.cards.map(cardNode).join('') + '</div>';
    el.cardsSection.innerHTML = html;
    applyCardFilter();
  }

  function applyCardFilter() {
    var rd = currentRound();
    if (!rd) return;
    var f = state.cardFilter[rd.id] || '전체';
    Array.prototype.forEach.call(el.cardsSection.querySelectorAll('.filter-chip'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === f ? 'true' : 'false');
    });
    Array.prototype.forEach.call(el.cardsSection.querySelectorAll('.zinger'), function (card) {
      if (f === '전체' || card.getAttribute('data-tag') === f) card.removeAttribute('hidden');
      else card.setAttribute('hidden', '');
    });
  }

  /* ---------------- round end ---------------- */
  function updateRoundEnd(rd) {
    var total = rd.turns.length;
    if (state.revealed[rd.id] < total) {
      el.roundEnd.hidden = true;
      el.roundEnd.innerHTML = '';
      return;
    }
    el.roundEnd.hidden = false;
    if (rd.id === 'v2') {
      el.roundEnd.innerHTML = '<div class="round-end-text"><span class="round-end-kicker">라운드 종료 · 완성본</span>' +
        '<strong>「감사 실행기 — 내 절차를 뚫어 봐」 — 지금 바로 눌러 볼 수 있어</strong></div>' +
        '<a class="end-btn end-btn--gold" href="../audit-runner/" target="_blank" rel="noopener">감사 실행기 열기 →</a>';
    } else {
      el.roundEnd.innerHTML = '<div class="round-end-text"><span class="round-end-kicker">라운드 종료</span>' +
        '<strong>' + esc(rd.outcomeLabel) + ' — ' + esc(rd.outcome) + '</strong></div>' +
        '<button type="button" class="end-btn" id="end-next-round">v2 재토론 보기 →</button>';
    }
  }

  /* ---------------- playbar ---------------- */
  function updateSpeedButtons() {
    Array.prototype.forEach.call(document.querySelectorAll('.speed-btn'), function (b) {
      b.setAttribute('aria-pressed', parseFloat(b.getAttribute('data-speed')) === state.speed ? 'true' : 'false');
    });
  }

  function updatePlaybar() {
    var rd = currentRound();
    if (!rd) return;
    var total = rd.turns.length;
    var rev = state.revealed[rd.id] || 0;
    var done = rev >= total;
    el.progressFill.style.width = Math.round((rev / total) * 100) + '%';
    el.progressText.textContent = rev + ' / ' + total + '턴';
    var label, icon;
    if (state.playing) { label = '일시정지'; icon = ICON_PAUSE; }
    else if (done) { label = '다시 재생'; icon = ICON_RESTART; }
    else { label = '재생'; icon = ICON_PLAY; }
    el.playLabel.textContent = label;
    el.playIcon.innerHTML = icon;
    el.playBtn.setAttribute('aria-pressed', state.playing ? 'true' : 'false');
    el.playBtn.setAttribute('aria-label', label + ' — 턴별 자동 리플레이');
    el.nextBtn.disabled = done;
    el.expandBtn.disabled = done;
    updateSpeedButtons();
  }

  /* ---------------- replay engine ---------------- */
  function delayFor(turn) {
    var text = (turn.headline || '') + (turn.highlight || '') + (turn.bullets || []).join('');
    return Math.max(1100, Math.min(3800, 900 + text.length * 7));
  }

  function clearTimer() {
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }
  }

  function armTimer(ms) {
    clearTimer();
    var id = state.roundId;
    state.timerFull = ms;
    state.timerStart = Date.now();
    state.timer = setTimeout(function () {
      state.timer = null;
      var cur = currentRound();
      if (!state.playing || !cur || cur.id !== id) return;
      revealNext(cur);
      scheduleNext();
    }, ms);
  }

  function scheduleNext() {
    clearTimer();
    var rd = currentRound();
    if (!rd || !state.playing) return;
    var idx = state.revealed[rd.id];
    if (idx >= rd.turns.length) {
      state.playing = false;
      removeTyping();
      updatePlaybar();
      return;
    }
    removeTyping();
    var t = typingNode(rd.turns[idx]);
    el.chat.appendChild(t);
    maybeScroll(t);
    var ms = Math.max(260, Math.round(delayFor(rd.turns[idx]) / state.speed));
    armTimer(ms);
  }

  function revealNext(rd, opts) {
    opts = opts || {};
    var idx = state.revealed[rd.id];
    if (idx >= rd.turns.length) return false;
    removeTyping();
    var node = turnNode(rd.turns[idx], idx);
    el.chat.appendChild(node);
    state.revealed[rd.id] = idx + 1;
    updateRoundEnd(rd);
    updatePlaybar();
    if (opts.scroll !== false) maybeScroll(node);
    return true;
  }

  function pause() {
    state.playing = false;
    clearTimer();
    removeTyping();
    updatePlaybar();
  }

  function play() {
    var rd = currentRound();
    if (!rd) return;
    var total = rd.turns.length;
    if (state.playing) { pause(); return; }
    if (state.revealed[rd.id] >= total) {
      // 다시 재생: 처음부터
      clearTimer();
      removeTyping();
      state.revealed[rd.id] = 0;
      el.chat.innerHTML = '';
      updateRoundEnd(rd);
      state.playing = true;
      revealNext(rd, { scroll: true });
      updatePlaybar();
      scheduleNext();
      return;
    }
    state.playing = true;
    updatePlaybar();
    scheduleNext();
  }

  function nextTurn() {
    var rd = currentRound();
    if (!rd) return;
    clearTimer();
    removeTyping();
    var idx = state.revealed[rd.id];
    if (idx >= rd.turns.length) {
      state.playing = false;
      updatePlaybar();
      return;
    }
    revealNext(rd);
    if (state.playing) {
      if (state.revealed[rd.id] >= rd.turns.length) {
        state.playing = false;
        updatePlaybar();
      } else {
        scheduleNext();
      }
    }
  }

  function expandAll() {
    var rd = currentRound();
    if (!rd) return;
    state.playing = false;
    clearTimer();
    removeTyping();
    var guard = 0;
    while (state.revealed[rd.id] < rd.turns.length && guard < 200) {
      var idx = state.revealed[rd.id];
      el.chat.appendChild(turnNode(rd.turns[idx], idx));
      state.revealed[rd.id] = idx + 1;
      guard++;
    }
    updateRoundEnd(rd);
    updatePlaybar();
  }

  function setSpeed(s) {
    if (SPEEDS.indexOf(s) < 0) return;
    var prev = state.speed;
    state.speed = s;
    storeSet(STORE_SPEED, String(s));
    if (state.playing && state.timer) {
      var rd = currentRound();
      var idx = rd ? state.revealed[rd.id] : 0;
      if (rd && idx < rd.turns.length) {
        var elapsed = Date.now() - state.timerStart;
        var newFull = Math.max(260, Math.round(delayFor(rd.turns[idx]) / s));
        armTimer(Math.max(140, newFull - elapsed));
      }
    }
    void prev;
    updatePlaybar();
  }

  /* ---------------- round switching ---------------- */
  function enterRound(id, opts) {
    opts = opts || {};
    var rd = roundById(id);
    if (!rd) return;
    if (state.roundId === id && !opts.force) return;
    if (state.playing) pause();
    state.roundId = id;
    if (!state.revealed[id]) state.revealed[id] = 1;
    syncTabs();
    el.panel.setAttribute('aria-labelledby', 'tab-' + id);
    renderRoundHead(rd);
    el.chat.innerHTML = '';
    for (var i = 0; i < state.revealed[id]; i++) el.chat.appendChild(turnNode(rd.turns[i], i));
    removeTyping();
    renderVoteCard(rd);
    updateVoteUI();
    renderCards(rd);
    updateRoundEnd(rd);
    updatePlaybar();
    try {
      if (history.replaceState) history.replaceState(null, '', '#' + id);
      else location.hash = id;
    } catch (e) {}
    if (opts.scroll) {
      var top = el.panel.getBoundingClientRect().top + window.pageYOffset - 70;
      try { window.scrollTo({ top: top, behavior: 'smooth' }); } catch (e2) { window.scrollTo(0, top); }
    }
  }

  /* ---------------- theme ---------------- */
  function setTheme(theme, persist) {
    theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    el.themeBtn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    el.themeBtn.setAttribute('aria-label', theme === 'light' ? '다크 테마로 바꾸기' : '라이트 테마로 바꾸기');
    if (el.metaTheme) el.metaTheme.setAttribute('content', theme === 'light' ? '#f6f3ec' : '#080c12');
    if (persist) storeSet(STORE_THEME, theme);
  }

  /* ---------------- init ---------------- */
  function init() {
    el.topbar = document.querySelector('.topbar');
    el.roster = $('roster');
    el.tabs = $('tabs');
    el.panel = $('round-panel');
    el.roundHead = $('round-head');
    el.playbar = $('playbar');
    el.playBtn = $('play-btn');
    el.playLabel = $('play-label');
    el.playIcon = $('play-icon');
    el.nextBtn = $('next-btn');
    el.expandBtn = $('expand-btn');
    el.progressFill = $('progress-fill');
    el.progressText = $('progress-text');
    el.chat = $('chat');
    el.roundEnd = $('round-end');
    el.voteCard = $('vote-card');
    el.modelCard = $('model-card');
    el.cardsSection = $('cards-section');
    el.themeBtn = $('theme-toggle');
    el.metaTheme = $('meta-theme-color');

    // 저장된 배속 복원
    var savedSpeed = parseFloat(storeGet(STORE_SPEED));
    state.speed = SPEEDS.indexOf(savedSpeed) >= 0 ? savedSpeed : 1;

    // 저장된 투표 복원(유효한 값만)
    var storedVotes = storeJSON(STORE_VOTES, {});
    votes = {};
    DATA.rounds.forEach(function (r) {
      var v = storedVotes[r.id];
      if (typeof v === 'string' && r.voteOrder.indexOf(v) >= 0) votes[r.id] = v;
      state.revealed[r.id] = 1;
      state.cardFilter[r.id] = '전체';
    });

    renderRoster();
    buildModelCard();
    setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);

    // 초기 라운드(#v2 등 해시 존중)
    var hash = (location.hash || '').replace(/^#/, '');
    var initial = (hash === 'v1' || hash === 'v2') ? hash : 'v1';
    state.roundId = null;
    renderTabs();
    enterRound(initial, { force: true });

    // events
    el.tabs.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.tab') : null;
      if (!b) return;
      enterRound(b.getAttribute('data-tab'));
    });
    el.tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var ids = DATA.rounds.map(function (r) { return r.id; });
      var cur = ids.indexOf(state.roundId);
      var next = ids[(cur + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
      enterRound(next);
      var tab = $('tab-' + next);
      if (tab) tab.focus();
      e.preventDefault();
    });

    el.themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      setTheme(cur === 'light' ? 'dark' : 'light', true);
    });

    el.playBtn.addEventListener('click', play);
    el.nextBtn.addEventListener('click', nextTurn);
    el.expandBtn.addEventListener('click', expandAll);

    Array.prototype.forEach.call(document.querySelectorAll('.speed-btn'), function (b) {
      b.addEventListener('click', function () { setSpeed(parseFloat(b.getAttribute('data-speed'))); });
    });

    el.voteCard.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.vote-opt') : null;
      if (!b || !state.roundId) return;
      castVote(state.roundId, b.getAttribute('data-vote-ai'));
    });

    el.cardsSection.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.filter-chip') : null;
      if (!b || !state.roundId) return;
      state.cardFilter[state.roundId] = b.getAttribute('data-filter');
      applyCardFilter();
    });

    el.roundEnd.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('#end-next-round') : null;
      if (!b) return;
      enterRound('v2', { scroll: true });
    });

    window.addEventListener('hashchange', function () {
      var h = (location.hash || '').replace(/^#/, '');
      if ((h === 'v1' || h === 'v2') && h !== state.roundId) enterRound(h);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
