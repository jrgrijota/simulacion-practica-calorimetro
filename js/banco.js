'use strict';
// ============================================================
//  Calor específico de un metal · banco de laboratorio (SVG)
//  Escala única: 2 px = 1 mm, vista frontal, luz arriba a la
//  izquierda, encimera en y = 552. El material sale de js/kit.js,
//  de js/kit-calor.js (boceto aprobado) y de la biblioteca (js/lab/).
// ============================================================

const K = window.KIT;
const W = 946, H = 692, APOYO = 552;
const XB = 118, PLATO = APOYO - 71;                     // balanza y altura de su plato
const XF = 196, ESC_F = .92, PUNTA = { dx: -86 * ESC_F, dy: -292 * ESC_F };   // frasco lavador y su punta
const XP = 404, PLT = APOYO - 140;                      // placa y su cara de arriba
const XT = XP + 54, YTB = PLT - 22;                     // termómetro de vidrio y extremo de su bulbo
const XR = 590, YPT = 96, YV = 150;                     // varilla del soporte, pinza del termómetro y varilla del hilo
const XCIL = XP - 34, FONDO_BANO = PLT - 6, B_BANO = PLT - 18, NIV_BANO = 262;   // el cilindro cuelga a 6 mm del fondo
const XC = 692;                                         // calorímetro
const XTD = 897;                                        // termómetro digital
const X_MESA = 822;                                     // sitio del cilindro (y del tapón) en la encimera
const LUPA = { x: 848, y: 128, r: 84, z: 5 };
const OJO_X = XT + 76;
const MANDOS = { calor: { x: XP - 112, y: APOYO - 48 }, agita: { x: XP + 26, y: APOYO - 48 } };
const GAFAS = { x: 250, y: 132 };
const HILO = 82;                                        // hilo entre la mano y la armella al llevarlo
const POSE_F = { x: XC + 8 - PUNTA.dx, y: APOYO };      // el frasco, de pie tras el calorímetro, con la punta sobre la boca
const PX_G = 20 / AREA_VASO;                            // px que sube el agua del vaso interior por gramo

let svg = null, CAL = null, TD = null, V = null;
const capa = {};
const vaciar = g => { while (g.firstChild) g.removeChild(g.firstChild); };

function interactivo(g, rotulo, rol) {
    g.setAttribute('class', 'coger');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', rol || 'button');
    g.setAttribute('aria-label', rotulo);
}
function marcoFoco(g, x, y, w, h, r) {
    return K.el('rect', { class: 'foco', x, y, width: w, height: h, rx: r || 8, fill: 'none', stroke: '#005a80', 'stroke-width': 3, 'stroke-dasharray': '7 4' }, g);
}
function zona(g, x, y, w, h) { return K.el('rect', { x, y, width: w, height: h, fill: '#fff', opacity: 0 }, g); }

