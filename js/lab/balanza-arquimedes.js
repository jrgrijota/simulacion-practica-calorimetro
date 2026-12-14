/*
 * ==============================================================
 *  Balanza compacta de 0,1 g (Arquímedes)
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Principio de Arquímedes» (repo simulacion-practica-arquimedes, PR #1 en borrador, rama claude/project-thread-6fjk6o, js/practica.js)
 *  Llamada: LAB.balanzaArquimedes(svgOGrupo, opciones)
 *
 *  Balanza pequeña (220 × 71 px) con pantalla LCD de 7 segmentos, teclas ON y TARA y
 *  plato de 150 px. Para montajes con poco sitio.
 *  (x, y): centro de la base. El plato queda en y − 71.
 *  Opciones: lectura (g; 0), encendida (true), tarada (false), escala.
 *
 *  Escala del banco: 2 px = 1 mm (vista frontal ortográfica, luz desde
 *  arriba a la izquierda). «escala» multiplica todo el dibujo.
 *  El dibujo es una copia literal del código de la práctica: no se ha
 *  retocado. Solo cambia el envoltorio (opciones en vez del estado de
 *  la práctica). Cada llamada crea sus propios degradados con un
 *  prefijo único, así que se pueden dibujar varios en el mismo SVG.
 *  Devuelve el <g> creado (se puede mover con transform o borrar).
 * ==============================================================
 */
