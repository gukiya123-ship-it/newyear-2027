/* 재무관리 마스터 — calc.js : 채권·이항옵션·MM/함마다 계산 엔진 (UI 없음, 테스트 가능) */
(function (root) {
  'use strict';

  function isNum(x) { return typeof x === 'number' && isFinite(x); }

  /* ───────── 1) 채권 가격 · 듀레이션 · 볼록성 ───────── */
  function bondCalc(p) {
    var F = Number(p.F), c = Number(p.c) / 100, y = Number(p.y) / 100,
        n = Number(p.n), m = Math.round(Number(p.m) || 1);
    if (!isNum(F) || F <= 0) return { ok: false, err: '액면가는 0보다 커야 해.' };
    if (!isNum(c) || c < 0) return { ok: false, err: '표시이자율은 0 이상이어야 해.' };
    if (!isNum(y)) return { ok: false, err: 'YTM을 숫자로 넣어 줘.' };
    if (!isNum(n) || n <= 0) return { ok: false, err: '만기는 0보다 커야 해.' };
    if (m !== 1 && m !== 2 && m !== 4 && m !== 12) return { ok: false, err: '지급횟수는 1·2·4·12 중 하나여야 해.' };
    var N = Math.round(n * m);
    if (Math.abs(N - n * m) > 1e-9) return { ok: false, err: '만기×지급횟수(기간 수)가 정수여야 해.' };
    var i = y / m;
    if (1 + i <= 0) return { ok: false, err: '기간이자율이 −100% 이하여서 계산할 수 없어.' };

    var C = F * c / m;
    var price = 0, macNum = 0, convNum = 0;
    var flows = [];
    for (var t = 1; t <= N; t++) {
      var cf = C + (t === N ? F : 0);
      var df = Math.pow(1 + i, -t);
      var pv = cf * df;
      price += pv;
      macNum += (t / m) * pv;
      convNum += t * (t + 1) * cf / Math.pow(1 + i, t + 2);
      flows.push({ period: t, year: t / m, cf: cf, pv: pv });
    }
    var macD = macNum / price;
    var modD = macD / (1 + i);
    var conv = convNum / price / (m * m);

    function priceAt(y2) {
      var i2 = y2 / m, sum = 0;
      for (var t2 = 1; t2 <= N; t2++) {
        var cf2 = C + (t2 === N ? F : 0);
        sum += cf2 / Math.pow(1 + i2, t2);
      }
      return sum;
    }
    var dy = 0.01; // ±1%p
    var upExact = priceAt(y + dy), downExact = priceAt(y - dy);
    var upApprox = price * (1 - modD * dy + 0.5 * conv * dy * dy);
    var downApprox = price * (1 + modD * dy + 0.5 * conv * dy * dy);

    return {
      ok: true, F: F, c: c, y: y, n: n, m: m, N: N, coupon: C, price: price,
      couponRate: c, currentYield: C * m / price, macD: macD, modD: modD, convexity: conv,
      flows: flows,
      shock: {
        dy: dy,
        upExact: upExact, downExact: downExact,
        upApprox: upApprox, downApprox: downApprox,
        upPctExact: upExact / price - 1, downPctExact: downExact / price - 1,
        upPctApprox: -modD * dy + 0.5 * conv * dy * dy,
        downPctApprox: modD * dy + 0.5 * conv * dy * dy
      },
      premium: c > y ? '할증채(표시이자율 > YTM)' : (c < y ? '할인채(표시이자율 < YTM)' : '액면채(표시이자율 = YTM)')
    };
  }

  /* ───────── 2) 이항모형(CRR·N기간) + 풋-콜 패리티 ───────── */
  function binomCalc(p) {
    var S = Number(p.S), K = Number(p.K), r = Number(p.r) / 100, T = Number(p.T),
        u = Number(p.u), d = Number(p.d), n = Math.round(Number(p.n) || 1),
        q = Number(p.q || 0) / 100, mode = p.mode === 'discrete' ? 'discrete' : 'continuous';
    if (!isNum(S) || S <= 0) return { ok: false, err: '기초자산가격 S는 0보다 커야 해.' };
    if (!isNum(K) || K <= 0) return { ok: false, err: '행사가격 K는 0보다 커야 해.' };
    if (!isNum(T) || T <= 0) return { ok: false, err: '만기 T는 0보다 커야 해.' };
    if (!isNum(u) || !isNum(d) || u <= 0 || d <= 0) return { ok: false, err: 'u·d는 0보다 커야 해.' };
    if (u <= d) return { ok: false, err: '상승계수 u는 하락계수 d보다 커야 해(u>d).' };
    if (!(n >= 1 && n <= 20)) return { ok: false, err: '기간 수 n은 1~20 사이 정수여야 해.' };
    if (mode === 'discrete' && q !== 0) return { ok: false, err: '이산 모드는 배당수익률 0에서만 계산해. 배당이 있으면 연속 모드를 써 줘.' };
    if (mode === 'continuous' && !(1 + r > 0)) return { ok: false, err: '무위험이자율이 −100% 이하여서 계산할 수 없어.' };

    var dt = T / n;
    var drift, disc, pStep;
    if (mode === 'continuous') {
      drift = Math.exp((r - q) * dt);
      disc = Math.exp(-r * dt);
      pStep = (drift - d) / (u - d);
    } else {
      var rp = Math.pow(1 + r, 1 / n) - 1;
      drift = 1 + rp;
      disc = 1 / (1 + rp);
      pStep = (drift - d) / (u - d);
    }
    if (!(pStep >= 0 && pStep <= 1)) {
      return { ok: false, err: '위험중립확률 p가 0~1을 벗어남 — u·d·r·T 조합을 다시 확인해(차익거래 조건 위반).' };
    }

    var callLayer = [], putLayer = [], i;
    for (i = 0; i <= n; i++) {
      var ST = S * Math.pow(u, i) * Math.pow(d, n - i);
      callLayer.push(Math.max(0, ST - K));
      putLayer.push(Math.max(0, K - ST));
    }
    var cUpRoot = 0, cDownRoot = 0, pUpRoot = 0, pDownRoot = 0;
    for (var step = n - 1; step >= 0; step--) {
      var nextC = [], nextP = [];
      for (i = 0; i <= step; i++) {
        nextC.push(disc * (pStep * callLayer[i + 1] + (1 - pStep) * callLayer[i]));
        nextP.push(disc * (pStep * putLayer[i + 1] + (1 - pStep) * putLayer[i]));
      }
      callLayer = nextC; putLayer = nextP;
      if (step === 1) { cDownRoot = nextC[0]; cUpRoot = nextC[1]; pDownRoot = nextP[0]; pUpRoot = nextP[1]; }
    }
    var call = callLayer[0], put = putLayer[0];
    var sUp = S * u, sDown = S * d;
    var callDelta = n === 1 ? (Math.max(0, sUp - K) - Math.max(0, sDown - K)) / (sUp - sDown)
                            : (cUpRoot - cDownRoot) / (sUp - sDown);
    var putDelta = n === 1 ? (Math.max(0, K - sUp) - Math.max(0, K - sDown)) / (sUp - sDown)
                           : (pUpRoot - pDownRoot) / (sUp - sDown);

    var pvS, pvK;
    if (mode === 'continuous') { pvS = S * Math.exp(-q * T); pvK = K * Math.exp(-r * T); }
    else { pvS = S / Math.pow(1 + r, T); pvK = K / Math.pow(1 + r, T); }
    var parityL = call - put;
    var parityR = pvS - pvK;

    return {
      ok: true, mode: mode, n: n, dt: dt, p: pStep, call: call, put: put,
      callDelta: callDelta, putDelta: putDelta,
      pvS: pvS, pvK: pvK, parityL: parityL, parityR: parityR, parityGap: parityL - parityR,
      intrinsicCall: Math.max(0, S - K), intrinsicPut: Math.max(0, K - S),
      u: u, d: d, S: S, K: K, r: r, T: T, q: q
    };
  }

  /* ───────── 3) MM(유세)·함마다·WACC·APV 변환기 ───────── */
  function mmCalc(p) {
    var mode = p.mode === 'L2U' ? 'L2U' : 'U2L';
    var beta = Number(p.beta), D = Number(p.D), E = Number(p.E),
        T = Number(p.T) / 100, rf = Number(p.rf) / 100, mrp = Number(p.mrp) / 100,
        rd = Number(p.rd) / 100, VU = Number(p.VU || 0);
    if (!isNum(beta)) return { ok: false, err: 'β를 숫자로 넣어 줘.' };
    if (!isNum(D) || D < 0) return { ok: false, err: '부채 D는 0 이상이어야 해.' };
    if (!isNum(E) || E <= 0) return { ok: false, err: '자기자본 E는 0보다 커야 해.' };
    if (!isNum(T) || T < 0 || T >= 1) return { ok: false, err: '법인세율 T는 0~100% 사이여야 해.' };
    if (!isNum(rf) || !isNum(mrp) || !isNum(rd)) return { ok: false, err: 'rf·MRP·r_D를 숫자로 넣어 줘.' };
    if (!isNum(VU) || VU < 0) return { ok: false, err: '무부채기업가치 V_U는 0 이상이어야 해.' };

    var leverage = D / E;
    var bU, bL;
    if (mode === 'U2L') {
      bU = beta;
      bL = bU * (1 + (1 - T) * leverage);
    } else {
      bL = beta;
      bU = bL / (1 + (1 - T) * leverage);
    }
    var rE_capm = rf + bL * mrp;
    var rU = rf + bU * mrp;
    var V = D + E;
    var wE = E / V, wD = D / V;
    var waccCapm = wE * rE_capm + wD * rd * (1 - T);
    var rE_mm = rU + (1 - T) * (rU - rd) * leverage;
    var waccMM = rU * (1 - T * D / V);
    var waccMM_fromRE = wE * rE_mm + wD * rd * (1 - T);
    var taxShield = T * D;
    var vL = VU > 0 ? VU + taxShield : null;
    var apv = VU > 0 ? VU + taxShield : null;
    var debtBetaZero = Math.abs(rd - rf) < 1e-9;

    return {
      ok: true, mode: mode, beta: beta, betaL: bL, betaU: bU, leverage: leverage,
      D: D, E: E, V: V, wD: wD, wE: wE, T: T, rf: rf, mrp: mrp, rd: rd, VU: VU,
      rE_capm: rE_capm, rU: rU, waccCapm: waccCapm,
      rE_mm: rE_mm, waccMM: waccMM, waccMM_fromRE: waccMM_fromRE,
      taxShield: taxShield, vL: vL, apv: apv, debtBetaZero: debtBetaZero
    };
  }

  var api = { bondCalc: bondCalc, binomCalc: binomCalc, mmCalc: mmCalc };
  root.FM_CALC = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