function crearLienzo() {
    const cont = document.getElementById('lienzo');
    cont.innerHTML = '';
    svg = K.el('svg', { id: 'svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'group', 'aria-label': i18n.t('Banco de laboratorio') }, cont);
    K.defs(svg); K.defsCalor(svg); K.defsMetales(svg);
    window.LAB.fondoDisolucion(svg, { placas: [
        { x: XB, texto: i18n.t('Balanza · 0,1 g') },
        { x: XP, texto: i18n.t('Placa calefactora') },
        { x: 700, texto: i18n.t('Calorímetro · vista en corte') }] });
    const T = {}; T.DENSIDADES = i18n.t('CALOR ESPECÍFICO'); T['a 20 °C'] = ''; T['g/cm³'] = 'J/(kg·K)'; T.Material = i18n.t('Material'); T['Tabla de densidades a 20 °C, en g/cm³'] = i18n.t('Tabla de calores específicos, en J/(kg·K)');
    window.LAB.tablaDensidades(svg, { x: 10, y: 14, escala: .9, decimales: 0, textos: T,
        filas: [{ nombre: i18n.t('Agua'), rho: C_AGUA }].concat(ORDEN_TABLA.map(k => ({ nombre: i18n.t(METALES[k].nombre), rho: METALES[k].c }))) });
    capa.crono = K.g(svg);
    capa.gafas = K.g(svg);
    interactivo(capa.gafas, i18n.t('Gafas de seguridad. Intro: ponérselas.'));
    capa.gafasDibujo = K.g(capa.gafas);
    zona(capa.gafas, GAFAS.x - 46, GAFAS.y - 10, 104, 92);
    marcoFoco(capa.gafas, GAFAS.x - 48, GAFAS.y - 12, 108, 96);

    // frasco lavador en su sitio (detrás de la balanza) y balanza
    capa.frascoAtras = K.g(svg);
    window.LAB.balanzaArquimedes(svg, { x: XB, y: APOYO, encendida: false });
    capa.balPant = K.g(svg);
    capa.teclaOn = K.g(svg); capa.teclaTara = K.g(svg);
    [[capa.teclaOn, 30, 28, 'Encender o apagar la balanza'], [capa.teclaTara, 62, 38, 'Tarar la balanza: poner a cero']].forEach(q => {
        interactivo(q[0], i18n.t(q[3]));
        zona(q[0], XB + q[1] - 3, APOYO - 42, q[2] + 6, 34);
        marcoFoco(q[0], XB + q[1] - 2, APOYO - 39, q[2] + 4, 28, 6);
    });

    // soporte, pinza del termómetro y varilla del hilo (por detrás del vidrio)
    K.soporte(svg, { x: XR, base: 230, despl: 40, top: 56 });
    K.pinza(svg, { xn: XR, xo: XT, ro: 7, y: YPT });
    K.varilla(svg, XR - 20, XCIL - 22, YV);
    window.LAB.nuezHooke(svg, { x: XR, y: YPT, escala: .9 }); window.LAB.nuezHooke(svg, { x: XR, y: YV, escala: .9 });
    capa.frasco = K.g(svg);                                 // frasco en el plato, en la mano o tras el calorímetro

    // placa
    capa.placa = K.g(svg);
    capa.mandoCalor = K.g(svg); capa.mandoAgita = K.g(svg);
    [['mandoCalor', MANDOS.calor, 'Mando del calor de la placa'], ['mandoAgita', MANDOS.agita, 'Mando del agitador magnético']].forEach(q => {
        const g = capa[q[0]];
        interactivo(g, i18n.t(q[2]), 'slider');
        K.el('circle', { cx: q[1].x, cy: q[1].y, r: 31, fill: '#fff', opacity: 0 }, g);
        K.el('circle', { class: 'foco', cx: q[1].x, cy: q[1].y, r: 31, fill: 'none', stroke: '#7fd0f2', 'stroke-width': 3, 'stroke-dasharray': '7 4' }, g);
    });

    // baño: pared trasera, vapor, agua, lo de dentro y vidrio delantero
    V = K.vaso600(svg, { x: XP, yb: PLT });
    K.el('ellipse', { cx: XP + 2, cy: PLT + 1, rx: 90, ry: 2.2, fill: '#141d25', opacity: .4, filter: 'url(#kS2)' }, svg);
    capa.vapor = K.g(svg);
    capa.agua = K.g(svg);
    capa.hiloBano = K.g(svg);
    capa.cilBano = K.g(svg);
    const t = K.termometro(svg, { x: XT, yb: YTB, T: 20 });
    capa.columna = t.querySelector('rect[fill="#d8231b"]');
    capa.hervor = K.g(svg);
    capa.velo = K.el('rect', { x: V.xl + 4, y: NIV_BANO + 2, width: V.W - 8, height: PLT - NIV_BANO - 8, fill: '#8fbfe0', opacity: .13 }, svg);
    K.vaso600Frente(svg, V, { nivel: null });
    K.dedos(svg, { xn: XR, xo: XT, ro: 7, y: YPT });
    capa.lazo = K.g(svg);

    // calorímetro, cable y termómetro digital
    CAL = K.calorimetro(svg, { x: XC, rotEq: i18n.t('EQUIVALENTE EN AGUA') });
    capa.calAgarre = K.g(svg);
    interactivo(capa.calAgarre, i18n.t('Pomo del agitador del calorímetro. Flechas: subir y bajar. Intro: agitar.'), 'slider');
    capa.calAgarre.setAttribute('aria-orientation', 'vertical');
    capa.pomoZona = K.el('rect', { x: CAL.xa - 20, y: 0, width: 40, height: 50, fill: '#fff', opacity: 0 }, capa.calAgarre);
    capa.pomoFoco = marcoFoco(capa.calAgarre, CAL.xa - 18, 0, 36, 44, 10);
    capa.chorro = K.g(svg);
    TD = K.termoDigital(svg, { x: XTD, rotulo: i18n.t('TERMÓMETRO') });
    K.cable(svg, `M${CAL.cable[0]} ${CAL.cable[1]} C${CAL.cable[0]} ${CAL.cable[1] - 46} ${TD.cable[0] - 50} ${TD.cable[1] - 90} ${TD.cable[0] - 14} ${TD.cable[1] - 50} S${TD.cable[0]} ${TD.cable[1] - 24} ${TD.cable[0]} ${TD.cable[1]}`);
    interactivo(TD.on, i18n.t('Encender o apagar el termómetro digital'));
    interactivo(TD.hold, i18n.t('HOLD: congelar la lectura un momento'));

    // frasco tras el calorímetro: zona para cogerlo aunque esté tapado
    capa.frascoZona = K.g(svg);
    interactivo(capa.frascoZona, i18n.t('Frasco lavador con agua destilada. Intro: llevarlo al siguiente sitio. Espacio: apretarlo.'));
    capa.frascoRect = zona(capa.frascoZona, 0, 0, 10, 10);
    capa.frascoFoco = marcoFoco(capa.frascoZona, 0, 0, 10, 10, 12);

    // tapón de corcho cuando no está en la boca
    capa.taponSombra = K.g(svg);
    capa.tapon = K.g(svg);
    interactivo(capa.tapon, i18n.t('Tapón de corcho del calorímetro. Intro: quitarlo o ponerlo.'));
    capa.taponDibujo = K.g(capa.tapon);
    capa.taponZona = zona(capa.tapon, -34, -42, 68, 46);
    marcoFoco(capa.tapon, -36, -44, 72, 50);

    // ojo y vista ampliada del termómetro del baño
    capa.vista = K.g(svg);
    capa.guia = K.g(capa.vista);
    K.lupa(capa.vista, { x: LUPA.x, y: LUPA.y, r: LUPA.r, reticula: 'h', fondo: '#eef2f5', titulo: i18n.t('VISTA AMPLIADA ×5'), contenido: c => { capa.lupa = K.g(c); } });
    capa.ojo = K.g(svg);
    interactivo(capa.ojo, i18n.t('Altura del ojo frente al termómetro del baño'), 'slider');
    capa.ojo.setAttribute('aria-orientation', 'vertical');
    capa.ojoDibujo = K.g(capa.ojo);
    marcoFoco(capa.ojo, -30, -38, 60, 76, 18);

    // cilindro: sombra, vaho, hilo, mano y gotas
    capa.pulso = K.g(svg, { class: 'pulso' });
    capa.fantasma = K.g(svg, { opacity: 0, 'pointer-events': 'none' });
    capa.cilSombra = K.g(svg);
    capa.cilVaho = K.g(svg);
    capa.cil = K.g(svg);
    interactivo(capa.cil, i18n.t('Cilindro de metal, colgado de un hilo. Intro: llevarlo al siguiente sitio. S: sacudirlo.'));
    capa.cilDibujo = K.g(capa.cil);
    capa.cilZona = zona(capa.cil, 0, 0, 10, 10);
    capa.cilFoco = marcoFoco(capa.cil, 0, 0, 10, 10, 8);
    capa.gotas = K.g(svg, { 'pointer-events': 'none' });
    capa.mano = K.g(svg, { 'pointer-events': 'none' });
}

// ── Piezas que cambian ─────────────────────────────────────
function renderCrono() {
    vaciar(capa.crono);
    const s = Math.floor(E.tLab), mm = String(Math.floor(s / 60) % 100).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
    K.crono(capa.crono, { x: 262, y: 112, t: mm + ':' + ss, pared: true, rotulo: i18n.t(E.factor === 1 ? 'TIEMPO × 1' : 'TIEMPO × 10') });
}
function renderGafas() {
    vaciar(capa.gafasDibujo);
    K.gafas(capa.gafasDibujo, GAFAS.x, GAFAS.y, { puestas: E.gafas });
    capa.gafas.setAttribute('aria-label', i18n.t(E.gafas ? 'Gafas de seguridad: puestas' : 'Gafas de seguridad. Intro: ponérselas.'));
    capa.gafas.style.pointerEvents = E.gafas ? 'none' : '';
    if (E.gafas) capa.gafas.removeAttribute('tabindex'); else capa.gafas.setAttribute('tabindex', '0');
}
// Pantalla de la balanza: hasta cinco cifras con signo, la unidad y el punto de lectura estable
function renderBalanza() {
    const g = capa.balPant; vaciar(g);
    const B = E.bal; if (!B.on) return;
    const x0 = XB - 110, top = APOYO - 50, d = Math.round(B.pantalla * 10) / 10;
    K.lcd(g, x0 + 112, top + 16, (d < -0.05 ? '-' : '') + Math.abs(d).toFixed(1).replace('.', i18n.lang === 'en' ? '.' : ','), 18);
    K.txt(g, x0 + 122, top + 34, 'g', { 'font-size': 15, 'font-weight': 700, fill: '#161d18' });
    K.el('circle', { cx: x0 + 24, cy: top + 19, r: 2.8, fill: '#161d18', opacity: B.estable ? .9 : .15 }, g);
    if (B.tara !== 0 && Math.abs(d) < 0.05) K.txt(g, x0 + 19, top + 35, '→0←', { 'font-size': 10, 'font-weight': 700, fill: '#161d18' });
}
const NOMBRE_POT = ['apagada', 'baja', 'media', 'alta'];
function renderPlaca() {
    vaciar(capa.placa);
    K.placa(capa.placa, { x: XP, calor: E.mandoCalor, agita: E.mandoAgita, caliente: E.pot > 0 || E.tBano > 45,
        rotCalor: i18n.t('CALOR'), rotAgita: i18n.t('AGITAR'), subCalor: i18n.t(NOMBRE_POT[E.pot]), subAgita: i18n.t('parado') });
    capa.mandoCalor.setAttribute('aria-valuetext', i18n.t('Calor: {p}', { p: i18n.t(NOMBRE_POT[E.pot]) }));
    capa.mandoCalor.setAttribute('aria-valuemin', 0); capa.mandoCalor.setAttribute('aria-valuemax', 3); capa.mandoCalor.setAttribute('aria-valuenow', E.pot);
}
// Baño: nivel (sube con el cilindro dentro), hervor y vapor
function nivelBano() { return NIV_BANO - sumergidoBano() * (AREA_CIL / AREA_BANO); }
function sumergidoBano() {
    const c = E.cil;
    if (!enVaso(c)) return 0;
    return Math.max(0, Math.min(c.L - K.CIL_CAB, c.y + c.L - NIV_BANO));
}
function enVaso(c) { return c.x > V.xl + 6 && c.x < V.xr - 6 && c.y + c.L > V.yt + 4 && (c.est === 'bano' || c.est === 'aire' || c.est === 'viaja'); }
function renderBano() {
    const ya = nivelBano(), f = fuerzaHervor();
    vaciar(capa.agua);
    K.vaso600Frente(capa.agua, V, { nivel: ya, soloAgua: true, caliente: E.tBano > 45 });
    capa.velo.setAttribute('y', ya + 2); capa.velo.setAttribute('height', PLT - ya - 8);
    vaciar(capa.hervor); vaciar(capa.vapor);
    if (f > 0) K.hervor(capa.hervor, V, ya, f, REDUCIDO);
    else if (E.tBano > 80) [[330, 380], [336, 330], [478, 350], [472, 392], [332, 300], [476, 296]].forEach((q, i) => K.el('circle', { cx: q[0], cy: q[1], r: 1.2 + (i % 3) * .5, fill: '#fff', opacity: .8, stroke: '#7fa9c9', 'stroke-width': .5 }, capa.hervor));
    const humo = E.tBano > 60 ? Math.min(1, (E.tBano - 60) / 35) * (.35 + .5 * f) : 0;
    if (humo > .05) K.vaho(capa.vapor, XP, V.yt + 34, 150, 170, humo, REDUCIDO);
}
function renderTermometro() {
    const yT = K.yTermo(YTB, E.tVidrio);
    capa.columna.setAttribute('y', yT); capa.columna.setAttribute('height', Math.max(0, YTB - 20 - yT));
}
function renderVista() {
    const yOjo = K.yTermo(YTB, E.ojo);
    vaciar(capa.guia);
    K.guia(capa.guia, XT - 13, yOjo - 20, 26, 40, LUPA.x, LUPA.y, LUPA.r);
    vaciar(capa.ojoDibujo);
    K.ojo(capa.ojoDibujo, 0, 0, { linea: [XT + 12 - OJO_X, 0] });
    capa.ojo.setAttribute('transform', `translate(${OJO_X},${yOjo})`);

    const c = capa.lupa, R = LUPA.r, z = LUPA.z, px = K.TERMO.px * z, w = 7 * z;
    const par = (E.ojo - E.tVidrio) / 3;                   // paralaje: la escala se corre respecto a la columna
    const yy = t => -(t - E.ojo) * px;
    vaciar(c);
    const ys = (nivelBano() - yOjo) * z;                   // la superficie del agua, si cae dentro de la vista
    if (ys > -R && ys < R) { K.el('rect', { x: -R, y: ys, width: 2 * R, height: R - ys, fill: '#dbe9f3' }, c); K.el('line', { x1: -R, y1: ys, x2: R, y2: ys, stroke: '#7fa9c9', 'stroke-width': 1.5 }, c); }
    K.el('rect', { x: -w, y: -R, width: 2 * w, height: 2 * R, fill: '#f7fafb', stroke: '#6f808d', 'stroke-width': 2 }, c);
    K.el('rect', { x: -26, y: -R, width: 52, height: 2 * R, fill: '#fbf3c8' }, c);
    const lim = R / px + 1;
    for (let t = Math.max(-10, Math.floor(E.ojo - lim)); t <= Math.min(110, E.ojo + lim); t++) {
        const y = yy(t + par), may = t % 10 === 0, med = t % 5 === 0;
        K.el('line', { x1: -25, y1: y, x2: -25 + (may ? 32 : med ? 23 : 15), y2: y, stroke: '#0f1a24', 'stroke-width': may ? 3.4 : 2.2 }, c);
        if (may) K.txt(c, -w - 5, y + 8, String(t).replace('-', '−'), { 'font-size': 21, 'font-weight': 650, 'text-anchor': 'end', 'letter-spacing': -1 });
    }
    K.el('rect', { x: 8, y: -R, width: 8, height: 2 * R, fill: '#e3eaee' }, c);
    K.el('rect', { x: 8, y: yy(E.tVidrio), width: 8, height: 2 * R + 400, fill: 'url(#kRojoAlc)' }, c);
    K.el('path', { d: `M8 ${yy(E.tVidrio) + 1} q4 -4 8 0`, fill: '#ef4a3d' }, c);
    K.el('rect', { x: -w + 5, y: -R, width: 6, height: 2 * R, fill: '#fff', opacity: .9 }, c);
    K.el('rect', { x: w - 7, y: -R, width: 4, height: 2 * R, fill: '#6f808d', opacity: .25 }, c);

    capa.ojo.setAttribute('aria-valuemin', -10); capa.ojo.setAttribute('aria-valuemax', 110);
    capa.ojo.setAttribute('aria-valuenow', Math.round(E.ojo * 2) / 2);
    capa.ojo.setAttribute('aria-valuetext', i18n.t('Ojo a la altura de {v} °C', { v: i18n.num(Math.round(E.ojo * 2) / 2) }));
}

// ── Frasco lavador ─────────────────────────────────────────
function renderFrasco() {
    const F = E.frasco, atras = F.est === 'casa';
    vaciar(capa.frascoAtras); vaciar(capa.frasco);
    window.LAB.frascoLavadorDisolucion(atras ? capa.frascoAtras : capa.frasco, { x: F.x, y: F.y, agua: F.agua, escala: ESC_F, textos: { AGUA: i18n.t('AGUA'), destilada: i18n.t('destilada') } });
    const w = 118 * ESC_F, h = 300 * ESC_F;
    [capa.frascoRect, capa.frascoFoco].forEach((r, i) => { r.setAttribute('x', F.x - w / 2 - i * 3); r.setAttribute('y', F.y - h - i * 3); r.setAttribute('width', w + i * 6); r.setAttribute('height', h + i * 6); });
}
// Chorro del frasco: sale de la punta, entra por la boca y cae hasta el agua
function renderChorro() {
    vaciar(capa.chorro); vaciar(CAL.gDentroChorro);
    if (!E.fluye) return;
    const F = E.frasco, x0 = F.x + PUNTA.dx, y0 = F.y + PUNTA.dy, xb = XC + 3, yb = CAL.tapa - 4;
    const d = `M${x0} ${y0} Q${x0 - 5} ${y0 + 3} ${xb} ${yb}`;
    K.el('path', { d, fill: 'none', stroke: '#8fbfe0', 'stroke-width': 3.4, 'stroke-linecap': 'round', opacity: .85 }, capa.chorro);
    K.el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 1.1, opacity: .9 }, capa.chorro);
    const ys = CAL.fondo - nivelCal();
    K.el('line', { x1: xb, y1: yb, x2: xb - 1, y2: ys, stroke: '#8fbfe0', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 }, CAL.gDentroChorro);
    K.el('line', { x1: xb - .8, y1: yb, x2: xb - 1.8, y2: ys, stroke: '#fff', 'stroke-width': 1, opacity: .85 }, CAL.gDentroChorro);
    for (let i = 0; i < 4; i++) K.el('circle', { cx: xb - 10 + ((ahora / 37 + i * 7) % 20), cy: ys - 1 - ((ahora / 23 + i * 5) % 6), r: 1.3, fill: '#fff', stroke: '#7fa9c9', 'stroke-width': .5, opacity: .8 }, CAL.gDentroChorro);
}
function fantasmaFrasco() {
    const g = capa.fantasma; vaciar(g);
    const bw = 118 * ESC_F, bh = 226 * ESC_F, x = POSE_F.x, y = POSE_F.y;
    K.el('path', { d: `M${x - bw / 2} ${y} L${x - bw / 2} ${y - bh + 40} Q${x - bw / 2} ${y - bh + 14} ${x - 30} ${y - bh + 6} L${x - 24} ${y - bh - 30} L${x + 24} ${y - bh - 30} L${x + 30} ${y - bh + 6} Q${x + bw / 2} ${y - bh + 14} ${x + bw / 2} ${y - bh + 40} L${x + bw / 2} ${y} Z`, fill: '#005a80', 'fill-opacity': .06, stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '8 6', 'stroke-linejoin': 'round' }, g);
    K.el('path', { d: `M${x} ${y - bh - 30} L${x} ${y - 270} Q${x} ${y - 290} ${x - 16} ${y - 286} L${x + PUNTA.dx} ${y + PUNTA.dy}`, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '8 6' }, g);
}

