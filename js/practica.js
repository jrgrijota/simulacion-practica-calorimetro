'use strict';
// ============================================================
//  Calor específico de un metal · práctica de laboratorio
//  Estado, física y manejo del banco. El dibujo está en banco.js
//  y el guion y el cuaderno, en cuaderno.js.
//
//  Criterio: nada de ruido oculto. Cada error tiene una causa que
//  se ve (gotas pegadas al cilindro, segundos en el aire, poco
//  tiempo en el baño, agua sin remover, boca sin tapón, salpicar,
//  paralaje) y a eso se suma la incertidumbre de cada instrumento.
//  Todo se maneja con gestos sobre el material: el cilindro se
//  lleva colgado de su hilo (pasa por delante del material, sin
//  chocar con él), el frasco se aprieta, el tapón se
//  quita y se pone, el pomo del agitador sube y baja.
// ============================================================

const REDUCIDO = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CLAVE_TEMA = 'sim-practica-calorimetro-tema';

// ── Física (tiempos en segundos de laboratorio) ──
const C_BANO = 1900;          // J/K: 400 g de agua y el vidrio del vaso
const P_PLACA = 600;          // W a la potencia más alta
const TAU_BANO = 1200;        // s: lo que tarda el baño en enfriarse solo
const TAU_METAL_BANO = 40;    // s: el cilindro tarda en llegar, entero, a la temperatura del agua
const TAU_METAL_CAL = 10;     // s: el metal cede su calor al agua que lo toca
const TAU_MEZCLA = { agitando: 2, quieto: 120 };   // s: el agua templada de arriba se mezcla con la de abajo
const TAU_FUGA = { tapado: 12000, abierto: 1500 }; // s: calor que se escapa del calorímetro
const TAU_SONDA = 2.5, TAU_VIDRIO = 8;
const H_AIRE = 25;            // W/(m²·K): el metal mojado se enfría en el aire (convección y evaporación)
const CAPA = 0.3;             // parte del agua del calorímetro que queda arriba, templada, si no se remueve
const GOTAS_AL_SALIR = 1.2;   // g de agua hirviendo pegada al cilindro al sacarlo
const GOTAS_PELICULA = 0.25;  // g que no gotean solos: hay que sacudirlos
const CAUDAL = 30;            // g por segundo que da el frasco al apretarlo
const M_FRASCO = 62, AGUA_FRASCO = 240;
const MIN_BANO = 300;         // s en agua hirviendo
const CADA_PANTALLA = 0.5;    // s (reales) entre lecturas de la sonda

// ── Estado ─────────────────────────────────────────────────
const E = {
    nivel: 'guiada', curso: 'eso', tema: 'claro', fijo: false, cilindro: null,
    gafas: false, corte: 0, factor: 10, tLab: 0,
    pot: 0, mandoCalor: 0, mandoAgita: 0, tBano: 21, tVidrio: 21, ojo: 80,
    bal: { on: false, tara: 0, pantalla: 0, estable: true, tarada: false },
    frasco: { est: 'casa', x: XF, y: APOYO, agua: AGUA_FRASCO, aprieta: false },
    tapon: { est: 'puesto', x: X_MESA, y: APOYO },
    cal: { agua: 0, tCapa: 21, tFondo: 21 },
    agit: { ag: 14, act: 0, auto: 0 },
    dig: { on: false, pantalla: 21, tSonda: 21, estable: true, quietas: 9, tPant: 0, hold: 0 },
    cil: { est: 'mesa', dentro: null, x: X_MESA, y: 0, L: 0, T: 21, gotas: 0, ang: 0, om: 0, tx: 0, tb: 0, segBano: 0, enAgua: false },
    mezcla: null, reg: {}, curva: [], tCurva: 0, teMax: -99,
    particulas: [], charcos: [], fluye: 0,
    aviso: null, bloqueado: false, panX: 0,
};
let ahora = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const guiada = () => E.nivel === 'guiada';
// La balanza, recién encendida, no marca cero: hay que tararla
const desvioBalanza = () => 0.3 + (String(E.cilindro.id).charCodeAt(0) % 4) * 0.1;
const Cmetal = () => E.cilindro.masa / 1000 * METALES[E.cilindro.mat].c;       // J/K

// ── Parámetros del enlace ──────────────────────────────────
function buscarCilindro(id) { return CILINDROS_GUIADA.concat(CILINDROS_LIBRE).find(c => String(c.id) === String(id).toUpperCase()); }
function listaCilindros() { return guiada() ? CILINDROS_GUIADA : CILINDROS_LIBRE; }
function leerParametros() {
    const p = new URLSearchParams(location.search);
    const pedido = p.get('cilindro') ? buscarCilindro(p.get('cilindro')) : null;
    if (p.get('nivel') === 'libre' || (pedido && !pedido.guiada && p.get('nivel') !== 'guiada')) E.nivel = 'libre';
    if (/^bach/i.test(p.get('curso') || '')) E.curso = 'bach';
    const lista = listaCilindros();
    E.cilindro = pedido && lista.includes(pedido) ? pedido : guiada() ? lista[0] : lista[Math.floor(Math.random() * lista.length)];
    E.fijo = p.get('fijo') === '1' && E.cilindro === pedido;
    let tema = p.get('tema');
    const valido = t => ['claro', 'oscuro', 'contraste'].includes(t);
    if (!valido(tema)) { try { tema = localStorage.getItem(CLAVE_TEMA); } catch (e) { tema = null; } }
    if (valido(tema)) E.tema = tema;
}
function rellenarCilindros() {
    const sel = document.getElementById('select-cilindro');
    sel.innerHTML = '';
    listaCilindros().forEach(c => { const o = document.createElement('option'); o.value = c.id; o.textContent = i18n.t('Cilindro {n}', { n: c.id }); sel.appendChild(o); });
    sel.value = String(E.cilindro.id);
}
function enlaceClase() {
    const u = new URL(location.href), p = new URLSearchParams();
    if (i18n.lang !== 'es') p.set('lang', i18n.lang);
    p.set('nivel', E.nivel); p.set('curso', E.curso); p.set('cilindro', E.cilindro.id); p.set('fijo', 1);
    u.search = p.toString(); u.hash = '';
    return u.toString();
}

// ── Empezar ────────────────────────────────────────────────
function reiniciar() {
    const C = E.cilindro, L = K.CIL_CAB + C.h;
    Object.assign(E, {
        gafas: false, factor: 10, tLab: 0, pot: 0, mandoCalor: 0, mandoAgita: 0, tBano: C.tSala, tVidrio: C.tSala, ojo: 80,
        mezcla: null, reg: { salpicado: 0, sinTapon: 0, sobreBoca: 0, mojado: false, paso2: false }, curva: [], tCurva: 0, teMax: -99, particulas: [], charcos: [], fluye: 0, aviso: null,
    });
    Object.assign(E.bal, { on: false, tara: 0, pantalla: 0, estable: true, tarada: false });
    Object.assign(E.frasco, { est: 'casa', x: XF, y: APOYO, agua: AGUA_FRASCO, aprieta: false, destino: null });
    Object.assign(E.tapon, { est: 'puesto', x: X_MESA, y: APOYO });
    Object.assign(E.cal, { agua: 0, tCapa: C.tSala, tFondo: C.tSala });
    Object.assign(E.agit, { ag: 14, act: 0, auto: 0 });
    Object.assign(E.dig, { on: false, pantalla: C.tSala, tSonda: C.tSala, estable: true, quietas: 9, tPant: 0, hold: 0 });
    Object.assign(E.cil, { est: 'mesa', previo: 'mesa', dentro: null, x: X_MESA, y: APOYO - L, L, T: C.tSala, gotas: 0, ang: 0, om: 0, segBano: 0, enAgua: false, mojado: false, ruta: null, vx: 0, vy: 0, tSac: 0, goteo: 0 });
    arrastre = null;
    cuadernoNuevo();
    dibujarBanco();
    Object.keys(visto).forEach(k => delete visto[k]);
    pasoAnterior = -1;
    actualizarMandos();
    actualizarInterfaz();
}
function elegirCilindro(id) {
    E.cilindro = listaCilindros().find(c => String(c.id) === String(id)) || E.cilindro;
    document.getElementById('select-cilindro').value = String(E.cilindro.id);
    reiniciar();
}

