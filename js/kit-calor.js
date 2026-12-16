/*
 * Material nuevo para la práctica del calorímetro (boceto, 2026-12-12).
 * Mismo lenguaje que la biblioteca y que kit.js: 2 px = 1 mm, vista frontal,
 * luz arriba a la izquierda, encimera en y = 552.
 */
(function () {
  'use strict';
  var K = window.KIT, el = K.el, txt = K.txt, g = K.g, APOYO = 552, n = 0;

  K.defsCalor = function (svg) {
    var d = el('defs', {}, svg);
    function grad(id, horiz, stops) {
      var gr = el('linearGradient', horiz ? { id: id, x1: 0, y1: 0, x2: 1, y2: 0 } : { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, d);
      stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, gr); });
    }
    // aluminio cepillado del vaso exterior (cilindro visto de frente, solo su tercio izquierdo)
    grad('cAluExt', true, [[0, '#6f7a84'], [.05, '#a4aeb7'], [.2, '#eef1f3'], [.3, '#ffffff'], [.42, '#d5dbe0'], [.7, '#b4bdc5'], [1, '#a9b3bb']]);
    grad('cAluInt', true, [[0, '#7b8690'], [.12, '#aeb7bf'], [.5, '#d9dee2'], [.88, '#b3bcc4'], [1, '#808b95']]);
    grad('cVasoInt', true, [[0, '#8b96a0'], [.15, '#c3cbd2'], [.5, '#eef1f3'], [.85, '#c9d0d6'], [1, '#929da7']]);
    grad('cBaq', false, [[0, '#59626a'], [.12, '#30373d'], [.7, '#1b2025'], [1, '#0d1013']]);
    grad('cBaqH', true, [[0, '#0f1317'], [.12, '#474f57'], [.3, '#22282d'], [1, '#101417']]);
    grad('cCorcho', true, [[0, '#8a6638'], [.2, '#d2ab74'], [.45, '#c39a62'], [.8, '#a67c46'], [1, '#77562c']]);
    grad('cInox', true, [[0, '#59646e'], [.25, '#f4f6f8'], [.5, '#aeb8c0'], [.8, '#dfe4e8'], [1, '#5c6771']]);
    grad('cAguaCal', false, [[0, '#bcd9ee', .62], [.08, '#a9cde8', .55], [1, '#7fb2d8', .62]]);
    grad('cPoli', true, [[0, '#d9dee2'], [.5, '#f6f8f9'], [1, '#d3d9de']]);
    d.insertAdjacentHTML('beforeend',
      '<pattern id="cRaya" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#e6eaed"/><line x1="0" y1="0" x2="0" y2="6" stroke="#3f4a53" stroke-width="1.7"/></pattern>' +
      '<pattern id="cCepillo" width="60" height="3" patternUnits="userSpaceOnUse"><line x1="0" y1="1" x2="60" y2="1" stroke="#fff" stroke-width=".5" opacity=".35"/><line x1="10" y1="2.4" x2="48" y2="2.4" stroke="#5b6670" stroke-width=".4" opacity=".25"/></pattern>' +
      '<filter id="cVaho" x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>');
  };

  // ───────────────────── Vaso de precipitados de 600 mL (forma baja, Ø 90 mm) ─────────────────────
  // Mismo dibujo que el vaso de 1 L de kit.js, con su tamaño y su graduación.
  K.vaso600 = function (p, o) {
    var x = o.x, yb = o.yb, W = 180, H = 250, xl = x - W / 2, xr = x + W / 2, yt = yb - H, gg = g(p);
    el('path', { d: 'M' + xl + ' ' + (yt + 4) + ' Q' + x + ' ' + (yt - 1) + ' ' + xr + ' ' + (yt + 4), fill: 'none', stroke: '#8fa9ba', 'stroke-width': 1, opacity: .6 }, gg);
    el('rect', { x: xl + 3, y: yt + 4, width: W - 6, height: H - 8, fill: '#f3f8fb', opacity: .28 }, gg);
    return { g: gg, xl: xl, xr: xr, yt: yt, W: W, H: H, x: x, yb: yb };
  };
  var src = K.vasoFrente.toString()
    .replace('[200, 400, 600, 800]', '[200, 400]').replace('[100, 300, 500, 700]', '[100, 300, 500]')
    .replace(/vv \* \.29/g, 'vv * .314').replace('880 * .29', '556 * .314').replace("'1000 mL'", "'600 mL'");
  K.vaso600Frente = new Function('K', 'el', 'txt', 'g', 'return ' + src)(K, el, txt, g);

  // Burbujas de ebullición: nacen en el fondo y crecen al subir
  K.ebullicion = function (p, v, nivel) {
    var gg = g(p), s = 7;
    for (var i = 0; i < 46; i++) {
      s = (s * 9301 + 49297) % 233280; var a = s / 233280; s = (s * 9301 + 49297) % 233280; var b = s / 233280;
      var x = v.xl + 12 + a * (v.W - 24), y = v.yb - 10 - b * b * (v.yb - nivel - 16), r = 1.2 + (1 - (y - nivel) / (v.yb - nivel)) * 4.2 * (.4 + a * .6);
      el('circle', { cx: x, cy: y, r: r, fill: '#fff', opacity: .5, stroke: '#6f9fc4', 'stroke-width': .7 }, gg);
      el('circle', { cx: x - r * .3, cy: y - r * .3, r: r * .32, fill: '#fff', opacity: .95 }, gg);
    }
    // superficie rota por las burbujas
    for (var k = 0; k < 9; k++) { var bx = v.xl + 18 + k * (v.W - 36) / 8 + (k % 2) * 5; el('path', { d: 'M' + (bx - 7) + ' ' + nivel + ' q7 -' + (5 + (k % 3) * 2) + ' 14 0', fill: '#eaf4fb', stroke: '#fff', 'stroke-width': 1.3, opacity: .9 }, gg); }
    return gg;
  };
  // Vapor: velos blancos que suben y se deshacen
  K.vapor = function (p, x, y, w, h, op) {
    var gg = g(p, { filter: 'url(#cVaho)', opacity: op == null ? .7 : op });
    [[-.32, 1], [-.08, .8], [.14, 1.1], [.36, .7]].forEach(function (q, i) {
      var x0 = x + q[0] * w, hh = h * q[1], s = i % 2 ? 1 : -1;
      el('path', { d: 'M' + x0 + ' ' + y + ' C' + (x0 + s * 16) + ' ' + (y - hh * .3) + ' ' + (x0 - s * 18) + ' ' + (y - hh * .6) + ' ' + (x0 + s * 8) + ' ' + (y - hh), fill: 'none', stroke: '#c3d0da', 'stroke-width': 15 - i * 2, 'stroke-linecap': 'round' }, gg);
    });
    return gg;
  };

  // ───────────────────── Hilo, varilla y gota ─────────────────────
  K.hilo = function (p, x1, y1, x2, y2, lazo) {
    var gg = g(p);
    el('line', { x1: x1 + 2.5, y1: y1 + 3, x2: x2 + 2.5, y2: y2 + 3, stroke: '#1c2b38', 'stroke-width': 1.6, opacity: .12 }, gg);
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#f4f1e6', 'stroke-width': 1.7 }, gg);
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#8d8672', 'stroke-width': 1.7, 'stroke-dasharray': '1.2 2.2', opacity: .8 }, gg);
    if (lazo) { el('ellipse', { cx: x1, cy: y1 - 7, rx: 5, ry: 8, fill: 'none', stroke: '#f4f1e6', 'stroke-width': 1.8 }, gg); el('ellipse', { cx: x1, cy: y1 - 7, rx: 5, ry: 8, fill: 'none', stroke: '#8d8672', 'stroke-width': 1.8, 'stroke-dasharray': '1.2 2.2', opacity: .8 }, gg); }
    return gg;
  };
  // Varilla cromada horizontal desde la nuez (xn) hasta xf, con una muesca para el hilo
  K.varilla = function (p, xn, xf, y) {
    var gg = g(p, { filter: 'url(#kMuroC)' }), a = Math.min(xn, xf), b = Math.max(xn, xf);
    el('rect', { x: a, y: y - 4, width: b - a, height: 8, rx: 4, fill: 'url(#kCromoV)', stroke: '#4d5963', 'stroke-width': .6 }, gg);
    return gg;
  };
  K.gota = function (p, x, y, r) {
    el('path', { d: 'M' + x + ' ' + (y - r * 2.1) + ' C' + (x + r * 1.3) + ' ' + (y - r * .3) + ' ' + (x + r) + ' ' + (y + r) + ' ' + x + ' ' + (y + r) + ' C' + (x - r) + ' ' + (y + r) + ' ' + (x - r * 1.3) + ' ' + (y - r * .3) + ' ' + x + ' ' + (y - r * 2.1) + ' Z', fill: '#d9ecf8', stroke: '#5f93bb', 'stroke-width': .8, opacity: .95 }, p);
    el('circle', { cx: x - r * .3, cy: y, r: r * .3, fill: '#fff' }, p);
  };
  // Tapón de corcho de la boca central, con ranura para el hilo. (x, y): centro de la cara de abajo.
  K.corcho = function (p, x, y, o) {
    o = o || {}; var gg = g(p, o.giro ? { transform: 'rotate(' + o.giro + ' ' + x + ' ' + y + ')' } : {});
    if (!o.soloNudo) {
    el('path', { d: 'M' + (x - 26) + ' ' + y + ' L' + (x - 31) + ' ' + (y - 34) + ' Q' + (x - 31) + ' ' + (y - 37) + ' ' + (x - 28) + ' ' + (y - 37) + ' L' + (x + 28) + ' ' + (y - 37) + ' Q' + (x + 31) + ' ' + (y - 37) + ' ' + (x + 31) + ' ' + (y - 34) + ' L' + (x + 26) + ' ' + y + ' Z', fill: 'url(#cCorcho)', stroke: '#6a4a22', 'stroke-width': .8 }, gg);
    var s = 3;
    for (var i = 0; i < 26; i++) { s = (s * 9301 + 49297) % 233280; var a = s / 233280; s = (s * 9301 + 49297) % 233280; var b = s / 233280; el('ellipse', { cx: x - 23 + a * 46, cy: y - 4 - b * 29, rx: 1 + a * 1.6, ry: .7, fill: '#5e4220', opacity: .5 }, gg); }
    el('rect', { x: x - 28, y: y - 36, width: 56, height: 1.6, fill: '#f2d9ae', opacity: .8 }, gg);
    }
    if (o.nudo) {   // hilo que sube por delante del tapón y nudo en el centro de su cara frontal
      el('line', { x1: x + 1.2, y1: y - 24 + 1.5, x2: x + 1.2, y2: y, stroke: '#3d2a10', 'stroke-width': 1.6, opacity: .3 }, gg);
      el('line', { x1: x, y1: y - 26, x2: x, y2: y - 9, stroke: '#f4f1e6', 'stroke-width': 1.8 }, gg);
      el('line', { x1: x, y1: y - 26, x2: x, y2: y - 9, stroke: '#8d8672', 'stroke-width': 1.8, 'stroke-dasharray': '1.2 2.2', opacity: .8 }, gg);
      el('ellipse', { cx: x + 1, cy: y - 26.5, rx: 4.2, ry: 3.6, fill: '#3d2a10', opacity: .3 }, gg);
      el('ellipse', { cx: x, cy: y - 28, rx: 3.6, ry: 3.1, fill: '#f4f1e6', stroke: '#8d8672', 'stroke-width': .9 }, gg);
      el('path', { d: 'M' + (x - 2.6) + ' ' + (y - 28.6) + ' q2.6 2.4 5.2 -.4', fill: 'none', stroke: '#8d8672', 'stroke-width': .8 }, gg);
      el('path', { d: 'M' + (x - 2) + ' ' + (y - 30.4) + ' l-4.5 -4.5 M' + (x + 2) + ' ' + (y - 30.4) + ' l4 -5', fill: 'none', stroke: '#f4f1e6', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, gg);
      el('path', { d: 'M' + (x - 2) + ' ' + (y - 30.4) + ' l-4.5 -4.5 M' + (x + 2) + ' ' + (y - 30.4) + ' l4 -5', fill: 'none', stroke: '#8d8672', 'stroke-width': 1.5, 'stroke-dasharray': '1.2 2', opacity: .7 }, gg);
    }
    return gg;
  };

  // ───────────────────── Calorímetro escolar de aluminio, con corte ─────────────────────
  // (x, y): centro de la base en la encimera. Vaso exterior Ø 96 × 116 mm; vaso interior Ø 60 × 90 mm (250 mL),
  // colgado de un aro aislante; tapa de baquelita con boca central (tapón de corcho), agitador y sonda.
  // El tercio izquierdo se ve por fuera; el resto, en corte.
  // Devuelve la geometría y los grupos que cambian: el agua (K.calAgua), el agitador (K.calAgitador),
  // lo de dentro (geo.gDentro), la boca (K.calBoca) y el corte (K.calCorte, 0 = entero … 1 = abierto).
  K.calorimetro = function (p, o) {
    var x = o.x, y = o.y || APOYO, W = 192, H = 232, xl = x - W / 2, xr = x + W / 2, yt = y - H, gg = g(p), id = 'cc' + (++n);
    var CUT = x - 58, IW = 120, il = x - IW / 2, ir = x + IW / 2, iyt = yt + 8, iyb = iyt + 180;
    var geo = { x: x, y: y, yt: yt, iyb: iyb, iyt: iyt, il: il, ir: ir, tapa: yt - 16, xs: x + 44, xa: x - 49, fondo: iyb - 2.5, xl: xl, xr: xr, CUT: CUT, W: W, H: H, g: gg };
    K.sombra(gg, x, W, .36);
    var c = g(gg, { filter: 'url(#kMuro)' });
    // ── interior en corte (todo el ancho; luego el exterior tapa el tercio izquierdo) ──
    el('rect', { x: xl + 3, y: yt + 2, width: W - 6, height: H - 6, fill: 'url(#cAluInt)' }, c);
    el('rect', { x: xl - 5, y: geo.tapa, width: W + 10, height: 16, rx: 3.5, fill: '#1b2025' }, c);                                          // sombra de la tapa en la pared
    el('rect', { x: xl + 3, y: yt + 2, width: W - 6, height: H - 6, fill: '#1c2b38', opacity: .16 }, gg);
    el('rect', { x: xl + 3, y: y - 30, width: W - 6, height: 26, fill: '#1c2b38', opacity: .12 }, gg);
    // paredes cortadas del vaso exterior (rayado de sección)
    el('rect', { x: xr - 5, y: yt, width: 5, height: H, fill: 'url(#cRaya)', stroke: '#3f4a53', 'stroke-width': .8 }, gg);
    el('rect', { x: xl, y: y - 6, width: W, height: 6, fill: 'url(#cRaya)', stroke: '#3f4a53', 'stroke-width': .8 }, gg);
    // taco aislante que centra el vaso interior (poliestireno), al fondo
    el('rect', { x: x - 34, y: iyb + 1, width: 68, height: y - 7 - iyb, rx: 2, fill: 'url(#cPoli)', stroke: '#9aa6b0', 'stroke-width': .7 }, gg);
    for (var i = 0; i < 30; i++) el('circle', { cx: x - 30 + (i * 37 % 60), cy: iyb + 5 + (i * 53 % (y - 15 - iyb)), r: 1.5, fill: 'none', stroke: '#aab4bc', 'stroke-width': .5 }, gg);
    // vaso interior: pared trasera vista por dentro
    el('rect', { x: il + 2.5, y: iyt, width: IW - 5, height: 180 - 2.5, fill: 'url(#cVasoInt)' }, gg);
    el('rect', { x: il + 2.5, y: iyt, width: IW - 5, height: 10, fill: '#1c2b38', opacity: .1 }, gg);
    geo.gAgua = g(gg);
    geo.gAgit = g(gg);
    geo.gDentro = g(gg);
    // sonda del termómetro
    el('rect', { x: geo.xs - 3, y: geo.tapa - 30, width: 6, height: iyb - 44 - (geo.tapa - 30), fill: 'url(#cInox)', stroke: '#55616b', 'stroke-width': .4 }, gg);
    el('path', { d: 'M' + (geo.xs - 3) + ' ' + (iyb - 44) + ' l3 7 l3 -7 z', fill: '#aeb8c0', stroke: '#55616b', 'stroke-width': .4 }, gg);
    geo.gFrente = g(gg);
    // paredes cortadas del vaso interior y su pestaña (rayadas: están en el plano del corte)
    var pared = 'M' + (il - 9) + ' ' + iyt + ' L' + (il + 2.5) + ' ' + iyt + ' L' + (il + 2.5) + ' ' + (iyb - 2.5) + ' L' + (ir - 2.5) + ' ' + (iyb - 2.5) + ' L' + (ir - 2.5) + ' ' + iyt + ' L' + (ir + 9) + ' ' + iyt + ' L' + (ir + 9) + ' ' + (iyt - 2.5) + ' L' + ir + ' ' + (iyt - 2.5) + ' L' + ir + ' ' + iyb + ' L' + il + ' ' + iyb + ' L' + il + ' ' + (iyt - 2.5) + ' L' + (il - 9) + ' ' + (iyt - 2.5) + ' Z';
    el('path', { d: pared, fill: '#e9edf0' }, gg); el('path', { d: pared, fill: 'url(#cRaya)', opacity: .8, stroke: '#3f4a53', 'stroke-width': .8 }, gg);
    // aro aislante (corcho) entre los dos vasos
    [[xl + 4, il - 9 - (xl + 4)], [ir + 9, xr - 5 - (ir + 9)]].forEach(function (q) {
      el('rect', { x: q[0], y: yt + 1, width: q[1], height: 14, fill: 'url(#cCorcho)', stroke: '#6a4a22', 'stroke-width': .6 }, gg);
      el('rect', { x: q[0], y: yt + 1, width: q[1], height: 14, fill: 'url(#cRaya)', opacity: .22 }, gg);
    });
    // ── exterior: tercio izquierdo sin cortar (al cargar se ve entero y el corte se abre) ──
    geo.clip = el('rect', { x: xl - 6, y: yt - 6, width: CUT - xl + 6, height: H + 12 });
    el('clipPath', { id: id }, gg).appendChild(geo.clip);
    var e = g(gg, { 'clip-path': 'url(#' + id + ')' });
    el('path', { d: 'M' + xl + ' ' + yt + ' L' + (xr) + ' ' + yt + ' L' + xr + ' ' + (y - 8) + ' Q' + xr + ' ' + y + ' ' + (xr - 8) + ' ' + y + ' L' + (xl + 8) + ' ' + y + ' Q' + xl + ' ' + y + ' ' + xl + ' ' + (y - 8) + ' Z', fill: 'url(#cAluExt)', stroke: '#55616b', 'stroke-width': .9 }, e);
    el('rect', { x: xl, y: yt, width: W, height: H, fill: 'url(#cCepillo)' }, e);
    el('rect', { x: xl - 2, y: yt - 2, width: W + 4, height: 7, rx: 3.5, fill: 'url(#kAlu)', stroke: '#55616b', 'stroke-width': .7 }, e);   // borde rebordeado
    el('rect', { x: xl, y: yt + 30, width: W, height: 1.2, fill: '#5b6670', opacity: .5 }, e); el('rect', { x: xl, y: yt + 31.4, width: W, height: 1, fill: '#fff', opacity: .7 }, e);
    el('rect', { x: xl, y: y - 26, width: W, height: 1.2, fill: '#5b6670', opacity: .5 }, e); el('rect', { x: xl, y: y - 24.6, width: W, height: 1, fill: '#fff', opacity: .7 }, e);
    el('rect', { x: xl, y: y - 12, width: W, height: 12, fill: '#1c2b38', opacity: .14 }, e);
    // placa grabada en el exterior
    el('rect', { x: xl + 7, y: yt + 74, width: 34, height: 86, rx: 2, fill: '#eef1f3', stroke: '#7c8791', 'stroke-width': .6, opacity: .9 }, e);
    txt(e, xl + 20, yt + 154, o.rotEq || 'EQUIVALENTE EN AGUA', { 'font-size': 6.3, 'font-weight': 700, 'letter-spacing': .3, transform: 'rotate(-90 ' + (xl + 20) + ' ' + (yt + 154) + ')' });
    txt(e, xl + 34, yt + 154, '12 g', { 'font-size': 12, 'font-weight': 750, transform: 'rotate(-90 ' + (xl + 34) + ' ' + (yt + 154) + ')' });
    // canto del corte: chapa vista de canto, con brillo, y la sombra que echa hacia dentro
    geo.canto = g(gg);
    el('rect', { x: -2.5, y: yt - 2, width: 2.5, height: H + 2, fill: '#f6f8f9', stroke: '#4d5963', 'stroke-width': .6 }, geo.canto);
    el('rect', { x: 0, y: yt + 16, width: 5, height: H - 22, fill: '#1c2b38', opacity: .13 }, geo.canto);
    // ── tapa de baquelita ──
    var ty = geo.tapa;
    el('rect', { x: il + 4, y: yt - 2, width: IW - 8, height: 9, fill: '#1b2025', stroke: '#0b0e11', 'stroke-width': .6 }, gg);                // resalte que encaja
    el('rect', { x: xl - 5, y: ty, width: W + 10, height: 16, rx: 3.5, fill: 'url(#cBaq)', stroke: '#0b0e11', 'stroke-width': .8 }, gg);
    el('rect', { x: xl - 5, y: ty, width: W + 10, height: 16, rx: 3.5, fill: 'url(#cBaqH)', opacity: .55 }, gg);
    el('rect', { x: xl - 2, y: ty + 1.4, width: W + 4, height: 1.6, rx: .8, fill: '#fff', opacity: .45 }, gg);
    geo.gBoca = g(gg);
    // pasamuros del agitador y de la sonda, y cabeza de la sonda
    el('rect', { x: geo.xa - 5, y: ty - 4, width: 10, height: 5, rx: 1.5, fill: '#30373d', stroke: '#0b0e11', 'stroke-width': .5 }, gg);
    el('rect', { x: geo.xs - 5, y: ty - 4, width: 10, height: 5, rx: 1.5, fill: '#30373d', stroke: '#0b0e11', 'stroke-width': .5 }, gg);
    el('rect', { x: geo.xs - 6.5, y: ty - 64, width: 13, height: 36, rx: 4, fill: 'url(#cBaqH)', stroke: '#0b0e11', 'stroke-width': .7 }, gg);
    el('rect', { x: geo.xs - 4.5, y: ty - 61, width: 2, height: 30, rx: 1, fill: '#fff', opacity: .3 }, gg);
    geo.gPomo = g(gg);
    geo.cable = [geo.xs, ty - 64];
    K.calCorte(geo, 1); K.calAgitador(geo, 14); K.calBoca(geo, { tapon: true });
    return geo;
  };
  // Agua del vaso interior. nivel: altura de la superficie sobre el fondo (px); null = vacío. caliente: 0…1 (tinte)
  K.calAgua = function (geo, nivel) {
    var a = geo.gAgua, f = geo.gFrente, w = geo.ir - geo.il - 5, x = geo.il + 2.5;
    while (a.firstChild) a.removeChild(a.firstChild); while (f.firstChild) f.removeChild(f.firstChild);
    if (nivel == null || nivel < .5) return;
    var ya = geo.fondo - Math.min(nivel, 176), h = geo.fondo - ya;
    el('rect', { x: x, y: ya, width: w, height: h, fill: 'url(#cAguaCal)' }, a);
    el('rect', { x: x, y: ya, width: w, height: h, fill: '#6fa3cc', opacity: .16 }, a);
    el('rect', { x: x, y: ya, width: w, height: h, fill: '#8fbfe0', opacity: .16 }, f);
    el('line', { x1: x, y1: ya, x2: x + w, y2: ya, stroke: '#fff', 'stroke-width': 1.6, opacity: .95 }, f);
    el('line', { x1: x, y1: ya + 2, x2: x + w, y2: ya + 2, stroke: '#4f86b3', 'stroke-width': .8, opacity: .7 }, f);
  };
  // Agitador: varilla que atraviesa la tapa, aro (de frente, una barra) y pomo. ag: altura del aro sobre el fondo (px)
  K.CAL_VARILLA = 235.5;
  K.calAgitador = function (geo, ag) {
    var a = geo.gAgit, pm = geo.gPomo, ya = geo.fondo - ag, yv = ya - K.CAL_VARILLA;
    while (a.firstChild) a.removeChild(a.firstChild); while (pm.firstChild) pm.removeChild(pm.firstChild);
    el('rect', { x: geo.xa - 2, y: geo.tapa + 16, width: 4, height: ya - geo.tapa - 16, fill: 'url(#cInox)', stroke: '#55616b', 'stroke-width': .4 }, a);
    el('rect', { x: geo.xa - 2, y: ya - 2, width: 82, height: 4, rx: 2, fill: 'url(#kCromoV)', stroke: '#55616b', 'stroke-width': .4 }, a);
    el('rect', { x: geo.xa - 2, y: yv, width: 4, height: geo.tapa - 3 - yv, fill: 'url(#cInox)', stroke: '#55616b', 'stroke-width': .4 }, pm);
    el('ellipse', { cx: geo.xa, cy: yv - 6, rx: 11, ry: 9, fill: 'url(#cBaq)', stroke: '#0b0e11', 'stroke-width': .7 }, pm);
    el('ellipse', { cx: geo.xa - 3.5, cy: yv - 9.5, rx: 4, ry: 2.2, fill: '#fff', opacity: .4 }, pm);
    geo.pomo = [geo.xa, yv - 6];
  };
  // Boca central: casquillo y, si está, el tapón (o.nudo: el hilo sube por delante y se anuda en su cara frontal)
  K.calBoca = function (geo, o) {
    var b = geo.gBoca, x = geo.x, ty = geo.tapa;
    while (b.firstChild) b.removeChild(b.firstChild);
    if (o.tapon) {
      K.corcho(b, x, ty + 14, {});
      el('rect', { x: x - 33, y: ty - 5, width: 66, height: 7, rx: 2, fill: 'url(#cBaq)', stroke: '#0b0e11', 'stroke-width': .6 }, b);
      el('rect', { x: x - 33, y: ty + 2, width: 66, height: 14, fill: 'url(#cBaq)' }, b);
      el('rect', { x: x - 30, y: ty - 4, width: 60, height: 1.2, fill: '#fff', opacity: .35 }, b);
      if (o.nudo) { var id = 'ccn' + (++n); el('clipPath', { id: id }, b).appendChild(el('rect', { x: x - 20, y: ty - 40, width: 40, height: 35 })); K.corcho(g(b, { 'clip-path': 'url(#' + id + ')' }), x, ty + 14, { nudo: true, soloNudo: true }); }
    } else {
      el('rect', { x: x - 33, y: ty - 5, width: 66, height: 6, rx: 2, fill: 'url(#cBaq)', stroke: '#0b0e11', 'stroke-width': .6 }, b);
      el('rect', { x: x - 27, y: ty - 5, width: 54, height: 21, fill: '#0a0d10' }, b);
      el('rect', { x: x - 27, y: ty + 9, width: 54, height: 7, fill: '#4b5863', opacity: .8 }, b);
      el('rect', { x: x - 27, y: ty - 5, width: 3, height: 21, fill: '#fff', opacity: .12 }, b);
    }
  };
  K.calCorte = function (geo, u) {
    var cx = geo.xr + 4 - u * (geo.xr + 4 - geo.CUT);
    geo.clip.setAttribute('width', cx - geo.xl + 6);
    geo.canto.setAttribute('transform', 'translate(' + cx + ',0)');
    geo.canto.setAttribute('opacity', u < .02 ? 0 : 1);
  };

  // ───────────────────── Termómetro digital de sonda (0,1 °C) ─────────────────────
  // (x, y): centro de la base. Caja de 94 × 140 px; el cable sale por arriba. La pantalla se pinta con K.termoPantalla.
  K.termoDigital = function (p, o) {
    var x = o.x, y = o.y || APOYO, w = 94, h = 140, gg = g(p), x0 = x - w / 2, y0 = y - h - 2;
    K.sombra(gg, x, w, .32);
    var c = g(gg, { filter: 'url(#kMuro)' });
    el('rect', { x: x0 + 10, y: y - 6, width: w - 20, height: 6, rx: 2, fill: '#15191d' }, c);
    el('rect', { x: x0, y: y0, width: w, height: h, rx: 10, fill: 'url(#kCaja)', stroke: '#7c8a96', 'stroke-width': .9 }, c);
    el('rect', { x: x0 + 3, y: y0 + 2, width: w - 6, height: 2, rx: 1, fill: '#fff' }, gg);
    el('rect', { x: x0 + 2, y: y0 + 9, width: 3, height: h - 18, rx: 1.5, fill: '#fff', opacity: .7 }, gg);
    el('rect', { x: x0 + w - 4.5, y: y0 + 9, width: 2.5, height: h - 18, rx: 1.2, fill: '#6f7c87', opacity: .35 }, gg);
    // ventana: marco oscuro, cristal y pantalla de cuarzo
    el('rect', { x: x0 + 6, y: y0 + 9, width: w - 12, height: 58, rx: 6, fill: 'url(#kCajaOsc)', stroke: '#10151a', 'stroke-width': .8 }, gg);
    el('rect', { x: x0 + 10, y: y0 + 13, width: w - 20, height: 50, rx: 3, fill: '#0c1013' }, gg);
    el('rect', { x: x0 + 12, y: y0 + 15, width: w - 24, height: 46, rx: 2, fill: 'url(#kLCD)' }, gg);
    el('rect', { x: x0 + 12, y: y0 + 15, width: w - 24, height: 5, fill: '#10181f', opacity: .14 }, gg);
    var pant = g(gg);
    el('path', { d: 'M' + (x0 + 14) + ' ' + (y0 + 59) + ' L' + (x0 + 14) + ' ' + (y0 + 17) + ' L' + (x0 + 40) + ' ' + (y0 + 17), fill: 'none', stroke: '#fff', 'stroke-width': 1, opacity: .35 }, gg);
    txt(gg, x, y0 + 80, o.rotulo || 'TERMÓMETRO', { 'font-size': 7, 'font-weight': 700, 'letter-spacing': .8, 'text-anchor': 'middle', fill: '#3a4855' });
    var teclas = [];
    [['ON', 0], ['HOLD', 1]].forEach(function (q) {
      var bx = x0 + 9 + q[1] * 39, b = g(gg);
      el('rect', { x: bx, y: y0 + 90, width: 37, height: 21, rx: 4.5, fill: '#aab4bc' }, b);
      el('rect', { x: bx, y: y0 + 88, width: 37, height: 21, rx: 4.5, fill: 'url(#kEsmalte)', stroke: '#7c8a96', 'stroke-width': .8 }, b);
      txt(b, bx + 18.5, y0 + 102, q[0], { 'font-size': 9, 'font-weight': 700, 'text-anchor': 'middle' });
      el('rect', { x: bx - 1, y: y0 + 84, width: 39, height: 30, fill: '#fff', opacity: 0 }, b);
      el('rect', { 'class': 'foco', x: bx - 2, y: y0 + 85, width: 41, height: 28, rx: 6, fill: 'none', stroke: '#005a80', 'stroke-width': 2.4, 'stroke-dasharray': '5 3' }, b);
      teclas.push(b);
    });
    txt(gg, x, y0 + 123, 'd = 0,1 °C', { 'font-size': 10, 'font-weight': 650, 'text-anchor': 'middle', fill: '#3a4855' });
    txt(gg, x, y0 + 134, '± 0,2 °C', { 'font-size': 8.6, 'text-anchor': 'middle', fill: '#55616b' });
    el('rect', { x: x - 6, y: y0 - 7, width: 12, height: 8, rx: 2, fill: '#22282d' }, c);
    return { g: gg, cable: [x, y0 - 7], pant: pant, x0: x0, y0: y0, w: w, on: teclas[0], hold: teclas[1] };
  };
  // Cifras centradas en el cristal (38 px de ancho con cuatro cifras; el cristal mide 70), FIJO / HOLD y °C debajo
  K.termoPantalla = function (td, o) {
    var p = td.pant, x0 = td.x0, y0 = td.y0, w = td.w;
    while (p.firstChild) p.removeChild(p.firstChild);
    if (!o.on) return;
    var s = o.lectura, ancho = 0;
    for (var i = 0; i < s.length; i++) ancho += s[i] === ',' ? 21 * .13 * 2.4 : 21 * .76;
    ancho -= 21 * .24;
    K.lcd(p, x0 + w / 2 + ancho / 2 + 1, y0 + 20, s, 21);
    txt(p, x0 + w - 17, y0 + 56, '°C', { 'text-anchor': 'end', 'font-size': 10.5, 'font-weight': 700, fill: '#161d17' });
    if (o.hold) txt(p, x0 + 17, y0 + 56, 'HOLD', { 'font-size': 6.6, 'font-weight': 700, 'letter-spacing': .5, fill: '#161d17' });
    else if (o.estable) txt(p, x0 + 17, y0 + 56, o.rotFijo || 'FIJO', { 'font-size': 6.6, 'font-weight': 700, 'letter-spacing': .5, fill: '#161d17' });
  };
  K.cable = function (p, d) {
    var gg = g(p);
    el('path', { d: d, fill: 'none', stroke: '#1c2b38', 'stroke-width': 6, opacity: .12, transform: 'translate(5,7)', filter: 'url(#kS3)' }, gg);
    el('path', { d: d, fill: 'none', stroke: '#15191d', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, gg);
    el('path', { d: d, fill: 'none', stroke: '#6b7781', 'stroke-width': .9, opacity: .8, transform: 'translate(-.7,-.9)' }, gg);
    return gg;
  };
  // Mano que agarra (cursor de arrastre)
  K.mano = function (p, x, y) {
    var gg = g(p, { transform: 'translate(' + x + ',' + y + ')' });
    el('circle', { cx: 0, cy: 0, r: 17, fill: '#fff', stroke: '#005a80', 'stroke-width': 2, filter: 'url(#kSomb)' }, gg);
    el('path', { d: 'M-6 6 L-6 -3 M-2 6 L-2 -6 M2 6 L2 -6 M6 6 L6 -3 M-8.5 2 Q-9 9 0 9.5 Q8.5 9 8.5 2', fill: 'none', stroke: '#005a80', 'stroke-width': 2.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gg);
    return gg;
  };

  // ───────────────────── Cilindros de metal con armella (Ø 25 mm) ─────────────────────
  // El dibujo es el del cilindro torneado de la biblioteca (práctica de Arquímedes) a escala 0,7, con tres metales más.
  // (x, y): punto del que cuelga (la armella). h: alto del cuerpo en px del banco. La base queda en y + K.CIL_CAB + h.
  var METAL = {
    al: { f: 'cmAl', borde: '#4b555e', raya: '#2b343b', luz: .55, letra: '#3b464f', aro: '#56616b' },
    acero: { f: 'cmAcero', borde: '#363f46', raya: '#20282e', luz: .55, letra: '#2b343b', aro: '#4b555e' },
    laton: { f: 'cmLaton', borde: '#5a4311', raya: '#4f3b0c', luz: .6, letra: '#4f3b0c', aro: '#6a5016' },
    cobre: { f: 'cmCobre', borde: '#5f2d14', raya: '#57270f', luz: .5, letra: '#57270f', aro: '#703a1e' },
    cinc: { f: 'cmCinc', borde: '#48535b', raya: '#39434a', luz: .3, letra: '#333d44', aro: '#55616a' },
    estano: { f: 'cmEstano', borde: '#5d6468', raya: '#4d5458', luz: .7, letra: '#454c50', aro: '#6b7276' }
  };
  K.CIL_CAB = 11.2; K.CIL_W = 50.4;
  K.defsMetales = function (svg) {
    var d = el('defs', {}, svg);
    function grad(id, stops) { var gr = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 1, y2: 0 }, d); stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1] }, gr); }); }
    grad('cmAl', [[0, '#6f7a84'], [.08, '#a7b1b9'], [.22, '#e9edf0'], [.31, '#fbfcfd'], [.42, '#d5dbe0'], [.62, '#a3adb5'], [.82, '#c4ccd2'], [.93, '#9ba5ae'], [1, '#68737d']]);
    grad('cmAcero', [[0, '#454f57'], [.08, '#8a96a0'], [.2, '#dfe5e9'], [.29, '#ffffff'], [.4, '#b3bdc4'], [.54, '#77838d'], [.66, '#5f6b75'], [.8, '#b0bac1'], [.92, '#d9dfe3'], [1, '#48525a']]);
    grad('cmLaton', [[0, '#63490f'], [.08, '#a8832f'], [.2, '#e9cf80'], [.3, '#fff5c9'], [.4, '#e0bf62'], [.55, '#a9842e'], [.68, '#8f6c1f'], [.8, '#d2b25c'], [.92, '#b8943c'], [1, '#664c12']]);
    grad('cmCobre', [[0, '#6a3015'], [.08, '#ac5c35'], [.2, '#e9a179'], [.3, '#ffd8be'], [.4, '#d98556'], [.55, '#ad5d36'], [.68, '#934a27'], [.8, '#cf855c'], [.92, '#b7663f'], [1, '#6c3117']]);
    grad('cmCinc', [[0, '#56626b'], [.1, '#8a96a0'], [.24, '#bcc6ce'], [.33, '#cfd8de'], [.5, '#a4b0b9'], [.7, '#87949e'], [.88, '#9eaab3'], [1, '#525d66']]);
    grad('cmEstano', [[0, '#7b8185'], [.08, '#b7bdc0'], [.2, '#eff1f1'], [.3, '#ffffff'], [.42, '#e0e4e5'], [.6, '#b6bcbf'], [.8, '#d8dcdd'], [.93, '#b1b7ba'], [1, '#767c80']]);
  };
  K.cilindro = function (p, x, y, mat, h, etiqueta) {
    var m = METAL[mat] || METAL.al, s = .7, gg = g(p, { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }), CW = 72, H = h / s, t = 16, b = t + H, mm, i;
    // armella
    el('circle', { cx: 0, cy: 8, r: 5, fill: 'none', stroke: '#27313a', 'stroke-width': 3.3 }, gg);
    el('circle', { cx: 0, cy: 8, r: 5, fill: 'none', stroke: '#8c98a2', 'stroke-width': 2.2 }, gg);
    el('path', { d: 'M-4.6 6.1 A5 5 0 0 1 .5 3', fill: 'none', stroke: '#f6f8f9', 'stroke-width': .95, 'stroke-linecap': 'round' }, gg);
    el('rect', { x: -3, y: 12.5, width: 6, height: 4, fill: 'url(#cmAl)', stroke: '#3f4950', 'stroke-width': .5 }, gg);
    // cuerpo torneado: chaflanes, rayas grabadas cada 10 mm y reflejos
    el('rect', { x: -CW / 2, y: t, width: CW, height: H, rx: 3, fill: 'url(#' + m.f + ')', stroke: m.borde, 'stroke-width': .9 }, gg);
    if (mat === 'cinc') for (i = 0; i < 9; i++) el('path', { d: 'M' + (-CW / 2 + 4 + i * 8) + ' ' + (t + 4 + (i * 37 % 20)) + ' l' + (5 + i % 3 * 3) + ' ' + (9 + i % 4 * 5) + ' l-' + (4 + i % 2 * 3) + ' ' + (10 + i % 3 * 6), fill: 'none', stroke: '#e6edf2', 'stroke-width': .7, opacity: .35 }, gg);   // flor del cinc
    el('rect', { x: -CW / 2 + .6, y: t + .5, width: CW - 1.2, height: 3.4, rx: 1.7, fill: '#fff', opacity: m.luz }, gg);
    el('rect', { x: -CW / 2 + .6, y: b - 3.9, width: CW - 1.2, height: 3.4, rx: 1.7, fill: '#0d1216', opacity: .3 }, gg);
    for (mm = 10; mm * 2 / s < H - 2; mm += 10) {
      var yy = b - mm * 2 / s;
      el('line', { x1: -CW / 2 + .8, y1: yy, x2: CW / 2 - .8, y2: yy, stroke: m.raya, 'stroke-width': .8, opacity: .7 }, gg);
      el('line', { x1: -CW / 2 + .8, y1: yy + 1, x2: CW / 2 - .8, y2: yy + 1, stroke: '#fff', 'stroke-width': .6, opacity: .6 }, gg);
    }
    el('rect', { x: -CW / 2 + 13, y: t + 5, width: 2, height: Math.max(2, H - 10), fill: '#fff', opacity: mat === 'cinc' ? .25 : .5 }, gg);
    el('rect', { x: CW / 2 - 9, y: t + 5, width: 3, height: Math.max(2, H - 10), fill: '#0d1216', opacity: .08 }, gg);
    if (etiqueta != null) {
      var largo = String(etiqueta).length > 1, ry = t + 13;
      el(largo ? 'rect' : 'circle', largo ? { x: 3, y: ry - 8.5, width: 27, height: 17, rx: 8.5, fill: 'none', stroke: m.aro, 'stroke-width': .9, opacity: .85 } : { cx: 16, cy: ry, r: 8.5, fill: 'none', stroke: m.aro, 'stroke-width': .9, opacity: .85 }, gg);
      txt(gg, 16.5, ry + 5, String(etiqueta), { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: m.letra });
    }
    return gg;
  };

  // ───────────────────── Gafas de seguridad colgadas de un gancho ─────────────────────
  // (x, y): tornillo del gancho en la pared. o.puestas: solo queda el gancho.
  K.gafas = function (p, x, y, o) {
    o = o || {}; var gg = g(p);
    var c = g(gg, { filter: 'url(#kMuroC)' });
    el('circle', { cx: x, cy: y, r: 6.5, fill: 'url(#kAlu)', stroke: '#55616b', 'stroke-width': .7 }, c);
    el('path', { d: 'M' + x + ' ' + y + ' l0 9 q0 7 7 7 q6 0 6 -6', fill: 'none', stroke: '#4d5963', 'stroke-width': 4.4, 'stroke-linecap': 'round' }, c);
    el('path', { d: 'M' + x + ' ' + y + ' l0 9 q0 7 7 7 q6 0 6 -6', fill: 'none', stroke: '#dfe5e9', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, gg);
    el('circle', { cx: x, cy: y, r: 2, fill: '#6f7c86' }, gg); el('line', { x1: x - 1.4, y1: y + 1, x2: x + 1.4, y2: y - 1, stroke: '#3f4a53', 'stroke-width': .8 }, gg);
    if (o.puestas) return gg;
    var gx = x + 6, gy = y + 46, w = 96, h = 40, G = g(gg, { filter: 'url(#kMuroC)' });
    // cinta elástica que cuelga del gancho
    el('path', { d: 'M' + (gx - w / 2 + 4) + ' ' + (gy - 2) + ' Q' + (gx - 20) + ' ' + (gy - 22) + ' ' + (gx + 1) + ' ' + (y + 17) + ' Q' + (gx + 22) + ' ' + (gy - 22) + ' ' + (gx + w / 2 - 4) + ' ' + (gy - 2), fill: 'none', stroke: '#1f5f9e', 'stroke-width': 7, 'stroke-linecap': 'round' }, G);
    el('path', { d: 'M' + (gx - w / 2 + 4) + ' ' + (gy - 2) + ' Q' + (gx - 20) + ' ' + (gy - 22) + ' ' + (gx + 1) + ' ' + (y + 17) + ' Q' + (gx + 22) + ' ' + (gy - 22) + ' ' + (gx + w / 2 - 4) + ' ' + (gy - 2), fill: 'none', stroke: '#8cc4ee', 'stroke-width': 1, 'stroke-dasharray': '2 3', opacity: .7 }, gg);
    // montura panorámica de vinilo transparente, con ventilación y puente
    var d = 'M' + (gx - w / 2) + ' ' + (gy + 4) + ' Q' + (gx - w / 2) + ' ' + (gy - 8) + ' ' + (gx - w / 2 + 14) + ' ' + (gy - 9) + ' L' + (gx - 9) + ' ' + (gy - 10) + ' Q' + gx + ' ' + (gy - 6) + ' ' + (gx + 9) + ' ' + (gy - 10) + ' L' + (gx + w / 2 - 14) + ' ' + (gy - 9) + ' Q' + (gx + w / 2) + ' ' + (gy - 8) + ' ' + (gx + w / 2) + ' ' + (gy + 4) + ' L' + (gx + w / 2 - 3) + ' ' + (gy + h - 20) + ' Q' + (gx + w / 2 - 6) + ' ' + (gy + h - 10) + ' ' + (gx + w / 2 - 18) + ' ' + (gy + h - 10) + ' L' + (gx + 15) + ' ' + (gy + h - 10) + ' Q' + (gx + 6) + ' ' + (gy + h - 11) + ' ' + gx + ' ' + (gy + 8) + ' Q' + (gx - 6) + ' ' + (gy + h - 11) + ' ' + (gx - 15) + ' ' + (gy + h - 10) + ' L' + (gx - w / 2 + 18) + ' ' + (gy + h - 10) + ' Q' + (gx - w / 2 + 6) + ' ' + (gy + h - 10) + ' ' + (gx - w / 2 + 3) + ' ' + (gy + h - 20) + ' Z';
    el('path', { d: d, fill: '#dff0fa', 'fill-opacity': .72, stroke: '#5f7f96', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, G);
    el('path', { d: d, fill: 'none', stroke: '#fff', 'stroke-width': .8, opacity: .9, transform: 'translate(0,1.6)' }, gg);
    el('path', { d: 'M' + (gx - w / 2 + 12) + ' ' + (gy - 3) + ' L' + (gx - 16) + ' ' + (gy - 4) + ' L' + (gx - 26) + ' ' + (gy + 16) + ' L' + (gx - w / 2 + 10) + ' ' + (gy + 12) + ' Z', fill: '#fff', opacity: .6 }, gg);
    el('path', { d: 'M' + (gx + 16) + ' ' + (gy - 3) + ' L' + (gx + 30) + ' ' + (gy - 3) + ' L' + (gx + 22) + ' ' + (gy + 14) + ' L' + (gx + 12) + ' ' + (gy + 12) + ' Z', fill: '#fff', opacity: .45 }, gg);
    [-1, 1].forEach(function (k) { for (var i = 0; i < 3; i++) el('rect', { x: gx + k * (w / 2 - 6) - 1.5, y: gy - 2 + i * 6, width: 3, height: 3.6, rx: 1.2, fill: '#5f7f96', opacity: .8 }, gg); });
    el('rect', { x: gx - w / 2 - 3, y: gy - 6, width: 7, height: 12, rx: 2, fill: '#1f5f9e', stroke: '#123f6b', 'stroke-width': .6 }, gg);
    el('rect', { x: gx + w / 2 - 4, y: gy - 6, width: 7, height: 12, rx: 2, fill: '#1f5f9e', stroke: '#123f6b', 'stroke-width': .6 }, gg);
    return gg;
  };

  // ───────────────────── Agua que hierve y vapor, con movimiento ─────────────────────
  // fuerza: 0…1. Las burbujas nacen en el fondo, crecen al subir y rompen la superficie.
  K.hervor = function (p, v, nivel, fuerza, quieto) {
    var gg = g(p), s = 7, N = Math.round(10 + 36 * fuerza), i;
    function az() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    function anim(nodo, attr, vals, dur, ini) { el('animate', { attributeName: attr, values: vals, dur: dur.toFixed(2) + 's', begin: (-ini).toFixed(2) + 's', repeatCount: 'indefinite' }, nodo); }
    for (i = 0; i < N; i++) {
      var a = az(), b = az(), x = v.xl + 12 + a * (v.W - 24), y0 = v.yb - 10, r1 = (2.2 + 3.4 * b) * (.5 + .5 * fuerza), dur = .7 + az() * .9, ini = az() * dur;
      if (quieto) { var yq = y0 - b * b * (y0 - nivel - 6); el('circle', { cx: x, cy: yq, r: 1.2 + r1 * (y0 - yq) / (y0 - nivel), fill: '#fff', opacity: .5, stroke: '#6f9fc4', 'stroke-width': .7 }, gg); continue; }
      var c = el('circle', { cx: x, cy: y0, r: 1, fill: '#fff', 'fill-opacity': .5, stroke: '#6f9fc4', 'stroke-width': .7 }, gg);
      anim(c, 'cy', y0 + ';' + (nivel + 3), dur, ini); anim(c, 'r', '.8;' + r1.toFixed(1), dur, ini);
      anim(c, 'cx', x + ';' + (x + (az() - .5) * 10).toFixed(1) + ';' + x, dur, ini);
    }
    var M = Math.round(4 + 6 * fuerza);
    for (i = 0; i < M; i++) {
      var bx = v.xl + 18 + i * (v.W - 36) / (M - 1) + (i % 2) * 5, hh = (4 + (i % 3) * 2.5) * (.5 + .5 * fuerza), pa = el('path', { d: 'M' + (bx - 7) + ' ' + nivel + ' q7 -' + hh + ' 14 0', fill: '#eaf4fb', stroke: '#fff', 'stroke-width': 1.3, opacity: .9 }, gg);
      if (!quieto) { var du = .5 + az() * .5; anim(pa, 'd', 'M' + (bx - 7) + ' ' + nivel + ' q7 0 14 0;M' + (bx - 7) + ' ' + nivel + ' q7 -' + hh + ' 14 0;M' + (bx - 7) + ' ' + nivel + ' q7 0 14 0', du, az() * du); }
    }
    return gg;
  };
  // Vapor: velos blancos que suben y se deshacen. Sobre azulejo blanco se ve por su sombra azulada y por el movimiento.
  K.vaho = function (p, x, y, w, h, op, quieto) {
    var gg = g(p, { filter: 'url(#cVaho)', opacity: op == null ? .7 : op, 'pointer-events': 'none' });
    [[-.34, 1, 0], [-.1, .8, 1.3], [.12, 1.1, .6], [.36, .7, 2], [-.2, .9, 2.6], [.24, .85, 3.3]].forEach(function (q, i) {
      var x0 = x + q[0] * w, hh = h * q[1], s = i % 2 ? 1 : -1;
      var pa = el('path', { d: 'M' + x0 + ' ' + y + ' C' + (x0 + s * 16) + ' ' + (y - hh * .3) + ' ' + (x0 - s * 18) + ' ' + (y - hh * .6) + ' ' + (x0 + s * 8) + ' ' + (y - hh), fill: 'none', stroke: i % 3 ? '#b4c4d0' : '#ffffff', 'stroke-width': 16 - (i % 4) * 2, 'stroke-linecap': 'round' }, gg);
      if (quieto) { if (i > 3) pa.setAttribute('opacity', 0); return; }
      el('animateTransform', { attributeName: 'transform', type: 'translate', values: '0 ' + (hh * .35).toFixed(0) + ';' + (s * 7) + ' ' + (-hh * .4).toFixed(0), dur: '3.8s', begin: (-q[2]) + 's', repeatCount: 'indefinite' }, pa);
      el('animate', { attributeName: 'opacity', values: '0;.95;.7;0', dur: '3.8s', begin: (-q[2]) + 's', repeatCount: 'indefinite' }, pa);
    });
    return gg;
  };
})();