// ── Calorímetro ────────────────────────────────────────────
// Altura del agua sobre el fondo del vaso interior (px), contando lo que desaloja el cilindro
function nivelCal() {
    const c = E.cil, vpx = E.cal.agua * PX_G, k = AREA_CIL / AREA_VASO;
    if (!(c.x === XC && c.y + c.L > CAL.tapa && (c.est === 'cal' || c.est === 'aire' || c.est === 'viaja'))) return vpx;
    const hb = Math.max(0, CAL.fondo - (c.y + c.L)), cuerpo = c.L - K.CIL_CAB;
    if (hb >= vpx) return vpx;
    return Math.min((vpx - k * hb) / (1 - k), vpx + k * cuerpo);
}
function sumergidoCal() { const c = E.cil; return c.x === XC ? Math.max(0, Math.min(c.L - K.CIL_CAB, nivelCal() - (CAL.fondo - (c.y + c.L)))) : 0; }
function renderCalAgua() {
    const n = nivelCal();
    K.calAgua(CAL, n);
    // agua templada que sube pegada al metal mientras no se remueve (se ve por la refracción)
    const dif = E.cal.tCapa - E.cal.tFondo, c = E.cil;
    if (dif > .25 && c.est === 'cal' && n > 20) {
        const op = Math.min(.7, dif / 6), ys = CAL.fondo - n, yb = Math.min(CAL.fondo - 8, c.y + c.L);
        [[-31, 0], [31, -8], [-36, -26], [36, -34]].forEach((w, i) => {
            let d = `M${XC + w[0]} ${yb + w[1]}`;
            for (let y = yb + w[1], k = 0; y - 12 > ys + 4; y -= 12, k++) d += ` q${(k + i) % 2 ? 5 : -5} -6 0 -12`;
            K.el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: op, 'stroke-linecap': 'round' }, CAL.gFrente);
        });
    }
}
function renderAgitador() {
    K.calAgitador(CAL, E.agit.ag);
    const py = CAL.pomo[1];
    capa.pomoZona.setAttribute('y', py - 22); capa.pomoFoco.setAttribute('y', py - 20);
    capa.calAgarre.setAttribute('aria-valuemin', 6); capa.calAgarre.setAttribute('aria-valuemax', 60); capa.calAgarre.setAttribute('aria-valuenow', Math.round(E.agit.ag));
}
function renderBoca() {
    const T = E.tapon;
    K.calBoca(CAL, { tapon: T.est === 'puesto', nudo: T.est === 'puesto' && E.cil.est === 'cal' });
    // en la boca, el tapón se coge por lo que asoma
    vaciar(capa.taponDibujo);
    if (T.est === 'puesto') { capa.tapon.setAttribute('transform', `translate(${XC},${CAL.tapa + 14})`); capa.taponSombra.setAttribute('opacity', 0); }
    else {
        K.corcho(capa.taponDibujo, 0, 0, {});
        capa.tapon.setAttribute('transform', `translate(${T.x.toFixed(1)},${T.y.toFixed(1)})`);
        vaciar(capa.taponSombra); K.sombra(capa.taponSombra, T.x, 56, .3);
        capa.taponSombra.setAttribute('opacity', Math.max(0, 1 - (APOYO - T.y) / 50));
    }
    capa.tapon.setAttribute('aria-label', i18n.t(T.est === 'puesto' ? 'Tapón de corcho: puesto en la boca. Intro: quitarlo.' : 'Tapón de corcho: en la encimera. Intro: ponerlo.'));
}
function renderTermoDigital() {
    const D = E.dig;
    K.termoPantalla(TD, { on: D.on, lectura: D.pantalla.toFixed(1).replace('.', i18n.lang === 'en' ? '.' : ','), estable: D.estable, hold: ahora < D.hold, rotFijo: i18n.t('FIJO') });
}

