'use strict';
// ============================================================
//  Cilindros de la práctica
//  Todos tienen Ø 25,2 mm; la altura sale de la masa y de la
//  densidad del metal. El nivel guiado usa tres cilindros con
//  letra (A, B, C) y el libre, 30 numerados: 6 metales con 5
//  masas cada uno. La clave de la guía docente sale de aquí.
// ============================================================

const METALES = {
    al:     { nombre: 'Aluminio', c: 897, rho: 2.70, aspecto: 'gris claro, muy ligero' },
    acero:  { nombre: 'Acero',    c: 470, rho: 7.85, aspecto: 'gris brillante' },
    cinc:   { nombre: 'Cinc',     c: 388, rho: 7.14, aspecto: 'gris azulado, mate' },
    cobre:  { nombre: 'Cobre',    c: 385, rho: 8.96, aspecto: 'rojizo' },
    laton:  { nombre: 'Latón',    c: 380, rho: 8.50, aspecto: 'amarillo dorado' },
    estano: { nombre: 'Estaño',   c: 228, rho: 7.31, aspecto: 'blanco plateado' },
};
const ORDEN_TABLA = ['al', 'acero', 'cinc', 'cobre', 'laton', 'estano'];
const C_AGUA = 4180;              // J/(kg·K)
const EQUIVALENTE = 12;           // g de agua: lo que cuesta calentar el vaso interior, el agitador y la sonda
const AREA_CIL = Math.PI * 1.26 * 1.26;      // cm²
const AREA_VASO = Math.PI * 3 * 3;           // cm²: vaso interior del calorímetro (Ø 60 mm)
const AREA_BANO = Math.PI * 4.5 * 4.5;       // cm²: vaso de 600 mL (Ø 90 mm)

// El laboratorio está a 94,2 kPa (como en Boyle y Gay-Lussac): el agua hierve a 97,9 °C
const SALA = { patm: 94.2, tEb: 97.9 };

// El agua destilada del frasco lleva horas en el laboratorio: está a la temperatura de la sala
function cilindro(id, mat, masa, tSala) {
    const m = METALES[mat], alto = masa / (m.rho * AREA_CIL);            // cm
    return { id, mat, masa, alto, h: alto * 20, tSala, tAgua: tSala, guiada: typeof id === 'string' };
}

// Nivel guiado: para aprender la técnica
const CILINDROS_GUIADA = [
    cilindro('A', 'al', 71.3, 21.3),
    cilindro('B', 'acero', 156.6, 21.3),
    cilindro('C', 'laton', 169.6, 21.3),
];

// Nivel libre: el número no dice el metal (el orden está barajado y es siempre el mismo)
const CILINDROS_LIBRE = (() => {
    const alturas = { al: [4.2, 4.5, 4.8, 5.1, 5.4], acero: [3.0, 3.5, 4.0, 4.5, 5.0], cinc: [3.0, 3.5, 4.0, 4.5, 5.0], cobre: [3.0, 3.5, 4.0, 4.5, 5.0], laton: [3.0, 3.5, 4.0, 4.5, 5.0], estano: [3.5, 4.0, 4.5, 5.0, 5.5] };
    const todos = [];
    ORDEN_TABLA.forEach(mat => alturas[mat].forEach(a => todos.push([mat, Math.round(a * AREA_CIL * METALES[mat].rho * 10) / 10])));
    let s = 20261212;
    const az = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    for (let i = todos.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [todos[i], todos[j]] = [todos[j], todos[i]]; }
    return todos.map((q, i) => cilindro(i + 1, q[0], q[1], 20.5 + (i % 5) * 0.4));
})();