// ── Avisos y estado ────────────────────────────────────────
function aviso(texto) { E.aviso = { txt: texto, t: ahora }; anunciar(texto); }
let ultimoAnuncio = '';
function anunciar(texto) {
    const a = document.getElementById('anuncio');
    a.textContent = texto === ultimoAnuncio ? texto + ' ' : texto;
    ultimoAnuncio = a.textContent;
}
function fuerzaHervor() { return E.pot > 0 && E.tBano >= SALA.tEb - 0.05 ? E.pot / 3 : 0; }
function hierve() { return fuerzaHervor() > 0; }
function banoQuieto() { return hierve() && Math.abs(E.tVidrio - E.tBano) < 0.15; }
// Paralaje: el capilar está por delante de la escala, así que desde arriba la columna se ve más baja
function lecturaAparente() { return E.tVidrio - (E.ojo - E.tVidrio) / 3; }
function ojoBien() { return Math.abs(E.ojo - E.tVidrio) <= 1.5; }
function sondaEnAgua() { return nivelCal() > 46; }
function mezclado() { return E.cal.tCapa - E.cal.tFondo < 0.15; }
function equilibrio() { return !!E.mezcla && E.cil.est === 'cal' && mezclado() && E.cil.T - E.cal.tFondo < 0.35; }
function minSeg(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function sinGafas() {
    if (E.gafas) return false;
    aviso(i18n.t('Antes de tocar nada, ponte las gafas: hay agua hirviendo. Están colgadas en la pared.'));
    return true;
}

function estadoChip() {
    const c = E.cil;
    if (E.aviso && ahora - E.aviso.t < 7000) return { txt: E.aviso.txt, tipo: 'aviso' };
    if (!E.gafas) return { txt: i18n.t('Ponte las gafas de seguridad: toca las que cuelgan de la pared'), tipo: 'info' };
    if (E.reg.mojado) return { txt: '! ' + i18n.t('Has pesado el cilindro mojado: las gotas también pesan. Hay que empezar de nuevo (↺)'), tipo: 'aviso' };
    if (E.fluye) return { txt: i18n.t('Echando agua en el calorímetro…'), tipo: 'info' };
    if ((c.est === 'aire' || c.est === 'viaja') && c.T > 40) {
        if (c.gotas > 0.3) return { txt: '! ' + i18n.t('Lleva gotas de agua hirviendo: sacúdelo'), tipo: 'aviso' };
        return { txt: i18n.t('En el aire el metal se enfría: no te entretengas'), tipo: 'info' };
    }
    if (arrastre && arrastre.que === 'ojo' || (guiada() && pasoActual() === 5)) {
        if (!hierve()) return E.pot ? { txt: i18n.t('El agua se está calentando: aún no hierve'), tipo: 'info' } : { txt: '! ' + i18n.t('La placa está apagada: gira el mando del calor'), tipo: 'aviso' };
        if (c.est === 'bano' && c.segBano < MIN_BANO) return { txt: i18n.t('Cilindro en agua hirviendo: {t} de 5:00', { t: minSeg(c.segBano) }), tipo: 'info' };
        if (ojoBien()) return { txt: '✓ ' + i18n.t('Ojo a la altura del final de la columna'), tipo: 'ok' };
        if (Math.abs(E.ojo - E.tVidrio) > LUPA.r / (K.TERMO.px * LUPA.z)) return { txt: i18n.t('Lleva el ojo hasta el final de la columna roja'), tipo: 'info' };
        return { txt: i18n.t(E.ojo > E.tVidrio ? 'Ojo por encima de la columna: error de paralaje' : 'Ojo por debajo de la columna: error de paralaje'), tipo: 'info' };
    }
    if (E.mezcla && c.est === 'cal') {
        if (E.tapon.est !== 'puesto') return { txt: '! ' + i18n.t('La boca está abierta: se escapa calor. Pon el tapón'), tipo: 'aviso' };
        if (!mezclado()) return { txt: '! ' + i18n.t('Agua templada arriba y fría abajo: agita con el pomo'), tipo: 'aviso' };
        if (!equilibrio()) return { txt: i18n.t('La temperatura aún sube…'), tipo: 'info' };
        return { txt: '✓ ' + i18n.t('Temperatura estable: equilibrio térmico'), tipo: 'ok' };
    }
    if (c.est === 'bano') {
        if (!hierve()) return E.pot ? { txt: i18n.t('El agua se está calentando: {T} °C. Mientras, sigue con el guion', { T: i18n.num(E.tBano, 0) }), tipo: 'info' } : { txt: '! ' + i18n.t('La placa está apagada: gira el mando del calor'), tipo: 'aviso' };
        if (c.segBano >= MIN_BANO) return { txt: '✓ ' + i18n.t('El cilindro lleva más de 5 minutos en agua hirviendo'), tipo: 'ok' };
        return { txt: i18n.t('Cilindro en agua hirviendo: {t} de 5:00', { t: minSeg(c.segBano) }), tipo: 'info' };
    }
    return null;
}
let chipAnterior = '';
function renderChip() {
    const c = estadoChip(), chip = document.getElementById('chip');
    const clave = c ? c.tipo + c.txt : '';
    if (clave === chipAnterior) return;
    chipAnterior = clave;
    chip.hidden = !c;
    if (c) { chip.textContent = c.txt; chip.className = 'estado' + (c.tipo === 'ok' ? '' : ' ' + c.tipo); }
}

// ── Física ─────────────────────────────────────────────────
function areaCilindro() { const C = E.cilindro; return (2 * Math.PI * 1.26 * C.alto + 2 * AREA_CIL) / 1e4; }   // m²
function avanzarTermica(dt) {                               // dt en segundos de laboratorio
    const c = E.cil, C = E.cilindro, Cm = Cmetal(), cuerpo = C.h, cal = E.cal;
    E.tLab += dt;
    // Baño: la placa calienta, el agua pierde algo hacia la sala y no pasa de su punto de ebullición
    E.tBano += (P_PLACA * E.pot / 3 / C_BANO - (E.tBano - C.tSala) / TAU_BANO) * dt;
    const subB = sumergidoBano();
    if (subB > 0) {
        const q = Cm / TAU_METAL_BANO * (subB / cuerpo) * (E.tBano - c.T) * Math.min(dt, 8);
        c.T += q / Cm; E.tBano -= q / C_BANO;
        if (subB > cuerpo * .9 && hierve()) c.segBano += dt;
        if (subB > 6) { c.enAgua = true; c.mojado = true; }
    } else if (c.enAgua) {                                   // acaba de salir del agua: se lleva gotas pegadas
        c.enAgua = false;
        c.gotas = Math.max(c.gotas, GOTAS_AL_SALIR);
        Object.assign(E.reg, { tSalida: E.tLab, TSalida: c.T, TBano: E.tBano, segBano: c.segBano });
    }
    if (E.tBano > SALA.tEb) E.tBano = SALA.tEb;
    E.tVidrio += (E.tBano - E.tVidrio) * Math.min(1, dt / TAU_VIDRIO);

    // Calorímetro
    const subC = sumergidoCal(), Cw = (cal.agua + EQUIVALENTE) * C_AGUA / 1000, Cl = CAPA * Cw, Cb = (1 - CAPA) * Cw;
    if (subC > 0 && cal.agua > 1) {
        if (!E.mezcla) {
            E.mezcla = { t: E.tLab, T: c.T, gotas: c.gotas, tAire: E.reg.tSalida != null ? E.tLab - E.reg.tSalida : 0, TSalida: E.reg.TSalida, TBano: E.reg.TBano, segBano: E.reg.segBano || 0, agua: cal.agua, T1: cal.tFondo };
            if (c.gotas > 0) { cal.tCapa += c.gotas * C_AGUA / 1000 * (c.T - cal.tCapa) / Cl; cal.agua += c.gotas; c.gotas = 0; }
            E.teMax = -99;
            if (E.frasco.est === 'plato') { frascoA('casa'); anunciar(i18n.t('El frasco vuelve a su sitio.')); }
            cuadernoMezcla();
        }
        const q = Cm / TAU_METAL_CAL * (subC / cuerpo) * (c.T - cal.tCapa) * dt;
        c.T -= q / Cm; cal.tCapa += q / Cl;
    }
    if (cal.agua > 1) {
        const tau = E.agit.act > 0.15 ? TAU_MEZCLA.agitando : TAU_MEZCLA.quieto;
        const q2 = (cal.tCapa - cal.tFondo) * (Cl * Cb / (Cl + Cb)) * (1 - Math.exp(-dt / tau));
        cal.tCapa -= q2 / Cl; cal.tFondo += q2 / Cb;
        const fuga = E.tapon.est === 'puesto' ? TAU_FUGA.tapado : TAU_FUGA.abierto;
        cal.tCapa -= (cal.tCapa - C.tSala) / fuga * dt; cal.tFondo -= (cal.tFondo - C.tSala) / fuga * dt;
        if (E.mezcla && E.tapon.est !== 'puesto') E.reg.sinTapon += dt;
    }
    E.agit.act *= Math.exp(-dt / 6);

    // Cilindro en el aire: se enfría, gotea y la película de agua se evapora
    if (subB <= 0 && subC <= 0) {
        c.T -= H_AIRE * areaCilindro() / Cm * (c.T - C.tSala) * dt;
        if (c.gotas > GOTAS_PELICULA) {
            const cae = (c.gotas - GOTAS_PELICULA) * (1 - Math.exp(-dt / 6));
            c.gotas -= cae; c.goteo += cae;
            if (c.goteo > 0.09) { c.goteo = 0; gotaCae(cae); }
        } else if (c.gotas > 0 && c.est !== 'aire' && c.est !== 'viaja') c.gotas = Math.max(0, c.gotas - 0.004 * dt);
    }
    // Sonda del termómetro digital
    const D = E.dig;
    D.tSonda += ((sondaEnAgua() ? cal.tFondo : C.tSala) - D.tSonda) * Math.min(1, dt / TAU_SONDA);
}
function avanzarPantallas(dt) {                             // dt real
    const D = E.dig, B = E.bal;
    D.tPant += dt;
    if (D.tPant >= CADA_PANTALLA) {
        D.tPant = 0;
        const nueva = Math.round(D.tSonda * 10) / 10;
        if (ahora >= D.hold) {
            D.quietas = nueva === D.pantalla ? D.quietas + 1 : 0;
            D.pantalla = nueva; D.estable = D.quietas >= 3;
        }
        if (E.mezcla && nueva > E.teMax) E.teMax = nueva;
    }
    // Curva de temperatura: en la ESO la sonda apunta sola cada 15 s; en Bachillerato, al pulsar HOLD
    if (E.cal.agua > 1 && E.curso === 'eso' && D.on && E.tLab - E.tCurva >= 15) { E.tCurva = E.tLab - E.tCurva > 30 ? E.tLab : E.tCurva + 15; puntoCurva(); }
    // Balanza: la lectura tarda un momento en pararse
    const bruto = pesoEnPlato(), obj = bruto - B.tara;
    B.pantalla += (obj - B.pantalla) * Math.min(1, dt / 0.12);
    B.estable = Math.abs(obj - B.pantalla) < 0.04;
    if (B.estable) B.pantalla = obj;
}
function puntoCurva() {
    E.curva.push({ t: E.tLab, T: Math.round(E.dig.tSonda * 10) / 10 });
    if (E.curva.length > 60) E.curva.shift();
    cuadernoCurva();
}
// Se ha echado agua sin haber puesto antes la balanza a cero con el frasco lleno: ya no hay forma de saber cuánta
function aguaSinTara() { return E.cal.agua >= 1 && (!E.bal.on || Math.abs(E.bal.tara - (M_FRASCO + AGUA_FRASCO)) > 0.15); }
function pesoEnPlato() {
    let m = 0;
    if (E.cil.est === 'balanza') m += E.cilindro.masa + E.cil.gotas;
    if (E.frasco.est === 'plato') m += M_FRASCO + E.frasco.agua;
    return m;
}

// ── Gotas ──────────────────────────────────────────────────
function gotaCae(g) {
    const c = E.cil;
    E.particulas.push({ x: c.x + (Math.random() - .5) * 30, y: c.y + c.L + 6, vx: 0, vy: 40, r: 2.6, g });
}
function sacudir() {
    const c = E.cil;
    if (ahora - c.tSac < 180) return;
    c.tSac = ahora;
    if (c.gotas <= 0.05) return;
    const fuera = (c.gotas - 0.04) * 0.55;
    c.gotas -= fuera;
    for (let i = 0; i < 4; i++) E.particulas.push({ x: c.x + (i % 2 ? 1 : -1) * 24, y: c.y + c.L - 10 - i * 14, vx: (i % 2 ? 1 : -1) * (140 + Math.random() * 120), vy: -60 - Math.random() * 80, r: 2 + Math.random(), g: fuera / 4 });
    anunciar(i18n.t('Gotas sacudidas.'));
}
function avanzarGotas(dt) {
    E.particulas.forEach(q => { q.vy += 1900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; });
    E.particulas = E.particulas.filter(q => {
        // la gota que cae por la boca abierta entra en el calorímetro: es agua hirviendo que no es del metal
        if (E.tapon.est !== 'puesto' && Math.abs(q.x - XC) < 26 && q.y > CAL.tapa - 4) {
            if (E.cal.agua > 1) {
                const Cl = CAPA * (E.cal.agua + EQUIVALENTE) * C_AGUA / 1000;
                E.cal.tCapa += q.g * C_AGUA / 1000 * (E.cil.T - E.cal.tCapa) / Cl; E.cal.agua += q.g;
                E.reg.sobreBoca += q.g;
            }
            return false;
        }
        const suelo = sueloEn(q.x, 0);
        if (q.y >= suelo) { if (suelo > PLT - 2 || suelo === CAL.tapa) E.charcos.push({ x: q.x, y: suelo - .5, r: q.r, vida: 3 }); return false; }
        return q.x > -10 && q.x < W + 10;
    });
    E.charcos.forEach(q => { q.vida -= dt * (q.y < PLT + 2 && q.y > PLT - 4 ? 2.5 : .35); });   // sobre la placa caliente se evaporan enseguida
    E.charcos = E.charcos.filter(q => q.vida > 0).slice(-14);
}

// ── Dónde caen las gotas ───────────────────────────────────
// Perfil del banco visto de frente: [x1, x2, y de arriba]. El hueco de la boca solo existe sin tapón.
function perfil() {
    const boca = E.tapon.est === 'puesto' ? CAL.tapa - 23 : CAL.fondo;
    return [
        [8, 228, APOYO - 50], [XB - 75, XB + 75, PLATO],
        [XP - 165, XP + 165, PLT],
        [V.xl - 3, V.xl + 9, V.yt], [V.xr - 9, V.xr + 3, V.yt], [XT - 18, V.xr, V.yt], [V.xl + 9, XT - 18, B_BANO],
        [CAL.xl - 5, XC - 27, CAL.tapa], [XC + 27, CAL.xr + 5, CAL.tapa], [XC - 27, XC + 27, boca],
        [CAL.xa - 12, CAL.xa + 12, CAL.pomo[1] - 10], [CAL.xs - 8, CAL.xs + 8, CAL.tapa - 66],
        [XTD - 47, XTD + 47, APOYO - 142],
    ];
}
function sueloEn(x, mitad) {
    let y = APOYO;
    perfil().forEach(s => { if (x + mitad > s[0] && x - mitad < s[1] && s[2] < y) y = s[2]; });
    return y;
}

// ── Cilindro: llevarlo, soltarlo y que vaya solo ───────────
// El cilindro se lleva por delante del material (el banco tiene fondo), así que no choca con nada.
// Solo entra en el vaso del baño o en el calorímetro si baja por su boca desde arriba: entonces
// c.dentro dice dónde está y no sale más que por arriba.
const MITAD = K.CIL_W / 2 - .4;
const BANO_X = () => [V.xl + 9 + MITAD, XT - 18 - MITAD];
function moverCilindro(tx, tb, dt) {
    const c = E.cil, b0 = c.y + c.L, B = BANO_X();
    tb = clamp(tb, c.L + 4, APOYO);
    tx = clamp(tx, MITAD + 2, W - MITAD - 2);
    // Dentro de un vaso solo se sale por arriba. Si la mano tira hacia un lado, el cilindro sube solo hasta la boca
    const sube = (fuera, borde) => fuera ? Math.max(borde - 3, b0 - 1700 * (dt || .016)) : tb;
    if (c.dentro === 'bano') {
        tb = sube(tx < B[0] - 26 || tx > B[1] + 26, V.yt);
        if (tb <= V.yt - 2) c.dentro = null;
        else { tx = clamp(tx, B[0], B[1]); tb = Math.min(tb, B_BANO); }
    } else if (c.dentro === 'cal') {
        tb = sube(Math.abs(tx - XC) > 46, CAL.tapa);
        if (tb <= CAL.tapa - 2) c.dentro = null;
        else { tx = XC; tb = Math.min(tb, CAL.fondo); }
    }
    if (!c.dentro) {
        const abierta = E.tapon.est !== 'puesto' && !E.mezcla;
        if (abierta && Math.abs(tx - XC) < 24 && b0 <= CAL.tapa + 4 && tb > CAL.tapa - 40) {     // la boca guía el cilindro
            tx = XC;
            if (tb > CAL.tapa) { c.dentro = 'cal'; tb = Math.min(tb, CAL.fondo); }
        } else if (b0 <= V.yt + 4 && tb > V.yt && tx > B[0] - 14 && tx < B[1] + 14) {
            c.dentro = 'bano'; tx = clamp(tx, B[0], B[1]); tb = Math.min(tb, B_BANO);
        }
    }
    c.x = tx; c.y = tb - c.L;
}
const SITIOS = {
    mesa: () => ({ x: X_MESA, b: APOYO }),
    balanza: () => ({ x: XB, b: PLATO }),
    bano: () => ({ x: XCIL, b: B_BANO }),
    cal: () => ({ x: XC, b: CAL.fondo }),
};
const BORDE = { bano: () => V.yt - 12, cal: () => CAL.tapa - 12 };
function irA(est) {
    const c = E.cil, d = SITIOS[est](), ruta = [];
    let y = c.y + c.L;
    if (c.dentro && c.dentro !== est) { y = BORDE[c.dentro](); ruta.push([c.x, y]); }      // sale por arriba
    if (BORDE[est] && c.dentro !== est) {                                                    // entra por la boca
        const alto = Math.min(y, BORDE[est]());
        ruta.push([c.x, alto], [d.x, alto]);
    }
    ruta.push([d.x, d.b]);
    c.ruta = ruta; c.destino = est; c.est = 'viaja'; c.ang = 0; c.om = 0;
}
function cogerCilindro() {
    const c = E.cil;
    if (sinGafas()) return false;
    if (c.est === 'viaja') return false;
    if (c.est === 'cal' && (E.mezcla || E.tapon.est === 'puesto')) {
        aviso(E.mezcla ? i18n.t('El cilindro ya ha cedido calor al agua. Para repetir la medida, empieza de nuevo (↺).') : i18n.t('Quita antes el tapón.'));
        return false;
    }
    c.previo = c.est; c.est = 'aire'; c.vx = 0; c.vy = 0; c.ang = 0; c.om = 0;
    c.dentro = c.previo === 'bano' || c.previo === 'cal' ? c.previo : null;
    c.tx = c.x; c.tb = c.y + c.L;
    return true;
}
function soltarCilindro() {
    const c = E.cil, b = c.y + c.L;
    if (c.est !== 'aire') return;
    // si se suelta mientras aún sale de un vaso, cuenta el sitio al que lo llevaba la mano
    const x = clamp(c.tx, MITAD + 2, W - MITAD - 2), saliendo = c.dentro && Math.abs(x - c.x) > 40;
    const den = saliendo ? null : c.dentro;
    const vuelve = () => {
        const a = c.previo === 'mesa' && E.tapon.est !== 'puesto' ? 'balanza' : c.previo;
        irA(a === 'balanza' && E.frasco.est === 'plato' ? 'mesa' : a);
        return a;
    };
    const sobreBoca = Math.abs(x - XC) < 30 && b <= CAL.tapa + 4;
    if (den === 'cal' || (sobreBoca && E.tapon.est !== 'puesto' && !E.mezcla)) {
        // Soltado dentro de la boca o encima de ella: cae de golpe y, si hay agua, salpica
        const caida = (CAL.fondo - E.cal.agua * PX_G) - Math.max(b, CAL.tapa);
        if (E.cal.agua > 1 && caida > 14) {
            const g = Math.min(6, 1 + caida * 0.04);
            E.cal.agua -= g; E.reg.salpicado += g;
            for (let i = 0; i < 5; i++) E.charcos.push({ x: XC + (i % 2 ? 1 : -1) * (36 + i * 9), y: CAL.tapa - .5, r: 2.4 + (i % 3) * .5, vida: 60 });
            aviso(i18n.t('Has soltado el cilindro desde arriba y ha salpicado: ahora hay menos agua de la que has apuntado.'));
        }
        c.x = XC; c.dentro = 'cal'; c.y = Math.max(b, CAL.tapa + 1) - c.L;
        irA('cal'); c.rapido = true;
    } else if (den === 'bano' || (x > V.xl - 12 && x < V.xr + 12)) irA('bano');
    else if (Math.abs(x - XB) < 88) {
        if (E.frasco.est === 'plato') { aviso(i18n.t('El plato está ocupado por el frasco.')); vuelve(); }
        else irA('balanza');
    } else if (x > CAL.xl - 10 && x < CAL.xr + 10) {
        if (E.tapon.est === 'puesto') {
            const a = vuelve();
            aviso(i18n.t(a === 'bano' ? 'El calorímetro está tapado: quita antes el tapón de corcho. El cilindro vuelve al baño.' : 'El calorímetro está tapado: quita antes el tapón de corcho.'));
        } else irA('cal');                                   // soltado delante: entra por la boca y baja despacio
    } else if (x >= CAL.xr + 10 && (E.tapon.est === 'puesto' || Math.abs(E.tapon.x - X_MESA) > 10)) irA('mesa');
    else {
        const a = vuelve();
        if (c.T > 40 && a === 'bano') aviso(i18n.t('Ahí no se puede dejar: el cilindro vuelve al baño.'));
    }
}
function llegaCilindro() {
    const c = E.cil;
    c.est = c.destino; c.rapido = false;
    c.dentro = c.est === 'bano' || c.est === 'cal' ? c.est : null;
    if (c.est === 'cal' && E.cal.agua <= 1) aviso(i18n.t('El calorímetro está vacío: el cilindro no tiene agua a la que dar su calor.'));
    if (c.est === 'balanza' && c.mojado && c.gotas > 0.03 && !(guiada() && CU.ok.mm)) {
        E.reg.mojado = true;
        const msg = i18n.t('Has puesto en la balanza el cilindro mojado: las gotas de agua también pesan y esa ya no es la masa del metal. El cilindro se pesa seco, antes de meterlo en el baño. Hay que empezar de nuevo (↺).');
        aviso(msg);
        if (guiada()) { CU.tec = { tipo: 'revisa', msg }; renderCuaderno(); }
    }
}
function avanzarCilindro(dt) {
    const c = E.cil;
    if (c.est === 'aire') {
        const x0 = c.x, y0 = c.y;
        moverCilindro(c.tx, c.tb, dt);
        // La mano manda y el cilindro cuelga: si se acelera de lado, se queda atrás como un péndulo
        const vx = (c.x - x0) / Math.max(dt, .004), vy = (c.y - y0) / Math.max(dt, .004);
        const ax = (vx - c.vx) / Math.max(dt, .004), ay = (vy - c.vy) / Math.max(dt, .004);
        c.vx = vx; c.vy = vy;
        const libre = c.dentro !== 'cal' && c.y + c.L < (c.dentro === 'bano' ? B_BANO : APOYO) - 16;
        if (libre && !REDUCIDO) {
            const Lp = HILO + c.L / 2, h = dt / 2;
            for (let i = 0; i < 2; i++) { c.om += (-19600 / Lp * Math.sin(c.ang) - clamp(ax, -30000, 30000) / Lp * Math.cos(c.ang) - 3.2 * c.om) * h; c.ang = clamp(c.ang + c.om * h, -.55, .55); }
        } else { c.ang *= .5; c.om = 0; }
        if (Math.hypot(ax, ay) > 9000 && c.gotas > 0.05 && sumergidoBano() <= 0) sacudir();
    } else if (c.est === 'viaja') {
        let paso = (REDUCIDO ? 1e5 : c.rapido ? 900 : 620) * dt;
        while (paso > 0 && c.ruta.length) {
            const d = c.ruta[0], b = c.y + c.L, dx = d[0] - c.x, dy = d[1] - b, dist = Math.hypot(dx, dy);
            if (dist <= paso) { c.x = d[0]; c.y = d[1] - c.L; c.ruta.shift(); paso -= dist; }
            else { c.x += dx / dist * paso; c.y += dy / dist * paso; paso = 0; }
            // entra y sale por la boca: cambia de capa al cruzar el borde
            const bb = c.y + c.L;
            if (c.dentro && bb <= BORDE[c.dentro]() + 10) c.dentro = null;
            if (!c.dentro && BORDE[c.destino] && Math.abs(c.x - SITIOS[c.destino]().x) < .5 && bb > BORDE[c.destino]() + 12) c.dentro = c.destino;
        }
        if (!c.ruta.length) llegaCilindro();
    }
}

// ── Frasco lavador ─────────────────────────────────────────
const SITIOS_F = { casa: { x: XF, y: APOYO }, plato: { x: XB, y: PLATO }, vierte: POSE_F };
function frascoA(est) {
    const F = E.frasco;
    if (est === 'plato' && E.cil.est === 'balanza') { aviso(i18n.t('El plato está ocupado por el cilindro.')); est = 'casa'; }
    F.destino = est; F.est = 'viaja'; F.aprieta = false;
}
function avanzarFrasco(dt) {
    const F = E.frasco;
    E.fluye = 0;
    if (F.est === 'viaja') {
        const d = SITIOS_F[F.destino], dx = d.x - F.x, dy = d.y - F.y, dist = Math.hypot(dx, dy), paso = (REDUCIDO ? 1e5 : 950) * dt;
        if (dist <= paso) { F.x = d.x; F.y = d.y; F.est = F.destino; } else { F.x += dx / dist * paso; F.y += dy / dist * paso; }
        return true;
    }
    if (F.est === 'vierte' && F.aprieta) {
        if (F.agua <= 0) { F.aprieta = false; aviso(i18n.t('El frasco está vacío.')); }
        else if (E.tapon.est === 'puesto') { F.aprieta = false; aviso(i18n.t('La boca está tapada: quita antes el tapón de corcho.')); }
        else if (E.mezcla) { F.aprieta = false; aviso(i18n.t('El cilindro ya está dentro: no añadas agua ahora.')); }
        else if (E.cal.agua >= 235) { F.aprieta = false; aviso(i18n.t('No cabe más: el vaso interior se desbordaría.')); }
        else {
            const g = Math.min(F.agua, CAUDAL * dt), C = E.cilindro, cal = E.cal;
            // el agua del frasco entra a su temperatura y el vaso, que estaba a la de la sala, la templa un poco
            const antes = cal.agua + EQUIVALENTE, T = (antes * cal.tFondo + g * C.tAgua) / (antes + g);
            cal.agua += g; F.agua -= g; cal.tFondo = T; cal.tCapa = T;
            if (guiada() && CU.ok.ma) {   // el agua apuntada ya no es la que hay
                CU.ok.ma = false; CU.txt.ma = '';
                CU.tec = { tipo: 'revisa', msg: i18n.t('Has echado más agua después de apuntarla: la masa que tenías ya no vale. Vuelve a poner el frasco en el plato y apunta la nueva.') };
                anunciar(CU.tec.msg); renderGuion(); renderCuaderno();
            }
            E.fluye = 1;
        }
        return true;
    }
    return false;
}

// ── Tapón, agitador, placa y teclas ────────────────────────
function ponerTapon(puesto) {
    const T = E.tapon;
    if (puesto) { T.est = 'puesto'; anunciar(i18n.t('Tapón puesto.')); }
    else {
        T.est = 'mesa'; T.y = APOYO;
        T.x = E.cil.est === 'mesa' ? X_MESA - 22 : X_MESA;
        anunciar(i18n.t('Tapón quitado: la boca está abierta.'));
    }
    actualizarInterfaz();
}
function moverPomo(ag) {
    const A = E.agit, n = clamp(ag, 6, 60), d = Math.abs(n - A.ag);
    A.ag = n;
    if (d > 0 && E.cal.agua > 1) A.act = Math.min(1, A.act + d / 26);
}
function agitarSolo() { if (!sinGafas()) E.agit.auto = 3; }
function avanzarAgitador(dt) {
    const A = E.agit;
    if (A.auto > 0) {
        const fase = (3 - A.auto) * Math.PI * 2;
        moverPomo(14 + 23 * (1 - Math.cos(fase)));
        A.auto = Math.max(0, A.auto - dt * 2.4);
        if (A.auto === 0) moverPomo(14);
    }
}
function ponerPotencia(n) {
    n = clamp(n, 0, 3);
    if (n === E.pot) return;
    E.pot = n; E.mandoCalor = n / 3;
    if (n === 0) aviso(i18n.t('Placa apagada: el agua deja de hervir y se enfría.'));
    else anunciar(i18n.t('Calor: {p}', { p: i18n.t(NOMBRE_POT[n]) }));
}
function mandoAgitador() { E.mandoAgita = 0; aviso(i18n.t('Aquí no hace falta: el agua que hierve se remueve sola y en el vaso no hay imán.')); }
function teclaBalanza(cual) {
    const B = E.bal;
    if (cual === 'on') {
        // recién encendida no marca cero: hace falta TARA
        B.on = !B.on; B.tara = -desvioBalanza(); B.tarada = false; B.pantalla = B.on ? pesoEnPlato() - B.tara : 0;
        anunciar(i18n.t(B.on ? 'Balanza encendida. No marca cero: pulsa TARA.' : 'Balanza apagada.'));
    }
    else if (B.on) { B.tara = pesoEnPlato(); B.tarada = true; B.pantalla = 0; anunciar(i18n.t('Tara: la balanza marca cero con lo que tiene encima.')); }
    else aviso(i18n.t('La balanza está apagada: enciéndela con ON.'));
    visto.bal = null;
}
function teclaTermo(cual) {
    const D = E.dig;
    if (cual === 'on') { D.on = !D.on; D.pantalla = Math.round(D.tSonda * 10) / 10; D.quietas = 0; D.estable = false; anunciar(i18n.t(D.on ? 'Termómetro encendido.' : 'Termómetro apagado.')); }
    else if (!D.on) aviso(i18n.t('El termómetro digital está apagado: enciéndelo con ON.'));
    else {
        D.pantalla = Math.round(D.tSonda * 10) / 10; D.hold = ahora + 900;
        if (E.curso === 'bach' && E.cal.agua > 1) { puntoCurva(); anunciar(i18n.t('Punto apuntado en la curva: {T} °C.', { T: i18n.num(D.pantalla, 1) })); }
        else anunciar(i18n.t('Lectura congelada: {T} °C.', { T: i18n.num(D.pantalla, 1) }));
    }
    visto.dig = null;
}
function ponerGafas() { if (E.gafas) return; E.gafas = true; E.aviso = null; anunciar(i18n.t('Gafas puestas.')); renderGafas(); actualizarInterfaz(); }

// ── Lo que diría quien mira los instrumentos ───────────────
function describirInstrumentos() {
    const c = E.cil, t = lecturaAparente(), abajo = Math.floor(t + 1e-6), resto = t - abajo;
    let txt = resto < 0.15 || resto > 0.85
        ? i18n.t('Desde la altura del ojo, la columna del termómetro del baño se ve en la raya de {a} °C.', { a: resto < 0.15 ? abajo : abajo + 1 })
        : i18n.t('Desde la altura del ojo, la columna del termómetro del baño se ve entre las rayas de {a} y {b} °C.', { a: abajo, b: abajo + 1 });
    if (!ojoBien()) txt += ' ' + i18n.t(E.ojo > E.tVidrio ? 'El ojo está por encima del final de la columna.' : 'El ojo está por debajo del final de la columna.');
    txt += ' ' + i18n.t(hierve() ? 'El agua del baño hierve.' : 'El agua del baño no hierve.');
    txt += ' ' + (E.bal.on ? i18n.t('La balanza marca {m} g.', { m: i18n.num(Math.round(E.bal.pantalla * 10) / 10, 1) }) : i18n.t('La balanza está apagada.'));
    txt += ' ' + (E.dig.on ? i18n.t('El termómetro digital marca {T} °C.', { T: i18n.num(E.dig.pantalla, 1) }) + (E.dig.estable ? ' ' + i18n.t('Lectura fija.') : ' ' + i18n.t('La lectura aún cambia.')) : i18n.t('El termómetro digital está apagado.'));
    txt += ' ' + i18n.t({ mesa: 'El cilindro está en la encimera.', balanza: 'El cilindro está en el plato de la balanza.', bano: 'El cilindro cuelga dentro del agua del baño.', cal: 'El cilindro está dentro del calorímetro.', aire: 'El cilindro está en el aire.', viaja: 'El cilindro está en el aire.' }[c.est]);
    if (c.gotas > 0.3) txt += ' ' + i18n.t('Lleva gotas de agua pegadas.');
    txt += ' ' + i18n.t(E.tapon.est === 'puesto' ? 'El calorímetro está tapado.' : 'La boca del calorímetro está abierta.');
    txt += ' ' + (E.cal.agua > 1 ? i18n.t('Tiene agua.') : i18n.t('Está vacío.'));
    aviso(txt);
}
function moverOjo(t, iman) {
    let v = clamp(t, -10, 110);
    if (iman && Math.abs(v - E.tVidrio) < 0.35) v = E.tVidrio;
    E.ojo = v;
}

// ── Bucle ──────────────────────────────────────────────────
const visto = {};
function cambia(clave, valor) { if (visto[clave] === valor) return false; visto[clave] = valor; return true; }
let previo = 0, pasoAnterior = -1, corteIni = 0;
function tic(t) {
    ahora = t;
    const dt = Math.min(0.05, (t - previo) / 1000 || 0);
    previo = t;
    const c = E.cil;
    // corte del calorímetro: al cargar se ve entero un momento y se abre una sola vez
    if (E.corte < 1) { E.corte = REDUCIDO ? 1 : clamp((t - corteIni) / 1100, 0, 1); K.calCorte(CAL, 1 - Math.pow(1 - E.corte, 3)); }
    if (!E.bloqueado) {
        // el tiempo corre × 10 mientras se espera y a su ritmo real mientras el cilindro caliente va por el aire
        // y también recién metido en el calorímetro, hasta que se pone el tapón (da tiempo a taparlo)
        E.factor = ((c.est === 'aire' || c.est === 'viaja') && c.T > 40) || (E.mezcla && E.tapon.est !== 'puesto' && E.tLab - E.mezcla.t < 40) ? 1 : 10;
        deslizarBanco(dt);
        avanzarCilindro(dt);
        const frascoMueve = avanzarFrasco(dt);
        avanzarAgitador(dt);
        for (let i = 0; i < 2; i++) avanzarTermica(dt * E.factor / 2);
        avanzarPantallas(dt);
        if (E.particulas.length || E.charcos.length) avanzarGotas(dt);

        try {   // un fallo en el cuaderno no debe parar el banco
            const paso = pasoActual();
            if (paso !== pasoAnterior) { pasoAnterior = paso; actualizarInterfaz(); }
        } catch (err) { console.error(err); }

        if (cambia('crono', Math.floor(E.tLab) + '|' + E.factor)) renderCrono();
        if (cambia('bal', [E.bal.on, Math.round(E.bal.pantalla * 10), E.bal.estable, E.bal.tarada].join('|'))) renderBalanza();
        if (cambia('placa', [E.pot, E.tBano > 45, E.mandoCalor.toFixed(3), E.mandoAgita.toFixed(3)].join('|'))) renderPlaca();
        const bano = cambia('bano', [Math.round(nivelBano() * 2), Math.round(fuerzaHervor() * 3), E.tBano > 80, Math.round(Math.max(0, E.tBano - 60) / 9)].join('|'));
        if (bano) renderBano();
        const termo = cambia('termo', Math.round(E.tVidrio * 40));
        if (termo) renderTermometro();
        if (termo || bano || cambia('ojo', E.ojo)) renderVista();
        if (frascoMueve || cambia('frasco', [E.frasco.est, E.frasco.x.toFixed(1), E.frasco.y.toFixed(1), Math.round(E.frasco.agua)].join('|'))) renderFrasco();
        const cambiaChorro = cambia('fluye', !!E.fluye);
        if (E.fluye || cambiaChorro) renderChorro();
        if (cambia('calAgua', [Math.round(nivelCal() * 2), Math.round((E.cal.tCapa - E.cal.tFondo) * 4), c.est, c.dentro].join('|'))) renderCalAgua();
        if (cambia('agit', E.agit.ag.toFixed(1))) renderAgitador();
        if (cambia('boca', [E.tapon.est, E.tapon.x.toFixed(1), E.tapon.y.toFixed(1), c.est === 'cal'].join('|'))) renderBoca();
        if (cambia('dig', [E.dig.on, E.dig.pantalla, E.dig.estable, ahora < E.dig.hold].join('|'))) renderTermoDigital();
        if (cambia('cil', [c.est, c.x.toFixed(1), c.y.toFixed(1), c.ang.toFixed(3), Math.round(c.gotas * 12), Math.round(Math.max(0, c.T - 55) / 6), E.tapon.est, c.dentro].join('|'))) renderCilindro();
        if (E.particulas.length || E.charcos.length || cambia('gotas', 0)) { renderGotas(); if (!E.particulas.length && !E.charcos.length) visto.gotas = 0; else visto.gotas = 1; }
        const cogiendo = arrastre && (arrastre.que === 'cil' || arrastre.que === 'frasco' || arrastre.que === 'tapon');
        const vistaViva = !cogiendo && c.est !== 'viaja' && (!guiada() || pasoActual() === 5 || (arrastre && arrastre.que === 'ojo') || document.activeElement === capa.ojo);
        if (cambia('vista', vistaViva + '|' + !!cogiendo)) capa.vista.setAttribute('opacity', vistaViva ? 1 : cogiendo ? .22 : .45);
        capa.fantasma.setAttribute('opacity', arrastre && arrastre.que === 'frasco' && E.frasco.est === 'aire' ? 1 : 0);
        if (cambia('pulso', objetoDelPaso() + (objetoDelPaso() === 'ojo' ? E.ojo : ''))) renderPulso(posPulso(objetoDelPaso()));
        if (guiada() && cambia('sub', subPaso())) renderGuion();
    }
    renderChip();
    requestAnimationFrame(tic);
}
// Objeto del banco que toca manejar en el paso guiado
function objetoDelPaso() {
    if (arrastre) return '';
    if (!E.gafas) return 'gafas';
    if (!guiada()) return '';
    const p = pasoActual(), c = E.cil, F = E.frasco, T = E.tapon, B = E.bal;
    if (E.reg.mojado) return '';
    if (p === 1) return !B.on ? 'balOn' : c.est !== 'mesa' ? '' : Math.abs(B.pantalla) > 0.05 ? 'tara' : 'cil';
    if (p === 2) return E.pot === 0 ? 'mandoCalor' : c.est === 'balanza' || c.est === 'mesa' ? 'cil' : '';
    if (p === 3) {
        if (!B.on) return 'balOn';
        if (E.cal.agua < aguaMinima()) {
            if (F.est === 'casa') return 'frasco';
            if (F.est === 'plato') return E.cal.agua < 1 && Math.abs(B.pantalla) > 0.05 ? 'tara' : T.est === 'puesto' ? 'tapon' : 'frasco';
            if (F.est === 'vierte') return T.est === 'puesto' ? 'tapon' : 'frasco';
        } else if (F.est === 'vierte') return 'frasco';
        return '';
    }
    if (p === 4) return E.dig.on ? '' : 'digOn';
    if (p === 5) return c.est === 'bano' && banoQuieto() && c.segBano >= MIN_BANO && !ojoBien() ? 'ojo' : '';
    if (p === 6) return T.est === 'puesto' && c.est === 'bano' ? 'tapon' : c.est === 'bano' ? 'cil' : '';
    if (p === 7) return T.est !== 'puesto' ? 'tapon' : !mezclado() && E.agit.act < .2 ? 'pomo' : '';
    return '';
}
function posPulso(q) {
    const c = E.cil, F = E.frasco, T = E.tapon;
    return {
        gafas: { x: GAFAS.x + 6, y: GAFAS.y + 50, r: 50 },
        cil: { x: c.x, y: c.y + c.L / 2, r: 44 },
        frasco: F.est === 'vierte' ? { x: F.x + 26, y: F.y - 290 * ESC_F, r: 30 } : { x: F.x + (F.est === 'casa' ? 30 : 0), y: F.y - 250 * ESC_F, r: 34 },
        tara: { x: XB + 81, y: APOYO - 25, r: 24 },
        balOn: { x: XB + 44, y: APOYO - 25, r: 22 },
        mandoCalor: { x: MANDOS.calor.x, y: MANDOS.calor.y, r: 36 },
        digOn: { x: TD.x0 + 27.5, y: TD.y0 + 98, r: 24 },
        ojo: { x: OJO_X, y: K.yTermo(YTB, E.ojo), r: 34 },
        tapon: T.est === 'puesto' ? { x: XC, y: CAL.tapa - 14, r: 34 } : { x: T.x, y: T.y - 18, r: 34 },
        pomo: { x: CAL.pomo[0], y: CAL.pomo[1], r: 22 },
    }[q] || null;
}

// ── Ratón, dedo y teclado ──────────────────────────────────
let arrastre = null, moverArrastre = null;
function deslizarBanco(dt) {
    const a = arrastre;
    if (!a || !a.pan || !a.ult || !a.movido) return;
    const x = clamp(E.panX + a.pan * 420 * dt, 0, 206);
    if (x === E.panX) return;
    E.panX = x; ajustar(true); moverArrastre(a.ult); actualizarMandos();
}
function puntoBanco(e) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
}
function valorMando(cual, q) {
    const c = MANDOS[cual];
    let a = Math.atan2(q.y - c.y, q.x - c.x) * 180 / Math.PI;
    a = (a + 360) % 360; if (a < 90) a += 360;
    return (clamp(a, 135, 405) - 135) / 270;
}
// Qué objeto hay bajo el puntero. El cilindro, el tapón y el frasco se buscan por su sitio, porque a veces
// están detrás de un vidrio o de la tapa.
function objetoEn(q, e) {
    const c = E.cil, T = E.tapon, F = E.frasco, en = g => g && g.contains(e.target);
    if (c.est !== 'viaja' && Math.abs(q.x - c.x) < K.CIL_W / 2 + 7 && q.y > c.y - 6 && q.y < c.y + c.L + 6) return 'cil';
    const tx = T.est === 'puesto' ? XC : T.x, ty = T.est === 'puesto' ? CAL.tapa + 14 : T.y;
    if (Math.abs(q.x - tx) < 36 && q.y > ty - 46 && q.y < ty + 4) return 'tapon';
    if (Math.hypot(q.x - CAL.pomo[0], q.y - CAL.pomo[1]) < 24) return 'pomo';
    // las teclas de la balanza quedan bajo la zona del frasco cuando está en su sitio: se buscan por su sitio
    // en el móvil son pequeñas para un dedo: su zona se agranda
    const mv = document.body.classList.contains('movil'), my = mv ? 16 : 0;
    if (q.y > APOYO - 42 - my && q.y < APOYO - 8 + my) { if (q.x > XB + 27 - my && q.x < XB + 60) return 'balOn'; if (q.x >= XB + 60 && q.x < XB + 104 + my / 2) return 'balTara'; }
    if (mv) {
        const cerca = g => { if (!g) return 1e9; const r = g.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom); return Math.hypot(dx, dy); };
        const dOn = cerca(TD.on), dHold = cerca(TD.hold);
        if (Math.min(dOn, dHold) < 9) return dOn <= dHold ? 'digOn' : 'digHold';
    }
    if (en(capa.ojo)) return 'ojo';
    if (en(capa.gafas)) return 'gafas';
    if (en(capa.teclaOn)) return 'balOn';
    if (en(capa.teclaTara)) return 'balTara';
    if (en(TD.on)) return 'digOn';
    if (en(TD.hold)) return 'digHold';
    if (en(capa.mandoCalor)) return 'mandoCalor';
    if (en(capa.mandoAgita)) return 'mandoAgita';
    const fw = 118 * ESC_F / 2;
    if (F.est !== 'viaja' && Math.abs(q.x - F.x) < fw + 4 && q.y < F.y + 4 && q.y > F.y - 300 * ESC_F) {
        // en su sitio, la balanza lo tapa por abajo; tras el calorímetro se coge por lo que asoma
        if (F.est === 'casa' && q.y > APOYO - 74 && q.x < XB + 112) return '';
        if (F.est === 'vierte' && (en(TD.g) || q.x < CAL.xa + 14)) return '';
        return 'frasco';
    }
    return '';
}
function prepararPuntero() {
    const cont = document.getElementById('lienzo');
    cont.addEventListener('pointerdown', e => {
        if (E.bloqueado || e.button > 0 || arrastre) return;
        const q = puntoBanco(e), que = objetoEn(q, e), c = E.cil, F = E.frasco, T = E.tapon;
        if (que === 'gafas') arrastre = { que };
        else if (que === 'ojo') arrastre = { que, dy: K.yTermo(YTB, E.ojo) - q.y };
        else if (que === 'cil') { if (!cogerCilindro()) return; arrastre = { que, dx: q.x - c.x, dy: q.y - (c.y + c.L) }; }
        else if (que === 'tapon') {
            if (sinGafas()) return;
            const x0 = T.est === 'puesto' ? XC : T.x, y0 = T.est === 'puesto' ? CAL.tapa + 14 : T.y;
            arrastre = { que, dx: q.x - x0, dy: q.y - y0, era: T.est };
        }
        else if (que === 'pomo') { if (sinGafas()) return; arrastre = { que, y: q.y, ag: E.agit.ag }; E.agit.auto = 0; }
        else if (que === 'frasco') {
            if (sinGafas()) return;
            arrastre = { que, dx: q.x - F.x, dy: q.y - F.y, era: F.est, t0: ahora };
            if (F.est === 'vierte') F.aprieta = true;          // con la punta sobre la boca, apretarlo es echar agua
        }
        else if (que === 'mandoCalor' || que === 'mandoAgita') { if (sinGafas()) return; arrastre = { que: 'mando', cual: que === 'mandoCalor' ? 'calor' : 'agita' }; }
        else if (que) arrastre = { que };
        else if (document.body.classList.contains('movil')) arrastre = { que: 'banco', pan0: E.panX, cx: e.clientX };
        else return;
        Object.assign(arrastre, { id: e.pointerId, x0: q.x, y0: q.y, movido: false });
        cont.classList.add('cogiendo');
        if (arrastre.que !== 'banco') { try { svg.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ } e.preventDefault(); }
    });
    const mover = e => {
        const a = arrastre;
        if (!a || e.pointerId !== a.id) return;
        if (a.que === 'banco') {
            const s = document.getElementById('banco').clientWidth / 740;
            if (Math.abs(e.clientX - a.cx) > 8) a.movido = true;
            if (a.movido) { E.panX = clamp(a.pan0 - (e.clientX - a.cx) / s, 0, 206); ajustar(true); }
            return;
        }
        // en el móvil el banco se ve por partes: si se lleva algo hasta el borde, el banco se desliza solo
        a.ult = { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY }; a.pan = 0;
        if (document.body.classList.contains('movil') && (a.que === 'cil' || a.que === 'frasco' || a.que === 'tapon')) {
            const r = document.getElementById('banco').getBoundingClientRect();
            a.pan = e.clientX > r.right - 36 ? 1 : e.clientX < r.left + 36 ? -1 : 0;
        }
        const q = puntoBanco(e), c = E.cil, F = E.frasco, T = E.tapon;
        if (Math.hypot(q.x - a.x0, q.y - a.y0) > 5) a.movido = true;
        if (a.que === 'cil') { c.tx = q.x - a.dx; c.tb = q.y - a.dy; return; }
        if (!a.movido) return;
        if (a.que === 'ojo') moverOjo((YTB - K.TERMO.y_10 - (q.y + a.dy)) / K.TERMO.px - 10, true);
        else if (a.que === 'pomo') moverPomo(a.ag + (a.y - q.y));
        else if (a.que === 'tapon') { T.est = 'aire'; T.x = clamp(q.x - a.dx, 34, W - 34); T.y = clamp(q.y - a.dy, 60, APOYO); }
        else if (a.que === 'frasco') {
            const x = clamp(q.x - a.dx, 60, W - 60), y = clamp(q.y - a.dy, 300, APOYO);
            if (Math.hypot(x - POSE_F.x, y - POSE_F.y) < (F.est === 'vierte' ? 110 : 84)) { F.est = 'vierte'; F.x = POSE_F.x; F.y = POSE_F.y; F.aprieta = a.era !== 'vierte' || Math.hypot(q.x - a.x0, q.y - a.y0) < 40; }   // si se tira de él para llevárselo, deja de echar
            else { F.est = 'aire'; F.x = x; F.y = y; F.aprieta = false; }
        } else if (a.que === 'mando') {
            const v = valorMando(a.cual, q);
            if (a.cual === 'calor') { ponerPotencia(Math.round(v * 3)); E.mandoCalor = v; } else E.mandoAgita = Math.min(v, .9);
        }
    };
    moverArrastre = mover;
    cont.addEventListener('pointermove', mover);
    const fin = e => {
        const a = arrastre;
        if (!a || e.pointerId !== a.id) return;
        arrastre = null;
        cont.classList.remove('cogiendo');
        const F = E.frasco, T = E.tapon;
        if (a.que === 'banco' || (E.panX > 0 && E.panX < 206)) { E.panX = E.panX > 103 ? 206 : 0; ajustar(); actualizarMandos(); }
        if (a.que === 'banco') { /* solo deslizar */ }
        else if (a.que === 'gafas') ponerGafas();
        else if (a.que === 'cil') soltarCilindro();
        else if (a.que === 'tapon') {
            if (!a.movido) ponerTapon(a.era !== 'puesto');
            else ponerTapon(Math.abs(T.x - XC) < 52 && T.y < CAL.tapa + 70);
        }
        else if (a.que === 'pomo') { if (!a.movido) agitarSolo(); }
        else if (a.que === 'frasco') {
            F.aprieta = false;
            if (F.est === 'aire') frascoA(Math.abs(F.x - XB) < 80 && F.y < APOYO - 20 ? 'plato' : Math.abs(F.x - XB) < 60 ? 'plato' : Math.hypot(F.x - POSE_F.x, F.y - POSE_F.y) < 130 ? 'vierte' : a.era === 'plato' && Math.abs(F.x - XF) > 60 ? 'plato' : 'casa');
            else if (F.est === 'vierte' && ahora - a.t0 < 350 && E.tapon.est !== 'puesto' && !E.mezcla && F.agua > 0 && E.cal.agua < 235) aviso(i18n.t('Sale agua mientras lo aprietas: mantén pulsado el frasco.'));
            else if (!a.movido && a.era !== 'vierte') aviso(i18n.t(a.era === 'casa' ? 'Lleva el frasco al plato de la balanza para pesarlo, o detrás del calorímetro para echar agua.' : 'Pulsa TARA y lleva el frasco detrás del calorímetro, con la punta sobre la boca.'));
        }
        else if (a.que === 'mando') {
            if (a.cual === 'calor') { if (!a.movido) ponerPotencia((E.pot + 1) % 4); E.mandoCalor = E.pot / 3; } else mandoAgitador();
        }
        else if (a.que === 'balOn') teclaBalanza('on');
        else if (a.que === 'balTara') teclaBalanza('tara');
        else if (a.que === 'digOn') teclaTermo('on');
        else if (a.que === 'digHold') teclaTermo('hold');
    };
    cont.addEventListener('pointerup', fin);
    cont.addEventListener('pointercancel', fin);
    // Con el dedo: si se ha cogido algo del banco, la página no se desplaza (touch-action no basta dentro de un SVG)
    const sinDesplazar = e => { if (arrastre && arrastre.que !== 'banco' && e.cancelable) e.preventDefault(); };
    cont.addEventListener('touchstart', sinDesplazar, { passive: false });
    cont.addEventListener('touchmove', sinDesplazar, { passive: false });

    // Teclado sobre los objetos del banco
    cont.addEventListener('keydown', e => {
        if (E.bloqueado) return;
        const k = e.key, intro = k === 'Enter' || k === ' ', en = g => g === e.target, c = E.cil, F = E.frasco;
        const sube = k === 'ArrowUp' || k === 'ArrowRight', baja = k === 'ArrowDown' || k === 'ArrowLeft';
        let hecho = true;
        if (en(capa.ojo)) {
            const base = Math.round(E.ojo * 2) / 2;
            if (k === 'ArrowUp') moverOjo(base + .5); else if (k === 'ArrowDown') moverOjo(base - .5);
            else if (k === 'PageUp') moverOjo(base + 5); else if (k === 'PageDown') moverOjo(base - 5);
            else if (k === 'Home') moverOjo(-10); else if (k === 'End') moverOjo(110);
            else if (intro) describirInstrumentos(); else hecho = false;
        } else if (en(capa.gafas)) { if (intro) ponerGafas(); else hecho = false; }
        else if (en(capa.cil)) {
            if (k === 's' || k === 'S') { if (c.est === 'viaja' || c.est === 'aire') sacudir(); }
            else if (intro && !e.repeat) {
                if (c.est === 'viaja') { /* en camino */ }
                else if (c.est === 'cal') cogerCilindro();
                else if (cogerCilindro()) {
                    const sig = { mesa: 'balanza', balanza: 'bano', bano: 'cal' }[c.previo];
                    if (sig === 'cal' && E.tapon.est === 'puesto') { c.est = c.previo; aviso(i18n.t('Quita antes el tapón del calorímetro.')); }
                    else if (sig === 'balanza' && F.est === 'plato') { c.est = c.previo; aviso(i18n.t('El plato está ocupado por el frasco.')); }
                    else { irA(sig); c.rapido = true; }
                }
            } else hecho = false;
        }
        else if (en(capa.frascoZona)) {
            if (k === ' ') { if (F.est === 'vierte') F.aprieta = true; else aviso(i18n.t('Para echar agua, lleva antes el frasco detrás del calorímetro (Intro).')); }
            else if (k === 'Enter' && !e.repeat) { if (!sinGafas() && F.est !== 'viaja') frascoA({ casa: 'plato', plato: 'vierte', vierte: 'plato' }[F.est] || 'casa'); }
            else hecho = false;
        }
        else if (en(capa.tapon)) { if (intro && !e.repeat) { if (!sinGafas()) ponerTapon(E.tapon.est !== 'puesto'); } else hecho = false; }
        else if (en(capa.calAgarre)) { if (k === 'ArrowUp') moverPomo(E.agit.ag + 9); else if (k === 'ArrowDown') moverPomo(E.agit.ag - 9); else if (intro) agitarSolo(); else hecho = false; }
        else if (en(capa.teclaOn)) { if (intro) teclaBalanza('on'); else hecho = false; }
        else if (en(capa.teclaTara)) { if (intro) teclaBalanza('tara'); else hecho = false; }
        else if (en(TD.on)) { if (intro) teclaTermo('on'); else hecho = false; }
        else if (en(TD.hold)) { if (intro) teclaTermo('hold'); else hecho = false; }
        else if (en(capa.mandoCalor)) { if (sube) ponerPotencia(E.pot + 1); else if (baja) ponerPotencia(E.pot - 1); else if (intro) ponerPotencia((E.pot + 1) % 4); else hecho = false; }
        else if (en(capa.mandoAgita)) { if (sube || baja || intro) mandoAgitador(); else hecho = false; }
        else hecho = false;
        if (hecho) e.preventDefault();
    });
    cont.addEventListener('keyup', e => { if (e.key === ' ' && e.target === capa.frascoZona) E.frasco.aprieta = false; });
}