// ── Cilindro ───────────────────────────────────────────────
// Se dibuja colgando de su armella (c.x, c.y), girado lo que oscile. Según dónde esté va en una capa u otra:
// dentro del baño (tras el vidrio), dentro del calorímetro (tras la tapa) o por delante de todo.
function renderCilindro() {
    const c = E.cil, C = E.cilindro, ang = c.ang * 180 / Math.PI;
    const enBano = enVaso(c), enCal = c.x === XC && c.y + c.L > CAL.tapa - 4 && c.est !== 'mesa';
    vaciar(capa.cilDibujo); vaciar(capa.cilBano); vaciar(CAL.gDentro); vaciar(capa.hiloBano); vaciar(capa.lazo); vaciar(capa.mano); vaciar(capa.cilVaho);
    const destino = enBano ? capa.cilBano : capa.cilDibujo;
    // la mano: si el cilindro sube mucho, recoge hilo para no salirse del banco
    const yMano = Math.max(c.y - HILO, Math.min(28, c.y - 16));
    const piv = c.est === 'aire' || c.est === 'viaja' ? [c.x, yMano] : null;
    const dib = (p, recorte) => {
        const g = K.g(p, recorte ? { 'clip-path': `url(#${recorte})` } : {});
        const r = K.g(g, piv ? { transform: `rotate(${(-ang).toFixed(2)} ${c.x} ${yMano})` } : {});
        K.cilindro(r, c.x, c.y, C.mat, C.h, C.id);
        if (c.gotas > 0.03) {
            const yb = c.y + c.L, n = c.gotas > .8 ? 4 : c.gotas > .45 ? 3 : c.gotas > .2 ? 2 : 1, s = Math.min(1, .55 + c.gotas * .5);
            [[-14, 5, 3.2], [9, 4, 2.6], [26.5, -40, 2.4], [-26.5, -62, 2]].slice(0, n).forEach(q => K.gota(r, c.x + q[0], yb + q[1], q[2] * s));
            K.el('rect', { x: c.x - K.CIL_W / 2, y: c.y + K.CIL_CAB, width: K.CIL_W, height: C.h, rx: 2, fill: '#cfe6f5', opacity: .16 }, r);   // película de agua
        }
        return r;
    };
    if (enCal) {
        // dentro del calorímetro: lo de debajo de la tapa va por detrás de ella; lo de arriba, por delante
        dib(CAL.gDentro, 'cBajoTapa');
        dib(capa.cilDibujo, 'cSobreTapa');
    } else dib(destino);

    // hilo: vertical siempre que cuelga en reposo
    if (c.est === 'bano') {
        K.hilo(capa.hiloBano, c.x, YV - 4, c.x, c.y + 2);
        K.el('ellipse', { cx: c.x, cy: YV - 9, rx: 4, ry: 9, fill: 'none', stroke: '#f4f1e6', 'stroke-width': 1.8 }, capa.lazo);
        K.el('ellipse', { cx: c.x, cy: YV - 9, rx: 4, ry: 9, fill: 'none', stroke: '#8d8672', 'stroke-width': 1.8, 'stroke-dasharray': '1.2 2.2', opacity: .8 }, capa.lazo);
    } else if (piv) {
        const g = K.g(capa.cilDibujo, { transform: `rotate(${(-ang).toFixed(2)} ${c.x} ${yMano})` });
        K.hilo(g, c.x, yMano, c.x, c.y + 2, true);
        if (enCal) capa.cilDibujo.insertBefore(g, capa.cilDibujo.firstChild);
        K.mano(capa.mano, c.x, yMano - 6);
    } else if (c.est === 'cal') {
        // el hilo sube por la boca; sin tapón, cae por fuera y queda sobre la tapa
        K.hilo(CAL.gDentro, XC, CAL.tapa + 10, XC, c.y + 2);
        if (E.tapon.est !== 'puesto') {
            const g = capa.cilDibujo, d = `M${XC} ${CAL.tapa + 8} L${XC} ${CAL.tapa - 9} Q${XC} ${CAL.tapa - 14} ${XC + 5} ${CAL.tapa - 13} Q${XC + 30} ${CAL.tapa - 9} ${XC + 34} ${CAL.tapa - 2} L${XC + 62} ${CAL.tapa - 1.5}`;
            K.el('path', { d, fill: 'none', stroke: '#f4f1e6', 'stroke-width': 1.7 }, g);
            K.el('path', { d, fill: 'none', stroke: '#8d8672', 'stroke-width': 1.7, 'stroke-dasharray': '1.2 2.2', opacity: .8 }, g);
            K.el('ellipse', { cx: XC + 69, cy: CAL.tapa - 2, rx: 8, ry: 2.6, fill: 'none', stroke: '#f4f1e6', 'stroke-width': 1.7 }, g);
        }
    } else {
        // de pie en la encimera o en el plato: el hilo, flojo, cae por un lado hasta apoyarse
        const g = capa.cilDibujo, x = c.x, y = c.y, xb = x + K.CIL_W / 2 + 3, base = c.y + c.L, largo = Math.min(C.h + 2, HILO + 26);
        const d = `M${x} ${y + 2} Q${x + 3} ${y - 8} ${x + 14} ${y - 4} Q${xb} ${y + 4} ${xb} ${y + 22} L${xb} ${y + K.CIL_CAB + largo - 4}` + (largo > C.h ? ` Q${xb} ${base} ${xb + 6} ${base - 1} l14 0` : '');
        K.el('path', { d, fill: 'none', stroke: '#1c2b38', 'stroke-width': 1.6, opacity: .12, transform: 'translate(2,2)' }, g);
        K.el('path', { d, fill: 'none', stroke: '#f4f1e6', 'stroke-width': 1.7, 'stroke-linecap': 'round' }, g);
        K.el('path', { d, fill: 'none', stroke: '#8d8672', 'stroke-width': 1.7, 'stroke-dasharray': '1.2 2.2', opacity: .8 }, g);
    }
    // vaho del metal caliente y mojado en el aire: se apaga al enfriarse
    if (piv && c.T > 55 && !enBano) K.vaho(capa.cilVaho, c.x, c.y + 30, 40, 70, Math.min(.75, (c.T - 55) / 45) * (c.gotas > .05 ? 1 : .35), REDUCIDO);
    // sombra en la encimera o en el plato
    vaciar(capa.cilSombra);
    if (c.est === 'mesa') K.sombra(capa.cilSombra, c.x, K.CIL_W, .32);
    else if (c.est === 'balanza') K.el('ellipse', { cx: c.x + 2, cy: PLATO + 1, rx: K.CIL_W / 2 + 2, ry: 2, fill: '#141d25', opacity: .4, filter: 'url(#kS2)' }, capa.cilSombra);
    // zona de foco del teclado
    [capa.cilFoco, capa.cilZona].forEach(f => { f.setAttribute('x', c.x - K.CIL_W / 2 - 6); f.setAttribute('y', c.y - 6); f.setAttribute('width', K.CIL_W + 12); f.setAttribute('height', c.L + 12); });
    capa.cil.style.pointerEvents = c.est === 'viaja' ? 'none' : '';
}
// Gotas que caen o salen despedidas
function renderGotas() {
    vaciar(capa.gotas);
    E.particulas.forEach(q => K.gota(capa.gotas, q.x, q.y, q.r));
    E.charcos.forEach(q => { K.el('ellipse', { cx: q.x, cy: q.y, rx: q.r * 2.2, ry: q.r * .7, fill: '#d9ecf8', stroke: '#5f93bb', 'stroke-width': .6, opacity: Math.min(.9, q.vida) }, capa.gotas); });
}

