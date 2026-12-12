'use strict';
// ============================================================
//  Guion de la práctica y cuaderno de laboratorio (nivel guiado)
//  El alumno escribe cada valor con su unidad y la práctica lo
//  comprueba como lo haría un técnico de laboratorio: condiciones
//  de la medida, valor, cifras y unidad. Al final el técnico dice
//  qué ha pasado en el traslado (gotas, segundos en el aire…) y
//  cuánto pesa cada cosa en el resultado.
// ============================================================

const PASOS = [
    ['Pesar el cilindro de metal, seco', 'Llévalo colgado de su hilo al plato de la balanza y anota la masa con su unidad.'],
    ['Colgarlo dentro del agua hirviendo, 5 minutos', 'Todo el cilindro tiene que llegar a la temperatura del agua. Llévalo al vaso y suéltalo dentro.'],
    ['Pesar unos 150 g de agua en el calorímetro y leer su temperatura', 'Frasco al plato, TARA, echa el agua por la boca (mantén pulsado el frasco) y vuelve a pesarlo: la balanza marca lo que falta.'],
    ['Leer la temperatura del agua hirviendo', 'No des por hecho 100 °C: depende de la presión de la sala. Arrastra el ojo hasta el final de la columna roja.'],
    ['Pasar el cilindro al calorímetro, rápido y sin gotas', 'Quita el tapón, saca el cilindro, sacúdelo con un vaivén y bájalo despacio hasta el fondo.'],
    ['Tapar, agitar y leer la temperatura más alta', 'Cuando deja de subir, el metal y el agua están en equilibrio.'],
    ['Calcular el calor ganado y el calor específico', 'Calor que cede el metal = calor que ganan el agua y el calorímetro.'],
    ['Identificar el metal con la tabla de la pared', 'Compara tu valor con los de la tabla y di cuánto te fías.'],
];
const N_PASOS = PASOS.length;

const MEDIDAS = [
    { id: 'mm', rot: 'Masa del metal', html: 'Masa del metal', tipo: 'g', paso: 1 },
    { id: 'ma', rot: 'Masa de agua', html: 'Masa de agua', tipo: 'g', paso: 3 },
    { id: 't1', rot: 'Temperatura del agua fría, T1', html: 'Agua fría, <i>T</i><sub>1</sub>', tipo: 't', paso: 3 },
    { id: 't2', rot: 'Temperatura del metal caliente, T2', html: 'Metal caliente, <i>T</i><sub>2</sub>', tipo: 't', paso: 4 },
    { id: 'te', rot: 'Temperatura de equilibrio, Te', html: 'Equilibrio, <i>T</i><sub>e</sub>', tipo: 't', paso: 6 },
];

const PREGUNTA = [
    { txt: 'Porque la temperatura final es siempre la media de las dos.',
      exp: 'No. La media de tus dos temperaturas queda muy por encima de lo que has medido. Solo saldría la media si el metal y el agua necesitaran la misma energía para cambiar un grado.' },
    { txt: 'Porque el agua necesita mucha más energía que el metal para cambiar un grado.', ok: true,
      exp: 'Eso es. Hay más masa de agua y su calor específico es mucho mayor: con el mismo calor, el metal baja decenas de grados y el agua solo sube unos pocos.' },
    { txt: 'Porque el metal cede más calor del que gana el agua.',
      exp: 'No. Dentro del calorímetro, el calor que cede el metal es el que ganan el agua y el vaso: la energía se conserva.' },
    { txt: 'Porque el calorímetro enfría la mezcla.',
      exp: 'No. El calorímetro aísla: sirve justo para que el calor no se escape mientras mides.' },
];

let CU = {};
function cuadernoNuevo() {
    CU = { txt: {}, uni: {}, val: {}, ok: {}, tec: null, comp: {}, compOk: false, aspecto: '', aspOk: false, resp: null, terminado: false,
        guionAbierto: false, regla: null, reglaOk: false, teExt: null, tecGraf: null };
    cerrarGrafica();
}

function pasoActual() {
    if (E.nivel !== 'guiada') return 0;
    if (!CU.ok.mm) return 1;
    if (!(E.cil.est === 'bano' || E.reg.tSalida != null || E.mezcla)) return 2;
    if (!(CU.ok.ma && CU.ok.t1)) return 3;
    if (!CU.ok.t2) return 4;
    if (!E.mezcla) return 5;
    if (!CU.ok.te) return 6;
    if (!(CU.ok.q && CU.ok.c)) return 7;
    if (!CU.terminado) return 8;
    return 9;
}

// ── Guion ──────────────────────────────────────────────────
function renderGuion() {
    if (E.nivel !== 'guiada') return;
    const a = pasoActual() - 1, completo = a >= N_PASOS;
    const sub = i => i === 5 && E.curso === 'bach' ? 'Pulsa HOLD cada 15 s para apuntar puntos en la curva. Cuando deja de subir, el metal y el agua están en equilibrio.' : PASOS[i][1];
    const li = i => `<li class="ahora" aria-current="step"><i>${i + 1}</i><div><b>${i18n.t(PASOS[i][0])}</b><span>${i18n.t(sub(i))}</span></div></li>`;
    document.getElementById('lista-pasos').innerHTML = PASOS.map((p, i) => i < a
        ? `<li class="hecho"><i aria-hidden="true">✓</i><span class="sr-only">${i18n.t('Hecho:')} </span>${i18n.t(p[0])}</li>`
        : i === a ? li(i) : `<li><i>${i + 1}</i>${i18n.t(p[0])}</li>`).join('');
    const nota = document.getElementById('guion-paso');
    nota.textContent = completo ? '✓ ' + i18n.t('{n} de {n}', { n: N_PASOS }) : i18n.t('Paso {a} de {n}', { a: a + 1, n: N_PASOS });
    nota.classList.toggle('completo', completo);
    document.getElementById('guion-cab').setAttribute('aria-expanded', String(CU.guionAbierto));
    document.getElementById('guion-cuerpo').hidden = !CU.guionAbierto;
    const plegado = document.getElementById('guion-plegado');
    plegado.hidden = CU.guionAbierto || completo;
    plegado.innerHTML = completo ? '' : li(a);
}

// ── Leer lo que escribe el alumno ──────────────────────────
function leerNumero(texto) {
    const m = /^(-?\d+(?:[.,]\d+)?)$/.exec(String(texto || '').trim().replace('−', '-').replace(/\s+/g, ''));
    if (!m) return null;
    const num = m[1].replace(',', '.');
    return { x: parseFloat(num), dec: num.includes('.') ? num.split('.')[1].length : 0 };
}
function unidad(texto) { return String(texto || '').toLowerCase().replace(/[\s·*.×()º°]/g, '').replace(/−/g, '-').replace('julios', 'j').replace('julio', 'j').replace('grados', ''); }
const U_C_KG = ['j/kgk', 'j/kgc', 'j/kg/k', 'j/kg/c', 'jkg-1k-1', 'jkg-1c-1'];
const U_C_G = ['j/gk', 'j/gc', 'j/g/k', 'j/g/c', 'jg-1k-1', 'jg-1c-1'];
const U_C_KJ = ['kj/kgk', 'kj/kgc', 'kj/kg/k', 'kj/kg/c'];

