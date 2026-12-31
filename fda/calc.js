/* FDA 2급 합격 트레이너 — 오프라인 인터랙티브 계산기 6종 (window.FDA_CALC) */
(function () {
  'use strict';
  var STORE_KEY = 'fda-master-calc-v1';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(v) {
    if (v == null) return NaN;
    var s = String(v).replace(/,/g, '').replace(/\s/g, '').replace(/원|%|회|년|개월/g, '');
    if (s === '' || s === '-' || s === '.') return NaN;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }
  function fmt(n, d) {
    if (!isFinite(n)) return '—';
    d = d == null ? 2 : d;
    var r = Number(n.toFixed(d));
    return r.toLocaleString('ko-KR', { maximumFractionDigits: d, minimumFractionDigits: Math.min(d, Math.abs(r) >= 1000 ? 0 : d) });
  }
  function pct(n, d) { return isFinite(n) ? (n * 100).toFixed(d == null ? 1 : d) + '%' : '—'; }
  function div(a, b) { return (isFinite(a) && isFinite(b) && b !== 0) ? a / b : NaN; }
  function round(n, d) { var p = Math.pow(10, d == null ? 0 : d); return Math.round((n + Number.EPSILON) * p) / p; }

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function savePrefs(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) {}
  }

  /* ───────── 1. 재무비율 · 듀퐁 ───────── */
  var FIN_FIELDS = [
    ['rev', '매출액', 1000], ['cogs', '매출원가', 600], ['sga', '판매비와관리비', 250],
    ['ni', '당기순이익', 90], ['assets', '자산총계', 800], ['debt', '부채총계', 200],
    ['ca', '유동자산', 300], ['cl', '유동부채', 150], ['inv', '재고자산', 100], ['intr', '이자비용', 40]
  ];

  function calcFin(v) {
    var rev = num(v.rev), cogs = num(v.cogs), sga = num(v.sga), ni = num(v.ni);
    var assets = num(v.assets), debt = num(v.debt), ca = num(v.ca), cl = num(v.cl), intr = num(v.intr);
    var gross = rev - cogs;
    var op = gross - sga;
    var equity = assets - debt;
    var npm = div(ni, rev), turn = div(rev, assets), lev = div(assets, equity);
    var roe = div(ni, equity);
    var dupont = (isFinite(npm) && isFinite(turn) && isFinite(lev)) ? npm * turn * lev : NaN;
    var kpis = [
      ['매출총이익률', pct(div(gross, rev))], ['영업이익률', pct(div(op, rev))],
      ['순이익률', pct(npm)], ['ROA (순이익/자산)', pct(div(ni, assets))],
      ['ROE (순이익/자본)', pct(roe)], ['부채비율 (부채/자본)', pct(div(debt, equity))],
      ['유동비율 (유동자산/유동부채)', pct(div(ca, cl))], ['이자보상비율 (영업이익/이자)', isFinite(div(op, intr)) ? div(op, intr).toFixed(2) + '배' : '—'],
      ['총자산회전율 (매출/자산)', isFinite(turn) ? turn.toFixed(2) + '회' : '—'], ['재무레버리지 (자산/자본)', isFinite(lev) ? lev.toFixed(2) + '배' : '—']
    ];
    var note = [];
    note.push('매출총이익 ' + fmt(gross, 0) + ' · 영업이익 ' + fmt(op, 0) + ' · 자본총계(자산−부채) ' + fmt(equity, 0));
    note.push('듀퐁: 순이익률 ' + pct(npm) + ' × 총자산회전율 ' + (isFinite(turn) ? turn.toFixed(2) + '회' : '—') + ' × 재무레버리지 ' + (isFinite(lev) ? lev.toFixed(2) + '배' : '—') + ' = ' + pct(dupont) + '  (ROE ' + pct(roe) + ')');
    if (intr === 0) note.push('이자비용이 0이면 이자보상비율은 계산하지 않습니다(Alphalyzer 실기에서는 조건문으로 처리).');
    return { kpis: kpis, note: note };
  }

  /* ───────── 2. Altman Z-score ───────── */
  var Z_FIELDS = [
    ['wc', '운전자본 (유동자산−유동부채)', 150], ['re', '이익잉여금', 200], ['ebit', 'EBIT (영업이익)', 150],
    ['mcap', '자기자본 시가 (시가총액)', 900], ['liab', '부채총액', 200], ['sales', '매출액', 1000], ['ta', '자산총계', 800]
  ];
  function calcZ(v) {
    var ta = num(v.ta);
    var x1 = div(num(v.wc), ta), x2 = div(num(v.re), ta), x3 = div(num(v.ebit), ta), x4 = div(num(v.mcap), num(v.liab)), x5 = div(num(v.sales), ta);
    var z = 1.2 * x1 + 1.4 * x2 + 3.3 * x3 + 0.6 * x4 + 1.0 * x5;
    var zone = !isFinite(z) ? '—' : z > 2.99 ? '안전영역 (Z > 2.99)' : z >= 1.81 ? '회색지대 (1.81 ~ 2.99)' : '부실위험 (Z < 1.81)';
    var kpis = [
      ['Z-score', isFinite(z) ? z.toFixed(2) : '—'], ['판정', zone],
      ['X1 운전자본/총자산', isFinite(x1) ? x1.toFixed(3) : '—'], ['X2 이익잉여금/총자산', isFinite(x2) ? x2.toFixed(3) : '—'],
      ['X3 EBIT/총자산', isFinite(x3) ? x3.toFixed(3) : '—'], ['X4 자기자본시가/부채총액', isFinite(x4) ? x4.toFixed(3) : '—'],
      ['X5 매출/총자산', isFinite(x5) ? x5.toFixed(3) : '—']
    ];
    var z2 = 0.717 * x1 + 0.847 * x2 + 3.107 * x3 + 0.420 * x4 + 0.998 * x5;
    return {
      kpis: kpis,
      note: ['Z = 1.2X1 + 1.4X2 + 3.3X3 + 0.6X4 + 1.0X5 (Altman 1968, 제조업 상장기업 모델)',
             '참고 비상장 Z′ = 0.717X1 + 0.847X2 + 3.107X3 + 0.420X4 + 0.998X5 → ' + (isFinite(z2) ? z2.toFixed(2) : '—') + ' (2.90 초과 안전 · 1.23 미만 부실)']
    };
  }

  /* ───────── 3. 기술통계 · 상관 · 회귀 ───────── */
  var STAT_DATA = '90 90 110 110';
  var STAT_PAIRS = '1: 2\n2: 4\n3: 5\n4: 4\n5: 5';
  function parseNums(text) {
    return String(text || '').split(/[\s,;]+/).map(num).filter(function (x) { return isFinite(x); });
  }
  function parsePairs(text) {
    var xs = [], ys = [];
    String(text || '').split(/\n+/).forEach(function (line) {
      var p = line.split(/[:,]/);
      if (p.length >= 2) {
        var x = num(p[0]), y = num(p[1]);
        if (isFinite(x) && isFinite(y)) { xs.push(x); ys.push(y); }
      }
    });
    return { xs: xs, ys: ys };
  }
  function describe(arr) {
    var n = arr.length;
    if (!n) return null;
    var sum = arr.reduce(function (a, b) { return a + b; }, 0), mean = sum / n;
    var sorted = arr.slice().sort(function (a, b) { return a - b; });
    var median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    var freq = {}, best = null, bestC = 0;
    arr.forEach(function (x) { freq[x] = (freq[x] || 0) + 1; if (freq[x] > bestC) { bestC = freq[x]; best = x; } });
    var ss = arr.reduce(function (a, x) { return a + (x - mean) * (x - mean); }, 0);
    var pv = ss / n, sv = n > 1 ? ss / (n - 1) : NaN;
    return { n: n, sum: sum, mean: mean, median: median, mode: bestC > 1 ? best : null, bestC: bestC,
      min: sorted[0], max: sorted[n - 1], range: sorted[n - 1] - sorted[0],
      pvar: pv, psd: Math.sqrt(pv), svar: sv, ssd: Math.sqrt(sv), cv: mean !== 0 ? Math.sqrt(sv) / mean : NaN };
  }
  function calcStats(v) {
    var d = describe(parseNums(v.data));
    var kpis = [];
    var note = [];
    if (!d) {
      kpis = [['n', '0'], ['평균', '—']];
      note = ['숫자를 공백·쉼표·줄바꿈으로 구분해 입력하세요.'];
    } else {
      kpis = [
        ['n (개수)', String(d.n)], ['합계', fmt(d.sum, 2)], ['평균', fmt(d.mean, 4)], ['중앙값', fmt(d.median, 4)],
        ['최빈값', d.mode == null ? '없음(모두 1회)' : fmt(d.mode, 4) + ' (' + d.bestC + '회)'], ['최소 ~ 최대', fmt(d.min, 2) + ' ~ ' + fmt(d.max, 2)],
        ['모분산 (÷N)', fmt(d.pvar, 4)], ['모표준편차 √', fmt(d.psd, 4)],
        ['표본분산 (÷n−1)', fmt(d.svar, 4)], ['표본표준편차 √', fmt(d.ssd, 4)],
        ['범위 (최대−최소)', fmt(d.range, 2)], ['변동계수 (표본SD/평균)', isFinite(d.cv) ? pct(d.cv) : '—']
      ];
      note.push('모집단으로 볼 때는 ÷N(모분산 ' + fmt(d.pvar, 2) + ' · 모표준편차 ' + fmt(d.psd, 2) + '), 표본으로 볼 때는 ÷(n−1)(표본분산 ' + fmt(d.svar, 2) + ').');
    }
    var pr = parsePairs(v.pairs);
    var regLines = [];
    if (pr.xs.length >= 2) {
      var n = pr.xs.length;
      var mx = pr.xs.reduce(function (a, b) { return a + b; }, 0) / n;
      var my = pr.ys.reduce(function (a, b) { return a + b; }, 0) / n;
      var sxy = 0, sxx = 0, syy = 0;
      for (var i = 0; i < n; i++) { sxy += (pr.xs[i] - mx) * (pr.ys[i] - my); sxx += (pr.xs[i] - mx) * (pr.xs[i] - mx); syy += (pr.ys[i] - my) * (pr.ys[i] - my); }
      var cov = sxy / (n - 1), r = (sxx > 0 && syy > 0) ? sxy / Math.sqrt(sxx * syy) : NaN;
      var b = sxx > 0 ? sxy / sxx : NaN, a0 = my - b * mx, r2 = isFinite(r) ? r * r : NaN;
      var x0 = num(v.x0);
      var yhat = isFinite(x0) ? a0 + b * x0 : NaN;
      kpis.push(['상관계수 r', isFinite(r) ? r.toFixed(4) : '—'], ['결정계수 R² (= r²)', isFinite(r2) ? r2.toFixed(4) : '—']);
      kpis.push(['회귀 기울기 b', isFinite(b) ? b.toFixed(4) : '—'], ['절편 a', isFinite(a0) ? a0.toFixed(4) : '—']);
      kpis.push(['예측값 ŷ (x=' + (isFinite(x0) ? x0 : '?') + ')', isFinite(yhat) ? yhat.toFixed(4) : '—']);
      regLines.push('표본공분산 = ' + fmt(cov, 4) + ' · 회귀식 ŷ = ' + fmt(a0, 4) + ' + ' + fmt(b, 4) + '·x');
      regLines.push('R² = ' + (isFinite(r2) ? r2.toFixed(4) : '—') + ' → Y 변동의 약 ' + (isFinite(r2) ? (r2 * 100).toFixed(1) : '—') + '%가 X로 설명됩니다. (상관 ≠ 인과)');
    } else {
      regLines.push('X: Y 형식으로 2쌍 이상 입력하세요. (예: 1: 2)');
    }
    return { kpis: kpis, note: note.concat(regLines) };
  }

  /* ───────── 4. 분류 평가지표 (혼동행렬) ───────── */
  var CM_FIELDS = [['tp', 'TP (실제 양성 → 양성 예측)', 40], ['fp', 'FP (실제 음성 → 양성 예측)', 10], ['fn', 'FN (실제 양성 → 음성 예측)', 20], ['tn', 'TN (실제 음성 → 음성 예측)', 30]];
  function calcCm(v) {
    var tp = num(v.tp), fp = num(v.fp), fn = num(v.fn), tn = num(v.tn);
    var total = tp + fp + fn + tn;
    var acc = div(tp + tn, total), prec = div(tp, tp + fp), rec = div(tp, tp + fn), spec = div(tn, tn + fp), fpr = div(fp, fp + tn);
    var f1 = (isFinite(prec) && isFinite(rec) && (prec + rec) > 0) ? 2 * prec * rec / (prec + rec) : NaN;
    return {
      kpis: [
        ['Accuracy (정확도)', pct(acc)], ['Precision (정밀도)', pct(prec)],
        ['Recall (재현율·민감도)', pct(rec)], ['Specificity (특이도)', pct(spec)],
        ['F1-score', isFinite(f1) ? f1.toFixed(4) + ' (' + pct(f1) + ')' : '—'], ['FPR (1−Specificity)', pct(fpr)]
      ],
      note: [
        'Accuracy = (TP+TN)/(TP+FP+FN+TN) · Precision = TP/(TP+FP) · Recall = TP/(TP+FN) · Specificity = TN/(TN+FP) · F1 = 2PR/(P+R)',
        '1종 오류 = FP (참인 H0 기각: 정상을 부정으로) · 2종 오류 = FN (거짓 H0 채택: 부정을 정상으로)',
        'ROC-AUC는 임계값을 바꿔 가며 (FPR, TPR) 곡선을 그린 아래 면적 — 0.5는 랜덤, 1.0은 완벽. 계산기에서는 점수 데이터가 필요해 공식만 정리합니다.'
      ]
    };
  }

  /* ───────── 5. 확률 · 검정 ───────── */
  var PROB_FIELDS = [['lam', '포아송 λ (평균 발생 횟수)', 3], ['k', '포아송 k (횟수)', 5], ['cn', '조합 n', 10], ['cr', '조합 r', 3], ['xbar', '표본평균 x̄', 52], ['mu', '가설 평균 μ', 50], ['s', '표본표준편차 s', 5], ['sn', '표본크기 n', 25], ['zx', 'z-score 값 x', 125], ['zmu', '평균 μ', 100], ['zsig', '표준편차 σ', 10]];
  function fact(n) { var f = 1; for (var i = 2; i <= n; i++) f *= i; return f; }
  function nCr(n, r) { if (r < 0 || r > n) return NaN; return Math.round(fact(n) / (fact(r) * fact(n - r))); }
  function poisson(lam, k) {
    var p = Math.exp(-lam) * Math.pow(lam, k) / fact(k);
    var cdf = 0;
    for (var i = 0; i <= k; i++) cdf += Math.exp(-lam) * Math.pow(lam, i) / fact(i);
    return { pmf: p, cdf: cdf };
  }
  function calcProb(v) {
    var lam = num(v.lam), k = Math.round(num(v.k));
    var po = (isFinite(lam) && lam >= 0 && isFinite(k) && k >= 0 && k <= 170) ? poisson(lam, k) : null;
    var cn = num(v.cn), cr = num(v.cr);
    var comb = (isFinite(cn) && isFinite(cr) && cn >= 0 && cr >= 0 && cn <= 170) ? nCr(Math.round(cn), Math.round(cr)) : NaN;
    var xbar = num(v.xbar), mu = num(v.mu), s = num(v.s), sn = num(v.sn);
    var se = div(s, Math.sqrt(sn)), t = div(xbar - mu, se);
    var zx = num(v.zx), zmu = num(v.zmu), zsig = num(v.zsig), z = div(zx - zmu, zsig);
    var kpis = [];
    if (po) {
      kpis.push(['P(X = ' + k + ')', (po.pmf * 100).toFixed(2) + '%'], ['P(X ≤ ' + k + ')', (po.cdf * 100).toFixed(2) + '%']);
    } else { kpis.push(['포아송 P(X=k)', '—'], ['포아송 P(X≤k)', '—']); }
    kpis.push(['nCr', isFinite(comb) ? comb.toLocaleString('ko-KR') : '—'], ['표준오차 s/√n', isFinite(se) ? fmt(se, 4) : '—']);
    kpis.push(['t = (x̄−μ)/(s/√n)', isFinite(t) ? t.toFixed(4) : '—'], ['자유도 df = n−1', isFinite(sn) ? String(sn - 1) : '—']);
    kpis.push(['z = (x−μ)/σ', isFinite(z) ? z.toFixed(3) : '—'], ['|z| > 1.96 ?', isFinite(z) ? (Math.abs(z) > 1.96 ? '양측 5% 밖 · 이상치 후보' : '5% 안') : '—']);
    return {
      kpis: kpis,
      note: [
        '포아송 P(X=k) = e^(−λ)·λ^k ÷ k!, 평균 = 분산 = λ (λ=3, k=5 → 약 10.08%)',
        '제12회 시험은 표에 주어진 e⁻³≈0.05를 써서 0.05×3⁵/5! = 0.10125 → 10.13%로 계산했습니다. 표가 주어지면 표 값을 쓰세요.',
        '임계값: 양측 90% 1.645 · 95% 1.96 · 99% 2.576 / 단측 90% 1.282 · 95% 1.645 · 99% 2.326',
        'p-값 < 유의수준 α → 귀무가설 기각(유의). α를 낮추면 1종 오류↓·2종 오류↑'
      ]
    };
  }

  /* ───────── 6. 정액법 감가상각 (월할·초월산입) ───────── */
  var DEP_FIELDS = [['cost', '취득원가', 26000000], ['salv', '잔존가치', 2000000], ['life', '내용연수 (년)', 5], ['start', '상각 개시일 (사용 가능한 상태가 된 날)', '2025-05-01'], ['year', '대상 회계연도', 2025]];
  function parseYm(s) {
    var m = /^(\d{4})-(\d{1,2})/.exec(String(s || '').trim());
    if (!m) return null;
    var y = Number(m[1]), mo = Number(m[2]);
    if (mo < 1 || mo > 12) return null;
    return y * 12 + (mo - 1);
  }
  function ymLabel(ym) { return Math.floor(ym / 12) + '-' + String(ym % 12 + 1).padStart(2, '0'); }
  function calcDep(v) {
    var cost = num(v.cost), salv = num(v.salv), life = num(v.life), year = Math.round(num(v.year));
    var startYm = parseYm(v.start);
    if (!isFinite(cost) || !isFinite(salv) || !isFinite(life) || life <= 0 || startYm == null || !isFinite(year)) {
      return { kpis: [['당해 감가상각비', '—']], note: ['취득원가·잔존가치·내용연수·개시일(YYYY-MM-DD)·회계연도를 확인하세요.'] };
    }
    var total = Math.round(life * 12);
    var endExcl = startYm + total;         // 이 달부터는 상각하지 않음(말월불산입)
    var months = 0;
    for (var m = 0; m < 12; m++) {
      var ym = year * 12 + m;
      if (ym >= startYm && ym < endExcl) months++;
    }
    var annual = (cost - salv) / life;
    var monthly = annual / 12;
    var dep = round(monthly * months, 0);
    var lastYm = endExcl - 1;
    return {
      kpis: [
        ['감가상각대상금액', fmt(cost - salv, 0) + '원'], ['연간 감가상각비', fmt(annual, 0) + '원'],
        ['월 감가상각비', fmt(monthly, 2) + '원'], [year + '년 상각월수', months + '개월'],
        ['당해 감가상각비', fmt(dep, 0) + '원'], ['상각 종료월', ymLabel(lastYm)]
      ],
      note: [
        '정액법 연간 = (취득원가 − 잔존가치) ÷ 내용연수 · 월할 = 월액 × 당해 상각월수 (원 미만 반올림)',
        '초월산입·말월불산입: 취득(개시)월을 1개월로 포함하고, 내용연수가 끝나는 달(상각 종료월 다음 달)은 포함하지 않습니다 → ' + ymLabel(startYm) + ' ~ ' + ymLabel(lastYm) + ' (' + total + '개월)',
        '감가상각 개시일은 ‘실제 생산 시작일’이 아니라 ‘경영진이 의도한 방식으로 사용 가능한 상태에 도달한 날’입니다.'
      ]
    };
  }

  var CARDS = [
    { id: 'fin', no: 1, title: '재무비율 · 듀퐁 분석기', desc: '매출·원가·이익·자산·부채를 넣으면 수익성·안정성 비율과 ROE 3분해를 한 번에 검산합니다.', fields: FIN_FIELDS, calc: calcFin, kind: 'num' },
    { id: 'z', no: 2, title: 'Altman Z-score (부실예측)', desc: '제조업 상장기업 모델(1968). X1~X5와 판정(안전·회색지대·부실위험)을 계산합니다.', fields: Z_FIELDS, calc: calcZ, kind: 'num' },
    { id: 'stats', no: 3, title: '기술통계 · 상관 · 단순회귀', desc: '숫자를 붙여넣으면 모분산/표본분산을 구분해 계산하고, X:Y 쌍으로 r·R²·회귀식을 구합니다.', fields: [], calc: calcStats, kind: 'stats' },
    { id: 'cm', no: 4, title: '분류 평가지표 (혼동행렬)', desc: 'TP·FP·FN·TN으로 Accuracy·Precision·Recall·F1·Specificity를 계산합니다.', fields: CM_FIELDS, calc: calcCm, kind: 'num' },
    { id: 'prob', no: 5, title: '확률 · 검정 (포아송·조합·t·z)', desc: '포아송 확률, nCr, t통계량, z-score 이상치 판정을 계산합니다.', fields: PROB_FIELDS, calc: calcProb, kind: 'num' },
    { id: 'dep', no: 6, title: '정액법 감가상각 (월할)', desc: '취득원가·잔존가치·내용연수·개시일로 당해 감가상각비와 상각월수를 계산합니다.', fields: DEP_FIELDS, calc: calcDep, kind: 'num' }
  ];

  function fieldsHtml(c, prefs) {
    if (c.kind === 'stats') {
      var d = prefs['stats.data'] || STAT_DATA, p = prefs['stats.pairs'] || STAT_PAIRS, x0 = prefs['stats.x0'] != null ? prefs['stats.x0'] : '6';
      return '<div class="calc-grid2">' +
        '<label class="calc-field calc-field-wide"><span>숫자 데이터 (공백·쉼표·줄바꿈 구분)</span><textarea rows="2" data-k="data">' + esc(d) + '</textarea></label>' +
        '<label class="calc-field calc-field-wide"><span>X: Y 쌍 (한 줄에 하나, 쉼표·콜론 구분)</span><textarea rows="5" data-k="pairs">' + esc(p) + '</textarea></label>' +
        '<label class="calc-field"><span>예측할 x 값</span><input type="text" inputmode="decimal" data-k="x0" value="' + esc(x0) + '"></label>' +
        '</div>';
    }
    return '<div class="calc-form">' + c.fields.map(function (f) {
      var val = prefs[c.id + '.' + f[0]];
      if (val == null) val = f[2];
      var isText = typeof f[2] === 'string' && !/^\d+$/.test(f[2]);
      return '<label class="calc-field"><span>' + esc(f[1]) + '</span><input type="' + (isText ? 'text' : 'text') + '" ' + (isText ? '' : 'inputmode="decimal"') + ' data-k="' + f[0] + '" value="' + esc(val) + '"></label>';
    }).join('') + '</div>';
  }

  function cardHtml(c, prefs) {
    return '<div class="calc-card card" data-calc="' + c.id + '">' +
      '<div class="calc-title">' + c.no + '. ' + esc(c.title) + '</div>' +
      '<p class="calc-desc">' + esc(c.desc) + '</p>' +
      fieldsHtml(c, prefs) +
      '<div class="calc-kpis" data-kpis></div>' +
      '<div class="calc-note" data-note></div>' +
      '<div class="calc-foot"><button class="btn-sm" type="button" data-calc-reset="' + c.id + '">기본값으로</button></div>' +
      '</div>';
  }

  function updateCard(card, c, prefs, persist) {
    var v = {};
    $$('[data-k]', card).forEach(function (el) {
      v[el.getAttribute('data-k')] = el.value;
      if (persist) prefs[c.id + '.' + el.getAttribute('data-k')] = el.value;
    });
    var res = c.calc(v);
    $('[data-kpis]', card).innerHTML = res.kpis.map(function (k, i) {
      return '<div class="calc-kpi' + (i % 2 ? ' teal' : '') + '"><span>' + esc(k[0]) + '</span><b>' + esc(k[1]) + '</b></div>';
    }).join('');
    $('[data-note]', card).innerHTML = res.note.map(function (n) { return '<div>' + esc(n) + '</div>'; }).join('');
  }

  function mount(rootEl) {
    if (!rootEl) return;
    var prefs = loadPrefs();
    rootEl.innerHTML = '<div class="calc-shell">' + CARDS.map(function (c) { return cardHtml(c, prefs); }).join('') + '</div>';
    CARDS.forEach(function (c) {
      var card = $('[data-calc="' + c.id + '"]', rootEl);
      if (!card) return;
      updateCard(card, c, prefs, false);
      card.addEventListener('input', function () {
        updateCard(card, c, prefs, true);
        savePrefs(prefs);
      });
      var rst = $('[data-calc-reset]', card);
      if (rst) rst.addEventListener('click', function () {
        $$('[data-k]', card).forEach(function (el) {
          var k = el.getAttribute('data-k');
          delete prefs[c.id + '.' + k];
          if (c.kind === 'stats') el.value = k === 'data' ? STAT_DATA : k === 'pairs' ? STAT_PAIRS : '6';
          else {
            var f = c.fields.filter(function (x) { return x[0] === k; })[0];
            if (f) el.value = f[2];
          }
        });
        savePrefs(prefs);
        updateCard(card, c, prefs, true);
      });
    });
  }

  window.FDA_CALC = { mount: mount, _internal: { calcFin: calcFin, calcZ: calcZ, calcStats: calcStats, calcCm: calcCm, calcProb: calcProb, calcDep: calcDep } };
})();