// Aro que late sobre el objeto que toca en el nivel guiado
function renderPulso(p) {
    vaciar(capa.pulso);
    if (!p) return;
    K.el('circle', { cx: p.x, cy: p.y, r: p.r, fill: 'none', stroke: '#00a6d6', 'stroke-width': 3 }, capa.pulso);
}

function dibujarBanco() {
    crearLienzo();
    // recortes del cilindro al pasar por la boca del calorímetro
    const d = K.el('defs', {}, svg);
    K.el('rect', { x: 0, y: CAL.tapa - 4, width: W, height: H }, K.el('clipPath', { id: 'cBajoTapa' }, d));
    K.el('rect', { x: 0, y: -200, width: W, height: CAL.tapa - 4 + 200 }, K.el('clipPath', { id: 'cSobreTapa' }, d));
    CAL.gDentroChorro = K.g(CAL.gDentro.parentNode); CAL.gDentro.parentNode.insertBefore(CAL.gDentroChorro, CAL.gDentro.nextSibling);
    fantasmaFrasco();
    K.calCorte(CAL, E.corte);
    renderCrono(); renderGafas(); renderBalanza(); renderPlaca(); renderBano(); renderTermometro(); renderVista();
    renderFrasco(); renderCalAgua(); renderAgitador(); renderBoca(); renderTermoDigital(); renderCilindro(); renderGotas();
}
