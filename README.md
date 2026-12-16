# Calor específico de un metal — Simulación Interactiva

Práctica de laboratorio simulada para **Física y Química de 4.º de ESO y 1.º de Bachillerato**: el alumno calienta un
**cilindro de metal desconocido** en agua hirviendo, lo pasa a un **calorímetro** con agua fría, mide la temperatura
de equilibrio y calcula el **calor específico** del metal (método de las mezclas) para averiguar cuál es con la tabla
de la pared.

Forma parte de la gama **Prácticas de laboratorio** de [simulaciencia.es](https://simulaciencia.es). De momento solo
está en español.

## Niveles

- **Guiada (paso a paso):** nueve pasos, con instrucciones que cambian según lo que toca hacer, y un cuaderno en
  pantalla. La balanza, el termómetro digital y la placa empiezan apagados, y la balanza no marca cero hasta que se
  tara. El alumno escribe cada medida **con su unidad** y un técnico de laboratorio la revisa. Los cálculos se hacen
  en una ventana: se ve la fórmula y hay que llevar cada dato a su hueco; al acertar se explican las cifras
  significativas y el resultado pasa al cuaderno. Cilindros A (aluminio), B (acero) y C (latón). Al final marca con
  qué metales de la tabla es compatible su resultado y responde a una pregunta de cierre.
- **Libre (con guion en papel):** 30 cilindros numerados (6 metales con 5 masas cada uno). La práctica no comprueba
  nada y los cilindros se ven todos iguales (niquelados), para que el color no delate el metal; la clave se puede
  sacar de `js/cilindros.js`.
- **ESO / Bachillerato:** en la ESO la sonda dibuja sola la curva de temperatura; en Bachillerato los puntos se
  apuntan con HOLD y, al ampliar la gráfica, se extrapola con una regla hasta el instante de la mezcla.

## Cómo se maneja

Todo se hace con gestos sobre el material (o con el teclado, con el foco en cada objeto):

- Las **gafas** cuelgan de la pared: se tocan para ponérselas. Sin ellas no se puede coger nada.
- El **cilindro** se lleva colgado de su hilo. Hay que levantarlo para pasar por encima del vaso; oscila como un
  péndulo y, con un vaivén rápido (o la tecla S), se sacuden las gotas.
- El **frasco lavador** se lleva al plato de la balanza y detrás del calorímetro; allí se aprieta manteniéndolo
  pulsado. El agua se pesa por diferencia: frasco al plato, TARA, echar el agua y volver a pesar.
- El **tapón de corcho** se toca para quitarlo y ponerlo. El **pomo del agitador** sube y baja (o se toca).
- El **ojo** se arrastra hasta el final de la columna del termómetro del baño (paralaje).
- El tiempo corre **diez veces más deprisa**, salvo mientras el cilindro caliente va por el aire.

## Física

- Baño: el agua hierve a **97,9 °C** porque la sala está a 94,2 kPa.
- Calorímetro: equivalente en agua de **12 g**; el agua templada queda arriba hasta que se agita; por la boca
  abierta se escapa calor.
- Cada error tiene una causa que se ve: gotas de agua hirviendo pegadas al cilindro, segundos en el aire, poco
  tiempo en el baño, suponer 100 °C, no agitar, dejar la boca abierta, salpicar al soltar el cilindro y paralaje.
  Al terminar, el técnico dice qué ha visto y cuánto pesa en el resultado.

## Parámetros de la dirección

`nivel` (`guiada`, `libre`), `curso` (`eso`, `bach`), `cilindro` (`A`, `B`, `C` o `1`–`30`), `fijo=1` (no deja
cambiarlos) y `tema` (`claro`, `oscuro`, `contraste`).

## Código

Sin bibliotecas externas: el banco es SVG.

- `js/kit.js`, `js/kit-calor.js` y `js/lab/`: material de laboratorio.
- `js/cilindros.js`: metales y cilindros.
- `js/banco.js`: dibujo del banco.
- `js/practica.js`: estado, física y gestos.
- `js/cuaderno.js`: guion, cuaderno, técnico, curva de temperatura y CSV.

## Licencia

Código bajo licencia MIT (`LICENSE`); contenidos didácticos según `LICENSE-CONTENT.md`.
