/* OPIc IH · Big 4 면접 트레이너 — app.js */
(function () {
  'use strict';

  var APP_VERSION = '1.0.0';
  var STORE_KEY = 'opic-big4-trainer.v1';
  var OPIC = window.OPIC_BANK || [];
  var IV = window.INTERVIEW_BANK || [];

  var TOPICS = [
    ['self', '자기소개'], ['home', '집·기숙사'], ['health', '헬스·운동'], ['food', '식당·카페'],
    ['travel', '해외여행'], ['tech', '테크·AI'], ['surprise', '돌발'], ['roleplay', '롤플레이']
  ];
  var TOPIC_LABEL = {};
  TOPICS.forEach(function (t) { TOPIC_LABEL[t[0]] = t[1]; });

  var CATS = [['person', '① 인성·지원동기'], ['job', '② 회계·감사 직무'], ['pressure', '③ 압박 질문']];
  var CAT_LABEL = {};
  CATS.forEach(function (c) { CAT_LABEL[c[0]] = c[1]; });
  var CAT_BADGE = { person: 'b-accent', job: 'b-mint', pressure: 'b-rose' };

  var MARKS = {
    perfect: { label: '완벽', cls: 'p-perfect', emoji: '💚', color: 'var(--mint)' },
    meh: { label: '애매', cls: 'p-meh', emoji: '💛', color: 'var(--amber)' },
    again: { label: '다시 보기', cls: 'p-again', emoji: '❤️‍🩹', color: 'var(--rose)' }
  };
  var CHECKS = [
    '0~5초에 결론부터 — 첫 문장으로 직접 답했다',
    '이유를 1~2개 붙였다 — 왜 그런지 설명했다',
    '구체적인 예시·경험을 하나 넣었다',
    '필러(Well, Actually…)를 2번 이상 자연스럽게 썼다',
    '마무리 문장으로 끝냈다 — So overall / That\'s why…'
  ];

  /* ───────── state ───────── */
  function defaultState() {
    return {
      v: 1, progress: {}, kw: {},
      settings: { theme: document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark', blind: false, rate: 1, sec: 45 },
      stats: { drills: 0, records: 0 }, updated: null
    };
  }

  function sanitize(raw) {
    var s = defaultState();
    if (!raw || typeof raw !== 'object') return s;
    var validIds = {};
    OPIC.forEach(function (q) { validIds[q.id] = 'opic'; });
    IV.forEach(function (q) { validIds[q.id] = 'iv'; });
    if (raw.progress && typeof raw.progress === 'object') {
      Object.keys(raw.progress).forEach(function (k) {
        if (validIds[k] && MARKS[raw.progress[k]]) s.progress[k] = raw.progress[k];
      });
    }
    if (raw.kw && typeof raw.kw === 'object') {
      Object.keys(raw.kw).forEach(function (k) {
        if (Array.isArray(raw.kw[k])) s.kw[k] = raw.kw[k].filter(function (i) { return typeof i === 'number' && i >= 0; });
      });
    }
    if (raw.settings && typeof raw.settings === 'object') {
      var r = raw.settings;
      if (r.theme === 'light' || r.theme === 'dark') s.settings.theme = r.theme;
      if (typeof r.blind === 'boolean') s.settings.blind = r.blind;
      if (r.rate === 0.8 || r.rate === 1 || r.rate === 1.15) s.settings.rate = r.rate;
      if (r.sec === 45 || r.sec === 60) s.settings.sec = r.sec;
    }
    if (raw.stats && typeof raw.stats === 'object') {
      s.stats.drills = Math.max(0, Number(raw.stats.drills) || 0);
      s.stats.records = Math.max(0, Number(raw.stats.records) || 0);
    }
    if (typeof raw.updated === 'string') s.updated = raw.updated;
    return s;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      return sanitize(JSON.parse(raw));
    } catch (e) { return defaultState(); }
  }

  var state = loadState();
  var saveFailed = false;
  function save() {
    state.updated = new Date().toISOString();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); saveFailed = false; }
    catch (e) { if (!saveFailed) { saveFailed = true; toast('저장 공간이 부족해 진도가 저장되지 않았어'); } }
  }

  /* ───────── helpers ───────── */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function jumpTo(y) { try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } }
  function byId(id) {
    for (var i = 0; i < OPIC.length; i++) if (OPIC[i].id === id) return OPIC[i];
    for (var j = 0; j < IV.length; j++) if (IV[j].id === id) return IV[j];
    return null;
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3200);
  }

  /* ───────── search index ───────── */
  var hay = {};
  OPIC.forEach(function (q) {
    var parts = [q.id, q.qEn, q.qKo, q.slot, TOPIC_LABEL[q.topic] || ''];
    (q.phrases || []).forEach(function (p) { parts.push(p.en, p.ko); });
    (q.fillers || []).forEach(function (f) { parts.push(f); });
    (q.skeleton || []).forEach(function (s) { parts.push(s.t, s.en, s.ko); });
    if (q.model) parts.push(q.model.en, q.model.ko);
    hay[q.id] = parts.join(' ').toLowerCase();
  });
  IV.forEach(function (q) {
    var parts = [q.id, q.q, q.qEn, q.intent, q.tip, q.catLabel];
    (q.never || []).forEach(function (n) { parts.push(n); });
    (q.star || []).forEach(function (s) { parts.push(s.label, s.guide, s.sample); });
    (q.keywords || []).forEach(function (k) { parts.push(k); });
    (q.followups || []).forEach(function (f) { parts.push(f); });
    hay[q.id] = parts.join(' ').toLowerCase();
  });

  /* ───────── filters (runtime) ───────── */
  var filter = {
    opic: { topic: 'all', q: '' },
    iv: { cat: 'all', q: '' }
  };
  var openIds = {};      // expanded cards
  var revealed = {};     // blind mode reveal

  function matches(q, f, topicKey) {
    var key = f.q.trim().toLowerCase();
    if (key) {
      var words = key.split(/\s+/);
      for (var i = 0; i < words.length; i++) if (hay[q.id].indexOf(words[i]) === -1) return false;
    }
    if (f === filter.opic) {
      if (topicKey === 'again') return state.progress[q.id] === 'again';
      if (topicKey !== 'all' && q.topic !== topicKey) return false;
    } else {
      if (topicKey === 'again') return state.progress[q.id] === 'again';
      if (topicKey !== 'all' && q.cat !== topicKey) return false;
    }
    return true;
  }

  /* ───────── TTS ───────── */
  var voices = [];
  var noVoiceWarned = false;
  function loadVoices() {
    try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; }
  }
  if ('speechSynthesis' in window) {
    loadVoices();
    try { window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
  }
  function pickVoice() {
    var en = voices.filter(function (v) { return /^en([-_]|$)/i.test(v.lang || ''); });
    var us = en.filter(function (v) { return /^en[-_]US/i.test(v.lang || ''); });
    var pref = ['Google US English', 'Samantha', 'Alex', 'Ava', 'Allison', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Guy', 'Karen', 'Daniel'];
    for (var i = 0; i < pref.length; i++) {
      var v = us.filter(function (x) { return x.name.indexOf(pref[i]) !== -1; })[0] || en.filter(function (x) { return x.name.indexOf(pref[i]) !== -1; })[0];
      if (v) return v;
    }
    return us[0] || en[0] || null;
  }
  function speak(text, btn) {
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance === 'undefined') {
      toast('이 브라우저에는 음성 합성(TTS)이 없어 — 문장을 직접 소리 내어 읽어 봐.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var old = document.querySelectorAll('.tts-btn.speaking');
      for (var i = 0; i < old.length; i++) old[i].classList.remove('speaking');
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = Number(state.settings.rate) || 1;
      u.pitch = 1;
      var v = pickVoice();
      if (v) { u.voice = v; u.lang = v.lang || 'en-US'; }
      else if (!noVoiceWarned) {
        noVoiceWarned = true;
        toast('en-US 원어민 목소리가 아직 잡히지 않았어 — 시스템 음성 설정을 확인하거나 문장을 직접 읽어 봐.');
      }
      var cleared = false;
      function clear() { if (cleared) return; cleared = true; if (btn) btn.classList.remove('speaking'); }
      u.onend = clear; u.onerror = clear;
      if (btn) {
        btn.classList.add('speaking');
        setTimeout(clear, Math.min(30000, 3500 + text.length * 95));
      }
      window.speechSynthesis.speak(u);
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    } catch (e) {
      toast('음성을 재생하지 못했어 — 문장을 직접 소리 내어 읽어 봐.');
    }
  }

  var TTS_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9.5v5h3.6L12 18V6L7.6 9.5H4z"></path><path d="M15.4 8.6a4.8 4.8 0 0 1 0 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path><path d="M17.9 6.1a8.3 8.3 0 0 1 0 11.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>';
  var CHEV_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>';

  /* ───────── counts & hero ───────── */
  function countOf(list) {
    var c = { perfect: 0, meh: 0, again: 0, todo: 0 };
    list.forEach(function (q) { var p = state.progress[q.id]; c[p || 'todo']++; });
    return c;
  }
  function pct(n, total) { return total ? Math.round(n * 100 / total) : 0; }

  function renderHero(prefix, list) {
    var c = countOf(list);
    var total = list.length;
    $(prefix + '-nums').innerHTML =
      '<div class="num-pill n-perfect"><b>' + c.perfect + '</b><span>완벽</span></div>' +
      '<div class="num-pill n-meh"><b>' + c.meh + '</b><span>애매</span></div>' +
      '<div class="num-pill n-again"><b>' + c.again + '</b><span>다시 보기</span></div>' +
      '<div class="num-pill n-todo"><b>' + c.todo + '</b><span>아직</span></div>';
    var done = c.perfect + c.meh + c.again;
    $(prefix + '-bar').innerHTML =
      '<i class="b-perfect" style="width:' + pct(c.perfect, total) + '%"></i>' +
      '<i class="b-meh" style="width:' + pct(c.meh, total) + '%"></i>' +
      '<i class="b-again" style="width:' + pct(c.again, total) + '%"></i>';
    $(prefix + '-bar').setAttribute('aria-label', prefix === 'opic' ? 'OPIc 진도: 완벽 ' + c.perfect + ', 애매 ' + c.meh + ', 다시 보기 ' + c.again : '면접 진도: 완벽 ' + c.perfect + ', 애매 ' + c.meh + ', 다시 보기 ' + c.again);
    $(prefix + '-foot-left').textContent = '학습한 문항 ' + done + ' / ' + total;
    $(prefix + '-foot-right').textContent = '완벽 ' + pct(c.perfect, total) + '% · 다시 보기 ' + c.again + '개';
  }

  function renderChips(prefix, opts, current, counts, againCount) {
    var html = '<button type="button" class="chip" data-key="all" aria-pressed="' + (current === 'all') + '">전체<small>' + counts.all + '</small></button>';
    opts.forEach(function (o) {
      html += '<button type="button" class="chip" data-key="' + o[0] + '" aria-pressed="' + (current === o[0]) + '">' + esc(o[1]) + '<small>' + counts[o[0]] + '</small></button>';
    });
    html += '<button type="button" class="chip chip-again" data-key="again" aria-pressed="' + (current === 'again') + '">다시 보기만<small>' + againCount + '</small></button>';
    $(prefix + '-chips').innerHTML = html;
  }

  /* ───────── OPIc cards ───────── */
  function markBadge(id) {
    var p = state.progress[id];
    if (!p) return '';
    var m = MARKS[p];
    return '<span class="badge ' + (p === 'perfect' ? 'b-mint' : p === 'meh' ? 'b-amber' : 'b-rose') + '">' + m.emoji + ' ' + m.label + '</span>';
  }

  function opicBody(q) {
    var sec = state.settings.sec;
    var html = '';
    html += '<div class="sec"><h3 class="sec-title"><span class="dot"></span>IH 핵심 표현 &amp; 필러</h3><ul class="phrase-list">';
    q.phrases.forEach(function (p) {
      html += '<li><span class="phrase-en" lang="en">' + esc(p.en) + '</span><span class="phrase-ko">' + esc(p.ko) + '</span></li>';
    });
    html += '</ul><div class="filler-row" style="margin-top:8px">';
    q.fillers.forEach(function (f) { html += '<span class="filler" lang="en">' + esc(f) + '</span>'; });
    html += '</div></div>';

    html += '<div class="sec"><h3 class="sec-title t-mint"><span class="dot"></span>45초 답변 뼈대</h3><ol class="skel">';
    q.skeleton.forEach(function (s) {
      html += '<li><span class="skel-time">' + esc(s.t) + '</span><span class="skel-body"><span class="skel-en" lang="en">' + esc(s.en) + '</span><span class="skel-ko">' + esc(s.ko) + '</span></span></li>';
    });
    html += '</ol></div>';

    html += '<div class="sec"><h3 class="sec-title t-amber"><span class="dot"></span>업그레이드 모범 답안</h3>' +
      '<div class="model-box"><div class="model-head"><span class="model-tag">IH+ SAMPLE ANSWER</span>' +
      '<button type="button" class="tts-btn tts-sm" data-tts="model" data-id="' + q.id + '" aria-label="모범 답안 듣기" title="모범 답안 듣기">' + TTS_SVG + '</button></div>' +
      '<p class="model-en" lang="en">' + esc(q.model.en) + '</p>' +
      '<p class="model-ko">' + esc(q.model.ko) + '</p></div></div>';

    html += '<div class="qfoot">' +
      '<button type="button" class="pbtn p-perfect" data-mark="perfect" aria-pressed="' + (state.progress[q.id] === 'perfect') + '">💚 완벽</button>' +
      '<button type="button" class="pbtn p-meh" data-mark="meh" aria-pressed="' + (state.progress[q.id] === 'meh') + '">💛 애매</button>' +
      '<button type="button" class="pbtn p-again" data-mark="again" aria-pressed="' + (state.progress[q.id] === 'again') + '">❤️‍🩹 다시 보기</button>' +
      '<button type="button" class="drill-btn" data-drill="' + q.id + '">⏱ 실전 ' + sec + '초 연습 시작</button>' +
      '</div>';
    return html;
  }

  function opicCard(q) {
    var open = !!openIds[q.id];
    var p = state.progress[q.id] || '';
    var blind = !!state.settings.blind;
    var showContent = !blind || !!revealed[q.id];
    var bodyInner = '';
    if (showContent) bodyInner = opicBody(q);
    else {
      bodyInner = '<div class="blind-cover"><p>블라인드 모드 — 질문만 보고 <b>45초 답변</b>을 준비해 봐.<br>머릿속으로 말해 본 뒤 펼쳐서 모범 답안과 비교해.</p>' +
        '<button type="button" class="reveal-btn" data-reveal="' + q.id + '">답변 펼쳐 보기</button></div>';
    }
    return '<article class="qcard ' + (p ? MARKS[p].cls + ' ' : '') + (open ? 'open' : '') + '" data-id="' + q.id + '">' +
      '<div class="qhead" role="button" tabindex="0" aria-expanded="' + open + '" aria-controls="body-' + q.id + '">' +
        '<div class="qmeta"><span class="qnum">' + q.id + '</span>' +
        '<span class="badge b-accent">' + esc(TOPIC_LABEL[q.topic] || '') + '</span>' +
        '<span class="badge">' + esc(q.slot) + '</span>' + markBadge(q.id) + '</div>' +
        '<div class="qrow"><div class="qtext"><span class="qen" lang="en">' + esc(q.qEn) + '</span><span class="qko">' + esc(q.qKo) + '</span></div>' +
        '<button type="button" class="tts-btn" data-tts="q" data-id="' + q.id + '" aria-label="질문 듣기" title="질문 듣기">' + TTS_SVG + '</button></div>' +
        '<span class="qchev">' + CHEV_SVG + '</span>' +
      '</div>' +
      '<div class="qbody" id="body-' + q.id + '"' + (open ? '' : ' hidden') + '>' + bodyInner + '</div>' +
    '</article>';
  }

  function filteredOpic() {
    var f = filter.opic;
    return OPIC.filter(function (q) { return matches(q, f, f.topic); });
  }

  function renderOpic() {
    var list = filteredOpic();
    var c = countOf(OPIC);
    var topicCounts = { all: OPIC.length };
    TOPICS.forEach(function (t) { topicCounts[t[0]] = OPIC.filter(function (q) { return q.topic === t[0]; }).length; });
    renderChips('opic', TOPICS, filter.opic.topic, topicCounts, c.again);
    $('opic-list').innerHTML = list.map(opicCard).join('');
    $('opic-empty').hidden = list.length > 0;
    $('opic-count').textContent = list.length + '문항 표시 중 · 전체 ' + OPIC.length + '문항';
    if ($('opic-search').value !== filter.opic.q) $('opic-search').value = filter.opic.q;
    $('opic-search-clear').classList.toggle('show', !!filter.opic.q);
    $('opic-blind').setAttribute('aria-pressed', String(!!state.settings.blind));
    renderHero('opic', OPIC);
  }

  /* ───────── Interview cards ───────── */
  function ivBody(q) {
    var html = '';
    html += '<div class="sec"><h3 class="sec-title"><span class="dot"></span>면접관 질문 의도</h3><div class="iv-intent"><p>' + esc(q.intent) + '</p></div></div>';
    html += '<div class="sec"><h3 class="sec-title t-rose"><span class="dot"></span>절대 하면 안 되는 답변</h3><ul class="never-list">';
    q.never.forEach(function (n) { html += '<li>' + esc(n) + '</li>'; });
    html += '</ul></div>';
    html += '<div class="sec"><h3 class="sec-title t-mint"><span class="dot"></span>합격 뼈대 · STAR</h3><ul class="star">';
    q.star.forEach(function (s) {
      html += '<li><span class="star-letter">' + esc(s.k) + '</span><span class="star-body"><span class="star-label">' + esc(s.label) + '</span><span class="star-guide">' + esc(s.guide) + '</span><span class="star-sample">예 · ' + esc(s.sample) + '</span></span></li>';
    });
    html += '</ul></div>';
    var checked = state.kw[q.id] || [];
    html += '<div class="sec"><h3 class="sec-title t-amber"><span class="dot"></span>키워드 체크 — 답변에 넣었으면 눌러</h3><div class="kw-row">';
    q.keywords.forEach(function (k, i) {
      html += '<button type="button" class="kw" data-kw="' + q.id + '" data-idx="' + i + '" aria-pressed="' + (checked.indexOf(i) !== -1) + '">' + esc(k) + '</button>';
    });
    html += '</div></div>';
    html += '<div class="sec"><h3 class="sec-title t-pink"><span class="dot"></span>이어질 꼬리 질문</h3><ol class="followup">';
    q.followups.forEach(function (f) { html += '<li>' + esc(f) + '</li>'; });
    html += '</ol></div>';
    html += '<p class="tip-line">💡 ' + esc(q.tip) + '</p>';
    html += '<div class="qfoot">' +
      '<button type="button" class="pbtn p-perfect" data-mark="perfect" aria-pressed="' + (state.progress[q.id] === 'perfect') + '">💚 완벽</button>' +
      '<button type="button" class="pbtn p-meh" data-mark="meh" aria-pressed="' + (state.progress[q.id] === 'meh') + '">💛 애매</button>' +
      '<button type="button" class="pbtn p-again" data-mark="again" aria-pressed="' + (state.progress[q.id] === 'again') + '">❤️‍🩹 다시 보기</button>' +
      '</div>';
    return html;
  }

  function ivCard(q) {
    var open = !!openIds[q.id];
    var p = state.progress[q.id] || '';
    var blind = !!state.settings.blind;
    var showContent = !blind || !!revealed[q.id];
    var bodyInner;
    if (showContent) bodyInner = ivBody(q);
    else {
      bodyInner = '<div class="blind-cover"><p>블라인드 모드 — 질문만 보고 <b>질문 의도·금지 답변·STAR</b>를 머릿속으로 답해 본 뒤 펼쳐서 비교해.</p>' +
        '<button type="button" class="reveal-btn" data-reveal="' + q.id + '">답변 펼쳐 보기</button></div>';
    }
    return '<article class="qcard ' + (p ? MARKS[p].cls + ' ' : '') + (open ? 'open' : '') + '" data-id="' + q.id + '">' +
      '<div class="qhead" role="button" tabindex="0" aria-expanded="' + open + '" aria-controls="body-' + q.id + '">' +
        '<div class="qmeta"><span class="qnum">' + q.id + '</span>' +
        '<span class="badge ' + CAT_BADGE[q.cat] + '">' + esc(q.catLabel) + '</span>' + markBadge(q.id) + '</div>' +
        '<div class="qrow"><div class="qtext"><span class="qen qen-iv">' + esc(q.q) + '</span>' +
        '<span class="q-en-line" lang="en">EN · ' + esc(q.qEn) + '</span></div>' +
        '<button type="button" class="tts-btn" data-tts="qen" data-id="' + q.id + '" aria-label="영어 질문 듣기" title="영어 질문 듣기">' + TTS_SVG + '</button></div>' +
        '<span class="qchev">' + CHEV_SVG + '</span>' +
      '</div>' +
      '<div class="qbody" id="body-' + q.id + '"' + (open ? '' : ' hidden') + '>' + bodyInner + '</div>' +
    '</article>';
  }

  function filteredIv() {
    var f = filter.iv;
    return IV.filter(function (q) { return matches(q, f, f.cat); });
  }

  function renderIv() {
    var list = filteredIv();
    var c = countOf(IV);
    var counts = { all: IV.length };
    CATS.forEach(function (ct) { counts[ct[0]] = IV.filter(function (q) { return q.cat === ct[0]; }).length; });
    renderChips('iv', CATS, filter.iv.cat, counts, c.again);
    $('iv-list').innerHTML = list.map(ivCard).join('');
    $('iv-empty').hidden = list.length > 0;
    $('iv-count').textContent = list.length + '문항 표시 중 · 전체 ' + IV.length + '문항';
    if ($('iv-search').value !== filter.iv.q) $('iv-search').value = filter.iv.q;
    $('iv-search-clear').classList.toggle('show', !!filter.iv.q);
    $('iv-blind').setAttribute('aria-pressed', String(!!state.settings.blind));
    renderHero('iv', IV);
  }

  /* ───────── progress marks ───────── */
  function setProgress(id, mark) {
    if (state.progress[id] === mark) delete state.progress[id];
    else state.progress[id] = mark;
    save();
    refreshAfterProgress();
    var now = state.progress[id];
    toast(now ? MARKS[now].emoji + ' ' + (byId(id) || {}).id + ' → ' + MARKS[now].label : id + ' 진도 표시를 지웠어');
  }
  function refreshAfterProgress() {
    var y = window.scrollY;
    renderOpic();
    renderIv();
    renderStats();
    syncDrillMarks();
    jumpTo(y);
  }

  /* ───────── stats ───────── */
  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function rowsHtml(groups, list) {
    var html = '';
    groups.forEach(function (g) {
      var items = list.filter(function (q) { return (q.topic || q.cat) === g[0]; });
      var c = countOf(items);
      var total = items.length;
      var done = c.perfect + c.meh + c.again;
      html += '<div class="topic-row"><span class="topic-name">' + esc(g[1]) + '</span>' +
        '<span class="bar"><i class="b-perfect" style="width:' + pct(c.perfect, total) + '%"></i><i class="b-meh" style="width:' + pct(c.meh, total) + '%"></i><i class="b-again" style="width:' + pct(c.again, total) + '%"></i></span>' +
        '<span class="topic-val">' + done + '/' + total + ' <small>완벽 ' + c.perfect + '</small></span></div>';
    });
    return html;
  }

  function renderStats() {
    var co = countOf(OPIC), ci = countOf(IV);
    var oDone = co.perfect + co.meh + co.again, iDone = ci.perfect + ci.meh + ci.again;
    var tot = OPIC.length + IV.length;
    var totDone = oDone + iDone;
    $('stats-summary').textContent = '전체 ' + tot + '문항 중 ' + totDone + '문항을 학습했어. OPIc ' + oDone + '/' + OPIC.length + ' · 면접 ' + iDone + '/' + IV.length +
      ' — 완벽 ' + (co.perfect + ci.perfect) + ' · 애매 ' + (co.meh + ci.meh) + ' · 다시 보기 ' + (co.again + ci.again) + '.';
    $('stats-opic-rows').innerHTML = rowsHtml(TOPICS, OPIC);
    $('stats-iv-rows').innerHTML = rowsHtml(CATS, IV);
    $('stats-updated').textContent = state.updated ? ('마지막 기록: ' + fmtDate(state.updated)) : '아직 학습 기록이 없어. OPIc 카드를 펼쳐 진도를 표시해 봐.';
    $('stats-app-info').textContent = '면접 트레이너 v' + APP_VERSION + ' · OPIc ' + OPIC.length + '문항 · 면접 ' + IV.length + '문항 · 실전 연습 ' + state.stats.drills + '회 · 녹음 완료 ' + state.stats.records + '회';
    // settings controls
    setSeg('set-theme', state.settings.theme === 'light' ? 'light' : 'dark', 'theme-opt');
    setSeg('set-rate', String(state.settings.rate), 'rate');
    setSeg('set-sec', String(state.settings.sec), 'sec');
  }

  function setSeg(id, val, attr) {
    var btns = $(id).querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-' + attr) === val));
    }
  }

  /* ───────── theme ───────── */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var meta = $('meta-theme-color');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#fbf7ff' : '#110e1f');
    var btn = $('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(theme === 'light'));
      btn.setAttribute('aria-label', theme === 'light' ? '다크 테마로 바꾸기' : '라이트 테마로 바꾸기');
    }
    state.settings.theme = theme;
    setSeg('set-theme', theme, 'theme-opt');
  }
  function toggleTheme() {
    applyTheme(state.settings.theme === 'light' ? 'dark' : 'light');
    save();
  }

  /* ───────── views / tabs ───────── */
  var VIEWS = ['opic', 'interview', 'stats'];
  var currentView = 'opic';
  function switchView(name, push) {
    if (VIEWS.indexOf(name) === -1) name = 'opic';
    currentView = name;
    VIEWS.forEach(function (v) {
      $('view-' + v).hidden = v !== name;
      $('tab-' + v).setAttribute('aria-selected', String(v === name));
    });
    if (push !== false) {
      var want = '#' + name;
      if (location.hash !== want) {
        try { history.pushState({ view: name }, '', want); } catch (e) { location.hash = name; }
      }
    }
    if (name === 'stats') renderStats();
    jumpTo(0);
  }

  /* ───────── drill modal ───────── */
  var CIRC = 2 * Math.PI * 86;
  var drill = {
    qid: null, sec: 45, status: 'idle', elapsed: 0, t0: 0, tickId: null,
    rec: null, stream: null, chunks: [], audioUrl: null, recState: 'idle',
    checks: [false, false, false, false, false], counted: false, overHandled: false
  };

  function fmtTime(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(s / 60) + ':' + pad2(s % 60);
  }

  function renderRing() {
    var box = $('ring-box'), prog = $('ring-prog'), timeEl = $('ring-time'), stateEl = $('ring-state');
    var dur = drill.sec * 1000;
    var e = drill.elapsed;
    box.classList.remove('over', 'done');
    if (drill.status === 'idle') {
      timeEl.textContent = fmtTime(dur);
      stateEl.textContent = '시작 전';
      prog.style.strokeDashoffset = '0';
    } else if (drill.status === 'paused') {
      timeEl.textContent = fmtTime(Math.max(0, dur - e));
      stateEl.textContent = '일시정지';
      prog.style.strokeDashoffset = String(CIRC * Math.min(1, e / dur));
    } else if (drill.status === 'running' && e >= dur) {
      box.classList.add('over');
      timeEl.textContent = '+' + Math.floor((e - dur) / 1000) + '초';
      stateEl.textContent = '시간 종료 — 마무리 문장!';
      prog.style.strokeDashoffset = String(CIRC);
    } else if (drill.status === 'running') {
      timeEl.textContent = fmtTime(dur - e);
      stateEl.textContent = '말하는 중';
      prog.style.strokeDashoffset = String(CIRC * Math.min(1, e / dur));
    } else {
      box.classList.add('done');
      timeEl.textContent = fmtTime(e);
      stateEl.textContent = '연습 완료';
      prog.style.strokeDashoffset = String(CIRC);
    }
    $('drill-title').textContent = '⏱ 실전 ' + drill.sec + '초 연습';
  }

  function updateCtrl() {
    var start = $('drill-start');
    if (drill.status === 'idle' || drill.status === 'done') start.textContent = drill.status === 'done' ? '▶ 다시 시작' : '▶ 시작';
    else if (drill.status === 'paused') start.textContent = '▶ 이어서';
    else if (drill.status === 'running' && drill.elapsed >= drill.sec * 1000) start.textContent = '■ 마치기';
    else start.textContent = '⏸ 일시정지';
  }

  function recNoteText() {
    switch (drill.recState) {
      case 'requesting': return '마이크 권한을 확인하고 있어… 허용하면 자동으로 녹음이 시작돼.';
      case 'recording': return '녹음 중이야. 말이 끝나면 자동으로 멈추고 다시 들을 수 있어.';
      case 'paused': return '녹음이 일시정지됐어. 이어서 누르면 다시 녹음돼.';
      case 'denied': return '마이크 권한이 없어(거부됨). 그래도 타이머와 자체 점검은 그대로 작동해 — 핸드폰 자체 녹음기로 말해도 좋아.';
      case 'unsupported': return '이 브라우저에서는 녹음을 지원하지 않아. 타이머와 자체 점검만으로 계속 연습해.';
      case 'done': return '녹음 완료! 아래 재생 버튼으로 내 답변을 다시 들으면서 자체 점검을 체크해 봐.';
      default: return '마이크 권한이 없어도 타이머와 자체 점검은 그대로 작동해.';
    }
  }
  function setRecUI() {
    var labels = { idle: '녹음 대기', requesting: '마이크 권한 확인 중…', recording: '녹음 중…', paused: '녹음 일시정지', denied: '마이크 권한 없음 — 타이머로 계속', unsupported: '녹음 미지원 — 타이머로 계속', done: '녹음 완료' };
    $('rec-status-text').textContent = labels[drill.recState] || labels.idle;
    $('rec-dot').classList.toggle('live', drill.recState === 'recording');
    $('rec-note').textContent = recNoteText();
  }

  function stopStream() {
    if (drill.stream) {
      try { drill.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      drill.stream = null;
    }
  }
  function stopRecorder(discard) {
    var rec = drill.rec;
    if (!rec) return;
    drill.discardRec = !!discard;
    try { if (rec.state !== 'inactive') { rec.stop(); return; } } catch (e) {}
    drill.rec = null; stopStream();
  }
  function finalizeAudio() {
    var rec = drill.rec;
    drill.rec = null;
    stopStream();
    if (drill.discardRec) { drill.chunks = []; drill.discardRec = false; return; }
    var blob = null;
    try { blob = new Blob(drill.chunks, { type: (rec && rec.mimeType) || 'audio/webm' }); } catch (e) {}
    drill.chunks = [];
    if (blob && blob.size > 0) {
      if (drill.audioUrl) { try { URL.revokeObjectURL(drill.audioUrl); } catch (e) {} }
      drill.audioUrl = URL.createObjectURL(blob);
      var a = $('rec-audio');
      a.src = drill.audioUrl;
      a.hidden = false;
      drill.recState = 'done';
      state.stats.records++;
      save();
    } else {
      drill.recState = (drill.recState === 'denied' || drill.recState === 'unsupported') ? drill.recState : 'idle';
    }
    setRecUI();
  }
  function startRecording() {
    if (drill.recState === 'recording' || drill.recState === 'requesting') return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof window.MediaRecorder === 'undefined') {
      drill.recState = 'unsupported';
      setRecUI();
      return;
    }
    drill.recState = 'requesting';
    setRecUI();
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      if (drill.status !== 'running') { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} return; }
      drill.stream = stream;
      drill.chunks = [];
      drill.discardRec = false;
      var rec;
      try { rec = new MediaRecorder(stream); }
      catch (e) { drill.recState = 'unsupported'; setRecUI(); stopStream(); return; }
      drill.rec = rec;
      rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) drill.chunks.push(ev.data); };
      rec.onstop = finalizeAudio;
      try { rec.start(); } catch (e) { drill.recState = 'unsupported'; setRecUI(); return; }
      drill.recState = 'recording';
      if (drill.status === 'running' && drill.elapsed >= drill.sec * 1000) { stopRecorder(false); }
      setRecUI();
    }).catch(function (err) {
      drill.recState = 'denied';
      setRecUI();
      var name = err && err.name ? err.name : '';
      toast(name === 'NotFoundError' ? '마이크가 연결돼 있지 않아 — 타이머와 자체 점검으로 계속 연습해.' : '마이크 권한이 없어 — 타이머와 자체 점검으로 계속 연습할 수 있어.');
    });
  }

  function clearTick() { if (drill.tickId) { clearInterval(drill.tickId); drill.tickId = null; } }

  function onTick() {
    if (drill.status !== 'running') return;
    drill.elapsed = drill.base + (Date.now() - drill.t0);
    var dur = drill.sec * 1000;
    if (drill.elapsed >= dur && !drill.overHandled) {
      drill.overHandled = true;
      drill.elapsed = drill.base + (Date.now() - drill.t0);
      if (drill.recState === 'recording') stopRecorder(false);
      $('drill-msg').textContent = '⏰ 시간 종료! 녹음을 멈췄어. 마무리 문장으로 끝내고 "■ 마치기"를 눌러 — 자체 점검을 체크해 봐.';
    }
    if (drill.elapsed >= dur + 60000) {
      // safety cap: 60s overtime ends the drill automatically
      finishDrill();
      return;
    }
    renderRing();
    updateCtrl();
  }

  function startDrill() {
    if (drill.status === 'running') { pauseDrill(); return; }
    if (drill.status === 'running' || drill.status === 'paused') return;
    if (drill.status === 'idle' || drill.status === 'done') {
      drill.elapsed = 0; drill.base = 0; drill.overHandled = false;
      hideAudio();
      drill.recState = 'idle';
      if (!drill.counted) { drill.counted = true; state.stats.drills++; save(); }
    }
    drill.status = 'running';
    drill.t0 = Date.now();
    drill.tickId = setInterval(onTick, 100);
    $('drill-msg').textContent = '시작! 0~5초 안에 결론부터 말하고, 이유 → 예시 → 마무리 순서로 가.';
    startRecording();
    renderRing(); updateCtrl();
  }
  function pauseDrill() {
    if (drill.status !== 'running') return;
    drill.base = drill.base || 0;
    drill.elapsed = drill.base + (Date.now() - drill.t0);
    drill.base = drill.elapsed;
    drill.status = 'paused';
    clearTick();
    try { if (drill.rec && drill.rec.state === 'recording') { drill.rec.pause(); drill.recState = 'paused'; } } catch (e) {}
    $('drill-msg').textContent = '일시정지 — "▶ 이어서"를 누르면 이어서 말하면 돼.';
    renderRing(); updateCtrl(); setRecUI();
  }
  function resumeDrill() {
    if (drill.status !== 'paused') return;
    drill.status = 'running';
    drill.t0 = Date.now();
    drill.tickId = setInterval(onTick, 100);
    try { if (drill.rec && drill.rec.state === 'paused') { drill.rec.resume(); drill.recState = 'recording'; } } catch (e) {}
    $('drill-msg').textContent = '이어서! 호흡 한 번 고르고 계속 말해.';
    renderRing(); updateCtrl(); setRecUI();
  }
  function finishDrill() {
    if (drill.status === 'running') drill.elapsed = drill.base + (Date.now() - drill.t0);
    clearTick();
    drill.status = 'done';
    if (drill.recState === 'recording' || drill.recState === 'paused' || drill.recState === 'requesting') stopRecorder(false);
    $('drill-msg').textContent = '연습 완료! 내 녹음을 다시 듣고 자체 점검을 체크한 뒤, 아래에서 완벽/애매/다시 보기를 눌러.';
    renderRing(); updateCtrl();
  }
  function resetDrill(timerOnly) {
    clearTick();
    drill.status = 'idle'; drill.elapsed = 0; drill.base = 0; drill.overHandled = false; drill.counted = false;
    if (drill.recState === 'recording' || drill.recState === 'paused' || drill.recState === 'requesting') stopRecorder(true);
    if (!timerOnly) {
      drill.recState = 'idle';
      drill.checks = [false, false, false, false, false];
      hideAudio();
      renderChecks();
      setRecUI();
    }
    $('drill-msg').textContent = '시작을 누르면 카운트다운과 함께 녹음이 시작돼.';
    renderRing(); updateCtrl();
  }
  function hideAudio() {
    var a = $('rec-audio');
    try { a.pause(); } catch (e) {}
    a.removeAttribute('src');
    try { a.load(); } catch (e) {}
    a.hidden = true;
    if (drill.audioUrl) { try { URL.revokeObjectURL(drill.audioUrl); } catch (e) {} drill.audioUrl = null; }
  }

  function renderChecks() {
    var html = '';
    CHECKS.forEach(function (c, i) {
      html += '<li><button type="button" class="check-item" data-check="' + i + '" aria-pressed="' + !!drill.checks[i] + '"><span class="check-box">✓</span><span>' + esc(c) + '</span></button></li>';
    });
    $('drill-checks').innerHTML = html;
  }

  function syncDrillMarks() {
    var btns = $('drill-foot').querySelectorAll('[data-mark]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', String(state.progress[drill.qid] === btns[i].getAttribute('data-mark')));
    }
    var segs = $('drill-sec').querySelectorAll('button');
    for (var j = 0; j < segs.length; j++) segs[j].setAttribute('aria-pressed', String(Number(segs[j].getAttribute('data-sec')) === drill.sec));
  }

  function openDrill(id) {
    var q = byId(id);
    if (!q || !q.qEn) return;
    resetDrill(false);
    drill.qid = id;
    drill.sec = state.settings.sec;
    drill.counted = false;
    $('drill-title').textContent = '⏱ 실전 ' + drill.sec + '초 연습';
    $('drill-meta').innerHTML = '<span class="qnum">' + q.id + '</span><span class="badge b-accent">' + esc(TOPIC_LABEL[q.topic] || '') + '</span><span class="badge">' + esc(q.slot) + '</span>' + markBadge(id);
    $('drill-q-en').textContent = q.qEn;
    $('drill-q-ko').textContent = q.qKo;
    drill.checks = [false, false, false, false, false];
    renderChecks();
    syncDrillMarks();
    setRecUI();
    $('drill').hidden = false;
    document.body.classList.add('modal-open');
    try { history.pushState({ drill: id }, '', location.href); } catch (e) {}
    var y = window.scrollY;
    void y;
    setTimeout(function () { try { $('drill-start').focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function closeDrill(fromPop) {
    if ($('drill').hidden) return;
    clearTick();
    if (drill.recState === 'recording' || drill.recState === 'paused' || drill.recState === 'requesting') stopRecorder(true);
    try { if (drill.rec && drill.rec.state !== 'inactive') drill.rec.stop(); } catch (e) {}
    drill.status = 'idle';
    hideAudio();
    try { window.speechSynthesis.cancel(); } catch (e) {}
    $('drill').hidden = true;
    document.body.classList.remove('modal-open');
    drill.qid = null;
    if (!fromPop && history.state && history.state.drill) { try { history.back(); } catch (e) {} }
  }

  /* ───────── export / import / reset ───────── */
  function exportBackup() {
    var payload = {
      app: 'opic-big4-interview-trainer', exportVersion: 1, appVersion: APP_VERSION,
      exportedAt: new Date().toISOString(),
      data: { progress: state.progress, kw: state.kw, settings: state.settings, stats: state.stats, updated: state.updated }
    };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var d = new Date();
      var name = 'interview-trainer-backup-' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '.json';
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
      toast('JSON 백업 파일을 내려받았어 (' + name + ')');
    } catch (e) { toast('백업 파일을 만들지 못했어'); }
  }

  function applyImported(obj) {
    var data = obj && (obj.data || obj);
    if (!data || typeof data !== 'object' || !data.progress || typeof data.progress !== 'object') return false;
    var next = sanitize({
      v: 1, progress: data.progress, kw: data.kw || {},
      settings: Object.assign({}, state.settings, data.settings || {}),
      stats: data.stats || state.stats, updated: data.updated || null
    });
    state = next;
    save();
    applyTheme(state.settings.theme);
    openIds = {}; revealed = {};
    filter.opic.topic = 'all'; filter.opic.q = ''; filter.iv.cat = 'all'; filter.iv.q = '';
    renderOpic(); renderIv(); renderStats();
    return true;
  }

  function handleImportFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(String(reader.result));
        var ok = applyImported(obj);
        if (!ok) { toast('복원 실패 — 이 앱의 백업 JSON 파일이 아니야.'); return; }
        var c = countOf(OPIC), ci = countOf(IV);
        toast('복원 완료 — 완벽 ' + (c.perfect + ci.perfect) + ' · 애매 ' + (c.meh + ci.meh) + ' · 다시 보기 ' + (c.again + ci.again));
      } catch (e) { toast('복원 실패 — JSON 파일을 읽을 수 없어.'); }
    };
    reader.onerror = function () { toast('복원 실패 — 파일을 읽지 못했어.'); };
    reader.readAsText(file);
  }

  var resetArmed = false, resetTimer = null;
  function armReset() {
    var btn = $('btn-reset');
    if (!resetArmed) {
      resetArmed = true;
      btn.classList.add('armed');
      btn.textContent = '한 번 더 누르면 초기화';
      resetTimer = setTimeout(function () { resetArmed = false; btn.classList.remove('armed'); btn.textContent = '전체 초기화'; }, 4000);
      return;
    }
    clearTimeout(resetTimer);
    resetArmed = false;
    btn.classList.remove('armed');
    btn.textContent = '전체 초기화';
    state = defaultState();
    state.settings.theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    save();
    applyTheme(state.settings.theme);
    openIds = {}; revealed = {};
    filter.opic.topic = 'all'; filter.opic.q = ''; filter.iv.cat = 'all'; filter.iv.q = '';
    renderOpic(); renderIv(); renderStats();
    toast('전체 초기화 완료 — 진도·키워드 체크가 지워졌어');
  }

  /* ───────── card interactions ───────── */
  function toggleCard(head) {
    var card = head.closest('.qcard');
    if (!card) return;
    var id = card.getAttribute('data-id');
    var body = card.querySelector('.qbody');
    var isOpen = !!openIds[id];
    if (isOpen) { delete openIds[id]; } else { openIds[id] = true; }
    head.setAttribute('aria-expanded', String(!isOpen));
    card.classList.toggle('open', !isOpen);
    body.hidden = isOpen;
    // Opening a blind-mode card always starts covered unless revealed already.
  }

  function bindList(containerId, kind) {
    var el = $(containerId);
    el.addEventListener('click', function (ev) {
      var t = ev.target;
      var tts = t.closest('[data-tts]');
      if (tts) {
        var q = byId(tts.getAttribute('data-id'));
        if (q) {
          var text = tts.getAttribute('data-tts') === 'model' ? q.model.en : (tts.getAttribute('data-tts') === 'qen' ? q.qEn : q.qEn);
          speak(text, tts);
        }
        return;
      }
      var rev = t.closest('[data-reveal]');
      if (rev) { revealed[rev.getAttribute('data-reveal')] = true; if (kind === 'opic') renderOpic(); else renderIv(); return; }
      var mk = t.closest('[data-mark]');
      if (mk) {
        var card = mk.closest('.qcard');
        if (card) setProgress(card.getAttribute('data-id'), mk.getAttribute('data-mark'));
        return;
      }
      var dr = t.closest('[data-drill]');
      if (dr) { openDrill(dr.getAttribute('data-drill')); return; }
      var kw = t.closest('[data-kw]');
      if (kw) {
        var qid = kw.getAttribute('data-kw'), idx = Number(kw.getAttribute('data-idx'));
        var arr = state.kw[qid] || [];
        var pos = arr.indexOf(idx);
        if (pos === -1) { arr.push(idx); kw.setAttribute('aria-pressed', 'true'); }
        else { arr.splice(pos, 1); kw.setAttribute('aria-pressed', 'false'); }
        state.kw[qid] = arr; save();
        return;
      }
      var head = t.closest('.qhead');
      if (head) { toggleCard(head); return; }
    });
    el.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var head = ev.target.closest ? ev.target.closest('.qhead') : null;
      if (head && ev.target === head) { ev.preventDefault(); toggleCard(head); }
    });
  }

  function bindChips(containerId, kind) {
    $(containerId).addEventListener('click', function (ev) {
      var chip = ev.target.closest('.chip');
      if (!chip) return;
      var key = chip.getAttribute('data-key');
      if (kind === 'opic') { filter.opic.topic = key; renderOpic(); }
      else { filter.iv.cat = key; renderIv(); }
    });
  }

  function bindSearch(inputId, clearId, kind) {
    var input = $(inputId);
    var t = null;
    input.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        if (kind === 'opic') { filter.opic.q = input.value; renderOpic(); var el = $(inputId); el.focus(); }
        else { filter.iv.q = input.value; renderIv(); var el2 = $(inputId); el2.focus(); }
      }, 140);
    });
    $(clearId).addEventListener('click', function () {
      input.value = '';
      if (kind === 'opic') { filter.opic.q = ''; renderOpic(); }
      else { filter.iv.q = ''; renderIv(); }
      input.focus();
    });
  }

  /* ───────── service worker ───────── */
  function registerSW() {
    var el = $('stats-sw');
    if (!('serviceWorker' in navigator)) {
      el.innerHTML = '<span class="ok-dot warn-dot"></span>이 브라우저는 서비스 워커를 지원하지 않아 — 온라인일 때만 열려.';
      return;
    }
    navigator.serviceWorker.register('./sw.js').then(function (reg) {
      el.innerHTML = '<span class="ok-dot"></span>서비스 워커 등록됨 — 오프라인 캐시 v' + APP_VERSION + ' 준비 완료.';
      if (reg.waiting) { try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {} }
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) toast('새 버전이 준비됐어 — 앱을 다시 열면 적용돼.');
        });
      });
    }).catch(function () {
      el.innerHTML = '<span class="ok-dot warn-dot"></span>서비스 워커를 등록하지 못했어 — 온라인일 때만 열려.';
    });
    window.addEventListener('online', function () { toast('다시 온라인 상태야'); });
    window.addEventListener('offline', function () { toast('오프라인 — 캐시된 앱으로 계속 연습할 수 있어'); });
  }

  /* ───────── init ───────── */
  function init() {
    // theme from state (head script already set attribute; keep both in sync)
    applyTheme(state.settings.theme);

    bindList('opic-list', 'opic');
    bindList('iv-list', 'iv');
    bindChips('opic-chips', 'opic');
    bindChips('iv-chips', 'iv');
    bindSearch('opic-search', 'opic-search-clear', 'opic');
    bindSearch('iv-search', 'iv-search-clear', 'iv');

    $('theme-toggle').addEventListener('click', toggleTheme);

    $('opic-blind').addEventListener('click', function () { state.settings.blind = !state.settings.blind; save(); revealed = {}; renderOpic(); });
    $('iv-blind').addEventListener('click', function () { state.settings.blind = !state.settings.blind; save(); revealed = {}; renderIv(); });

    $('opic-random').addEventListener('click', function () {
      var pool = filteredOpic();
      if (!pool.length) pool = OPIC;
      var q = pool[Math.floor(Math.random() * pool.length)];
      openDrill(q.id);
    });
    $('iv-random').addEventListener('click', function () {
      var pool = filteredIv();
      if (!pool.length) pool = IV;
      var q = pool[Math.floor(Math.random() * pool.length)];
      switchView('interview');
      if (filter.iv.cat !== 'all' && filter.iv.cat !== q.cat) { filter.iv.cat = 'all'; }
      if (filter.iv.q) { filter.iv.q = ''; }
      openIds[q.id] = true;
      if (state.settings.blind) revealed[q.id] = false;
      renderIv();
      var card = $('iv-list').querySelector('[data-id="' + q.id + '"]');
      if (card) {
        jumpTo(0);
        try { card.scrollIntoView({ block: 'start', behavior: 'instant' }); } catch (e) { card.scrollIntoView({ block: 'start' }); }
        var h = card.querySelector('.qhead'); if (h) try { h.focus({ preventScroll: true }); } catch (e) {}
      }
      toast('🎲 랜덤 면접 문항 ' + q.id + ' — ' + q.catLabel);
    });

    // tabs
    VIEWS.forEach(function (v) {
      $('tab-' + v).addEventListener('click', function () { switchView(v); });
    });

    // settings segs
    $('set-theme').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-theme-opt]'); if (!b) return;
      applyTheme(b.getAttribute('data-theme-opt')); save();
    });
    $('set-rate').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-rate]'); if (!b) return;
      state.settings.rate = Number(b.getAttribute('data-rate')); save(); renderStats();
      toast('원어민 TTS 속도 ' + state.settings.rate + '×');
    });
    $('set-sec').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-sec]'); if (!b) return;
      state.settings.sec = Number(b.getAttribute('data-sec')); save(); renderStats(); renderOpic();
      toast('기본 연습 시간 ' + state.settings.sec + '초');
    });

    // backup
    $('btn-export').addEventListener('click', exportBackup);
    $('btn-import').addEventListener('click', function () { $('import-file').click(); });
    $('import-file').addEventListener('change', function (ev) {
      var f = ev.target.files && ev.target.files[0];
      handleImportFile(f);
      ev.target.value = '';
    });
    $('btn-reset').addEventListener('click', armReset);

    // drill modal
    $('drill-close').addEventListener('click', function () { closeDrill(); });
    $('drill').addEventListener('click', function (ev) { if (ev.target === $('drill')) closeDrill(); });
    $('drill-start').addEventListener('click', function () {
      if (drill.status === 'paused') resumeDrill();
      else if (drill.status === 'running') {
        if (drill.elapsed >= drill.sec * 1000) finishDrill(); else pauseDrill();
      } else startDrill();
    });
    $('drill-reset').addEventListener('click', function () { resetDrill(false); });
    $('drill-sec').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-sec]'); if (!b) return;
      if (drill.status === 'running' || drill.status === 'paused') resetDrill(false);
      drill.sec = Number(b.getAttribute('data-sec'));
      renderRing(); updateCtrl(); syncDrillMarks();
      $('drill-msg').textContent = '연습 시간을 ' + drill.sec + '초로 바꿨어. 시작을 누르면 카운트다운이 시작돼.';
    });
    $('drill-tts').addEventListener('click', function () {
      var q = byId(drill.qid); if (q) speak(q.qEn, $('drill-tts'));
    });
    $('drill-checks').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-check]'); if (!b) return;
      var i = Number(b.getAttribute('data-check'));
      drill.checks[i] = !drill.checks[i];
      b.setAttribute('aria-pressed', String(drill.checks[i]));
    });
    $('drill-foot').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-mark]'); if (!b) return;
      if (drill.qid) setProgress(drill.qid, b.getAttribute('data-mark'));
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !$('drill').hidden) { ev.preventDefault(); closeDrill(); }
    });
    document.addEventListener('visibilitychange', function () {
      // If the page is hidden while running, refresh elapsed on return (timers throttle in background).
      if (!document.hidden && drill.status === 'running') { onTick(); }
    });
    window.addEventListener('popstate', function () {
      if (!$('drill').hidden) closeDrill(true);
      var name = (location.hash || '#opic').slice(1);
      if (VIEWS.indexOf(name) !== -1 && name !== currentView) switchView(name, false);
    });

    var initial = (location.hash || '').replace('#', '');
    renderOpic(); renderIv(); renderStats();
    switchView(VIEWS.indexOf(initial) !== -1 ? initial : 'opic', false);
    registerSW();

    // debug / test hooks (read-only helpers)
    window.__trainer = {
      version: APP_VERSION,
      get state() { return state; },
      counts: function () { return { opic: countOf(OPIC), iv: countOf(IV) }; },
      banks: { opic: OPIC.length, iv: IV.length },
      openDrill: openDrill, closeDrill: closeDrill,
      ttsVoice: pickVoice,
      drillState: function () { return { status: drill.status, elapsed: drill.elapsed, sec: drill.sec, recState: drill.recState, qid: drill.qid, checks: drill.checks.slice(), audio: !$('rec-audio').hidden }; }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