(function () {
  'use strict';
  var LAB = window.LAB = window.LAB || {};
  LAB._n = LAB._n || 0;
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  var P = '', RAIZ = null, DEFS = null, MAPA = {};
  // el(): como en las prácticas, pero pone el prefijo de esta llamada a los id y a los url(#…)
  function el(t, a, p) {
    var e = document.createElementNS(NS, t);
    for (var k in a) {
      var v = a[k];
      if (typeof v === 'string' && v.indexOf('url(#') >= 0) v = v.replace(/url\(#/g, 'url(#' + P);
      if (k === 'id') v = P + v;
      e.setAttribute(k, v);
    }
    if (p) p.appendChild(e);
    return e;
  }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; }
  function vaciar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function $(s) { return RAIZ.querySelector(s.charAt(0) === '#' ? '#' + P + s.slice(1) : s); }
  function html(s) {
    var tmp = document.createElementNS(NS, 'svg'); tmp.innerHTML = s;
    tmp.querySelectorAll('[id]').forEach(function (n) { n.setAttribute('id', P + n.getAttribute('id')); });
    tmp.querySelectorAll('*').forEach(function (n) { ['fill', 'stroke', 'filter', 'clip-path'].forEach(function (at) { var v = n.getAttribute(at); if (v && v.indexOf('url(#') >= 0) n.setAttribute(at, v.replace(/url\(#/g, 'url(#' + P)); }); });
    while (tmp.firstChild) DEFS.appendChild(tmp.firstChild);
  }
  // «defs» y «dyn» de las prácticas apuntan a los <defs> de esta llamada
  var defs = { set innerHTML(s) { html(s); }, querySelector: function (s) { return $(s); }, appendChild: function (n) { return DEFS.appendChild(n); } };
  var dyn = defs;
  function fuera() { return document.createElementNS(NS, 'g'); }   // capa que no se ve (partes que no son de este material)
  var i18n = {
    lang: (window.i18n && window.i18n.lang) || 'es',
    t: function (s, p) { var G = window.i18n; if (MAPA[s] != null) s = MAPA[s]; else if (G && G.t) return G.t(s, p); return p ? s.replace(/\{(\w+)\}/g, function (_, k) { return p[k]; }) : s; },
    num: function (n, d) { var x = n.toFixed(d); return i18n.lang === 'en' ? x : x.replace('.', ','); }
  };
  var _t = function (s, p) { return i18n.t(s, p); };
  function abrir(padre, o, ox, oy) {
    P = 'lab' + (++LAB._n) + '-'; MAPA = (o && o.textos) || {};
    var s = o.escala || 1, x = o.x || 0, y = o.y || 0;
    RAIZ = el('g', { 'class': 'material-lab', transform: 'translate(' + x + ' ' + y + ') scale(' + s + ') translate(' + (-ox) + ' ' + (-oy) + ')' }, padre);
    DEFS = el('defs', {}, RAIZ);
    return RAIZ;
  }
  function recortar(g, w, h) { var cp = el('clipPath', { id: 'cRecorte' }, DEFS); el('rect', { x: 0, y: 0, width: w, height: h }, cp); return el('g', { 'clip-path': 'url(#cRecorte)' }, g); }
  function quitarFoco(g) { g.querySelectorAll('.foco').forEach(function (n) { n.remove(); }); g.querySelectorAll('[tabindex]').forEach(function (n) { n.removeAttribute('tabindex'); n.removeAttribute('role'); }); }


  // ---------- Constantes y datos de la práctica ----------
  var W = 946, H = 692, APOYO = 552, CANTO = APOYO + 12, K = 2;
  var PXN = 80;                           // dinamómetro: k = 25,0 N/m → 1 N = 40 mm = 80 px
  var SX = 330, TUBO = 72, TW = TUBO / 2, RUL = SX + 8, RX = 600, EX = SX + 36 + 40;
  var CX = SX - 10;                       // eje del muelle, de la varilla y del cilindro colgado
  var BASEH = 20, VX = SX - 10, RI = 60, RO = 64, RIM = APOYO - BASEH - 166, LV = RIM + 10, FONDO = APOYO - BASEH - 8;
  var CW = 72;                            // cilindros de Ø 36 mm
  var BX0 = 40, BW = 220, BCX = 150, BT = APOYO - 50, PT = BT - 21, VCX = 180;
  var BASE_Y = APOYO - 20;                // cara de arriba de la base del soporte
  var LISTO_X = 452;                      // sitio del cilindro elegido, sobre la base del soporte
  var BEA_X = 535;                        // vaso de precipitados con el líquido, sobre la base
  var TACO = [716, 806, 896];             // cilindros de práctica en su taco de haya
  var PRB = { x: 690, y0: APOYO - 24, rIn: 21, cap: 50 };   // probeta de 50 mL (solo en Libre)
  PRB.ml = 1000 / (Math.PI * 10.5 * 10.5) * K;            // px por mL
  PRB.yTope = PRB.y0 - PRB.cap * PRB.ml; PRB.yBoca = PRB.yTope - 40;
  var A_MIN = -90, A_MAX = 170;           // recorrido de la nuez por la varilla
  var G = 9.80;
  var AC = Math.PI * 1.8 * 1.8;           // cm²: base de los cilindros (Ø 36 mm)
  var AV = Math.PI * 3 * 3;               // cm²: interior del vaso de rebose (Ø 60 mm)
  var LS = (FONDO - LV) / K;              // mm: altura del pico sobre el fondo interior
  var BORDE = (FONDO - RIM) / K;          // mm: altura del borde
  var VASITO_VIDRIO = 28.6, VASITO_CAP = 52, AVAS = Math.PI * 2 * 2;   // g, mL, cm²
  var DIST_LECTURA = 150, SEP_INDICE = 3; // mm: el índice está 3 mm por dentro de la banda impresa
  var GOTA = 0.05;                        // mL por gota
  var ESTRECHO = false;
  var LUPA = { x: 818, y: 236, r: 108 }, ZOOM = 5;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function trazo(p) { return p.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' '); }
  function coma(v, d) { var x = v.toFixed(d).replace('-', '−'); if (x === '−' + (0).toFixed(d)) x = (0).toFixed(d); return i18n.lang === 'en' ? x : x.replace('.', ','); }
  var MAT_DIB = {
    al: { f: 'url(#gAlC)', borde: '#4b555e', raya: '#2b343b', luz: .55, letra: '#3b464f', aro: '#56616b' },
    pvc: { f: 'url(#gPVC)', borde: '#101418', raya: '#0b0e10', luz: .25, letra: '#c4cbd1', aro: '#8f99a2' },
    haya: { f: 'url(#gHaya)', borde: '#5e3c1c', raya: '#4a2e14', luz: .45, letra: '#4a2e14', aro: '#6b4521' },
    pom: { f: 'url(#gPOM)', borde: '#8c897d', raya: '#6c695e', luz: .6, letra: '#4f4c42', aro: '#7d7a6e' },
    ptfe: { f: 'url(#gPTFE)', borde: '#8f969a', raya: '#7a8287', luz: .6, letra: '#4c5459', aro: '#80888d' },
    laton: { f: 'url(#gLaton)', borde: '#5a4311', raya: '#4f3b0c', luz: .6, letra: '#4f3b0c', aro: '#6a5016' },
    acero: { f: 'url(#gAceroC)', borde: '#363f46', raya: '#20282e', luz: .55, letra: '#2b343b', aro: '#4b555e' }
  };
  var TECLAS = { on: { x: BX0 + 140, w: 28 }, tara: { x: BX0 + 172, w: 38 } };
  var PICO_BEA = { x: -48, y: -142 };
  var TINTES = {
    agua: [['#1f67a8', .55], ['#5aa9e0', .34], ['#8ccbf2', .24], ['#4f9fd8', .34], ['#1c5f9c', .58], '#4f86b4'],
    alcohol: [['#4f7896', .42], ['#9cc3dc', .22], ['#cfe4f1', .16], ['#94bfdb', .22], ['#4a7392', .44], '#7898b0'],
    aceite: [['#9c720e', .62], ['#dcb33a', .46], ['#f3d873', .36], ['#d9a92a', .46], ['#946b0d', .64], '#a98420'],
    salada: [['#256c9c', .55], ['#66b0dc', .34], ['#9dd2f0', .25], ['#5aa6d6', .34], ['#20628f', .58], '#4d88ad'],
    glicerina: [['#5d7486', .5], ['#b6cad6', .3], ['#dfe9ef', .26], ['#aec3d0', .3], ['#566d7f', .52], '#71889a'],
    problema: [['#2f7d5a', .52], ['#6cc29a', .32], ['#a7dcc0', .24], ['#62b78e', .32], ['#2a7352', .55], '#4e9473']
  };
  var LIQUIDOS = {
    agua: { nombre: 'Agua destilada', corto: 'agua', rho: 1.00 },
    alcohol: { nombre: 'Alcohol de 96°', corto: 'alcohol', rho: 0.81 },
    aceite: { nombre: 'Aceite de girasol', corto: 'aceite', rho: 0.92 },
    salada: { nombre: 'Agua salada saturada', corto: 'agua salada', rho: 1.20 },
    glicerina: { nombre: 'Glicerina', corto: 'glicerina', rho: 1.26 },
    problema: { nombre: 'Líquido problema', corto: 'líquido problema', rho: 1.10 }
  };
  var capa = {}, st = { liq: 'agua', nivel: 'libre', ojo: 0 }, lab = {}, dinFoco = false, beaFoco = false;
  function liq() { return LIQUIDOS[st.liq]; }
  function pistaActiva() { return null; }
  function nivel() { return lab.nivelmm; }
  function yNivel() { return FONDO - nivel() * K; }
  function yIndice() { return lab.A + 86 + clamp(lab.F || 0, -0.15, 1.3) * PXN; }
  function pantalla() { return lab.lectura || 0; }
  function enPlato() { return true; }
  function goteando() { return false; }
  function cil() { return {}; }
  function etiquetaCil(k) { return k; }
  function liquidoDe(o) { st.liq = o.liquido && TINTES[o.liquido] ? o.liquido : 'agua'; pintarTinte(); }


  // ---------- Degradados, filtros y recortes (los de la práctica) ----------
  function instalarDefs() {
  function grad(id, horizontal, stops) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (horizontal ? 1 : 0) + '" y2="' + (horizontal ? 0 : 1) + '">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>';
  }
  var CROMO = [[0, '#56626c'], [.07, '#a9b3bb'], [.2, '#eef2f4'], [.3, '#ffffff'], [.4, '#c2cbd2'], [.5, '#87939d'], [.6, '#6b7781'], [.72, '#b4bdc5'], [.86, '#e6ebee'], [.95, '#a3adb6'], [1, '#5c6872']];
  var LATON = [[0, '#63490f'], [.08, '#a8832f'], [.2, '#e9cf80'], [.3, '#fff5c9'], [.4, '#e0bf62'], [.55, '#a9842e'], [.68, '#8f6c1f'], [.8, '#d2b25c'], [.92, '#b8943c'], [1, '#664c12']];
  var ACERO = [[0, '#454f57'], [.08, '#8a96a0'], [.2, '#dfe5e9'], [.29, '#ffffff'], [.4, '#b3bdc4'], [.54, '#77838d'], [.66, '#5f6b75'], [.8, '#b0bac1'], [.92, '#d9dfe3'], [1, '#48525a']];
  defs.innerHTML =
    grad('gPared', false, [[0, '#f4f6f8'], [.6, '#e8edf0'], [1, '#dbe2e7']]) +
    '<radialGradient id="gLuz" cx=".3" cy="-.25" r="1.05"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="gVin" cx=".45" cy=".4" r=".8"><stop offset=".6" stop-color="#16222c" stop-opacity="0"/><stop offset="1" stop-color="#16222c" stop-opacity=".13"/></radialGradient>' +
    grad('gAzulejo', false, [[0, '#fbfcfd'], [.5, '#f1f4f6'], [1, '#e3e8ec']]) +
    grad('gEnc', false, [[0, '#f3f5f6'], [.5, '#dfe4e8'], [1, '#c3cbd2']]) +
    grad('gCanto', false, [[0, '#86939e'], [.12, '#5d6a75'], [.5, '#4a5661'], [.9, '#36414a'], [1, '#262f37']]) +
    grad('gMueble', false, [[0, '#cfd6dc'], [.2, '#d9dfe4'], [1, '#c2cad1']]) +
    grad('gCromo', true, CROMO) + grad('gCromoH', false, CROMO) +
    grad('gAlu', false, [[0, '#eef1f3'], [.1, '#d3d9de'], [.55, '#aab3bb'], [.9, '#838e98'], [1, '#69747e']]) +
    grad('gAluH', true, [[0, '#dfe4e8'], [.5, '#b3bcc4'], [1, '#8a959f']]) +
    grad('gHierro', false, [[0, '#566370'], [.1, '#3a4652'], [.6, '#28313a'], [1, '#151b20']]) +
    grad('gPomo', false, [[0, '#1b2228'], [.2, '#4d5964'], [.35, '#7a8690'], [.5, '#414c56'], [1, '#14191e']]) +
    grad('gReglaZ', true, [[0, '#ffffff'], [.04, '#fbfbf6'], [1, '#f1f1e8']]) +
    grad('gMadera', false, [[0, '#ecd0a2'], [.12, '#d9b47e'], [.7, '#c0935a'], [1, '#96693a']]) +
    grad('gHaya', true, [[0, '#9b6a3c'], [.12, '#c99a64'], [.3, '#ecc995'], [.42, '#e2bb85'], [.7, '#c79660'], [.9, '#b0814e'], [1, '#86592f']]) +
    grad('gIndice', false, [[0, '#e8665d'], [.35, '#c42a20'], [1, '#86170f']]) +
    grad('gAlC', true, [[0, '#6f7a84'], [.08, '#a7b1b9'], [.22, '#e9edf0'], [.31, '#fbfcfd'], [.42, '#d5dbe0'], [.62, '#a3adb5'], [.82, '#c4ccd2'], [.93, '#9ba5ae'], [1, '#68737d']]) +
    grad('gPVC', true, [[0, '#1d2226'], [.12, '#3a4248'], [.27, '#68717a'], [.36, '#59626a'], [.6, '#3a4148'], [.88, '#2e343a'], [1, '#191d21']]) +
    grad('gPOM', true, [[0, '#a9a69a'], [.1, '#d9d6cb'], [.27, '#f8f7f1'], [.36, '#fffffb'], [.5, '#ecebe3'], [.8, '#d3d0c4'], [1, '#9e9b8f']]) +
    grad('gPTFE', true, [[0, '#b3b8bb'], [.1, '#dfe3e4'], [.28, '#fbfcfc'], [.4, '#f1f3f3'], [.7, '#e2e6e7'], [.9, '#cfd4d6'], [1, '#a7adb1']]) +
    grad('gLaton', true, LATON) + grad('gAceroC', true, ACERO) +
    grad('gVidrio', true, [[0, '#48657a', .7], [.04, '#8fa9ba', .4], [.09, '#ffffff', .1], [.14, '#ffffff', .75], [.2, '#ffffff', .08], [.8, '#eaf2f7', .05], [.89, '#ffffff', .32], [.95, '#93abbb', .35], [1, '#405d72', .75]]) +
    '<linearGradient id="gLiq" x1="0" y1="0" x2="1" y2="0"></linearGradient>' +
    grad('gCarc', false, [[0, '#ffffff'], [.15, '#f1f4f6'], [.7, '#e2e7eb'], [1, '#c2cbd2']]) +
    grad('gPanel', false, [[0, '#3b4651'], [1, '#252d35']]) +
    grad('gLCD', false, [[0, '#d6dfd1'], [1, '#bcc8b7']]) +
    grad('gAcero', true, [[0, '#9eaab4'], [.18, '#e9eef1'], [.34, '#fbfcfd'], [.6, '#cfd7dd'], [.85, '#e3e8ec'], [1, '#96a2ad']]) +
    grad('gTecla', false, [[0, '#fbfcfd'], [1, '#d5dce2']]) +
    '<linearGradient id="gBisel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#c3ccd3"/><stop offset=".5" stop-color="#eef1f3"/><stop offset=".75" stop-color="#8f9ba5"/><stop offset="1" stop-color="#5f6b75"/></linearGradient>' +
    '<radialGradient id="gCristal" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#14202b" stop-opacity="0"/><stop offset="1" stop-color="#14202b" stop-opacity=".2"/></radialGradient>' +
    '<filter id="fS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="fS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="fHoja" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#1b2f40" flood-opacity=".22"/></filter>' +
    '<filter id="fMuro" filterUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + APOYO + '"><feDropShadow dx="9" dy="11" stdDeviation="6" flood-color="#1c2b38" flood-opacity=".2"/></filter>' +
    '<filter id="fLupa" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="8" stdDeviation="9" flood-color="#1b2f40" flood-opacity=".3"/></filter>' +
    '<filter id="fMano" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#1b2f40" flood-opacity=".3"/></filter>' +
    '<clipPath id="cInt"><rect x="' + (VX - RI) + '" y="' + (RIM - 40) + '" width="' + (2 * RI) + '" height="' + (FONDO - RIM + 40) + '"/></clipPath>' +
    '<clipPath id="cSobre"><rect id="cSobreR" x="0" y="-200" width="' + W + '" height="' + (LV + 200) + '"/></clipPath>' +
    '<clipPath id="cBajo"><rect id="cBajoR" x="' + (VX - RI) + '" y="' + LV + '" width="' + (2 * RI) + '" height="' + (FONDO - LV) + '"/></clipPath>' +
    '<clipPath id="cBea"><path id="cBeaP" d=""/></clipPath>' +
    '<clipPath id="cVas"><rect x="' + (-41.5) + '" y="-90" width="83" height="86"/></clipPath>' +
    '<clipPath id="cPrb"><rect x="' + (PRB.x - PRB.rIn) + '" y="' + (PRB.yBoca) + '" width="' + (2 * PRB.rIn) + '" height="' + (PRB.y0 - PRB.yBoca) + '"/></clipPath>' +
    '<clipPath id="cL"><circle id="cLc" cx="' + LUPA.x + '" cy="' + LUPA.y + '" r="' + LUPA.r + '"/></clipPath>';


  }


  // ---------- Código de dibujo copiado de la práctica ----------

  function pintarTinte() {
    var t = TINTES[st.liq], g = defs.querySelector('#gLiq');
    g.innerHTML = [0, .1, .5, .9, 1].map(function (o, i) { return '<stop offset="' + o + '" stop-color="' + t[i][0] + '" stop-opacity="' + t[i][1] + '"/>'; }).join('');
  }

  function colorSuperficie() { return TINTES[st.liq][5]; }

  // ===== Utilidades de dibujo =====
  function sombra(p, cx, w, op, y) {
    op = op == null ? .3 : op; y = y == null ? APOYO : y;
    el('ellipse', { cx: cx + 5, cy: y + 6, rx: w / 2 + 6, ry: 6, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, p);
    el('ellipse', { cx: cx + 1, cy: y + 1.2, rx: w / 2 * .96, ry: 1.9, fill: '#141d25', opacity: op * 1.5, filter: 'url(#fS2)' }, p);
  }

  function sieteSeg(g, x, y, s, w, h, t) {
    var SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g' };
    var q = t / 2, m = h / 2, sk = .10, g1 = 1.2;
    var Hs = function (x1, x2, yc) { return [[x1, yc], [x1 + q, yc - q], [x2 - q, yc - q], [x2, yc], [x2 - q, yc + q], [x1 + q, yc + q]]; };
    var Vs = function (xc, y1, y2) { return [[xc, y1], [xc + q, y1 + q], [xc + q, y2 - q], [xc, y2], [xc - q, y2 - q], [xc - q, y1 + q]]; };
    var seg = { a: Hs(q + g1, w - q - g1, q), g: Hs(q + g1, w - q - g1, m), d: Hs(q + g1, w - q - g1, h - q), f: Vs(q, q + g1, m - g1), b: Vs(w - q, q + g1, m - g1), e: Vs(q, m + g1, h - q - g1), c: Vs(w - q, m + g1, h - q - g1) };
    for (var i = 0; i < 4; i++) {
      var dx = x + i * (w + 6) + (i === 3 ? 6 : 0);
      for (var k in seg) {
        var on = s[i] !== ' ' && s[i] != null && SEG[s[i]].indexOf(k) >= 0;
        el('polygon', { points: seg[k].map(function (p) { return (dx + p[0] + sk * (h - p[1])).toFixed(1) + ',' + (y + p[1]).toFixed(1); }).join(' '), fill: '#161d18', opacity: on ? .92 : .055 }, g);
      }
      if (i === 2 && s !== '    ') el('rect', { x: dx + w + 2.5, y: y + h - t - .3, width: t + .6, height: t + .6, rx: .8, fill: '#161d18', opacity: .92 }, g);
    }
  }

  function dibujarBalanza() {
    var g = capa.balanza; vaciar(g);
    var x0 = BX0, w = BW, top = BT;
    [x0 + 24, x0 + w - 24].forEach(function (px) { el('rect', { x: px - 14, y: APOYO - 5, width: 28, height: 5, rx: 2, fill: '#49545e' }, g); });
    var carc = 'M' + (x0 + 9) + ' ' + (APOYO - 4) + ' Q' + x0 + ' ' + (APOYO - 4) + ' ' + x0 + ' ' + (APOYO - 13) + ' L' + (x0 + 5) + ' ' + (top + 10) + ' Q' + (x0 + 7) + ' ' + top + ' ' + (x0 + 20) + ' ' + top + ' L' + (x0 + w - 20) + ' ' + top + ' Q' + (x0 + w - 7) + ' ' + top + ' ' + (x0 + w - 5) + ' ' + (top + 10) + ' L' + (x0 + w) + ' ' + (APOYO - 13) + ' Q' + (x0 + w) + ' ' + (APOYO - 4) + ' ' + (x0 + w - 9) + ' ' + (APOYO - 4) + ' Z';
    el('path', { d: carc, fill: 'url(#gCarc)' }, g); el('path', { d: carc, fill: 'none', stroke: '#98a4ae' }, g);
    el('path', { d: 'M' + (x0 + 18) + ' ' + (top + 1.5) + ' L' + (x0 + w - 18) + ' ' + (top + 1.5), stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    el('rect', { x: x0 + 10, y: top + 8, width: w - 20, height: 34, rx: 7, fill: 'url(#gPanel)' }, g);
    el('rect', { x: x0 + 16, y: top + 12, width: 118, height: 26, rx: 2.5, fill: 'url(#gLCD)' }, g);
    el('rect', { x: x0 + 16, y: top + 12, width: 118, height: 26, rx: 2.5, fill: 'none', stroke: '#0d1114', 'stroke-width': 1.2, opacity: .7 }, g);
    el('path', { d: 'M' + (x0 + 17) + ' ' + (top + 13) + ' L' + (x0 + 133) + ' ' + (top + 13) + ' L' + (x0 + 129) + ' ' + (top + 19) + ' L' + (x0 + 17) + ' ' + (top + 19) + ' Z', fill: '#fff', opacity: .13 }, g);
    [['ON', 'on'], ['TARA', 'tara']].forEach(function (q) {
      var tk = TECLAS[q[1]], b = el('g', { id: 'tecla-' + q[1], tabindex: 0, role: 'button', 'aria-label': q[1] === 'on' ? _t('Encender o apagar la balanza') : _t('Tarar la balanza') }, g);
      b.style.cursor = 'pointer';
      el('rect', { x: tk.x, y: top + 13, width: tk.w, height: 24, rx: 5, fill: 'url(#gTecla)', stroke: '#7d8a95' }, b);
      txt(b, tk.x + tk.w / 2, top + 30, _t(q[0]), { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#14202b' });
      el('rect', { x: tk.x - 6, y: top + 6, width: tk.w + 12, height: 38, fill: 'transparent' }, b);
    });
    el('rect', { x: BCX - 18, y: top - 10, width: 36, height: 10, fill: '#5c6872' }, g);
    el('rect', { x: BCX - 75, y: top - 21, width: 150, height: 11, rx: 3, fill: 'url(#gAcero)', stroke: '#7d8a95', 'stroke-width': .9 }, g);
  }

  function pintarPantalla() {
    var g = capa.pantalla; vaciar(g);
    if (!lab.on) return;
    var x0 = BX0, top = BT, d = pantalla(), a = Math.abs(d), s = (a > 999.9 ? 999.9 : a).toFixed(1).replace('.', '');
    if (d < -0.05) s = '-' + s;
    while (s.length < 4) s = ' ' + s;
    if (s.length > 4) s = s.slice(-4);
    if (s[2] === ' ') s = s.slice(0, 2) + '0' + s[3];
    sieteSeg(g, x0 + 44, top + 15, s, 12, 19, 2.8);
    txt(g, x0 + 122, top + 34, 'g', { 'font-size': 15, 'font-weight': 700, fill: '#161d18' });
    if (lab.tara > 0 && Math.abs(d) < 0.05 && enPlato()) txt(g, x0 + 19, top + 35, '→0←', { 'font-size': 10, 'font-weight': 700, fill: '#161d18' });
    el('circle', { cx: x0 + 24, cy: top + 19, r: 2.8, fill: '#161d18', opacity: goteando() || lab.vasito.anim ? .15 : .9 }, g);   // estable
  }


  // ---------- Envoltorio ----------

  LAB.balanzaArquimedes = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, BCX, APOYO); instalarDefs();
    lab = { on: o.encendida !== false, tara: o.tarada ? 1 : 0, lectura: o.lectura || 0, vasito: { anim: false } };
    sombra(g, BCX, BW, .3);
    capa.balanza = el('g', {}, g); capa.pantalla = el('g', {}, g);
    dibujarBalanza(); pintarPantalla(); quitarFoco(g);
    g.querySelectorAll('[id^="' + P + 'tecla"]').forEach(function (n) { n.removeAttribute('id'); });
    return g;
  };


})();