function aguaMinima() { return 120; }
let pintando = false;
function comprobar(id) {
    const texto = (CU.txt[id] || '').trim();
    if (pintando || !texto || CU.ok[id]) return;
    const T = (s, v) => i18n.t(s, v), n1 = v => i18n.num(v, 1);
    const bien = msg => { CU.ok[id] = true; CU.tec = { tipo: 'bien', msg }; };
    const revisa = msg => { CU.ok[id] = false; CU.tec = { tipo: 'revisa', msg }; };
    const hecho = () => { renderGuion(); renderCuaderno(true); if (CU.tec) anunciar((CU.tec.tipo === 'bien' ? '' : T('Revisa:') + ' ') + CU.tec.msg); };
    const e = leerNumero(texto), u = unidad(CU.uni[id]);
    const c = E.cil, D = E.dig, B = E.bal, F = E.frasco, C = E.cilindro;

    if (!e) { revisa(T('En la primera casilla escribe solo el número, por ejemplo {ej}. La unidad va en la casilla de al lado.', { ej: n1(21.5) })); return hecho(); }
    if (!u) { revisa(T('Falta la unidad: un número sin unidad no dice qué has medido. Escríbela en la casilla de al lado.')); return hecho(); }
    const x = e.x;

    if (id === 'mm' || id === 'ma') {
        if (u === 'kg') { revisa(T('La balanza marca gramos: apunta lo que lees, en g. A kilogramos pasarás al calcular.')); return hecho(); }
        if (u !== 'g') { revisa(T('Revisa la unidad: la balanza mide la masa en gramos (g).')); return hecho(); }
        if (!B.on) { revisa(T('La balanza está apagada: enciéndela con ON.')); return hecho(); }
    }
    if (id === 't1' || id === 't2' || id === 'te') {
        if (u === 'k') { revisa(T('Los dos termómetros marcan grados Celsius: apunta lo que lees, en °C.')); return hecho(); }
        if (u !== 'c') { revisa(T('Revisa la unidad: los termómetros miden en grados Celsius (°C).')); return hecho(); }
    }

    if (id === 'mm') {
        if (c.est !== 'balanza') revisa(T('Pon el cilindro en el plato de la balanza: llévalo colgado de su hilo y suéltalo encima.'));
        else if (!B.estable) revisa(T('Espera a que la lectura de la balanza se pare.'));
        else if (Math.abs(B.pantalla - C.masa) > 0.06) revisa(T('La balanza no estaba a cero antes de poner el cilindro. Quítalo, pulsa TARA y vuelve a pesarlo.'));
        else if (e.dec > 1) revisa(T('Sobran cifras: esta balanza solo da décimas de gramo.'));
        else if (Math.abs(x - B.pantalla) > 0.051) revisa(T('Revisa: copia el número de la pantalla de la balanza, con su decimal.'));
        else if (e.dec === 0) revisa(T('Faltan cifras: escribe {v}. El cero también es una cifra que da la balanza.', { v: n1(B.pantalla) }));
        else bien(T('Bien: masa del cilindro seco, con la décima que da la balanza.'));
    } else if (id === 'ma') {
        const real = E.cal.agua, marca = Math.abs(B.pantalla);
        if (real < 1) revisa(T('El calorímetro está vacío. Pon el frasco en el plato, pulsa TARA, quita el tapón y echa el agua por la boca.'));
        else if (F.est !== 'plato') revisa(T('Para saber cuánta agua has echado, vuelve a poner el frasco en el plato: la balanza marca, en negativo, lo que le falta.'));
        else if (!B.estable) revisa(T('Espera a que la lectura de la balanza se pare.'));
        else if (Math.abs(B.pantalla + real) > 0.15) revisa(T('La balanza no se puso a cero con el frasco lleno encima, así que no marca el agua que has echado. Empieza de nuevo (↺) y pulsa TARA antes de echar el agua.'));
        else if (real < aguaMinima()) revisa(T('Hay poca agua: no cubriría el cilindro. Echa más, hasta unos 150 g, y vuelve a pesar el frasco.'));
        else if (e.dec > 1) revisa(T('Sobran cifras: esta balanza solo da décimas de gramo.'));
        else if (x < 0 && Math.abs(x - B.pantalla) <= 0.051) revisa(T('El signo menos dice que esa agua ha salido del frasco. La masa de agua del calorímetro es positiva: {v} g.', { v: n1(marca) }));
        else if (Math.abs(x - marca) > 0.051) revisa(T('Revisa: copia el número de la pantalla de la balanza, sin el signo.'));
        else if (e.dec === 0) revisa(T('Faltan cifras: escribe {v}. El cero también es una cifra que da la balanza.', { v: n1(marca) }));
        else bien(T(real > 190 ? 'Vale: es el agua que ha salido del frasco. Con tanta agua la temperatura subirá poco y el resultado será menos preciso.' : 'Bien: es el agua que ha salido del frasco y ha entrado en el calorímetro.'));
    } else if (id === 't1') {
        if (E.mezcla) revisa(T('El cilindro ya está dentro: esa ya no es la temperatura del agua fría. Empieza de nuevo (↺).'));
        else if (!D.on) revisa(T('El termómetro digital está apagado: enciéndelo con ON.'));
        else if (!sondaEnAgua()) revisa(T('La sonda no toca el agua: con tan poca agua mide el aire del vaso.'));
        else if (E.fluye || !D.estable) revisa(T('La lectura aún cambia: espera a que aparezca FIJO.'));
        else if (e.dec > 1) revisa(T('Sobran cifras: este termómetro solo da décimas de grado.'));
        else if (Math.abs(x - D.pantalla) > 0.051) revisa(T('Revisa: copia el número de la pantalla del termómetro digital, con su decimal.'));
        else if (e.dec === 0) revisa(T('Faltan cifras: escribe {v}. El cero también es una cifra que da el termómetro.', { v: n1(D.pantalla) }));
        else bien(T(E.tapon.est === 'puesto' ? 'Bien. Es la temperatura del agua y del vaso antes de meter el metal.' : 'Bien. Pon el tapón mientras esperas: con la boca abierta el agua se va templando con el aire de la sala.'));
    } else if (id === 't2') {
        const real = E.tVidrio, ap = lecturaAparente();
        if (c.est !== 'bano') revisa(T('El cilindro no está en el baño: cuélgalo dentro del agua hirviendo.'));
        else if (!hierve()) revisa(T('El agua no hierve: sube el calor de la placa y espera.'));
        else if (c.segBano < MIN_BANO) revisa(T('El cilindro lleva solo {t} en agua hirviendo: por dentro aún no está a la temperatura del agua. Espera a los 5 minutos.', { t: minSeg(c.segBano) }));
        else if (!banoQuieto()) revisa(T('Espera a que la columna del termómetro se pare.'));
        else if (e.dec > 1 || Math.abs(x * 2 - Math.round(x * 2)) > 1e-6) revisa(T('Sobran cifras: con rayas de 1 °C se aprecia, como mucho, medio grado.'));
        else if (Math.abs(x - real) <= 0.52) bien(T('Bien: {v} °C. Aquí el agua hierve antes de 100 °C porque la presión de la sala es de {p} kPa. El cilindro está a la misma temperatura.', { v: n1(x), p: n1(SALA.patm) }));
        else if (Math.abs(x - 100) < 0.01) revisa(T('No lo supongas: léelo. El agua solo hierve a 100 °C si la presión es de 101,3 kPa, y la de esta sala es menor.'));
        else if (!ojoBien() && Math.abs(x - ap) <= 0.76) revisa(T(E.ojo > E.tVidrio
            ? 'Revisa: tu ojo está por encima del final de la columna y por eso lees de menos. Ponlo a su altura y vuelve a leer.'
            : 'Revisa: tu ojo está por debajo del final de la columna y por eso lees de más. Ponlo a su altura y vuelve a leer.'));
        else if (Math.abs(x - real) <= 3) revisa(T('Casi. Cuenta las rayas desde el número más cercano: cada raya vale 1 °C.'));
        else revisa(T('Revisa la lectura: lleva el ojo al final de la columna roja y mira la vista ampliada.'));
    } else if (id === 'te') {
        if (!E.mezcla || c.est !== 'cal') revisa(T('El cilindro aún no está dentro del calorímetro.'));
        else if (!D.on) revisa(T('El termómetro digital está apagado: enciéndelo con ON.'));
        else if (!mezclado()) revisa(T('El agua de arriba está más templada que la de abajo y la sonda mide abajo: sube y baja el pomo del agitador.'));
        else if (!equilibrio()) revisa(T('La temperatura aún sube: el metal sigue cediendo calor. Espera a que aparezca FIJO.'));
        else if (e.dec > 1) revisa(T('Sobran cifras: este termómetro solo da décimas de grado.'));
        else if (Math.abs(x - D.pantalla) > 0.051 && Math.abs(x - E.teMax) > 0.051) revisa(T('Revisa: copia el número de la pantalla del termómetro digital, con su decimal.'));
        else if (e.dec === 0) revisa(T('Faltan cifras: escribe {v}. El cero también es una cifra que da el termómetro.', { v: n1(D.pantalla) }));
        else if (D.pantalla < E.teMax - 0.15) bien(T('Vale, aunque has esperado de más: la temperatura llegó a {m} °C y ya está bajando, porque algo de calor se escapa.', { m: n1(E.teMax) }));
        else bien(T(E.tapon.est === 'puesto' ? 'Bien: temperatura de equilibrio. El metal y el agua están ya a la misma temperatura.' : 'Vale, pero la boca está abierta y por ahí se escapa calor: la temperatura de equilibrio te sale algo baja.'));
    } else if (id === 'q') {
        const ma = CU.val.ma, dT = CU.val.te - CU.val.t1, esp = (ma + EQUIVALENTE) / 1000 * C_AGUA * dT, cerca = (a, b) => Math.abs(a - b) <= Math.max(1, Math.abs(b) * 0.01);
        let v = x;
        if (u === 'kj') v = x * 1000; else if (u !== 'j') { revisa(T('Revisa la unidad: el calor es energía y se mide en julios (J).')); return hecho(); }
        if (cerca(v, esp)) bien(T('Bien calculado: es el calor que han ganado el agua y el vaso al subir {d} °C.', { d: n1(dT) }));
        else if (cerca(v, ma / 1000 * C_AGUA * dT)) revisa(T('Te falta el calorímetro: el vaso, el agitador y la sonda también se calientan. Suma su equivalente en agua, {e} g, a la masa de agua.', { e: EQUIVALENTE }));
        else if (cerca(v, esp * 1000) || cerca(v, ma * C_AGUA * dT)) revisa(T('Pasa las masas a kilogramos: el calor específico del agua está en J/(kg·K).'));
        else if (cerca(v, (ma + EQUIVALENTE) / 1000 * C_AGUA * CU.val.te)) revisa(T('Cuenta lo que ha subido la temperatura del agua, Te − T1, no la temperatura final.'));
        else revisa(T('Revisa el cálculo: Q = (masa de agua + {e} g del calorímetro), en kg, por 4180 y por lo que ha subido la temperatura, Te − T1.', { e: EQUIVALENTE }));
        if (CU.ok[id]) CU.val.qSI = v;
    } else if (id === 'c') {
        const mm = CU.val.mm / 1000, dT = CU.val.t2 - CU.val.te, esp = CU.val.qSI / (mm * dT), cerca = (a, b) => Math.abs(a - b) <= Math.abs(b) * 0.01;
        let v = x;
        if (U_C_G.includes(u) || U_C_KJ.includes(u)) v = x * 1000;
        else if (!U_C_KG.includes(u)) { revisa(T('Revisa la unidad: julios por kilogramo y por grado, J/(kg·K), como en la tabla de la pared. También vale J/(g·°C).')); return hecho(); }
        if (cerca(v, esp)) { CU.val.cSI = v; CU.ok[id] = true; CU.tec = { tipo: 'bien', msg: valoracion() }; }
        else if (cerca(x, esp) || cerca(x * 1000, esp)) revisa(T('El número y la unidad no casan: {a} J/(kg·K) son {b} J/(g·°C).', { a: i18n.num(esp, 0), b: i18n.num(esp / 1000, 3) }));
        else if (cerca(v, CU.val.qSI / (mm * (CU.val.t2 - CU.val.t1)))) revisa(T('El metal no se ha enfriado hasta T1, sino hasta la temperatura de equilibrio: divide entre T2 − Te.'));
        else if (cerca(v, CU.val.qSI / (CU.val.mm * dT)) || cerca(v * 1000, CU.val.qSI / (CU.val.mm * dT))) revisa(T('Pasa la masa del metal a kilogramos.'));
        else revisa(T('Revisa el cálculo: c = Q / (masa del metal, en kg, por lo que se ha enfriado, T2 − Te).'));
    }
    if (CU.ok[id]) { CU.txt[id] = texto; CU.val[id] = x; }
    hecho();
}