// ── Botones y cabecera ─────────────────────────────────────
// Lo que se perdería al empezar de nuevo: datos apuntados o trabajo hecho en el banco
function hayTrabajo() {
    return Object.keys(CU.txt).some(k => String(CU.txt[k] || '').trim()) || Object.keys(CU.ok).some(k => CU.ok[k]) || E.cal.agua > 1 || E.cil.segBano > 20 || !!E.mezcla;
}
// Borrar pide un segundo toque: un dedo que resbala no debe llevarse media práctica
let porConfirmar = null;
function conConfirmacion(clave, texto, accion) {
    if (!hayTrabajo() || (porConfirmar && porConfirmar.clave === clave && ahora - porConfirmar.t < 6000)) { porConfirmar = null; accion(); return true; }
    porConfirmar = { clave, t: ahora };
    aviso(texto);
    return false;
}
function actualizarMandos() {
    document.querySelectorAll('button[data-parte]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.parte === 'der') === (E.panX > 103)));
}
function setNivel(n) {
    E.nivel = n;
    document.body.classList.toggle('nivel-guiada', n === 'guiada');
    document.body.classList.toggle('nivel-libre', n === 'libre');
    document.getElementById('nivel-guiada').setAttribute('aria-pressed', n === 'guiada');
    document.getElementById('nivel-libre').setAttribute('aria-pressed', n === 'libre');
}
function setCurso(c) {
    E.curso = c;
    document.body.classList.toggle('curso-eso', c === 'eso');
    document.body.classList.toggle('curso-bach', c === 'bach');
    document.getElementById('curso-eso').setAttribute('aria-pressed', c === 'eso');
    document.getElementById('curso-bach').setAttribute('aria-pressed', c === 'bach');
}
function setTema(tema, guardar) {
    E.tema = tema;
    document.body.dataset.tema = tema;
    document.querySelectorAll('.menu-temas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === tema));
    if (guardar) { try { localStorage.setItem(CLAVE_TEMA, tema); } catch (e) { /* sin almacenamiento */ } }
}
function actualizarInterfaz() {
    renderGuion();
    renderCuaderno();
    document.getElementById('libre-cilindro').textContent = i18n.t('Cilindro n.º {n}', { n: E.cilindro.id });
}
function prepararControles() {
    const sel = document.getElementById('select-cilindro');
    rellenarCilindros();
    sel.addEventListener('change', () => {
        const id = sel.value;
        if (!conConfirmacion('cil' + id, i18n.t('Cambiar de cilindro borra el cuaderno y vacía el banco. Si es lo que quieres, elígelo otra vez.'), () => elegirCilindro(id))) sel.value = String(E.cilindro.id);
    });
    sel.disabled = E.fijo;
    document.body.classList.toggle('fijo', E.fijo);
    const cambiarNivel = n => {
        if (E.nivel === n) return;
        conConfirmacion('nivel' + n, i18n.t('Cambiar de modo borra el cuaderno y vacía el banco. Si es lo que quieres, tócalo otra vez.'), () => hacerNivel(n));
    };
    const hacerNivel = n => {
        setNivel(n);
        const lista = listaCilindros();
        E.cilindro = guiada() ? lista[0] : lista[Math.floor(Math.random() * lista.length)];
        rellenarCilindros(); reiniciar();
    };
    document.getElementById('nivel-guiada').addEventListener('click', () => cambiarNivel('guiada'));
    document.getElementById('nivel-libre').addEventListener('click', () => cambiarNivel('libre'));
    const cambiarCurso = c => { if (E.curso === c) return; setCurso(c); E.curva = []; actualizarInterfaz(); };
    document.getElementById('curso-eso').addEventListener('click', () => cambiarCurso('eso'));
    document.getElementById('curso-bach').addEventListener('click', () => cambiarCurso('bach'));
    document.getElementById('btn-reiniciar').addEventListener('click', () => conConfirmacion('reinicio', i18n.t('Empezar de nuevo borra el cuaderno y vacía el banco. Si es lo que quieres, toca ↺ otra vez.'), reiniciar));
    window.addEventListener('beforeunload', e => { if (hayTrabajo() && !CU.terminado) { e.preventDefault(); e.returnValue = ''; } });
    document.querySelectorAll('button[data-parte]').forEach(b => b.addEventListener('click', () => { E.panX = b.dataset.parte === 'der' ? 206 : 0; ajustar(); actualizarMandos(); }));

    // menú de ajustes
    const menu = document.getElementById('menu-ajustes'), bAj = document.getElementById('btn-ajustes');
    const cerrar = () => { menu.hidden = true; bAj.setAttribute('aria-expanded', 'false'); };
    bAj.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; bAj.setAttribute('aria-expanded', String(!menu.hidden)); });
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) cerrar(); });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (!menu.hidden) { cerrar(); bAj.focus(); } else { cerrarGrafica(); cerrarCalculo(); }
    });
    menu.querySelectorAll('.menu-temas button').forEach(b => b.addEventListener('click', () => setTema(b.dataset.tema, true)));
    document.getElementById('btn-azar').addEventListener('click', () => { const l = listaCilindros().filter(m => m !== E.cilindro); elegirCilindro(l[Math.floor(Math.random() * l.length)].id); cerrar(); });
    document.getElementById('btn-describir').addEventListener('click', () => { describirInstrumentos(); cerrar(); });
    document.getElementById('btn-enlace').addEventListener('click', () => {
        const url = enlaceClase(), nota = document.getElementById('nota-enlace');
        const hecho = () => { nota.textContent = i18n.t('Enlace copiado.'); anunciar(i18n.t('Enlace copiado.')); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(hecho, () => { nota.textContent = url; });
        else nota.textContent = url;
    });
    document.getElementById('btn-pantalla').addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    });
    const sello = document.getElementById('sello');
    if (['en', 'ca', 'eu', 'gl'].includes(i18n.lang)) sello.href = 'https://simulaciencia.es/' + i18n.lang + '/';

    // pestañas del móvil
    const pest = p => {
        document.body.dataset.pestana = p;
        document.getElementById('tab-guion').setAttribute('aria-selected', p === 'guion');
        document.getElementById('tab-cuaderno').setAttribute('aria-selected', p === 'cuaderno');
    };
    document.getElementById('tab-guion').addEventListener('click', () => pest('guion'));
    document.getElementById('tab-cuaderno').addEventListener('click', () => pest('cuaderno'));
    pest('cuaderno');
}

