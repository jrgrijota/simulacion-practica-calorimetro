'use strict';
// ============================================================
//  Guion de la práctica y cuaderno de laboratorio (nivel guiado)
//  El alumno escribe cada valor con su unidad y la práctica lo
//  comprueba como lo haría un técnico de laboratorio: condiciones
//  de la medida, valor, cifras y unidad. Los cálculos se hacen en
//  una ventana: se ve la fórmula y hay que llevar cada dato a su
//  sitio. Al final el técnico dice
//  qué ha pasado en el traslado (gotas, segundos en el aire…) y
//  cuánto pesa cada cosa en el resultado.
// ============================================================

const PASOS = [
    'Pesar el cilindro de metal, seco',
    'Calentar el cilindro en agua hirviendo, 5 minutos',
    'Echar unos 150 g de agua en el calorímetro y pesarla',
    'Medir la temperatura del agua fría',
    'Leer la temperatura del agua hirviendo',
    'Pasar el cilindro al calorímetro, rápido y sin gotas',
    'Tapar, agitar y leer la temperatura más alta',
    'Calcular el calor ganado y el calor específico',
    'Identificar el metal',
];
const N_PASOS = PASOS.length;

const MEDIDAS = [
    { id: 'mm', rot: 'Masa del metal', html: 'Masa del metal', tipo: 'g', paso: 1 },
    { id: 'ma', rot: 'Masa de agua', html: 'Masa de agua', tipo: 'g', paso: 3 },
    { id: 't1', rot: 'Temperatura del agua fría, T1', html: 'Agua fría, <i>T</i><sub>1</sub>', tipo: 't', paso: 4 },
    { id: 't2', rot: 'Temperatura del metal caliente, T2', html: 'Metal caliente, <i>T</i><sub>2</sub>', tipo: 't', paso: 5 },
    { id: 'te', rot: 'Temperatura de equilibrio, Te', html: 'Equilibrio, <i>T</i><sub>e</sub>', tipo: 't', paso: 7 },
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
        rev: {}, intComp: 0, intAsp: 0, intResp: 0, resp1: null, guionAbierto: false, regla: null, reglaOk: false, teExt: null, tecGraf: null, calc: null };
    cerrarGrafica(); cerrarCalculo();
}