// ── Lo que el técnico ha visto en el traslado ──────────────
function metalReal() { return METALES[E.cilindro.mat]; }
function dudaRelativa() { return Math.max(0.2 / Math.max(0.5, CU.val.te - CU.val.t1), 0.02) + 0.005; }
function causas() {
    const M = E.mezcla || {}, C = E.cilindro, cT = metalReal().c, dM = Math.max(5, (CU.val.t2 || SALA.tEb) - (CU.val.te || 27)), out = [];
    const T = (s, v) => i18n.t(s, v), n1 = v => i18n.num(v, 1), pc = v => i18n.num(Math.abs(v), Math.abs(v) < 10 ? 1 : 0);
    if (M.TSalida == null) { out.push({ e: -100, txt: T('El cilindro entró sin pasar por el agua hirviendo: no tenía calor que ceder.') }); return out; }
    if (M.gotas >= 0.12) { const e = M.gotas * C_AGUA / (C.masa * cT) * 100; out.push({ e, txt: T('Con el cilindro entraron unos {g} g de agua hirviendo: suben tu resultado alrededor de un {p} %.', { g: n1(M.gotas), p: pc(e) }) }); }
    const falta = M.TBano - M.TSalida;
    if (falta > 0.8) { const e = -falta / dM * 100; out.push({ e, txt: T('Sacaste el cilindro a los {t} de baño: por dentro le faltaban {d} °C para estar como el agua. Baja tu resultado un {p} %.', { t: minSeg(M.segBano), d: n1(falta), p: pc(e) }) }); }
    const enfr = M.TSalida - M.T;
    if (enfr > 0.8) { const e = -enfr / dM * 100; out.push({ e, txt: T('El cilindro pasó {s} s en el aire y se enfrió unos {d} °C por el camino: baja tu resultado un {p} %.', { s: i18n.num(M.tAire, 0), d: n1(enfr), p: pc(e) }) }); }
    if (E.reg.salpicado >= 0.5) { const e = E.reg.salpicado / (M.agua + EQUIVALENTE) * 100; out.push({ e, txt: T('Al soltar el cilindro salpicaron unos {g} g de agua: hay menos de la que apuntaste y tu resultado sube un {p} %.', { g: n1(E.reg.salpicado), p: pc(e) }) }); }
    if (E.reg.sobreBoca >= 0.1) { const e = E.reg.sobreBoca * C_AGUA / (C.masa * cT) * 100; out.push({ e, txt: T('Cayeron gotas de agua hirviendo por la boca abierta: suben tu resultado alrededor de un {p} %.', { p: pc(e) }) }); }
    if (CU.val.t1 != null && M.T1 != null && Math.abs(M.T1 - CU.val.t1) > 0.15) { const e = (M.T1 - CU.val.t1) / Math.max(1, CU.val.te - CU.val.t1) * 100; out.push({ e, txt: T('Cuando entró el metal, el agua ya no estaba a tu T1, sino a {t} °C: tu resultado cambia un {p} %.', { t: n1(M.T1), p: pc(e) }) }); }
    if (E.reg.sinTapon > 40) out.push({ e: -1, txt: T('La boca estuvo abierta {s} s con el metal dentro: se escapó calor y la temperatura de equilibrio te sale algo baja.', { s: i18n.num(E.reg.sinTapon, 0) }) });
    return out.sort((a, b) => Math.abs(b.e) - Math.abs(a.e));
}
function valoracion() {
    const c = CU.val.cSI, T = (s, v) => i18n.t(s, v), lista = causas();
    let txt = T('Tu resultado: {c} J/(kg·K).', { c: i18n.num(c, 0) });
    if (lista.length) txt += ' ' + T('El técnico ha visto esto:') + ' ' + lista.slice(0, 2).map(q => q.txt).join(' ');
    else txt += ' ' + T('Traslado limpio: sin gotas, rápido y con el cilindro a la temperatura del agua. La duda que queda es la de los instrumentos.');
    return txt + ' ' + T('Ahora compáralo con la tabla de la pared.');
}
function compatibles() {
    const c = CU.val.cSI, d = dudaRelativa();
    return ORDEN_TABLA.filter(k => Math.abs(METALES[k].c - c) <= c * d);
}
function comprobarCompatibles() {
    const T = (s, v) => i18n.t(s, v), esp = compatibles(), mios = ORDEN_TABLA.filter(k => CU.comp[k]);
    const igual = esp.length === mios.length && esp.every(k => mios.includes(k));
    const c = CU.val.cSI, d = dudaRelativa(), lo = i18n.num(c * (1 - d), 0), hi = i18n.num(c * (1 + d), 0);
    if (!igual) CU.tec = { tipo: 'revisa', msg: T('Revisa: marca todos los metales de la tabla cuyo valor cae entre {lo} y {hi} J/(kg·K), y solo esos. Si no cae ninguno, no marques ninguno.', { lo, hi }) };
    else {
        CU.compOk = true;
        if (!esp.length) CU.tec = { tipo: 'revisa', msg: T('Así es: tu valor no encaja con ningún metal de la tabla. Algo ha fallado en la medida.') + ' ' + (causas()[0] ? causas()[0].txt : '') + ' ' + T('Mira el cilindro y di, por su aspecto, cuál puede ser.') };
        else if (esp.length === 1) CU.tec = { tipo: 'bien', msg: T('Solo un metal cae dentro de tu intervalo. Comprueba que su aspecto coincide con el del cilindro.') };
        else CU.tec = { tipo: 'bien', msg: T('Con esta medida no se pueden distinguir: sus calores específicos se parecen más que tu duda. Hace falta otra propiedad. Mira el color del cilindro.') };
    }
    anunciar(CU.tec.msg); renderCuaderno(true);
}
function elegirAspecto(mat) {
    const T = (s, v) => i18n.t(s, v), real = E.cilindro.mat, m = metalReal(), c = CU.val.cSI;
    CU.aspecto = mat;
    if (!mat) return;
    if (mat !== real) CU.tec = { tipo: 'revisa', msg: compatibles().includes(mat) ? T('Su valor encaja con el tuyo, pero mira el cilindro: el {m} es {a}.', { m: T(METALES[mat].nombre).toLowerCase(), a: T(METALES[mat].aspecto) }) : T('Ese metal no encaja ni con tu valor ni con el aspecto del cilindro.') };
    else {
        CU.aspOk = true;
        const dif = (c - m.c) / m.c * 100;
        CU.tec = { tipo: 'bien', msg: T('{m}: {a}. En la tabla, {t} J/(kg·K); tu valor queda a un {p} % ({s}).', { m: T(m.nombre), a: T(m.aspecto), t: m.c, p: i18n.num(Math.abs(dif), 1), s: T(dif >= 0 ? 'por encima' : 'por debajo') }) };
    }
    anunciar(CU.tec.msg); renderGuion(); renderCuaderno(true);
}
function elegirRespuesta(k) {
    if (pasoActual() !== 8 || !CU.aspOk) return;
    CU.resp = k;
    if (PREGUNTA[k].ok) { CU.terminado = true; CU.tec = null; }
    anunciar(i18n.t(PREGUNTA[k].exp));
    renderGuion(); renderCuaderno();
}

