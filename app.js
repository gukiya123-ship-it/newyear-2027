/* 2027 민꿍 커맨드 센터 — app logic */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const TZ = 'Asia/Seoul';
  const STORAGE_KEY = 'minkkung-2027-command-center-v1';
  const STUDY_TARGET = 150;
  const SLEEP_TARGET = 23 * 60 + 30;
  const EXAM_DATE = { y: 2027, m: 6, d: 26 };
  const APPLY_DATE = { y: 2027, m: 5, d: 6 };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ── KST date helpers ───────────────────────────────── */
  const dateFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const timeFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  function partsToObject(parts) {
    const out = {};
    for (const part of parts) out[part.type] = part.value;
    return out;
  }

  function kstDate(date = new Date()) {
    const p = partsToObject(dateFmt.formatToParts(date));
    return { y: Number(p.year), m: Number(p.month), d: Number(p.day) };
  }

  function kstMinutes(date = new Date()) {
    const p = partsToObject(timeFmt.formatToParts(date));
    let hour = Number(p.hour);
    if (hour === 24) hour = 0;
    return hour * 60 + Number(p.minute);
  }

  const pad2 = (n) => String(n).padStart(2, '0');
  const dateKey = (date = new Date()) => {
    const x = kstDate(date);
    return `${x.y}-${pad2(x.m)}-${pad2(x.d)}`;
  };
  const dateLabel = (date = new Date()) => {
    const x = kstDate(date);
    return `${x.y}.${pad2(x.m)}.${pad2(x.d)}`;
  };

  function ddayText(target, now = new Date()) {
    const today = kstDate(now);
    const diff = Math.round(
      (Date.UTC(target.y, target.m - 1, target.d) - Date.UTC(today.y, today.m - 1, today.d)) / 86400000
    );
    if (diff > 0) return `D-${diff}`;
    if (diff === 0) return 'D-DAY';
    return `D+${Math.abs(diff)}`;
  }

  /* ── Toast ──────────────────────────────────────────── */
  const toastEl = $('#toast');
  let toastTimer = 0;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
  }

  /* ── Confetti ───────────────────────────────────────── */
  class Confetti {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.raf = 0;
      this.last = 0;
      this.w = 0;
      this.h = 0;
      this.dpr = 1;
      this.colors = ['#FF9CC5', '#B79CFF', '#7FCDF8', '#72DDB7', '#FFD26F', '#FFB28A', '#FFFFFF'];
      this.resize = this.resize.bind(this);
      this.frame = this.frame.bind(this);
      window.addEventListener('resize', this.resize, { passive: true });
      this.resize();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.canvas.style.width = `${this.w}px`;
      this.canvas.style.height = `${this.h}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    add(list) {
      if (!list.length) return;
      if (!this.w || !this.h) this.resize();
      this.particles.push(...list);
      if (!this.raf) {
        this.last = performance.now();
        this.raf = requestAnimationFrame(this.frame);
      }
    }

    makeParticle(opts) {
      const {
        x = 0,
        y = 0,
        vx = 0,
        vy = 0,
        gravity = 850,
        drag = 0.986,
        size = 7,
        color,
        rotation = Math.random() * Math.PI * 2,
        spin = (Math.random() - 0.5) * 10,
        wobble = Math.random() * Math.PI * 2,
        wobbleSpeed = 5 + Math.random() * 5,
        shape,
        life = 1.8,
        age = 0,
      } = opts;
      const roll = Math.random();
      return {
        x,
        y,
        vx,
        vy,
        gravity,
        drag,
        size,
        color: color || this.colors[(Math.random() * this.colors.length) | 0],
        rotation,
        spin,
        wobble,
        wobbleSpeed,
        shape: shape || (roll < 0.54 ? 'rect' : roll < 0.82 ? 'circle' : 'ribbon'),
        life,
        age,
      };
    }

    burst(opts = {}) {
      const {
        x = this.w / 2,
        y = this.h / 2,
        count = 50,
        angle = -Math.PI / 2,
        spread = Math.PI * 2,
        speedMin = 300,
        speedMax = 800,
        gravity = 900,
        lifeMin = 1.3,
        lifeMax = 2.3,
        sizeMin = 4,
        sizeMax = 10,
        drift = 0,
      } = opts;
      if (reducedMotion.matches) count = Math.min(count, 14);
      const list = [];
      for (let i = 0; i < count; i += 1) {
        const a = angle + (Math.random() - 0.5) * spread;
        const speed = speedMin + Math.random() * (speedMax - speedMin);
        list.push(
          this.makeParticle({
            x: x + (Math.random() - 0.5) * 10,
            y: y + (Math.random() - 0.5) * 10,
            vx: Math.cos(a) * speed + drift,
            vy: Math.sin(a) * speed,
            gravity,
            drag: 0.986,
            size: sizeMin + Math.random() * (sizeMax - sizeMin),
            life: lifeMin + Math.random() * (lifeMax - lifeMin),
          })
        );
      }
      this.add(list);
    }

    pulse(x, y, count = 16) {
      this.burst({
        x,
        y,
        count,
        angle: -Math.PI / 2,
        spread: Math.PI * 1.7,
        speedMin: 90,
        speedMax: 330,
        gravity: 420,
        lifeMin: 0.55,
        lifeMax: 1.0,
        sizeMin: 3,
        sizeMax: 6.5,
      });
    }

    shower(count = 40, lively = false) {
      if (reducedMotion.matches) return;
      if (!this.w || !this.h) this.resize();
      const list = [];
      for (let i = 0; i < count; i += 1) {
        list.push(
          this.makeParticle({
            x: Math.random() * this.w,
            y: -18 - Math.random() * this.h * (lively ? 0.24 : 0.12),
            vx: (Math.random() - 0.5) * (lively ? 120 : 64),
            vy: (lively ? 130 : 68) + Math.random() * (lively ? 160 : 105),
            gravity: lively ? 210 : 90,
            drag: 0.992,
            size: (lively ? 4.5 : 3.5) + Math.random() * 4.5,
            spin: (Math.random() - 0.5) * 8,
            wobbleSpeed: 4 + Math.random() * 5,
            life: (lively ? 2.2 : 2.8) + Math.random() * (lively ? 1.0 : 1.2),
          })
        );
      }
      this.add(list);
    }

    fireworks() {
      if (reducedMotion.matches) {
        this.burst({
          x: this.w / 2,
          y: this.h * 0.34,
          count: 14,
          angle: -Math.PI / 2,
          spread: Math.PI * 1.8,
          speedMin: 90,
          speedMax: 280,
          gravity: 360,
          lifeMin: 0.7,
          lifeMax: 1.1,
          sizeMin: 3,
          sizeMax: 6,
        });
        return;
      }
      this.burst({
        x: this.w * 0.03,
        y: this.h * 0.9,
        count: 54,
        angle: -Math.PI / 2 + 0.52,
        spread: 0.52,
        speedMin: 760,
        speedMax: 1300,
        gravity: 820,
        lifeMin: 1.6,
        lifeMax: 2.6,
        sizeMin: 5,
        sizeMax: 11,
      });
      this.burst({
        x: this.w * 0.97,
        y: this.h * 0.9,
        count: 54,
        angle: -Math.PI / 2 - 0.52,
        spread: 0.52,
        speedMin: 760,
        speedMax: 1300,
        gravity: 820,
        lifeMin: 1.6,
        lifeMax: 2.6,
        sizeMin: 5,
        sizeMax: 11,
      });
      this.burst({
        x: this.w / 2,
        y: this.h * 0.32,
        count: 38,
        angle: -Math.PI / 2,
        spread: Math.PI * 2,
        speedMin: 180,
        speedMax: 620,
        gravity: 520,
        lifeMin: 1.1,
        lifeMax: 2.0,
        sizeMin: 4,
        sizeMax: 9,
      });
      this.shower(40, true);
    }

    frame(now) {
      const ctx = this.ctx;
      const dt = Math.min(0.033, Math.max(0.001, (now - this.last) / 1000));
      this.last = now;
      ctx.clearRect(0, 0, this.w, this.h);

      const remaining = [];
      for (const p of this.particles) {
        p.age += dt;
        if (p.age >= p.life) continue;

        p.vy += p.gravity * dt;
        const drag = Math.pow(p.drag, dt * 60);
        p.vx *= drag;
        p.vy *= drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.spin * dt;
        p.wobble += p.wobbleSpeed * dt;

        if (p.y > this.h + 60 || p.x < -80 || p.x > this.w + 80) continue;

        const ratio = p.age / p.life;
        const alpha = ratio < 0.7 ? 1 : Math.max(0, 1 - (ratio - 0.7) / 0.3);
        const flutter = Math.max(0.28, Math.cos(p.wobble) * 0.55 + 0.45);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.46, p.size * 0.46 * flutter, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size * 0.18, -p.size * 1.15, p.size * 0.36, p.size * 2.3);
        } else {
          ctx.scale(1, flutter);
          ctx.fillRect(-p.size * 0.62, -p.size * 0.42, p.size * 1.24, p.size * 0.84);
        }
        ctx.restore();
        remaining.push(p);
      }

      this.particles = remaining;
      if (remaining.length) {
        this.raf = requestAnimationFrame(this.frame);
      } else {
        this.raf = 0;
        ctx.clearRect(0, 0, this.w, this.h);
      }
    }
  }

  const confetti = new Confetti($('#confettiCanvas'));

  /* ── State (localStorage, daily in KST) ─────────────── */
  function defaultState() {
    return { date: dateKey(), studyMin: 0, sleepDone: false, goals: [false, false, false] };
  }

  function loadState() {
    const fresh = defaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fresh;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.date !== fresh.date) return fresh;
      const minutes = Number(parsed.studyMin);
      return {
        date: fresh.date,
        studyMin: Number.isFinite(minutes) ? Math.max(0, Math.min(STUDY_TARGET, Math.round(minutes))) : 0,
        sleepDone: parsed.sleepDone === true,
        goals: [0, 1, 2].map((i) => Boolean(parsed.goals && parsed.goals[i])),
      };
    } catch (error) {
      return fresh;
    }
  }

  function persistState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* private mode or storage full — the app still works for this session */
    }
  }

  let state = loadState();

  /* ── D-Day ──────────────────────────────────────────── */
  const ddayExamEl = $('#ddayExam');
  const ddayApplyEl = $('#ddayApply');
  const todayLabelEl = $('#todayLabel');
  let lastLabelDate = '';

  function renderDday(now = new Date()) {
    const exam = ddayText(EXAM_DATE, now);
    const apply = ddayText(APPLY_DATE, now);
    if (ddayExamEl.textContent !== exam) ddayExamEl.textContent = exam;
    if (ddayApplyEl.textContent !== apply) ddayApplyEl.textContent = apply;

    const key = dateKey(now);
    if (key !== lastLabelDate) {
      lastLabelDate = key;
      if (todayLabelEl) todayLabelEl.textContent = dateLabel(now);
    }
  }

  /* ── Study routine ──────────────────────────────────── */
  const studyFill = $('#studyFill');
  const studyTrack = $('#studyTrack');
  const studyMeta = $('#studyMeta');
  const studyActions = $('#studyActions');
  const studyDoneActions = $('#studyDoneActions');
  const routineBadge = $('#routineBadge');

  function renderStudy() {
    const done = state.studyMin >= STUDY_TARGET;
    const pct = Math.min(100, (state.studyMin / STUDY_TARGET) * 100);
    studyFill.style.width = `${pct}%`;
    studyFill.dataset.visible = pct > 0 ? 'true' : 'false';
    studyFill.classList.toggle('is-complete', done);
    studyTrack.setAttribute('aria-valuenow', String(Math.min(state.studyMin, STUDY_TARGET)));
    studyTrack.setAttribute('aria-valuetext', `${state.studyMin}분 / ${STUDY_TARGET}분`);
    studyMeta.textContent = done ? `${STUDY_TARGET}분 · 목표 달성!` : `${state.studyMin} / ${STUDY_TARGET}분`;
    studyActions.hidden = done;
    studyDoneActions.hidden = !done;
  }

  function addStudy(minutes) {
    if (state.studyMin >= STUDY_TARGET) return;
    const before = state.studyMin;
    state.studyMin = Math.min(STUDY_TARGET, state.studyMin + minutes);
    persistState();
    renderAll();
    if (before < STUDY_TARGET && state.studyMin >= STUDY_TARGET) {
      confetti.pulse(window.innerWidth / 2, window.innerHeight * 0.36, 36);
      showToast('원가·관리 150분 달성! 오늘 몫 끝냈어 ✨');
    }
  }

  $('#studyAdd15').addEventListener('click', () => addStudy(15));
  $('#studyAdd30').addEventListener('click', () => addStudy(30));
  $('#studyReset').addEventListener('click', () => {
    state.studyMin = 0;
    persistState();
    renderAll();
  });

  /* ── Sleep routine ──────────────────────────────────── */
  const sleepFill = $('#sleepFill');
  const sleepTrack = $('#sleepTrack');
  const sleepMeta = $('#sleepMeta');
  const sleepToggle = $('#sleepToggle');

  function renderSleep(now = new Date()) {
    const minutesNow = kstMinutes(now);
    let pct;
    let meta;
    let late = false;

    if (state.sleepDone) {
      pct = 100;
      meta = '취침 완료 · 푹 자!';
    } else if (minutesNow >= SLEEP_TARGET) {
      const over = minutesNow - SLEEP_TARGET;
      pct = 100;
      late = true;
      meta =
        over >= 60
          ? `취침 시간 ${Math.floor(over / 60)}시간 ${over % 60}분 지남 · 얼른 자자`
          : `취침 시간 ${over}분 지남 · 얼른 자자`;
    } else {
      const remain = SLEEP_TARGET - minutesNow;
      const hours = Math.floor(remain / 60);
      const minutes = remain % 60;
      pct = Math.max(0, Math.min(100, (minutesNow / SLEEP_TARGET) * 100));
      meta = hours > 0 ? `${hours}시간 ${minutes}분 남음` : `${minutes}분 남음`;
    }

    sleepFill.style.width = `${pct}%`;
    sleepFill.dataset.visible = pct > 0 ? 'true' : 'false';
    sleepFill.classList.toggle('is-complete', state.sleepDone);
    sleepFill.classList.toggle('is-late', late && !state.sleepDone);
    sleepTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
    sleepTrack.setAttribute('aria-valuetext', meta);
    sleepMeta.textContent = meta;
    sleepToggle.classList.toggle('is-on', state.sleepDone);
    sleepToggle.setAttribute('aria-pressed', String(state.sleepDone));
    sleepToggle.textContent = state.sleepDone ? '완료' : '체크';
  }

  sleepToggle.addEventListener('click', () => {
    state.sleepDone = !state.sleepDone;
    persistState();
    renderAll();
    if (state.sleepDone) {
      const rect = sleepToggle.getBoundingClientRect();
      confetti.pulse(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
      showToast('23:30 취침 체크! 오늘 마무리까지 깔끔해.');
    }
  });

  /* ── Routine summary ────────────────────────────────── */
  function renderRoutine() {
    const done = (state.studyMin >= STUDY_TARGET ? 1 : 0) + (state.sleepDone ? 1 : 0);
    routineBadge.textContent = done === 2 ? '오늘 루틴 완료!' : `${done} / 2 완료`;
    routineBadge.classList.toggle('is-all', done === 2);
  }

  /* ── Goals checklist ────────────────────────────────── */
  const goalInputs = $$('.goal input');
  const goalsCount = $('#goalsCount');
  const goalsFill = $('#goalsFill');
  const goalsCard = $('#goalsCard');

  function renderGoals() {
    const doneCount = state.goals.filter(Boolean).length;
    goalInputs.forEach((input, index) => {
      input.checked = state.goals[index];
      const label = input.closest('.goal');
      if (label) label.classList.toggle('is-done', state.goals[index]);
    });
    goalsCount.textContent = `${doneCount} / 3`;
    goalsFill.style.width = `${(doneCount / 3) * 100}%`;
    goalsCard.classList.toggle('is-all', doneCount === 3);
  }

  goalInputs.forEach((input, index) => {
    input.addEventListener('change', () => {
      const wasAll = state.goals.every(Boolean);
      state.goals[index] = input.checked;
      const isAll = state.goals.every(Boolean);
      persistState();
      renderGoals();

      if (!input.checked) return;
      const label = input.closest('.goal');
      if (label && !reducedMotion.matches) {
        const rect = label.getBoundingClientRect();
        confetti.pulse(rect.left + 28, rect.top + rect.height / 2, isAll && !wasAll ? 46 : 16);
      }
      if (isAll && !wasAll) {
        confetti.fireworks();
        showToast('오늘의 약속 3개 완료! 첫날부터 제대로야 🎉');
      }
    });
  });

  /* ── Flashcards ─────────────────────────────────────── */
  $$('.flashcard').forEach((card, index) => {
    const front = $('.flash-front', card);
    const back = $('.flash-back', card);
    const topic = card.dataset.topic || `카드 ${index + 1}`;

    const sync = () => {
      const flipped = card.classList.contains('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
      if (front) front.setAttribute('aria-hidden', String(flipped));
      if (back) back.setAttribute('aria-hidden', String(!flipped));
      card.setAttribute(
        'aria-label',
        `${index + 1}번 카드 ${topic} — ${flipped ? '질문 다시 보기' : '원리 보기'}`
      );
    };

    sync();
    card.addEventListener('click', () => {
      card.classList.toggle('is-flipped');
      sync();
    });
  });

  /* ── Confetti button & gentle auto-start ────────────── */
  const confettiBtn = $('#confettiBtn');
  confettiBtn.addEventListener('click', () => {
    confetti.fireworks();
    if (typeof confettiBtn.animate === 'function' && !reducedMotion.matches) {
      confettiBtn.animate(
        [{ transform: 'scale(0.95)' }, { transform: 'scale(1.02)' }, { transform: 'scale(1)' }],
        { duration: 260, easing: 'ease-out' }
      );
    }
    showToast('짠! 2027년 첫 폭죽이야 🎉');
  });

  window.setTimeout(() => {
    if (!reducedMotion.matches && !document.hidden) confetti.shower(38, false);
  }, 1000);

  /* ── PWA install prompt ─────────────────────────────── */
  const installBtn = $('#installBtn');
  let deferredPrompt = null;
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  if (isStandalone) installBtn.hidden = true;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (!isStandalone) installBtn.hidden = false;
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch (error) {
      /* dismissed */
    }
    deferredPrompt = null;
    installBtn.hidden = true;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installBtn.hidden = true;
    showToast('홈 화면에 추가됐어! 이제 앱처럼 열려.');
  });

  /* ── Render & day rollover ──────────────────────────── */
  function renderAll(now = new Date()) {
    renderDday(now);
    renderStudy();
    renderSleep(now);
    renderRoutine();
    renderGoals();
  }

  function tick() {
    const now = new Date();
    const key = dateKey(now);
    if (key !== state.date) {
      state = defaultState();
      state.date = key;
      persistState();
    }
    renderAll(now);
  }

  renderAll();
  window.setInterval(tick, 15000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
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
