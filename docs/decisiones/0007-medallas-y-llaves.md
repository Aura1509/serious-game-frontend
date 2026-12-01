# 0007. Medallas por reto y llaves por edificio

- **Estado:** aceptada
- **Fecha:** 2026-11-16

## Contexto

El documento de grado define el avance con llaves: superar el reto final de cada edificio entrega una llave que abre el siguiente, y la cúpula se abre con las cuatro llaves (apartados 3.7, 4.1 y B.6; RL-05 y RL-07). También dice que ningún elemento del juego es un premio coleccionable (B.7 y Tabla B4) y que el trabajo no propone solo agregar puntos o insignias (capítulo 2).

La autora pidió que cada reto entregue una medalla con una animación de premio, que las medallas se coloquen en la pantalla de la cúpula y que la llave llegue al completar las medallas de un edificio.

## Decisión

- **Medallas:** cada uno de los 20 retos de la Tabla 12 tiene una medalla dibujada por código (`src/logros/dibujos.js`). Cada edificio tiene su forma y su color, cada reto su emblema, y las de los retos finales llevan borde dorado.
- **Llaves:** con todas las medallas de un edificio se gana su llave, con los nombres de la Tabla 14: de estructura, de presentación, de comportamiento y del laboratorio. Coincide con el documento porque el reto final es el último de cada edificio.
- **Orden:** los edificios se abren en el orden de RP-03. Un edificio cerrado no abre la puerta, no deja pasar y su entrada dice qué llave falta.
- **Celebración:** al superar un reto aparece su medalla con una animación sobre todo el juego. Si completa el edificio, después aparece la llave. Con movimiento reducido o con las animaciones en pausa, el aviso aparece quieto.
- **Dónde se ven:** en la cartelera de logros de la pantalla de la cúpula (`SCREEN_PracticaFinal`), en el icono de medalla del HUD y en el tablero de bienvenida de la entrada.
- **Guardado:** las medallas y las llaves salen de los retos superados, así que el guardado y el código de continuación no cambian (RF-09).

## Consecuencias

- Hay que actualizar B.7 y la Tabla B4 del documento de grado.
- Mientras el banco solo tenga H1, los edificios CSS, JavaScript y el laboratorio de IA siguen cerrados.
- Si se omiten los retos de complemento (H3 y C2), hay que quitarlos de `src/logros/logros.js` para que su llave se pueda ganar.
- Las medallas y las llaves son diseños propios: no copian las insignias de otros juegos.