// ── Curva de temperatura del calorímetro ───────────────────
function cuadernoMezcla() {
    if (E.nivel !== 'guiada') return;
    const M = E.mezcla, T = (s, v) => i18n.t(s, v), pegas = [];
    if (M.TSalida == null) pegas.push(T('el cilindro no ha pasado por el agua hirviendo'));
    else {
        if (M.gotas >= 0.3) pegas.push(T('lleva gotas de agua hirviendo pegadas'));
        if (M.tAire > 8) pegas.push(T('ha estado {s} s en el aire', { s: i18n.num(M.tAire, 0) }));
        if (M.TBano - M.TSalida > 0.8) pegas.push(T('ha estado poco tiempo en el baño'));
    }
    CU.tec = pegas.length ? { tipo: 'revisa', msg: T('El cilindro ya está dentro, pero {p}. El resultado lo notará. Ahora tapa, agita y mira cómo sube la temperatura.', { p: pegas.join(T(' y ')) }) }
        : { tipo: 'bien', msg: T('Buen traslado: {s} s en el aire y casi sin gotas. Ahora tapa, agita y mira cómo sube la temperatura.', { s: i18n.num(M.tAire, 0) }) };
    anunciar(CU.tec.msg);
    renderCuaderno();
}
function cuadernoCurva() {
    const ms = document.getElementById('mini-svg');
    if (ms) dibujarCurva(ms, 360, 100, false);
    const s = document.getElementById('sobre');
    if (s && !s.hidden) dibujarGrafica();
}
function puntosCurva() {
    const pts = E.curva;
    if (!pts.length) return { pts: [], t0: 0, tm: null };
    const t0 = E.mezcla ? E.mezcla.t - (E.curso === 'bach' ? 15 : 45) : Math.max(pts[0].t, pts[pts.length - 1].t - 180);
    return { pts: pts.filter(q => q.t >= t0 - 0.01).map(q => ({ x: q.t - t0, T: q.T })), t0, tm: E.mezcla ? E.mezcla.t - t0 : null };
}
let grafG = null;
function dibujarCurva(ms, w, h, grande) {
    while (ms.firstChild) ms.removeChild(ms.firstChild);
    const P = puntosCurva(), pts = P.pts, bach = E.curso === 'bach';
    const xs = pts.map(q => q.x), Ts = pts.map(q => q.T);
    const x1 = Math.max(180, Math.ceil((Math.max(0, ...xs) + 8) / 60) * 60), dx = x1 <= 360 ? 60 : x1 <= 720 ? 120 : 300;
    const lo = Math.floor(Ts.length ? Math.min(...Ts) : E.cilindro.tAgua), tope = Math.max(lo + 4, Math.ceil((Ts.length ? Math.max(...Ts) : lo) + 0.6));
    const dy = Math.max(1, Math.ceil((tope - lo) / (grande ? 8 : 3))), y1 = lo + dy * Math.ceil((tope - lo) / dy);
    const G = K.grafica(ms, grande
        ? { W: w, H: h, x0: 0, x1, y0: lo, y1, dx, dy, dxm: dx / 4, dym: dy / 2, ejeX: 't (s)', ejeY: 'T (°C)' }
        : { W: w, H: h, m: { l: 40, r: 14, t: 8, b: 24 }, x0: 0, x1, y0: lo, y1, dx, dy, dxm: dx / 4, dym: dy / 2, ejeX: '', ejeY: '', fs: 13 });
    if (P.tm != null && P.tm >= 0) {
        K.el('line', { x1: G.X(P.tm), y1: G.Y(lo), x2: G.X(P.tm), y2: G.Y(y1), stroke: '#b3261e', 'stroke-width': grande ? 1.6 : 1.2, 'stroke-dasharray': '5 4' }, ms);
        if (grande) K.txt(ms, G.X(P.tm) + 7, G.Y(y1) + 18, i18n.t('entra el metal'), { 'font-size': 15, 'font-weight': 650, fill: '#b3261e', stroke: '#fffefb', 'stroke-width': 4, 'paint-order': 'stroke' });
    }
    if (pts.length > 1 && !bach) K.el('path', { d: 'M' + pts.map(q => G.X(q.x).toFixed(1) + ' ' + G.Y(q.T).toFixed(1)).join(' L'), fill: 'none', stroke: '#005a80', 'stroke-width': grande ? 2 : 1.5 }, ms);
    pts.forEach(q => { if (grande) K.punto(ms, G.X(q.x), G.Y(q.T), 0, 0); else K.el('circle', { cx: G.X(q.x), cy: G.Y(q.T), r: 3, fill: '#14305c', stroke: '#fff' }, ms); });
    if (pts.length && !grande) {
        const u = pts[pts.length - 1];
        K.txt(ms, clamp(G.X(u.x), 70, w - 44), G.Y(u.T) > 30 ? G.Y(u.T) - 9 : G.Y(u.T) + 21, i18n.num(u.T, 1) + ' °C', { 'font-size': 13, 'font-weight': 700, fill: '#005a80', 'text-anchor': 'middle', stroke: '#fffefb', 'stroke-width': 3.5, 'paint-order': 'stroke' });
    }
    if (!pts.length) K.txt(ms, w / 2 + 14, h / 2 - 8, i18n.t(bach ? 'Pulsa HOLD para apuntar puntos' : 'Aún no hay puntos'), { 'font-size': grande ? 16 : 13, 'text-anchor': 'middle', fill: '#3a4855' });
    ms.setAttribute('aria-label', i18n.t('Curva de la temperatura del agua del calorímetro frente al tiempo: {n} puntos.', { n: pts.length }));
    return { G, P, x1, lo, y1 };
}
function reglaEn(x, R) { return CU.regla.a + (CU.regla.b - CU.regla.a) * (x - R.xa) / (R.xb - R.xa); }
function abrirGrafica() {
    document.getElementById('velo').hidden = false;
    document.getElementById('sobre').hidden = false;
    dibujarGrafica();
    const foco = document.querySelector('#graf [data-asa]') || document.getElementById('sobre-cerrar');
    if (foco && foco.focus) foco.focus({ preventScroll: true });
}
function cerrarGrafica() {
    const s = document.getElementById('sobre');
    if (!s || s.hidden) return;
    s.hidden = true; document.getElementById('velo').hidden = true;
}
function dibujarGrafica() {
    const gs = document.getElementById('graf'), pie = document.getElementById('graf-texto'), fijar = document.getElementById('graf-fijar');
    const activa = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.asa : null;
    const D = dibujarCurva(gs, 796, 446, true), G = D.G, pts = D.P.pts, bach = E.curso === 'bach', guiadaBach = bach && E.nivel === 'guiada';
    grafG = null;
    const conRegla = guiadaBach && D.P.tm != null && CU.ok.te;
    fijar.hidden = !conRegla || CU.reglaOk;
    if (conRegla) {
        const R = { xa: Math.max(0, D.P.tm), xb: D.x1 };
        if (!CU.regla) CU.regla = { a: CU.val.te, b: CU.val.te };
        grafG = { D, R };
        const tI = 0, tD = D.x1, xa = G.X(tI), ya = G.Y(reglaEn(tI, R)), xb = G.X(tD), yb = G.Y(reglaEn(tD, R)), L = Math.hypot(xb - xa, yb - ya);
        K.el('rect', { x: G.X(0), y: G.Y(D.y1), width: G.X(D.x1) - G.X(0), height: G.Y(D.lo) - G.Y(D.y1) }, K.el('clipPath', { id: 'cGraf' }, gs));
        const rg = K.g(K.g(gs, { 'clip-path': 'url(#cGraf)' }), { transform: `translate(${xa},${ya}) rotate(${Math.atan2(yb - ya, xb - xa) * 180 / Math.PI})` });
        K.el('rect', { x: -6, y: -44, width: L + 12, height: 44, rx: 3, fill: '#bfe3f2', opacity: .42, stroke: '#3d86a6', 'stroke-width': 1 }, rg);
        for (let i = 0; i <= L; i += 6) K.el('line', { x1: i, y1: 0, x2: i, y2: -(i % 60 === 0 ? 14 : i % 30 === 0 ? 10 : 6), stroke: '#2a6a86', 'stroke-width': .8, opacity: .8 }, rg);
        K.el('line', { x1: xa, y1: ya, x2: xb, y2: yb, stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': CU.reglaOk ? '' : '7 5' }, gs);
        pts.forEach(q => K.punto(gs, G.X(q.x), G.Y(q.T), 0, 0));
        K.el('circle', { cx: G.X(R.xa), cy: G.Y(CU.regla.a), r: 7, fill: 'none', stroke: '#b3261e', 'stroke-width': 2.4 }, gs);
        if (!CU.reglaOk) ['a', 'b'].forEach(q => {
            const cx = G.X(q === 'a' ? R.xa : R.xb - (R.xb - R.xa) * .04), cy = G.Y(reglaEn(q === 'a' ? R.xa : R.xb - (R.xb - R.xa) * .04, R));
            const g = K.g(gs, { class: 'coger', 'data-asa': q, tabindex: 0, role: 'slider', 'aria-orientation': 'vertical', 'aria-label': i18n.t(q === 'a' ? 'Extremo de la regla en el instante de la mezcla' : 'Extremo derecho de la regla'), 'aria-valuemin': D.lo, 'aria-valuemax': D.y1, 'aria-valuenow': CU.regla[q].toFixed(2), 'aria-valuetext': i18n.num(CU.regla[q], 2) + ' °C' });
            K.el('circle', { cx, cy, r: 24, fill: '#fff', opacity: 0 }, g);
            K.el('circle', { cx, cy, r: 15, fill: '#fff', stroke: '#005a80', 'stroke-width': 2.4, filter: 'url(#kSomb)' }, g);
            K.el('path', { d: `M${cx - 5} ${cy - 3} l5 -6 l5 6 M${cx - 5} ${cy + 3} l5 6 l5 -6`, fill: 'none', stroke: '#005a80', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
            K.el('circle', { class: 'foco', cx, cy, r: 20, fill: 'none', stroke: '#005a80', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, g);
        });
        const te = i18n.num(CU.regla.a, 1);
        if (CU.reglaOk) pie.innerHTML = i18n.t('Sin fugas, la temperatura habría llegado a <b>{t} °C</b> en el instante de la mezcla. Con ese valor, c = <b>{c} J/(kg·K)</b>.', { t: i18n.num(CU.teExt, 1), c: i18n.num(cCon(CU.teExt), 0) });
        else pie.innerHTML = (CU.tecGraf ? `<span class="pega">${esc(CU.tecGraf)}</span> ` : i18n.t('Después del máximo la temperatura baja despacio, porque se escapa calor. Pon la regla sobre esos puntos y alárgala hacia atrás, hasta el instante de la mezcla.') + ' ') + i18n.t('Tu regla marca allí <b>{t} °C</b>.', { t: te });
        if (activa) { const otra = gs.querySelector(`[data-asa="${activa}"]`); if (otra) otra.focus(); }
    } else if (!pts.length) pie.textContent = i18n.t(bach ? 'En Bachillerato los puntos los apuntas tú: pulsa HOLD en el termómetro digital cada 15 s.' : 'La sonda apunta un punto cada 15 s desde que hay agua en el calorímetro.');
    else if (D.P.tm == null) pie.textContent = i18n.t('Temperatura del agua fría antes de meter el metal. Si sube poco a poco, es que el agua se templa con el aire de la sala.');
    else pie.innerHTML = i18n.t('La temperatura sube deprisa mientras el metal cede calor y se queda quieta en el equilibrio. Lo más alto que ha marcado: <b>{t} °C</b>.', { t: i18n.num(E.teMax, 1) }) + (guiadaBach && !CU.ok.te ? ' ' + i18n.t('Cuando apuntes la temperatura de equilibrio podrás colocar la regla.') : '');
}
function cCon(te) { return (CU.val.ma + EQUIVALENTE) / 1000 * C_AGUA * (te - CU.val.t1) / (CU.val.mm / 1000 * (CU.val.t2 - te)); }
function fijarRegla() {
    if (!grafG) return;
    const pts = grafG.D.P.pts, R = grafG.R;
    const maxT = Math.max(...pts.map(q => q.T)), iMax = pts.findIndex(q => q.T >= maxT - 1e-9), cola = pts.slice(iMax);
    if (cola.length < 3) CU.tecGraf = i18n.t('Hacen falta al menos tres puntos desde el máximo: sigue apuntando con HOLD.');
    else {
        const lejos = cola.reduce((s, q) => s + Math.abs(q.T - reglaEn(q.x, R)), 0) / cola.length;
        if (lejos > 0.09 || CU.regla.b > CU.regla.a + 0.02) CU.tecGraf = i18n.t('La regla aún no pasa por los puntos de después del máximo.');
        else {
            CU.reglaOk = true; CU.teExt = Math.round(CU.regla.a * 10) / 10; CU.tecGraf = null;
            CU.tec = { tipo: 'bien', msg: i18n.t('Extrapolando la curva, la temperatura de equilibrio sin fugas habría sido {t} °C, y con ella c = {c} J/(kg·K).', { t: i18n.num(CU.teExt, 1), c: i18n.num(cCon(CU.teExt), 0) }) };
            renderCuaderno();
        }
    }
    if (CU.tecGraf) anunciar(CU.tecGraf); else anunciar(CU.tec.msg);
    dibujarGrafica();
}
function prepararGrafica() {
    const gs = document.getElementById('graf');
    let asa = null;
    const mover = (q, v) => { CU.regla[q] = clamp(v, grafG.D.lo, grafG.D.y1); CU.tecGraf = null; };
    // el asa derecha no está en el extremo: se pasa su valor al del extremo de la regla
    const valorAsa = (q, v) => { if (q === 'a') return v; return CU.regla.a + (v - CU.regla.a) / .96; };
    const aT = e => {
        const pt = gs.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const y = pt.matrixTransform(gs.getScreenCTM().inverse()).y, D = grafG.D, G = D.G;
        return D.lo + (G.Y(D.lo) - y) / (G.Y(D.lo) - G.Y(D.y1)) * (D.y1 - D.lo);
    };
    const enAsa = q => q === 'a' ? CU.regla.a : CU.regla.a + (CU.regla.b - CU.regla.a) * .96;
    gs.addEventListener('pointerdown', e => {
        const g = e.target.closest('[data-asa]');
        if (!g || !grafG) return;
        asa = { q: g.dataset.asa, id: e.pointerId, d: enAsa(g.dataset.asa) - aT(e) };
        try { gs.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
        e.preventDefault();
    });
    gs.addEventListener('pointermove', e => { if (asa && grafG && e.pointerId === asa.id) { mover(asa.q, valorAsa(asa.q, aT(e) + asa.d)); dibujarGrafica(); } });
    const fin = e => { if (asa && e.pointerId === asa.id) asa = null; };
    gs.addEventListener('pointerup', fin); gs.addEventListener('pointercancel', fin);
    gs.addEventListener('keydown', e => {
        const g = e.target.closest('[data-asa]');
        if (!g || !grafG) return;
        const q = g.dataset.asa, paso = e.shiftKey ? 0.5 : 0.05;
        if (e.key === 'ArrowUp') mover(q, CU.regla[q] + paso); else if (e.key === 'ArrowDown') mover(q, CU.regla[q] - paso); else return;
        e.preventDefault(); dibujarGrafica();
    });
    document.getElementById('graf-fijar').addEventListener('click', fijarRegla);
    document.getElementById('sobre-cerrar').addEventListener('click', cerrarGrafica);
    document.getElementById('velo').addEventListener('click', cerrarGrafica);
}

// ── Cuaderno ───────────────────────────────────────────────
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function abierto(id, paso) {
    if (CU.ok[id]) return false;
    if (id === 'mm') return paso === 1;
    if (id === 'ma') return paso === 3;
    if (id === 't1') return paso === 3 && !!CU.ok.ma;
    if (id === 't2') return paso === 4;
    if (id === 'te') return paso === 6;
    if (id === 'q') return paso === 7;
    if (id === 'c') return paso === 7 && !!CU.ok.q;
    return false;
}
function renderCuaderno(mantenerFoco) {
    if (E.nivel !== 'guiada' || pintando) return;
    pintando = true;
    try { pintarCuaderno(mantenerFoco); } finally { pintando = false; }
}
function pintarCuaderno(mantenerFoco) {
    const cuerpo = document.getElementById('cuaderno-cuerpo'), pie = document.getElementById('cuaderno-pie');
    const activo = document.activeElement, idFoco = activo && cuerpo.contains(activo) ? activo.id : null;
    const paso = pasoActual(), bach = E.curso === 'bach', T = (s, v) => i18n.t(s, v), n1 = v => i18n.num(v, 1);
    let primera = true;
    const cajas = (id, rot, ej) => {
        const ok = !!CU.ok[id], ab = abierto(id, paso), act = ab && primera;
        if (ab) primera = false;
        const at = ok ? 'readonly' : ab ? '' : 'disabled';
        return `<input id="dato-${id}" class="caja${ok ? ' hecha' : act ? ' activa' : ''}" type="text" inputmode="decimal" autocomplete="off" aria-label="${esc(T(rot))}: ${T('valor')}" value="${esc(CU.txt[id] || '')}" ${at}>` +
            `<input id="uni-${id}" class="caja uni${ok ? ' hecha' : ''}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(T(rot))}: ${T('unidad')}" placeholder="${act ? esc(ej) : ''}" value="${esc(CU.uni[id] || '')}" ${at}>`;
    };
    let html = `<table class="t3 cal"><thead><tr><th scope="col">${T('Medida')}</th><th scope="col">${T('Valor y unidad')}</th></tr></thead><tbody>` +
        MEDIDAS.map(m => `<tr${abierto(m.id, paso) ? ' class="act"' : ''}><th scope="row">${T(m.html)}</th><td>${cajas(m.id, m.rot, T('unidad'))}</td></tr>`).join('') + '</tbody></table>';
    if (bach && paso <= 6) html += `<p class="nota-tabla">${T('Balanza: ± 0,1 g. Termómetro digital: ± 0,1 °C. Termómetro de vidrio: ± 0,5 °C (media división).')}</p>`;
    if (paso >= 7) {
        const f = (v, d) => i18n.num(v, d);
        const q1 = `(${f(CU.val.ma / 1000, 4)} + ${f(EQUIVALENTE / 1000, 3)}) · ${C_AGUA} · ${n1(CU.val.te - CU.val.t1)}`;
        const c1 = CU.ok.q ? `${f(CU.val.qSI, 0)} / (${f(CU.val.mm / 1000, 4)} · ${n1(CU.val.t2 - CU.val.te)})` : T('Q / (masa del metal · (T2 − Te))');
        html += `<table class="t3 cal calc"><tbody>` +
            `<tr${abierto('q', paso) ? ' class="act"' : ''}><th scope="row">${T('Calor ganado')}, <i>Q</i><small>${q1}</small></th><td>${cajas('q', 'Calor ganado por el agua y el calorímetro', T('unidad'))}</td></tr>` +
            `<tr${abierto('c', paso) ? ' class="act"' : ''}><th scope="row">${T('Calor específico')}, <i>c</i><small>${c1}</small></th><td>${cajas('c', 'Calor específico del metal', T('unidad'))}</td></tr></tbody></table>`;
    }
    const tecHtml = () => CU.tec ? `<p class="tecnico${CU.tec.tipo === 'revisa' ? ' revisa' : ''}" id="tecnico">${CU.tec.tipo === 'revisa' ? '<span class="sr-only">' + T('Revisa:') + ' </span>' : ''}${esc(CU.tec.msg)}</p>`
        : paso === 1 ? `<p class="tecnico pista" id="tecnico">${T('Escribe el número en la primera casilla y la unidad en la segunda, y pulsa Intro. El técnico te dice si vale.')}</p>` : '';
    if (paso < 8) html += tecHtml();
    if (paso >= 8) {
        const c = CU.val.cSI, d = dudaRelativa(), lo = i18n.num(c * (1 - d), 0), hi = i18n.num(c * (1 + d), 0);
        html += `<div class="bloque"><h3>${T('¿Con qué metales es compatible tu valor?')}</h3><p class="expl">${T('Tu subida de {d} °C tiene una duda de ± 0,2 °C: fíate hasta un ± {p} %, entre <b>{lo}</b> y <b>{hi}</b> J/(kg·K).', { d: n1(CU.val.te - CU.val.t1), p: i18n.num(d * 100, 0), lo, hi })}</p>` +
            `<div class="fichas" role="group" aria-label="${T('Metales compatibles con tu valor')}">` + ORDEN_TABLA.map(k =>
                `<button type="button" class="ficha" data-comp="${k}" aria-pressed="${!!CU.comp[k]}" ${CU.compOk ? 'disabled' : ''}>${T(METALES[k].nombre)}</button>`).join('') +
            (CU.compOk ? '' : `<button type="button" class="bot bot-lleno" id="btn-comp">${T('Comprobar')}</button>`) + '</div>';
        if (CU.compOk) html += `<div class="fila material"><label class="mag" for="sel-aspecto"><b>${T('Por su aspecto, el metal es')}</b></label><select id="sel-aspecto" class="caja${CU.aspOk ? ' hecha' : ' activa'}" ${CU.aspOk ? 'disabled' : ''}><option value="">${T('Elige…')}</option>` +
            ORDEN_TABLA.map(k => `<option value="${k}"${CU.aspecto === k ? ' selected' : ''}>${T(METALES[k].nombre)}</option>`).join('') + `</select><div class="tic" aria-hidden="true">${CU.aspOk ? '✓' : ''}</div></div>`;
        html += tecHtml() + '</div>';
        if (CU.aspOk) {
            const media = (CU.val.t1 + CU.val.t2) / 2;
            const preg = T('El metal estaba a {a} °C y el agua, a {b} °C. ¿Por qué la mezcla se queda en {e} °C y no hacia la mitad, {m} °C?', { a: n1(CU.val.t2), b: n1(CU.val.t1), e: n1(CU.val.te), m: i18n.num(media, 0) });
            html += `<div class="bloque"><h3>${preg}</h3><div class="opciones" role="group" aria-label="${esc(preg)}">` + PREGUNTA.map((o, k) =>
                `<button type="button" class="opcion${CU.resp === k ? (o.ok ? ' acierto' : ' fallo') : ''}" data-resp="${k}" ${CU.terminado ? 'disabled' : ''}>${T(o.txt)}</button>`).join('') + '</div>';
            if (CU.resp !== null) html += `<p class="tecnico${PREGUNTA[CU.resp].ok ? '' : ' revisa'}" id="tec-resp">${T(PREGUNTA[CU.resp].exp)}</p>`;
            html += '</div>';
        }
    }
    if (CU.terminado) {
        const c = CU.val.cSI, m = metalReal(), d = dudaRelativa(), dif = (c - m.c) / m.c * 100, lista = causas();
        html += `<div class="res"><b>c = ${i18n.num(c, 0)} J/(kg·K)</b> ± ${i18n.num(d * 100, 0)} %<br>${T(m.nombre)} · ${T('tabla')}: <b class="mat">${m.c} J/(kg·K)</b> · ${T('diferencia')}: <b class="mat">${dif >= 0 ? '+' : '−'}${i18n.num(Math.abs(dif), 1)} %</b></div>
            <div class="fia"><b>${T('¿Cuánto te fías?')}</b> ${lista.length ? lista.map(q => esc(q.txt)).join(' ') : T('El traslado fue limpio. Lo que más pesa es la subida de temperatura del agua: son pocos grados y cada décima cuenta.')}${bach ? ' ' + T('La lectura del baño (± 0,5 °C) casi no influye: el metal se enfría {d} °C.', { d: i18n.num(CU.val.t2 - CU.val.te, 0) }) : ''}</div>
            <div class="otro"><p class="nota">${T('Práctica terminada. Prueba con otro cilindro o repite esta (↺) para mejorar tu traslado.')}</p></div>`;
    }
    if (paso >= 5) html += `<div class="mini"><div class="mini-cab"><span>${T('<i>T</i> (°C) frente a <i>t</i> (s)')}</span><button type="button" class="bot" id="btn-grafica">⤢ ${T(bach && CU.ok.te && !CU.reglaOk ? 'Ampliar y extrapolar' : 'Ampliar')}</button></div><svg id="mini-svg" viewBox="0 0 360 100" role="img"></svg></div>`;
    cuerpo.innerHTML = html;
    pie.innerHTML = `<span class="nota">${T('c del agua')}: ${C_AGUA} J/(kg·K)</span><button type="button" class="bot" id="btn-csv">⤓ ${T('Exportar CSV')}</button>`;

    cuerpo.querySelectorAll('input.caja').forEach(inp => {
        const uni = inp.id.startsWith('uni-'), id = inp.id.slice(uni ? 4 : 5);
        inp.addEventListener('input', () => { if (uni) CU.uni[id] = inp.value; else CU.txt[id] = inp.value; });
        const probar = () => {
            if (pintando) return;
            if (!(CU.txt[id] || '').trim()) { if (uni) document.getElementById('dato-' + id).focus(); return; }
            if (!uni && !(CU.uni[id] || '').trim()) { const u = document.getElementById('uni-' + id); if (document.activeElement === inp) u.focus(); return; }
            comprobar(id);
        };
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); probar(); } });
        if (uni) inp.addEventListener('change', probar);
    });
    cuerpo.querySelectorAll('[data-comp]').forEach(b => b.addEventListener('click', () => { CU.comp[b.dataset.comp] = !CU.comp[b.dataset.comp]; b.setAttribute('aria-pressed', !!CU.comp[b.dataset.comp]); }));
    const bc = document.getElementById('btn-comp'); if (bc) bc.addEventListener('click', comprobarCompatibles);
    const sa = document.getElementById('sel-aspecto'); if (sa) sa.addEventListener('change', () => elegirAspecto(sa.value));
    cuerpo.querySelectorAll('[data-resp]').forEach(b => b.addEventListener('click', () => elegirRespuesta(+b.dataset.resp)));
    const ms = document.getElementById('mini-svg');
    if (ms) { dibujarCurva(ms, 360, 100, false); document.getElementById('btn-grafica').addEventListener('click', abrirGrafica); }
    document.getElementById('btn-csv').addEventListener('click', exportarCSV);

    // se ve lo último que hay que mirar, y el foco sigue en el cuaderno
    const ultimo = cuerpo.querySelector('.res') || cuerpo.querySelector('#tec-resp') || cuerpo.querySelector('#tecnico') || cuerpo.querySelector('.caja.activa');
    if (ultimo && ultimo.scrollIntoView && cuerpo.scrollHeight > cuerpo.clientHeight) ultimo.scrollIntoView({ block: 'nearest' });
    if (idFoco || mantenerFoco) {
        let destino = idFoco && document.getElementById(idFoco);
        if (!destino || destino.readOnly || destino.disabled) destino = cuerpo.querySelector('.caja.activa');
        if (destino && activo !== document.body) destino.focus({ preventScroll: true });
    }
}

// ── CSV para corregir ──────────────────────────────────────
function exportarCSV() {
    const sep = i18n.lang === 'en' ? ',' : ';', T = s => i18n.t(s);
    const v = k => CU.ok[k] ? String(CU.txt[k]) : '', u = k => CU.ok[k] ? String(CU.uni[k]) : '';
    const filas = [[T('Cilindro'), T('Curso'), T('Magnitud'), T('Valor'), T('Unidad')]];
    const cab = [E.cilindro.id, E.curso === 'bach' ? T('Bachillerato') : 'ESO'];
    MEDIDAS.forEach(m => filas.push(cab.concat([T(m.rot), v(m.id), u(m.id)])));
    filas.push(cab.concat([T('Calor ganado por el agua y el calorímetro'), v('q'), u('q')]));
    filas.push(cab.concat([T('Calor específico del metal'), v('c'), u('c')]));
    filas.push(cab.concat([T('Metal'), CU.aspOk ? T(METALES[CU.aspecto].nombre) : '', '']));
    if (CU.reglaOk) filas.push(cab.concat([T('Temperatura de equilibrio extrapolada'), i18n.num(CU.teExt, 1), '°C']));
    filas.push([]); filas.push(['t (s)', 'T (°C)']);
    const P = puntosCurva();
    P.pts.forEach(q => filas.push([i18n.num(q.x, 0), i18n.num(q.T, 1)]));
    const texto = '﻿' + filas.map(f => f.map(c => `"${String(c).replace(/"/g, '""')}"`).join(sep)).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
    a.download = `calorimetro-cilindro-${E.cilindro.id}-${E.curso}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function prepararCuaderno() {
    document.getElementById('guion-cab').addEventListener('click', () => { CU.guionAbierto = !CU.guionAbierto; renderGuion(); });
    prepararGrafica();
}