// ── Tamaño: el diseño de 1366 × 768 se escala entero ───────
function ajustar(sinTransicion) {
    const raiz = document.documentElement;
    const vw = Math.min(window.innerWidth, raiz.clientWidth || window.innerWidth), vh = Math.min(window.innerHeight, raiz.clientHeight || window.innerHeight), b = document.body;
    const app = document.getElementById('app'), banco = document.getElementById('banco'), esc = document.getElementById('escenario');
    const modo = vw < 700 ? 'movil' : vw < 1000 ? 'apilado' : 'escritorio';
    b.classList.toggle('escritorio', modo === 'escritorio');
    b.classList.toggle('apilado', modo !== 'escritorio');
    b.classList.toggle('movil', modo === 'movil');
    esc.style.transition = sinTransicion === true ? 'none' : '';
    if (modo === 'escritorio') {
        const s = Math.min(vw / 1366, vh / 768);
        app.style.height = (vh / s) + 'px';
        app.style.transform = `translate(${Math.max(0, (vw - 1366 * s) / 2)}px, 0) scale(${s})`;
        esc.style.transform = ''; banco.style.height = '';
    } else {
        app.style.height = ''; app.style.transform = '';
        const bw = banco.clientWidth;
        if (modo === 'movil') {
            // El banco se ve por partes (740 de sus 946 unidades de ancho) y se desliza con el dedo
            const s = bw / 740;
            esc.style.transform = `scale(${s}) translate(${-E.panX}px, 0)`;
            banco.style.height = (APOYO + 50) * s + 'px';
        } else {
            const s = bw / W;
            esc.style.transform = `scale(${s})`;
            banco.style.height = (H * s) + 'px';
        }
    }
}

// ── Arranque ───────────────────────────────────────────────
function arrancar() {
    leerParametros();
    setNivel(E.nivel);
    setCurso(E.curso);
    setTema(E.tema, false);
    prepararControles();
    prepararCuaderno();
    pintarMuestrario(document.getElementById('libre-muestrario'), false);
    ajustar();
    reiniciar();
    prepararPuntero();
    window.addEventListener('resize', () => ajustar());
    corteIni = performance.now() + 700;
    requestAnimationFrame(tic);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();