function pasoActual() {
    if (E.nivel !== 'guiada') return 0;
    if (!CU.ok.mm) return 1;
    if (!E.reg.paso2) { if ((E.cil.est === 'bano' && E.pot > 0) || E.mezcla) E.reg.paso2 = true; else return 2; }
    if (!CU.ok.ma) return 3;
    if (!CU.ok.t1) return 4;
    if (!CU.ok.t2) return 5;
    if (!E.mezcla) return 6;
    if (!CU.ok.te) return 7;
    if (!(CU.ok.q && CU.ok.c)) return 8;
    if (!CU.terminado) return 9;
    return 10;
}
// Lo que toca hacer ahora mismo dentro del paso: cambia según cómo está el banco
function subPaso() {
    const p = pasoActual(), c = E.cil, F = E.frasco, B = E.bal, D = E.dig, T = E.tapon, t = s => i18n.t(s);
    if (E.reg.mojado) return t('El cilindro se ha pesado mojado y esa masa no vale. Empieza de nuevo con ↺.');
    if (p >= 1 && p <= 3 && aguaSinTara()) return t('Has echado agua sin poner antes la balanza a cero con el frasco lleno encima: ya no se puede saber cuánta hay. Empieza de nuevo con ↺.');
    if (p === 1) {
        if (!B.on) return t('Enciende la balanza: pulsa su tecla ON.');
        if (c.est === 'balanza' && Math.abs(B.pantalla - E.cilindro.masa) > 0.06 && B.estable) return t('La balanza no estaba a cero cuando pusiste el cilindro. Quítalo del plato, pulsa TARA con el plato vacío y vuelve a ponerlo.');
        if (c.est === 'balanza') return t('Apunta en el cuaderno la masa que marca la balanza, con su unidad.');
        if (Math.abs(B.pantalla) > 0.05) return t('La balanza no marca cero con el plato vacío: pulsa TARA para ponerla a cero.');
        return t('Coge el cilindro por el hilo y llévalo al plato de la balanza.');
    }
    if (p === 2) {
        if (E.pot === 0) return t('Enciende la placa: gira el mando del calor hasta el máximo.');
        return t('Lleva el cilindro al vaso de la placa y suéltalo: queda colgado dentro del agua. Tiene que pasar 5 minutos en agua hirviendo.');
    }
    if (p === 3) {
        if (!B.on) return t('Enciende la balanza: pulsa su tecla ON.');
        if (E.cal.agua < aguaMinima()) {
            if (E.cal.agua < 1 && F.est !== 'plato' && F.est !== 'vierte') return t('Mientras se calienta el metal, prepara el agua fría. El agua se pesa con el frasco: lo que pierda el frasco es lo que has echado. Lleva el frasco lavador al plato de la balanza.');
            if (E.cal.agua < 1 && F.est === 'plato' && Math.abs(B.pantalla) > 0.05) return t('Pulsa TARA: la balanza marca 0,0 g con el frasco lleno encima. Así, después marcará solo lo que le falte al frasco.');
            if (T.est === 'puesto') return t('Quita el tapón de corcho del calorímetro: tócalo.');
            if (F.est !== 'vierte') return t('Lleva el frasco detrás del calorímetro, con la punta sobre la boca.');
            return t('Mantén pulsado el frasco unos 5 segundos: sale agua mientras lo aprietas. Hacen falta unos 150 g.');
        }
        if (F.est !== 'plato') return t('Ya hay agua suficiente. Vuelve a poner el frasco en el plato de la balanza.');
        return t('La balanza marca, con signo menos, lo que le falta al frasco: es el agua que hay en el calorímetro. Apúntala sin el signo.');
    }
    if (p === 4) {
        if (!D.on) return t('Enciende el termómetro digital: pulsa su tecla ON. Su sonda está dentro del agua del calorímetro.');
        return t('Cuando aparezca FIJO, apunta la temperatura: es la del agua y la del vaso antes de meter el metal.');
    }
    if (p === 5) {
        if (c.est !== 'bano') return t('El cilindro tiene que estar colgado dentro del agua hirviendo.');
        if (!hierve() || c.segBano < MIN_BANO) return t('Espera a que el cilindro lleve 5 minutos en agua hirviendo: así todo el metal llega a la temperatura del agua.');
        return t('El metal lleva minutos dentro del agua hirviendo: los dos están a la misma temperatura. Por eso la temperatura del metal caliente es la que marca el termómetro del baño. No des por hecho 100 °C: arrastra el ojo hasta el final de la columna roja y léela.');
    }
    if (p === 6) {
        if (T.est === 'puesto' && c.est === 'bano') return t('Quita el tapón del calorímetro para que pueda entrar el cilindro.');
        return t('Saca el cilindro del baño, sacúdelo con un vaivén para que suelte las gotas y bájalo despacio por la boca del calorímetro hasta el fondo. No tardes: en el aire se enfría.');
    }
    if (p === 7) {
        if (T.est !== 'puesto') return t('Pon el tapón enseguida: por la boca abierta se escapa calor.');
        if (!mezclado()) return t('Sube y baja el pomo del agitador para mezclar el agua.');
        return t(E.curso === 'bach' ? 'Pulsa HOLD cada 15 s para apuntar puntos en la curva. Cuando la temperatura deja de subir, el metal y el agua están en equilibrio: apúntala.' : 'Cuando la temperatura deja de subir, el metal y el agua están en equilibrio: apunta la más alta que marque.');
    }
    if (p === 8) return t(CU.ok.q ? 'Calor que cede el metal = calor que ganan el agua y el calorímetro. Abre el cálculo del calor específico en el cuaderno.' : 'Calor que cede el metal = calor que ganan el agua y el calorímetro. Abre el cálculo del calor ganado en el cuaderno.');
    if (p === 9) return t('Compara tu valor con la tabla de la pared y el cilindro con el muestrario de metales.');
    return '';
}

