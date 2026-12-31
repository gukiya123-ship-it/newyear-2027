/* 중급회계 마스터 — 검산 계산기 2종 (calc.js): ① 복합금융상품(CB)·상각표 ② 감가상각·재평가/손상 비교기 */
(function () {
  'use strict';

  var STORE = 'ifrsCalc.v1';
  var S = {
    tab: 'cb',
    cb: { face: '1,000,000', coupon: '4', market: '8', years: '3', freq: '1', issue: '1,000,000', tc: '0', convPrice: '10,000', par: '5,000', convAt: 'none' },
    dep: { cost: '1,000,000', residual: '0', life: '5', basis: 'straight', impYear: '0', recoverable: '', revYear: '0', recoverable2: '', revalYear: '0', revalFV: '' }
  };

  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        if (o.tab === 'cb' || o.tab === 'dep') S.tab = o.tab;
        if (o.cb) Object.keys(S.cb).forEach(function (k) { if (o.cb[k] != null) S.cb[k] = String(o.cb[k]); });
        if (o.dep) Object.keys(S.dep).forEach(function (k) { if (o.dep[k] != null) S.dep[k] = String(o.dep[k]); });
      }
    } catch (e) { /* ignore */ }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* ignore */ }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function num(v) {
    if (v == null) return NaN;
    var s = String(v).replace(/,/g, '').trim();
    if (s === '') return NaN;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }
  function num0(v) { var n = num(v); return isNaN(n) ? 0 : n; }
  function fmt(n) {
    if (n == null || isNaN(n)) return '–';
    var r = Math.round(n);
    var neg = r < 0; r = Math.abs(r);
    return (neg ? '−' : '') + r.toLocaleString('ko-KR');
  }
  function round(n) { return Math.round(n); }
  function won(n) { return fmt(n) + '원'; }

  /* ═════════ ① CB / 복합금융상품 / 상각표 ═════════ */
  function computeCB(cb) {
    var face = num(cb.face), cr = num(cb.coupon), mr = num(cb.market), years = Math.round(num(cb.years));
    var freq = String(cb.freq) === '2' ? 2 : 1;
    var issue = num(cb.issue), tc = num0(cb.tc);
    var errors = [];
    if (!(face > 0)) errors.push('액면금액은 0보다 커야 해.');
    if (isNaN(cr) || cr < 0) errors.push('표시이자율을 확인해.');
    if (!(mr > 0)) errors.push('시장유효이자율은 0보다 커야 해.');
    if (!(years >= 1) || years > 30) errors.push('만기는 1~30년으로 넣어.');
    if (!(issue > 0)) errors.push('발행가액은 0보다 커야 해.');
    if (tc < 0) errors.push('발행거래원가는 0 이상이어야 해.');
    if (errors.length) return { errors: errors };

    var N = years * freq, r = (mr / 100) / freq, cpRaw = face * (cr / 100) / freq, cash = round(cpRaw);
    var pv = 0, k;
    for (k = 1; k <= N; k++) pv += cpRaw / Math.pow(1 + r, k);
    pv += face / Math.pow(1 + r, N);
    var pvR = round(pv);
    var liabCost = tc > 0 ? round(tc * pvR / issue) : 0;
    var carrying0 = pvR - liabCost;
    var equity = issue - tc - carrying0;
    var warnings = [];
    if (equity < 0) warnings.push('발행가액(순수취액)이 부채요소보다 작아 자본요소가 음수야. 발행가액·유효이자율을 확인해.');

    var rows = [], opening = carrying0, sumInt = 0, sumCash = 0;
    for (k = 1; k <= N; k++) {
      var ie, amort, closing, cashK = cash;
      if (k === N) {
        closing = face; amort = closing - opening; ie = cashK + amort;
      } else {
        ie = round(opening * r); amort = ie - cashK; closing = opening + amort;
      }
      sumInt += ie; sumCash += cashK;
      rows.push({ k: k, opening: opening, ie: ie, cash: cashK, amort: amort, closing: closing });
      opening = closing;
    }
    return {
      errors: [], warnings: warnings,
      face: face, cr: cr, mr: mr, years: years, freq: freq, issue: issue, tc: tc, cash: cash, N: N, r: r,
      pv: pvR, liabCost: liabCost, carrying0: carrying0, equity: equity,
      rows: rows, sumInt: sumInt, sumCash: sumCash, convPrice: num0(cb.convPrice), par: num0(cb.par), convAt: String(cb.convAt || 'none')
    };
  }

  function cbPeriodLabel(k, freq) {
    if (freq === 1) return k + '년차';
    return Math.ceil(k / 2) + '년차 ' + (k % 2 === 1 ? '상반기' : '하반기');
  }

  function cbResultHTML(R, cb) {
    if (R.errors && R.errors.length) {
      return '<div class="calc-warn">' + R.errors.map(function (e) { return '<div>• ' + esc(e) + '</div>'; }).join('') + '</div>';
    }
    var discountAmt = R.face - R.carrying0;
    var kpi =
      '<div class="calc-kpis">' +
        '<div class="calc-kpi"><span>부채요소 (현재가치)</span><b>' + won(R.pv) + '</b></div>' +
        '<div class="calc-kpi teal"><span>자본요소 (전환권대가)</span><b>' + won(R.equity) + '</b></div>' +
        '<div class="calc-kpi"><span>총 이자비용</span><b>' + won(R.sumInt) + '</b></div>' +
        '<div class="calc-kpi"><span>총 표시이자(현금)</span><b>' + won(R.sumCash) + '</b></div>' +
      '</div>' +
      (R.warnings.length ? '<div class="calc-warn">' + R.warnings.map(function (e) { return '<div>• ' + esc(e) + '</div>'; }).join('') + '</div>' : '') +
      '<div class="calc-note">' +
        '<div>· 현재가치 계산: 표시이자 ' + won(R.cash) + ' × ' + R.N + '기간 + 원금 ' + won(R.face) + '을 기간 유효이자율 ' + (Math.round(R.r * 1000000) / 10000) + '%로 할인 → <b>' + won(R.pv) + '</b></div>' +
        (R.tc > 0 ? '<div>· 발행거래원가 ' + won(R.tc) + '는 부채·자본요소에 비례배분 → 부채 배분액 ' + won(R.liabCost) + ', 부채요소 초기장부금액 ' + won(R.carrying0) + '</div>' : '') +
        '<div>· 자본요소 = 발행가액 ' + won(R.issue) + (R.tc > 0 ? ' − 거래원가 ' + won(R.tc) : '') + ' − 부채요소 초기장부금액 ' + won(R.carrying0) + ' = <b>' + won(R.equity) + '</b></div>' +
        '<div>· 검산: 총 이자비용 ' + won(R.sumInt) + ' = 총 표시이자 ' + won(R.sumCash) + ' + (액면 ' + won(R.face) + ' − 초기장부금액 ' + won(R.carrying0) + ') ' + won(discountAmt) + ' → ' + won(R.sumCash + discountAmt) + (R.sumCash + discountAmt === R.sumInt ? ' ✓' : ' (반올림 차이)') + '</div>' +
      '</div>';

    // 발행 분개
    var lines = [];
    lines.push('(차) 현금 ' + fmt(R.issue - R.tc) + (R.tc > 0 ? '   ← 발행가액 ' + fmt(R.issue) + ' − 거래원가 ' + fmt(R.tc) : ''));
    if (R.face > R.carrying0) lines.push('(차) 사채할인발행차금 ' + fmt(R.face - R.carrying0));
    if (R.face < R.carrying0) lines.push('(대) 사채발행차금 ' + fmt(R.carrying0 - R.face));
    lines.push('(대) 사채(액면) ' + fmt(R.face));
    if (R.equity !== 0) lines.push('(대) 전환권대가(자본) ' + fmt(R.equity));
    var issueJournal = lines.join('\n');

    // 1기 이자 분개
    var r1 = R.rows[0];
    var firstJ = '(차) 이자비용 ' + fmt(r1.ie) + '\n(대) 현금(표시이자) ' + fmt(r1.cash) + '\n(대) 사채(할인차금 상각) ' + fmt(r1.amort);

    var table =
      '<div class="calc-table-wrap"><table class="calc-table">' +
        '<thead><tr><th>기간</th><th>기초장부금액</th><th>이자비용</th><th>표시이자(현금)</th><th>상각</th><th>기말장부금액</th></tr></thead><tbody>' +
        R.rows.map(function (x) {
          return '<tr><td>' + esc(cbPeriodLabel(x.k, R.freq)) + '</td><td>' + fmt(x.opening) + '</td><td>' + fmt(x.ie) + '</td><td>' + fmt(x.cash) + '</td><td>' + fmt(x.amort) + '</td><td><b>' + fmt(x.closing) + '</b></td></tr>';
        }).join('') +
        '<tr class="calc-total"><td>합계</td><td>–</td><td><b>' + fmt(R.sumInt) + '</b></td><td>' + fmt(R.sumCash) + '</td><td>' + fmt(R.sumInt - R.sumCash) + '</td><td>' + fmt(R.face) + '</td></tr>' +
      '</tbody></table></div>';

    // 전환 시뮬레이션
    var convHtml = '';
    if (R.convPrice > 0) {
      var shares = Math.floor(R.face / R.convPrice);
      var at = R.convAt;
      var rowSel = at !== 'none' ? R.rows[Math.min(R.rows.length, Math.max(1, parseInt(at, 10))) - 1] : null;
      convHtml = '<div class="calc-sec"><h3>전환 시뮬레이션</h3>';
      if (shares < 1) {
        convHtml += '<p class="small muted">전환가액이 액면금액보다 커서 전환주식수가 1주 미만이야.</p>';
      } else {
        convHtml += '<p class="small muted">전환주식수 = 액면금액 ÷ 전환가액 = ' + fmt(R.face) + ' ÷ ' + fmt(R.convPrice) + ' = <b>' + fmt(shares) + '주</b> (주당 액면 ' + fmt(R.par) + ' → 자본금 ' + fmt(shares * R.par) + ')</p>';
        if (rowSel) {
          var capital = shares * R.par;
          var prem = rowSel.closing + R.equity - capital;
          convHtml += '<div class="calc-journal"><div class="cj-label">' + esc(cbPeriodLabel(rowSel.k, R.freq)) + ' 말 전환 가정 분개</div><pre>(차) 전환사채 ' + fmt(rowSel.closing) + '\n(차) 전환권대가(자본) ' + fmt(R.equity) + '\n(대) 자본금 ' + fmt(capital) + '  (' + fmt(shares) + '주 × 액면 ' + fmt(R.par) + ')\n(대) 주식발행초과금 ' + fmt(prem) + '  (차액 · 당기손익 없음)</pre></div>' +
            (prem < 0 ? '<div class="calc-warn">차액이 음수야 — 전환가액·액면가 입력을 확인해.</div>' : '');
        } else {
          convHtml += '<p class="tiny muted">‘전환 시점’을 고르면 그 기말 장부금액 기준 전환 분개까지 보여 줄게.</p>';
        }
      }
      convHtml += '</div>';
    }

    return kpi +
      '<div class="calc-grid2">' +
        '<div class="calc-journal"><div class="cj-label">발행 분개</div><pre>' + esc(issueJournal) + '</pre></div>' +
        '<div class="calc-journal"><div class="cj-label">1기 이자비용 분개 (' + esc(cbPeriodLabel(1, R.freq)) + ')</div><pre>' + esc(firstJ) + '</pre></div>' +
      '</div>' +
      '<div class="calc-sec"><h3>상각표 — 유효이자율법</h3>' + table + '</div>' +
      convHtml;
  }

  /* ═════════ ② 감가상각 · 재평가 / 손상 비교기 ═════════ */
  function schedule(cost, residual, n, method) {
    var rows = [], book = cost, sum = n * (n + 1) / 2, t;
    for (t = 1; t <= n; t++) {
      var dep;
      if (t === n) {
        dep = book - residual;
      } else if (method === 'straight') {
        dep = (cost - residual) / n;
      } else if (method === 'ddb') {
        dep = Math.min(book * (2 / n), book - residual);
      } else {
        dep = (cost - residual) * (n - t + 1) / sum;
      }
      dep = Math.max(0, dep);
      var depR = round(dep);
      if (t === n) depR = book - residual;
      if (book - depR < residual - 1e-6) depR = book - residual;
      book = book - depR;
      rows.push({ year: t, dep: depR, book: book });
    }
    return rows;
  }
  function methodName(m) { return m === 'ddb' ? '이중체감법' : m === 'soy' ? '연수합계법' : '정액법'; }

  function computeDep(dep) {
    var cost = num(dep.cost), residual = num(dep.residual), life = Math.round(num(dep.life));
    var basis = (dep.basis === 'ddb' || dep.basis === 'soy') ? dep.basis : 'straight';
    var errors = [];
    if (!(cost > 0)) errors.push('취득원가는 0보다 커야 해.');
    if (isNaN(residual) || residual < 0) errors.push('잔존가치는 0 이상이어야 해.');
    if (residual >= cost) errors.push('잔존가치는 취득원가보다 작아야 해.');
    if (!(life >= 1) || life > 40) errors.push('내용연수는 1~40년으로 넣어.');
    if (errors.length) return { errors: errors };

    var sched = {
      straight: schedule(cost, residual, life, 'straight'),
      ddb: schedule(cost, residual, life, 'ddb'),
      soy: schedule(cost, residual, life, 'soy')
    };
    var base = sched[basis];

    // 손상
    var impYear = Math.round(num0(dep.impYear));
    var recov = num(dep.recoverable);
    var imp = { on: false, year: impYear, loss: 0, before: 0, after: 0, depAfter: 0, books: null };
    var impBooks = base.map(function (r) { return r.book; });
    if (impYear >= 1 && impYear < life && !isNaN(recov)) {
      imp.on = true;
      imp.before = base[impYear - 1].book;
      if (recov < imp.before) {
        imp.loss = imp.before - recov;
        imp.after = recov;
        var newBook = recov, rem = life - impYear, depAfter = (recov - residual) / rem;
        imp.depAfter = round(depAfter);
        for (var t = impYear + 1; t <= life; t++) {
          var d = (t === life) ? newBook - residual : round(depAfter);
          if (t === life) d = newBook - residual;
          if (newBook - d < residual) d = newBook - residual;
          newBook -= d;
          impBooks[t - 1] = newBook;
        }
      } else {
        imp.after = imp.before; imp.loss = 0; imp.depAfter = base[impYear] ? base[impYear].dep : 0;
      }
    }
    // 환입
    var revYear = Math.round(num0(dep.revYear));
    var recov2 = num(dep.recoverable2);
    var rev = { on: false, year: revYear, amount: 0, before: 0, after: 0, ceiling: 0, depAfter: 0, books: null, recov: 0 };
    if (imp.on && imp.loss > 0 && revYear > impYear && revYear <= life && !isNaN(recov2)) {
      rev.on = true;
      var carry = impBooks[revYear - 1];
      var ceiling = base[revYear - 1].book;
      rev.before = carry; rev.ceiling = ceiling; rev.recov = recov2;
      var raw = recov2 - carry;
      var amt = Math.max(0, Math.min(raw, ceiling - carry));
      rev.amount = amt; rev.after = carry + amt;
      var nb = rev.after, rem2 = life - revYear, d2 = rem2 > 0 ? (rev.after - residual) / rem2 : 0;
      rev.depAfter = round(d2);
      rev.books = impBooks.slice();
      rev.books[revYear - 1] = rev.after;
      for (var t2 = revYear + 1; t2 <= life; t2++) {
        var dd = (t2 === life) ? nb - residual : round(d2);
        if (nb - dd < residual) dd = nb - residual;
        nb -= dd;
        rev.books[t2 - 1] = nb;
      }
    }
    var finalImpBooks = rev.on ? rev.books : impBooks;

    // 재평가
    var revalYear = Math.round(num0(dep.revalYear));
    var fv = num(dep.revalFV);
    var rv = { on: false, year: revalYear, before: 0, fv: 0, diff: 0, surplus: 0, pl: 0, depAfter: 0, accum: 0, books: null };
    var revalBooks = base.map(function (r) { return r.book; });
    if (revalYear >= 1 && revalYear <= life && !isNaN(fv) && fv > 0) {
      rv.on = true;
      rv.before = base[revalYear - 1].book; rv.fv = fv; rv.diff = fv - rv.before;
      if (rv.diff >= 0) { rv.surplus = rv.diff; rv.pl = 0; } else { rv.surplus = 0; rv.pl = -rv.diff; }
      rv.accum = cost - rv.before;
      var nb2 = fv, rem3 = life - revalYear;
      if (rem3 > 0) {
        var d3 = (fv - residual) / rem3; rv.depAfter = round(d3);
        for (var t3 = revalYear + 1; t3 <= life; t3++) {
          var dr = (t3 === life) ? nb2 - residual : round(d3);
          if (nb2 - dr < residual) dr = nb2 - residual;
          nb2 -= dr;
          revalBooks[t3 - 1] = nb2;
        }
      }
    }
    return {
      errors: [], cost: cost, residual: residual, life: life, basis: basis,
      sched: sched, base: base, imp: imp, rev: rev, finalImpBooks: finalImpBooks,
      rv: rv, revalBooks: revalBooks,
      impYearInput: impYear, revYearInput: revYear, revalYearInput: revalYear
    };
  }

  function depResultHTML(R, dep) {
    if (R.errors && R.errors.length) {
      return '<div class="calc-warn">' + R.errors.map(function (e) { return '<div>• ' + esc(e) + '</div>'; }).join('') + '</div>';
    }
    var s = R.sched;
    function first(m) { return s[m][0].dep; }
    var kpis =
      '<div class="calc-kpis">' +
        '<div class="calc-kpi"><span>정액 1년차 상각비</span><b>' + won(first('straight')) + '</b></div>' +
        '<div class="calc-kpi"><span>이중체감 1년차 상각비</span><b>' + won(first('ddb')) + '</b></div>' +
        '<div class="calc-kpi"><span>연수합계 1년차 상각비</span><b>' + won(first('soy')) + '</b></div>' +
        '<div class="calc-kpi"><span>상각대상액 (취득−잔존)</span><b>' + won(R.cost - R.residual) + '</b></div>' +
      '</div>';

    var scRows = '';
    for (var y = 1; y <= R.life; y++) {
      scRows += '<tr><td>' + y + '년</td>' +
        '<td>' + fmt(s.straight[y - 1].dep) + '</td><td>' + fmt(s.straight[y - 1].book) + '</td>' +
        '<td>' + fmt(s.ddb[y - 1].dep) + '</td><td>' + fmt(s.ddb[y - 1].book) + '</td>' +
        '<td>' + fmt(s.soy[y - 1].dep) + '</td><td>' + fmt(s.soy[y - 1].book) + '</td></tr>';
    }
    var schedTable =
      '<div class="calc-table-wrap"><table class="calc-table"><thead><tr><th rowspan="2">연도</th><th colspan="2">정액법</th><th colspan="2">이중체감법</th><th colspan="2">연수합계법</th></tr>' +
      '<tr><th>상각비</th><th>기말장부</th><th>상각비</th><th>기말장부</th><th>상각비</th><th>기말장부</th></tr></thead><tbody>' + scRows + '</tbody></table></div>';

    // 비교표 (선택 기준 손상 후 vs 재평가 후)
    var cmpRows = '';
    for (var y2 = 1; y2 <= R.life; y2++) {
      var impB = R.imp.on ? R.finalImpBooks[y2 - 1] : null;
      var rvB = R.rv.on ? R.revalBooks[y2 - 1] : null;
      cmpRows += '<tr><td>' + y2 + '년</td><td>' + fmt(s.straight[y2 - 1].book) + '</td><td>' + fmt(s.ddb[y2 - 1].book) + '</td><td>' + fmt(s.soy[y2 - 1].book) + '</td>' +
        '<td>' + (impB != null ? fmt(impB) : '–') + '</td><td>' + (rvB != null ? fmt(rvB) : '–') + '</td></tr>';
    }
    var cmpTable =
      '<div class="calc-table-wrap"><table class="calc-table"><thead><tr><th>연도</th><th>정액</th><th>이중체감</th><th>연수합계</th><th>손상 후</th><th>재평가 후</th></tr></thead><tbody>' + cmpRows + '</tbody></table></div>';

    // 손상 블록
    var impHtml = '<div class="calc-sec"><h3>손상차손·환입 (' + esc(methodName(R.basis)) + ' 기준)</h3>';
    if (!R.imp.on) {
      impHtml += '<p class="small muted">‘손상 시점(연도)’과 ‘회수가능액’을 넣으면 그 해 말 장부금액과 비교해 손상차손·손상 후 장부금액·환입까지 계산해.</p>';
    } else {
      impHtml += '<div class="calc-grid2">' +
        '<div class="calc-journal"><div class="cj-label">' + R.imp.year + '년 말 손상 검사</div>' +
        '<pre>장부금액         ' + fmt(R.imp.before) + '\n회수가능액       ' + fmt(R.imp.after) + '\n손상차손         ' + fmt(R.imp.loss) + (R.imp.loss > 0 ? '\n\n(차) 손상차손 ' + fmt(R.imp.loss) + '\n(대) 감가상각누계액 ' + fmt(R.imp.loss) + '\n→ 잔여 ' + (R.life - R.imp.year) + '년 연 상각비 ' + fmt(R.imp.depAfter) : '\n→ 회수가능액이 더 크므로 손상 없음') + '</pre></div>';
      if (R.rev.on) {
        impHtml += '<div class="calc-journal"><div class="cj-label">' + R.rev.year + '년 말 환입 검사</div>' +
          '<pre>상각 후 장부금액   ' + fmt(R.rev.before) + '\n회수가능액         ' + fmt(R.rev.recov) + '\n환입 상한(손상 미인식 시 장부) ' + fmt(R.rev.ceiling) + '\n환입액             ' + fmt(R.rev.amount) + (R.rev.amount > 0 ? '\n\n(차) 감가상각누계액 ' + fmt(R.rev.amount) + '\n(대) 손상차손환입 ' + fmt(R.rev.amount) + '\n→ ' + R.rev.year + '년 말 장부금액 ' + fmt(R.rev.after) : '\n→ 환입 없음(회수가능액이 장부금액 이하이거나 상한 도달)') + '</pre></div>';
      } else {
        impHtml += '<div class="calc-journal"><div class="cj-label">환입 검사</div><pre class="muted">‘환입 시점(연도)’이 손상 시점보다 뒤이고 ‘회수가능액(환입 시점)’을 입력하면 환입액과 상한을 계산해.</pre></div>';
      }
      impHtml += '</div>';
      if (R.rev.on && R.rev.amount > 0 && R.rev.after < R.rev.ceiling && R.rev.before + 0 >= 0) {
        impHtml += '<div class="calc-note"><div>· 환입 상한 = 손상을 인식하지 않았을 경우 ' + R.rev.year + '년 말 장부금액 ' + won(R.rev.ceiling) + ' → 상한까지 남은 여유 ' + won(R.rev.ceiling - R.rev.before) + '</div></div>';
      }
    }
    impHtml += '</div>';

    // 재평가 블록
    var rvHtml = '<div class="calc-sec"><h3>재평가모형 (' + esc(methodName(R.basis)) + ' 기준 · 제거법)</h3>';
    if (!R.rv.on) {
      rvHtml += '<p class="small muted">‘재평가 시점(연도)’과 ‘재평가 공정가치’를 넣으면 재평가증감(Oci/당기손익), 분개, 재평가 후 상각액을 계산해.</p>';
    } else {
      var diffText = R.rv.diff >= 0 ? '+' + fmt(R.rv.diff) + ' (재평가잉여금·OCI)' : '−' + fmt(-R.rv.diff) + ' (재평가손상차손·당기손익)';
      var j = '재평가 전 장부금액  ' + fmt(R.rv.before) + '\n공정가치            ' + fmt(R.rv.fv) + '\n재평가 증감          ' + diffText + '\n\n(차) 감가상각누계액 ' + fmt(R.rv.accum) + '\n(대) 유형자산 ' + fmt(R.rv.accum) + '\n';
      if (R.rv.diff >= 0) j += '(차) 유형자산 ' + fmt(R.rv.diff) + '\n(대) 재평가잉여금(OCI) ' + fmt(R.rv.diff);
      else j += '(차) 재평가손상차손 ' + fmt(-R.rv.diff) + '\n(대) 유형자산 ' + fmt(-R.rv.diff);
      if (R.rv.year < R.life) j += '\n→ 재평가 후 장부금액 ' + fmt(R.rv.fv) + ', 잔여 ' + (R.life - R.rv.year) + '년 연 상각비 ' + fmt(R.rv.depAfter);
      rvHtml += '<div class="calc-journal"><div class="cj-label">' + R.rv.year + '년 말 재평가 (누계액 제거법)</div><pre>' + j + '</pre></div>';
      rvHtml += '<div class="calc-note"><div>· 재평가 후 상각비 = (공정가치 ' + won(R.rv.fv) + ' − 잔존가치 ' + won(R.residual) + ') ÷ 잔여 ' + (R.life - R.rv.year) + '년 = ' + won(R.rv.depAfter) + '</div>' +
        (R.rv.diff >= 0 ? '<div>· 재평가증가는 기타포괄손익(재평가잉여금), 세효과(이연법인세)는 별도로 OCI에서 반영</div>' : '<div>· 기존 재평가잉여금이 없는 상태이므로 재평가감소 전액을 당기손익으로 인식</div>') + '</div>';
    }
    rvHtml += '</div>';

    return kpis +
      '<div class="calc-sec"><h3>세 방법 연도별 상각비 · 기말장부금액</h3>' + schedTable + '</div>' +
      '<div class="calc-sec"><h3>비교표 — 손상 후 / 재평가 후 장부금액</h3>' + cmpTable + '</div>' +
      impHtml + rvHtml;
  }

  /* ═════════ render ═════════ */
  function field(label, key, val, extra) {
    return '<label class="calc-field"><span>' + esc(label) + '</span><input type="text" inputmode="decimal" autocomplete="off" data-grp="' + extra.grp + '" data-key="' + key + '" value="' + esc(val) + '"></label>';
  }
  function cbFormHTML() {
    var c = S.cb;
    return '<div class="calc-form">' +
      field('액면금액(원)', 'face', c.face, { grp: 'cb' }) +
      field('표시이자율(%)', 'coupon', c.coupon, { grp: 'cb' }) +
      field('시장유효이자율(%)', 'market', c.market, { grp: 'cb' }) +
      field('만기(년)', 'years', c.years, { grp: 'cb' }) +
      '<label class="calc-field"><span>이자 지급</span><select data-grp="cb" data-key="freq"><option value="1"' + (c.freq === '1' ? ' selected' : '') + '>연 1회 (연말)</option><option value="2"' + (c.freq === '2' ? ' selected' : '') + '>연 2회 (6개월)</option></select></label>' +
      field('발행가액(원)', 'issue', c.issue, { grp: 'cb' }) +
      field('발행거래원가(원)', 'tc', c.tc, { grp: 'cb' }) +
      field('전환가액(원/주, 0=없음)', 'convPrice', c.convPrice, { grp: 'cb' }) +
      field('주당 액면가(원)', 'par', c.par, { grp: 'cb' }) +
      '<label class="calc-field"><span>전환 시점</span><select data-grp="cb" data-key="convAt" id="cbConvAt"></select></label>' +
      '</div>';
  }
  function depFormHTML() {
    var d = S.dep;
    return '<div class="calc-form">' +
      field('취득원가(원)', 'cost', d.cost, { grp: 'dep' }) +
      field('잔존가치(원)', 'residual', d.residual, { grp: 'dep' }) +
      field('내용연수(년)', 'life', d.life, { grp: 'dep' }) +
      '<label class="calc-field"><span>손상·재평가 기준 방법</span><select data-grp="dep" data-key="basis">' +
        '<option value="straight"' + (d.basis === 'straight' ? ' selected' : '') + '>정액법</option>' +
        '<option value="ddb"' + (d.basis === 'ddb' ? ' selected' : '') + '>이중체감법</option>' +
        '<option value="soy"' + (d.basis === 'soy' ? ' selected' : '') + '>연수합계법</option></select></label>' +
      field('손상 시점(연도, 0=없음)', 'impYear', d.impYear, { grp: 'dep' }) +
      field('회수가능액(손상 시점)', 'recoverable', d.recoverable, { grp: 'dep' }) +
      field('환입 시점(연도, 0=없음)', 'revYear', d.revYear, { grp: 'dep' }) +
      field('회수가능액(환입 시점)', 'recoverable2', d.recoverable2, { grp: 'dep' }) +
      field('재평가 시점(연도, 0=없음)', 'revalYear', d.revalYear, { grp: 'dep' }) +
      field('재평가 공정가치(원)', 'revalFV', d.revalFV, { grp: 'dep' }) +
      '</div>';
  }
  function populateConvAt() {
    var sel = document.getElementById('cbConvAt');
    if (!sel) return;
    var R0 = computeCB(S.cb);
    var N = (R0 && R0.rows) ? R0.rows.length : 0;
    var html = '<option value="none">선택 안 함</option>';
    for (var k = 1; k <= N; k++) {
      html += '<option value="' + k + '">' + esc(cbPeriodLabel(k, R0.freq)) + ' 말</option>';
    }
    sel.innerHTML = html;
    sel.value = (S.cb.convAt && S.cb.convAt !== 'none' && parseInt(S.cb.convAt, 10) <= N) ? S.cb.convAt : 'none';
    if (sel.value !== S.cb.convAt) S.cb.convAt = sel.value;
  }

  function render() {
    var view = document.getElementById('view-calc');
    if (!view) return;
    load();
    view.innerHTML =
      '<div class="calc-shell">' +
        '<div class="seg calc-seg" role="tablist" aria-label="계산기 종류">' +
          '<button type="button" role="tab" data-ctab="cb" aria-selected="' + (S.tab === 'cb') + '">① 복합금융상품·상각표</button>' +
          '<button type="button" role="tab" data-ctab="dep" aria-selected="' + (S.tab === 'dep') + '">② 감가상각·손상·재평가</button>' +
        '</div>' +
        '<section class="card calc-card" id="calcCb" ' + (S.tab === 'cb' ? '' : 'hidden') + '>' +
          '<div class="between"><h2 class="calc-title">전환사채(CB) · 복합금융상품 상각표</h2><button class="btn-sm" type="button" data-cpreset="cb-main">예시 채우기</button></div>' +
          '<p class="small muted" style="margin:4px 0 10px">부채요소 = 전환권 없는 사채의 현재가치(시장유효이자율), 자본요소 = 발행가액 − 부채요소. K-IFRS 제1032호·제1009호 상각 흐름 검산용.</p>' +
          cbFormHTML() +
          '<div class="calc-presets"><button class="btn-sm" type="button" data-cpreset="cb-main">CB 예시(3년·4%·8%)</button><button class="btn-sm" type="button" data-cpreset="cb-bond">일반 사채(AC 92,269)</button></div>' +
          '<div class="calc-result" id="cbResult"></div>' +
        '</section>' +
        '<section class="card calc-card" id="calcDep" ' + (S.tab === 'dep' ? '' : 'hidden') + '>' +
          '<div class="between"><h2 class="calc-title">감가상각 &amp; 재평가 / 손상 차손 비교기</h2><button class="btn-sm" type="button" data-cpreset="dep-main">예시 채우기</button></div>' +
          '<p class="small muted" style="margin:4px 0 10px">정액·이중체감·연수합계를 나란히 비교하고, 선택한 방법 기준으로 손상차손·환입과 재평가(제거법)를 계산해.</p>' +
          depFormHTML() +
          '<div class="calc-presets"><button class="btn-sm" type="button" data-cpreset="dep-main">예시(100만·5년·2년말 손상·3년말 환입·2년말 재평가)</button></div>' +
          '<div class="calc-result" id="depResult"></div>' +
        '</section>' +
        '<p class="tiny muted" style="text-align:center;padding:2px 0 8px">계산 결과는 원 단위 반올림·마지막 기간 조정 방식이야. 시험 문제의 반올림 조건이 다르면 끝자리가 달라질 수 있어.</p>' +
      '</div>';

    // tab switching
    Array.prototype.slice.call(view.querySelectorAll('[data-ctab]')).forEach(function (b) {
      b.addEventListener('click', function () {
        S.tab = b.getAttribute('data-ctab'); save();
        Array.prototype.slice.call(view.querySelectorAll('[data-ctab]')).forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
        document.getElementById('calcCb').hidden = S.tab !== 'cb';
        document.getElementById('calcDep').hidden = S.tab !== 'dep';
        update();
      });
    });
    // inputs
    Array.prototype.slice.call(view.querySelectorAll('[data-key]')).forEach(function (el) {
      el.addEventListener('input', onInput);
      el.addEventListener('change', onInput);
    });
    // presets
    Array.prototype.slice.call(view.querySelectorAll('[data-cpreset]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-cpreset');
        if (p === 'cb-main') {
          S.tab = 'cb';
          S.cb = { face: '1,000,000', coupon: '4', market: '8', years: '3', freq: '1', issue: '1,000,000', tc: '0', convPrice: '10,000', par: '5,000', convAt: '3' };
        } else if (p === 'cb-bond') {
          S.tab = 'cb';
          S.cb = { face: '100,000', coupon: '5', market: '8', years: '3', freq: '1', issue: '92,269', tc: '0', convPrice: '0', par: '5,000', convAt: 'none' };
        } else if (p === 'dep-main') {
          S.tab = 'dep';
          S.dep = { cost: '1,000,000', residual: '0', life: '5', basis: 'straight', impYear: '2', recoverable: '450,000', revYear: '3', recoverable2: '420,000', revalYear: '2', revalFV: '700,000' };
        }
        save();
        render();
      });
    });
    populateConvAt();
    update();
  }

  function onInput(e) {
    var el = e.target;
    var grp = el.getAttribute('data-grp'), key = el.getAttribute('data-key');
    if (!grp || !key) return;
    S[grp][key] = el.value;
    save();
    if (grp === 'cb' && (key === 'years' || key === 'freq')) populateConvAt();
    update();
  }

  function update() {
    var view = document.getElementById('view-calc');
    if (!view) return;
    var cbOut = document.getElementById('cbResult');
    if (cbOut) cbOut.innerHTML = cbResultHTML(computeCB(S.cb), S.cb);
    var depOut = document.getElementById('depResult');
    if (depOut) depOut.innerHTML = depResultHTML(computeDep(S.dep), S.dep);
  }

  window.IFRS_CALC = { render: render, computeCB: computeCB, computeDep: computeDep, schedule: schedule };
})();