// ── Guion ──────────────────────────────────────────────────
function renderGuion() {
    if (E.nivel !== 'guiada') return;
    const a = pasoActual() - 1, completo = a >= N_PASOS;
    const li = i => `<li class="ahora" aria-current="step"><i>${i + 1}</i><div><b>${i18n.t(PASOS[i])}</b><span>${esc(subPaso())}</span></div></li>`;
    document.getElementById('lista-pasos').innerHTML = PASOS.map((p, i) => i < a
        ? `<li class="hecho"><i aria-hidden="true">✓</i><span class="sr-only">${i18n.t('Hecho:')} </span>${i18n.t(p)}</li>`
        : i === a ? li(i) : `<li><i>${i + 1}</i>${i18n.t(p)}</li>`).join('');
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
    const m = /^(-?\d+(?:[.,]\d+)?)$/.exec(String(texto || '').trim().replace('−', '-').replace(/\s+/g, '').replace(/['’´]/, ','));
    if (!m) return null;
    const num = m[1].replace(',', '.');
    return { x: parseFloat(num), dec: num.includes('.') ? num.split('.')[1].length : 0 };
}
function unidad(texto) { return String(texto || '').toLowerCase().replace(/[\s·*.×()º°]/g, '').replace(/−/g, '-').replace('julios', 'j').replace('julio', 'j').replace(/^gramos?$/, 'g').replace(/^(grados)?(celsius|cent[ií]grados)$/, 'c'); }

function aguaMinima() { return 120; }
let pintando = false;
function comprobar(id) {
    const texto = (CU.txt[id] || '').trim();
    if (pintando || !texto || CU.ok[id]) return;
    const T = (s, v) => i18n.t(s, v), n1 = v => i18n.num(v, 1);
    const bien = msg => { CU.ok[id] = true; CU.tec = { tipo: 'bien', msg }; };
    const revisa = msg => { CU.ok[id] = false; CU.tec = { tipo: 'revisa', msg }; CU.rev[id] = (CU.rev[id] || 0) + 1; };
    const hecho = () => { renderGuion(); renderCuaderno(true); if (CU.tec) anunciar((CU.tec.tipo === 'bien' ? '' : T('Revisa:') + ' ') + CU.tec.msg); };
    const e = leerNumero(texto), u = unidad(CU.uni[id]), uTal = String(CU.uni[id] || '').trim();
    const c = E.cil, D = E.dig, B = E.bal, F = E.frasco, C = E.cilindro;
    if (E.reg.mojado) { revisa(T('El cilindro se ha pesado mojado: las gotas también pesan y esa masa no vale. Hay que empezar de nuevo (↺).')); return hecho(); }

    if (!e) { revisa(T('En la primera casilla escribe solo el número, por ejemplo {ej}. La unidad va en la casilla de al lado.', { ej: n1(21.5) })); return hecho(); }
    if (!uTal) { revisa(T('Falta la unidad: un número sin unidad no dice qué has medido. Escríbela en la casilla de al lado.')); return hecho(); }
    const x = e.x;

    if (id === 'mm' || id === 'ma') {
        if (u === 'kg') { revisa(T('La balanza marca gramos: apunta lo que lees, en g. A kilogramos pasarás al calcular.')); return hecho(); }
        if (uTal === 'G') { revisa(T('El símbolo del gramo se escribe con minúscula: g.')); return hecho(); }
        if (u === 'gr' || u === 'grs' || u === 'gs' || uTal === 'g.') { revisa(T('El símbolo del gramo es una g sola, sin más letras ni punto.')); return hecho(); }
        if (u !== 'g') { revisa(T('Revisa la unidad: la balanza mide la masa en gramos (g).')); return hecho(); }
        if (uTal !== 'g') { revisa(T('Escribe la unidad con su símbolo, no con la palabra: g.')); return hecho(); }
        if (!B.on) { revisa(T('La balanza está apagada: enciéndela con ON.')); return hecho(); }
    }
    if (id === 't1' || id === 't2' || id === 'te') {
        if (u === 'k') { revisa(T('Los dos termómetros marcan grados Celsius: apunta lo que lees, en °C.')); return hecho(); }
        if (u === '' || u === 'grados') { revisa(T('Grados, ¿de qué escala? Los termómetros miden en grados Celsius: escribe °C.')); return hecho(); }
        if (u !== 'c') { revisa(T('Revisa la unidad: los termómetros miden en grados Celsius (°C).')); return hecho(); }
        if (/^c$/i.test(uTal)) { revisa(T('Falta el circulito del grado: el símbolo es °C. La C sola es otra unidad, el culombio.')); return hecho(); }
        if (/^[°º] ?c$/.test(uTal)) { revisa(T('La C de Celsius se escribe con mayúscula: °C.')); return hecho(); }
        if (!/^[°º] ?C$/.test(uTal)) { revisa(T('Escribe la unidad con su símbolo, no con palabras: °C.')); return hecho(); }
    }

    if (id === 'mm') {
        if (c.est !== 'balanza') revisa(T('Pon el cilindro en el plato de la balanza: llévalo colgado de su hilo y suéltalo encima.'));
        else if (!B.estable) revisa(T('Espera a que la lectura de la balanza se pare.'));
        else if (B.pantalla - C.masa < -0.06) revisa(T('Has pulsado TARA con el cilindro encima y la balanza lo descuenta: por eso no marca su masa. Quita el cilindro, pulsa TARA con el plato vacío y vuelve a pesarlo.'));
        else if (B.pantalla - C.masa > 0.06) revisa(T('La balanza no marcaba cero antes de poner el cilindro, así que marca de más. Quita el cilindro, pulsa TARA y vuelve a pesarlo.'));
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
        else bien(T('Bien. Es la temperatura del agua y del vaso antes de meter el metal. El agua del frasco estaba a la temperatura de la sala, así que no cambia mientras esperas.'));
    } else if (id === 't2') {
        const real = E.tVidrio, ap = lecturaAparente();
        if (c.est !== 'bano') revisa(T('El cilindro no está en el baño: cuélgalo dentro del agua hirviendo.'));
        else if (!hierve()) revisa(T(E.pot ? 'El agua aún no hierve: espera.' : 'La placa está apagada: gira el mando del calor y espera a que el agua hierva.'));
        else if (c.segBano < MIN_BANO) revisa(T('El cilindro lleva solo {t} en agua hirviendo: por dentro aún no está a la temperatura del agua. Espera a los 5 minutos.', { t: minSeg(c.segBano) }));
        else if (!banoQuieto()) revisa(T('Espera a que la columna del termómetro se pare.'));
        else if (e.dec > 1 || Math.abs(x * 2 - Math.round(x * 2)) > 1e-6) revisa(T('Sobran cifras: con rayas de 1 °C se aprecia, como mucho, medio grado.'));
        else if (Math.abs(x - real) <= 0.52) bien(T('Bien: {v} °C. Aquí el agua hierve antes de 100 °C porque la presión de la sala es de {p} kPa. El cilindro lleva más de 5 minutos dentro: está a esa misma temperatura.', { v: n1(x), p: n1(SALA.patm) }));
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
    CU.intComp++;
    if (!igual) CU.tec = { tipo: 'revisa', msg: T('Revisa: marca todos los metales de la tabla cuyo valor cae entre {lo} y {hi} J/(kg·K), y solo esos. Si no cae ninguno, no marques ninguno.', { lo, hi }) };
    else {
        CU.compOk = true;
        if (!esp.length) CU.tec = { tipo: 'revisa', msg: T('Así es: tu valor no encaja con ningún metal de la tabla. Algo ha fallado en la medida.') + ' ' + (causas()[0] ? causas()[0].txt : '') + ' ' + T('Compara el cilindro con el muestrario y di cuál puede ser.') };
        else if (esp.length === 1) CU.tec = { tipo: 'bien', msg: T('Solo un metal cae dentro de tu intervalo. Comprueba en el muestrario que su aspecto coincide con el del cilindro.') };
        else CU.tec = { tipo: 'bien', msg: T('Con esta medida no se pueden distinguir: sus calores específicos se parecen más que tu duda. Hace falta otra propiedad: compara el color del cilindro con el muestrario.') };
    }
    anunciar(CU.tec.msg); renderCuaderno(true);
}
function elegirAspecto(mat) {
    const T = (s, v) => i18n.t(s, v), real = E.cilindro.mat, m = metalReal(), c = CU.val.cSI;
    CU.aspecto = mat;
    if (!mat) return;
    CU.intAsp++;
    if (mat !== real) CU.tec = { tipo: 'revisa', msg: compatibles().includes(mat) ? T('Su valor encaja con el tuyo, pero compara los dos cilindros: el {m} es {a}.', { m: T(METALES[mat].nombre).toLowerCase(), a: T(METALES[mat].aspecto) }) : T('Compara despacio: ese metal no encaja ni con tu valor ni con el aspecto del cilindro.') };
    else {
        CU.aspOk = true;
        const dif = (c - m.c) / m.c * 100;
        CU.tec = { tipo: 'bien', msg: T('{m}: {a}. En la tabla, {t} J/(kg·K); tu valor queda a un {p} % ({s}).', { m: T(m.nombre), a: T(m.aspecto), t: m.c, p: i18n.num(Math.abs(dif), 1), s: T(dif >= 0 ? 'por encima' : 'por debajo') }) };
    }
    anunciar(CU.tec.msg); renderGuion(); renderCuaderno(true);
}
function elegirRespuesta(k) {
    if (pasoActual() !== 9 || !CU.aspOk) return;
    CU.resp = k; CU.intResp++; if (CU.resp1 == null) CU.resp1 = k;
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
    if (id === 't1') return paso === 4;
    if (id === 't2') return paso === 5;
    if (id === 'te') return paso === 7;
    if (id === 'q') return paso === 8;
    if (id === 'c') return paso === 8 && !!CU.ok.q;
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
            `<input id="uni-${id}" class="caja uni${ok ? ' hecha' : ''}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(T(rot))}: ${T('unidad')}" placeholder="${act ? esc(ej) : ''}" value="${esc(CU.uni[id] || '')}" ${at}>` +
            (act && id[0] === 't' ? `<button type="button" class="tecla-grado" data-grado="${id}" title="${T('Escribir el símbolo del grado')}" aria-label="${T('Escribir el símbolo del grado')}">°</button>` : '');
    };
    let html = `<table class="t3 cal"><thead><tr><th scope="col">${T('Medida')}</th><th scope="col">${T('Valor y unidad')}</th></tr></thead><tbody>` +
        MEDIDAS.map(m => `<tr${abierto(m.id, paso) ? ' class="act"' : ''}><th scope="row">${T(m.html)}</th><td>${cajas(m.id, m.rot, T('unidad'))}</td></tr>`).join('') + '</tbody></table>';
    if (bach && paso <= 7) html += `<p class="nota-tabla">${T('Balanza: ± 0,1 g. Termómetro digital: ± 0,1 °C. Termómetro de vidrio: ± 0,5 °C (media división).')}</p>`;
    if (paso >= 8) {
        const fila = (id, rot) => {
            const ab = abierto(id, paso);
            const celda = CU.ok[id] ? `<input class="caja hecha" type="text" readonly aria-label="${esc(T(rot))}: ${T('valor')}" value="${esc(CU.txt[id])}"><input class="caja uni hecha" type="text" readonly aria-label="${esc(T(rot))}: ${T('unidad')}" value="${esc(CU.uni[id])}">`
                : `<button type="button" class="bot${ab ? ' bot-lleno' : ''}" data-calc="${id}" ${ab ? '' : 'disabled'}>${T('Ver el cálculo')}</button>`;
            return `<tr${ab ? ' class="act"' : ''}><th scope="row">${T(rot)}, <i>${id === 'q' ? 'Q' : 'c'}</i></th><td>${celda}</td></tr>`;
        };
        html += `<table class="t3 cal calc"><tbody>${fila('q', 'Calor ganado')}${fila('c', 'Calor específico')}</tbody></table>`;
    }
    const tecHtml = () => CU.tec ? `<p class="tecnico${CU.tec.tipo === 'revisa' ? ' revisa' : ''}" id="tecnico">${CU.tec.tipo === 'revisa' ? '<span class="sr-only">' + T('Revisa:') + ' </span>' : ''}${esc(CU.tec.msg)}</p>`
        : paso === 1 ? `<p class="tecnico pista" id="tecnico">${T('Escribe el número en la primera casilla y la unidad en la segunda, y pulsa Intro. El técnico te dice si vale.')}</p>` : '';
    if (paso < 9) html += tecHtml();
    if (paso >= 9) {
        const c = CU.val.cSI, d = dudaRelativa(), lo = i18n.num(c * (1 - d), 0), hi = i18n.num(c * (1 + d), 0);
        html += `<div class="bloque"><h3>${T('¿Con qué metales es compatible tu valor?')}</h3><p class="expl">${T('Tu subida de {d} °C tiene una duda de ± 0,2 °C: fíate hasta un ± {p} %, entre <b>{lo}</b> y <b>{hi}</b> J/(kg·K).', { d: n1(CU.val.te - CU.val.t1), p: i18n.num(d * 100, 0), lo, hi })}</p>` +
            `<div class="fichas" role="group" aria-label="${T('Metales compatibles con tu valor')}">` + ORDEN_TABLA.map(k =>
                `<button type="button" class="ficha" data-comp="${k}" aria-pressed="${!!CU.comp[k]}" ${CU.compOk ? 'disabled' : ''}>${T(METALES[k].nombre)}</button>`).join('') +
            (CU.compOk ? '' : `<button type="button" class="bot bot-lleno" id="btn-comp">${T('Comprobar')}</button>`) + '</div>';
        if (CU.compOk) html += `<h3>${T('Compara tu cilindro con el muestrario: ¿cuál es?')}</h3><div class="muestrario elegir" id="muestrario" role="group" aria-label="${T('Muestrario de metales')}"></div>`;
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
    if (paso >= 6) html += `<div class="mini"><div class="mini-cab"><span>${T('<i>T</i> (°C) frente a <i>t</i> (s)')}</span><button type="button" class="bot" id="btn-grafica">⤢ ${T(bach && CU.ok.te && !CU.reglaOk ? 'Ampliar y extrapolar' : 'Ampliar')}</button></div><svg id="mini-svg" viewBox="0 0 360 100" role="img"></svg></div>`;
    cuerpo.innerHTML = html;
    pie.innerHTML = `<span class="nota">${T('c del agua')}: ${C_AGUA} J/(kg·K)</span><button type="button" class="bot" id="btn-csv">⤓ ${T('Exportar CSV')}</button>`;

    cuerpo.querySelectorAll('[data-grado]').forEach(b => {
        b.addEventListener('mousedown', ev => ev.preventDefault());   // que la casilla no pierda el foco (y no se compruebe a medias)
        b.addEventListener('click', () => { const u = document.getElementById('uni-' + b.dataset.grado); u.value = '°' + u.value.replace(/[°º]/g, ''); CU.uni[b.dataset.grado] = u.value; u.focus(); u.setSelectionRange(u.value.length, u.value.length); });
    });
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
    pintarMuestrario(document.getElementById('muestrario'), true);
    cuerpo.querySelectorAll('[data-calc]').forEach(b => b.addEventListener('click', () => abrirCalculo(b.dataset.calc)));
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

// ── Muestrario de metales ──────────────────────────────────
// Seis cilindros rotulados para comparar con el de la práctica: el aspecto distingue lo que el
// calor específico no puede (cobre, cinc y latón tienen casi el mismo).
function pintarMuestrario(cont, elegir) {
    if (!cont) return;
    cont.innerHTML = ORDEN_TABLA.map(k => {
        const m = METALES[k], nombre = i18n.t(m.nombre), dentro = `<svg viewBox="-28 -1 56 60" width="32" height="34" aria-hidden="true" data-mat="${k}"></svg><span><b>${nombre}</b>${elegir ? '' : `<small>${i18n.t(m.aspecto)}</small>`}</span>`;
        return elegir
            ? `<button type="button" class="muestra${CU.aspecto === k ? (CU.aspOk ? ' acierto' : ' fallo') : ''}" data-asp="${k}" ${CU.aspOk ? 'disabled' : ''} aria-label="${esc(nombre + ': ' + i18n.t(m.aspecto))}">${dentro}</button>`
            : `<div class="muestra">${dentro}</div>`;
    }).join('');
    cont.querySelectorAll('svg[data-mat]').forEach(sv => K.cilindro(sv, 0, 0, sv.dataset.mat, 46, null));
    if (elegir) cont.querySelectorAll('[data-asp]').forEach(b => b.addEventListener('click', () => elegirAspecto(b.dataset.asp)));
}

// ── Ventana de cálculo ─────────────────────────────────────
// Arriba, la fórmula con símbolos; debajo, la misma fórmula con huecos. El alumno lleva cada dato a
// su hueco (tocando el dato o arrastrándolo) y pulsa Calcular. Si está bien, ve el resultado, lo que
// dicen las cifras significativas y puede pasarlo al cuaderno.
const FORMULAS = {
    q: {
        titulo: 'Calor ganado por el agua y el calorímetro',
        idea: 'El agua y el vaso del calorímetro han subido de <i>T</i><sub>1</sub> a <i>T</i><sub>e</sub>. El calor que han ganado es su masa, por el calor específico del agua, por lo que ha subido la temperatura.',
        piezas: ['<i>Q</i> =', '(', ['<i>m</i><sub>agua</sub>'], '+', ['<i>m</i><sub>calorímetro</sub>'], ')', '·', ['<i>c</i><sub>agua</sub>'], '·', '(', ['<i>T</i><sub>e</sub>'], '−', ['<i>T</i><sub>1</sub>'], ')'],
        bien: [['ma', 'eq'], ['ma', 'eq'], ['cagua'], ['te'], ['t1']],
    },
    c: {
        titulo: 'Calor específico del metal',
        idea: 'Ese mismo calor es el que ha cedido el metal al enfriarse de <i>T</i><sub>2</sub> a <i>T</i><sub>e</sub>. Su calor específico es ese calor, entre la masa del metal y entre lo que ha bajado su temperatura.',
        piezas: ['<i>c</i> =', ['<i>Q</i>'], '/', '(', ['<i>m</i><sub>metal</sub>'], '·', '(', ['<i>T</i><sub>2</sub>'], '−', ['<i>T</i><sub>e</sub>'], ')', ')'],
        bien: [['q'], ['mm'], ['t2'], ['te']],
    },
};
function datosCalculo() {
    const n = (v, d) => i18n.num(v, d), T = s => i18n.t(s), V = CU.val;
    const d = [
        { k: 'mm', rot: T('Masa del metal'), v: V.mm / 1000, txt: n(V.mm / 1000, 4) + ' kg', nota: n(V.mm, 1) + ' g' },
        { k: 'ma', rot: T('Masa de agua'), v: V.ma / 1000, txt: n(V.ma / 1000, 4) + ' kg', nota: n(V.ma, 1) + ' g' },
        { k: 'eq', rot: T('Calorímetro: equivale a esta masa de agua'), v: EQUIVALENTE / 1000, txt: n(EQUIVALENTE / 1000, 3) + ' kg', nota: EQUIVALENTE + ' g' },
        { k: 'cagua', rot: T('Calor específico del agua'), v: C_AGUA, txt: C_AGUA + ' J/(kg·K)' },
        { k: 't1', rot: T('Agua fría') + ', <i>T</i><sub>1</sub>', v: V.t1, txt: n(V.t1, 1) + ' °C' },
        { k: 't2', rot: T('Metal caliente') + ', <i>T</i><sub>2</sub>', v: V.t2, txt: n(V.t2, 1) + ' °C' },
        { k: 'te', rot: T('Equilibrio') + ', <i>T</i><sub>e</sub>', v: V.te, txt: n(V.te, 1) + ' °C' },
    ];
    if (CU.ok.q) d.push({ k: 'q', rot: T('Calor ganado') + ', <i>Q</i>', v: V.qSI, txt: n(V.qSI, 0) + ' J' });
    return d;
}
function cifras(dT) { return Math.min(3, String(Math.round(Math.abs(dT) * 10)).length); }
function abrirCalculo(cual) {
    if (CU.ok[cual] || (cual === 'c' && !CU.ok.q)) return;
    const n = FORMULAS[cual].bien.length;
    if (!CU.calc || CU.calc.cual !== cual) CU.calc = { cual, huecos: Array(n).fill(null), activo: 0, mal: [], msg: null, res: null };
    document.getElementById('velo').hidden = false;
    document.getElementById('calc').hidden = false;
    pintarCalculo();
    const foco = document.querySelector('#calc .dato:not(:disabled)');
    if (foco) foco.focus({ preventScroll: true });
}
function cerrarCalculo() {
    const s = document.getElementById('calc');
    if (!s || s.hidden) return;
    s.hidden = true; document.getElementById('velo').hidden = true;
    const b = document.querySelector('[data-calc]:not(:disabled)'); if (b) b.focus({ preventScroll: true });
}
function ponerDato(k, hueco) {
    const X = CU.calc;
    if (!X || X.res) return;
    const ya = X.huecos.indexOf(k);
    if (ya >= 0) X.huecos[ya] = null;
    if (hueco == null) hueco = X.huecos[X.activo] == null || X.mal.includes(X.activo) ? X.activo : X.huecos.indexOf(null);
    if (hueco < 0) return;
    X.huecos[hueco] = k; X.mal = X.mal.filter(i => i !== hueco && i !== ya); X.msg = null;
    const libre = X.huecos.indexOf(null);
    X.activo = libre >= 0 ? libre : X.mal.length ? X.mal[0] : hueco;
    pintarCalculo();
}
function quitarDato(hueco) {
    const X = CU.calc;
    if (!X || X.res) return;
    X.huecos[hueco] = null; X.activo = X.huecos.indexOf(null); X.mal = X.mal.filter(i => i !== hueco); X.msg = null;
    pintarCalculo();
}
function calcular() {
    const X = CU.calc, F = FORMULAS[X.cual], h = X.huecos, T = (s, v) => i18n.t(s, v), V = CU.val, n = (v, d) => i18n.num(v, d);
    if (h.includes(null)) return;
    const usados = new Set();
    X.mal = h.map((k, i) => { const ok = F.bien[i].includes(k) && !usados.has(k); usados.add(k); return ok ? -1 : i; }).filter(i => i >= 0);
    if (X.mal.length) {
        const hay = k => h.includes(k);
        if (X.cual === 'q') {
            if (hay('mm')) X.msg = T('La masa del metal no entra en este cálculo: lo que aquí se calienta es el agua, y el vaso del calorímetro con ella.');
            else if (hay('t2')) X.msg = T('T2 es la temperatura del metal caliente. El agua empezó en T1 y acabó en Te.');
            else if (h[3] === 't1' && h[4] === 'te') X.msg = T('La resta está al revés: el agua ha subido desde T1 hasta Te, así que es Te − T1.');
            else X.msg = T('Revisa los huecos marcados: cada dato va debajo de su símbolo.');
        } else {
            if (hay('ma') || hay('eq') || hay('cagua') || hay('t1')) X.msg = T('Ahora se trata del metal: su masa y lo que se ha enfriado, de T2 a Te. Los datos del agua ya están dentro de Q.');
            else if (h[2] === 'te' && h[3] === 't2') X.msg = T('La resta está al revés: el metal se ha enfriado desde T2 hasta Te, así que es T2 − Te.');
            else X.msg = T('Revisa los huecos marcados: cada dato va debajo de su símbolo.');
        }
        X.activo = X.mal[0];
        anunciar(X.msg);
    } else {
        const dTa = V.te - V.t1, ns = cifras(dTa), red = (v, c) => Number(v.toPrecision(c));
        if (X.cual === 'q') {
            const bruto = (V.ma + EQUIVALENTE) / 1000 * C_AGUA * dTa;
            X.res = { bruto, valor: red(bruto, ns + 1), uni: 'J',
                cuenta: `<i>Q</i> = ${n((V.ma + EQUIVALENTE) / 1000, 4)} kg · ${C_AGUA} J/(kg·K) · ${n(dTa, 1)} K = <b>${n(bruto, 2)} J</b>`,
                msg: T('La calculadora da muchas cifras, pero no todas valen. La subida de temperatura, {d} °C, solo tiene {n} cifras significativas, así que el resultado no puede tener más: Q ≈ {a} J. Como vas a seguir calculando con él, se guarda una cifra más para no arrastrar el redondeo: <b>Q = {b} J</b>.', { d: n(dTa, 1), n: ns, a: n(red(bruto, ns), 0), b: n(red(bruto, ns + 1), 0) }) };
        } else {
            const dTm = V.t2 - V.te, bruto = V.qSI / (V.mm / 1000 * dTm);
            X.res = { bruto, valor: red(bruto, ns), uni: 'J/(kg·K)',
                cuenta: `<i>c</i> = ${n(V.qSI, 0)} J / (${n(V.mm / 1000, 4)} kg · ${n(dTm, 1)} K) = <b>${n(bruto, 2)} J/(kg·K)</b>`,
                msg: T('El dato con menos cifras significativas sigue siendo la subida de temperatura del agua ({d} °C, {n} cifras). El resultado final se da con esas mismas cifras: <b>c = {b} J/(kg·K)</b>. Una diferencia de temperatura vale lo mismo en °C que en K.', { d: n(dTa, 1), n: ns, b: n(red(bruto, ns), 0) }) };
        }
        X.msg = null;
        anunciar(i18n.t('Cálculo correcto.') + ' ' + X.res.msg.replace(/<[^>]+>/g, ''));
    }
    pintarCalculo();
    const foco = document.getElementById(X.res ? 'calc-pasar' : 'calc-calcular'); if (foco) foco.focus({ preventScroll: true });
}
function transferir() {
    const X = CU.calc;
    if (!X || !X.res) return;
    const id = X.cual;
    CU.val[id] = X.res.valor; CU.val[id + 'SI'] = X.res.valor;
    CU.txt[id] = i18n.num(X.res.valor, 0); CU.uni[id] = X.res.uni; CU.ok[id] = true;
    CU.tec = { tipo: 'bien', msg: id === 'q' ? i18n.t('Calor ganado por el agua y el calorímetro: {q} J. Es el mismo calor que ha cedido el metal. Ahora, su calor específico.', { q: CU.txt.q }) : valoracion() };
    CU.calc = null;
    cerrarCalculo();
    anunciar(CU.tec.msg);
    renderGuion(); renderCuaderno();
    const b = document.querySelector('[data-calc]:not(:disabled)'); if (b) b.focus({ preventScroll: true });
}
function pintarCalculo() {
    const X = CU.calc, F = FORMULAS[X.cual], T = s => i18n.t(s), datos = datosCalculo(), porK = {};
    datos.forEach(d => { porK[d.k] = d; });
    document.getElementById('calc-titulo').textContent = T(F.titulo);
    let ih = -1;
    const formula = F.piezas.map(p => {
        if (typeof p === 'string') return `<span class="pz op"><span>${p}</span><span>${p.replace(/<i>[Qc]<\/i> =/, '=')}</span></span>`;
        ih++;
        const k = X.huecos[ih], cls = 'hueco' + (k ? ' lleno' : '') + (X.mal.includes(ih) ? ' mal' : '') + (!X.res && X.activo === ih ? ' activo' : '');
        return `<span class="pz"><span class="simb">${p[0]}</span><button type="button" class="${cls}" data-hueco="${ih}" ${X.res ? 'disabled' : ''} aria-label="${esc(T('Hueco') + ' ' + (ih + 1) + (k ? ': ' + porK[k].txt : ''))}">${k ? esc(porK[k].txt) : '&nbsp;'}</button></span>`;
    }).join('');
    const fichas = datos.map(d => `<button type="button" class="dato${X.huecos.includes(d.k) ? ' usado' : ''}" data-dato="${d.k}" draggable="true" ${X.res ? 'disabled' : ''}><small>${d.rot}</small><b>${esc(d.txt)}</b>${d.nota ? `<em>${esc(d.nota)}</em>` : ''}</button>`).join('');
    let pie;
    if (X.res) pie = `<p class="cuenta">${X.res.cuenta}</p><p class="cifras">${X.res.msg}</p><div class="botones"><button type="button" class="bot bot-lleno" id="calc-pasar">${T('Transferir resultado')}</button></div>`;
    else pie = (X.msg ? `<p class="pega">${esc(X.msg)}</p>` : `<p class="ayuda">${T('Toca un dato para llevarlo al hueco resaltado, o arrástralo hasta su sitio. Toca un hueco para vaciarlo. Sobran datos: no todos entran en este cálculo.')}</p>`) +
        `<div class="botones"><button type="button" class="bot bot-lleno" id="calc-calcular" ${X.huecos.includes(null) ? 'disabled' : ''}>${T('Calcular')}</button></div>`;
    const cuerpo = document.getElementById('calc-cuerpo');
    cuerpo.innerHTML = `<p class="idea">${T(F.idea)}</p><div class="formula" role="group" aria-label="${esc(T('Fórmula'))}">${formula}</div><h4>${T('Tus datos')}</h4><div class="datos">${fichas}</div><div class="calc-pie" aria-live="polite">${pie}</div>`;
    cuerpo.querySelectorAll('[data-dato]').forEach(b => {
        b.addEventListener('click', () => ponerDato(b.dataset.dato));
        b.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', b.dataset.dato); e.dataTransfer.effectAllowed = 'move'; });
    });
    cuerpo.querySelectorAll('[data-hueco]').forEach(b => {
        const i = +b.dataset.hueco;
        b.addEventListener('click', () => { if (X.huecos[i]) quitarDato(i); else { X.activo = i; pintarCalculo(); } });
        b.addEventListener('dragover', e => { e.preventDefault(); b.classList.add('sobre-el'); });
        b.addEventListener('dragleave', () => b.classList.remove('sobre-el'));
        b.addEventListener('drop', e => { e.preventDefault(); const k = e.dataTransfer.getData('text/plain'); if (porK[k]) ponerDato(k, i); });
    });
    const bc = document.getElementById('calc-calcular'); if (bc) bc.addEventListener('click', calcular);
    const bp = document.getElementById('calc-pasar'); if (bp) bp.addEventListener('click', transferir);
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
    const nRev = Object.keys(CU.rev).reduce((s, k) => s + CU.rev[k], 0);
    filas.push(cab.concat([T('Correcciones del técnico'), nRev, '']));
    filas.push(cab.concat([T('Metales compatibles: intentos'), CU.intComp, '']));
    filas.push(cab.concat([T('Muestrario: intentos'), CU.intAsp, '']));
    filas.push(cab.concat([T('Pregunta final: primera respuesta'), CU.resp1 == null ? '' : T(PREGUNTA[CU.resp1].txt || PREGUNTA[CU.resp1].t || ''), '']));
    filas.push(cab.concat([T('Pregunta final: intentos'), CU.intResp, '']));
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
    document.getElementById('calc-cerrar').addEventListener('click', cerrarCalculo);
    document.getElementById('velo').addEventListener('click', cerrarCalculo);
}
