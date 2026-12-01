# Cómo agregar un reto

1. Crea `data/retos/<edificio>/<ID>.json` con el ID de la matriz de retos (Tabla 12), por ejemplo `data/retos/css/C3.json`.
2. Sigue la estructura de `data/esquema-reto.json`. Los campos clave son:
   - `base`: la estructura que entrega el juego en `html`, `css` y `js` (RP-08).
   - `editable`: la capa que modifica el estudiante.
   - `partes`: los pasos del reto, en orden. Cada parte tiene su `teoria` (explicación previa del robot, RP-07), su `consigna` (lo que debe hacer el estudiante, en cinco oraciones o menos, RF-05 y RNF-06), sus `criterios` y un mensaje de `exito` opcional. Al superar una parte se muestra la siguiente, y se siguen revisando los criterios de las anteriores.
   - `criterios`: lo que debe cumplirse, cada uno con su `mensaje` de retroalimentación.
   - `ejemplo` (opcional): código `antes` y `despues` que el robot anima al final de la teoría (RP-07). Conviene que no sea la respuesta del reto.
   - `pistas` (opcional): pistas de la parte, de la más general a la respuesta exacta. Se desbloquea una por intento.
   - `solucion`: la solución esperada. La prueba del banco comprueba que la base no supera la primera parte y que la solución supera todas.
3. Tipos de criterio disponibles:

| Tipo          | Comprueba                                                                                                                                                                | Campos                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `existe`      | Que haya un elemento con ese selector                                                                                                                                    | `selector`                                                                                                                          |
| `no-existe`   | Que no haya un elemento con ese selector                                                                                                                                 | `selector`                                                                                                                          |
| `cantidad`    | Cuántos elementos coinciden: exactamente `valor`, al menos `minimo` o como máximo `maximo`                                                                               | `selector` y al menos uno de `valor`, `minimo`, `maximo`                                                                            |
| `texto`       | Que el texto de alguno de los elementos del selector contenga algo                                                                                                       | `selector`, `contiene`                                                                                                              |
| `orden`       | Que los elementos del selector contengan esos textos en ese orden (puede haber otros en medio)                                                                           | `selector`, `textos`                                                                                                                |
| `estilo`      | El valor calculado de una propiedad CSS                                                                                                                                  | `selector`, `propiedad`, `valor`                                                                                                    |
| `contenedor`  | El contenedor más cercano (article, section o div) del elemento con ese texto                                                                                            | `selector`, `contiene`, `etiqueta`                                                                                                  |
| `atributo`    | Todos los elementos del selector tienen ese atributo con un valor no vacío                                                                                               | `selector`, `atributo`                                                                                                              |
| `ancla`       | Cada enlace del selector tiene `href` y, si empieza por `#`, existe un elemento con ese id. Con `internos` o `contiene`, los enlaces deben ser anclas de la misma página | `selector`; opcionales `rotulo`, `internos`, `contiene`, `mensajeSinHref`, `mensajeRuta`, `mensajeSinDestino`, `mensajeOtroDestino` |
| `alternativo` | El `alt` de las imágenes del selector no está vacío, no parece un nombre de archivo, no empieza por «imagen de» o «foto de» y tiene al menos `minimo` caracteres (10)    | `selector`; opcionales `minimo`, `mensajeVacio`, `mensajeArchivo`, `mensajePrefijo`, `mensajeCorto`                                 |
| `clic`        | Hace clic en el selector y revisa el texto del objetivo                                                                                                                  | `selector`, `objetivo`, `contiene`, `exacto` (opcional)                                                                             |

Las imágenes que use un reto o un ejercicio van en `public/retos/` y se escriben con ruta relativa (`<img src="afiche-feria.svg">`): la vista previa las resuelve contra esa carpeta.

`texto` y `clic` aceptan `exacto: true` para comparar el texto completo recortado en vez de buscar un fragmento. Los ejercicios de la zona de estudio (`data/ejercicios/`, esquema `data/esquema-ejercicio.json`) usan los mismos criterios.

`ancla` y `alternativo` explican la causa concreta con un mensaje por cada falla; si falta alguno, usan `mensaje`. En `ancla`, `rotulo` limita la revisión al enlace con ese texto exacto y `contiene` exige que el destino del ancla tenga ese texto; sus mensajes admiten `{texto}` (texto del enlace) y `{href}`. Los de `alternativo` admiten `{alt}` y `{archivo}` (nombre del archivo del `src`).

El campo opcional `lector: true` muestra, durante el reto, el panel «Lo que reconoce el lector de pantalla», que marca las regiones (banner, navegación, contenido principal, complementario e información de contacto) y los artículos y secciones dentro de main que ya tiene el código del estudiante (lo usa H1).

Un reto final puede traer `variantes` (al menos tres, RF-08): cada una con `nombre`, `base` (la cartelera con las etiquetas que se perdieron), `caidas` (las etiquetas perdidas tal como se muestran en la tarjeta «Etiquetas que cayeron al piso», sin decir dónde iban), `pistas` (tres, de la zona a la etiqueta exacta) y `solucion`. La `base` del reto es la cartelera completa que se ve antes del cortocircuito y `repaso` son las frases cortas que dice el robot antes de hacerlo. El reto elige una variante al azar al abrirse y otra distinta al reiniciar; los criterios de `partes` son comunes a todas.

El campo opcional `lectura: true` del reto muestra, junto a Ejecutar, el botón «Escuchar como lector de pantalla»: transcribe la cartelera (regiones, títulos, listas, enlaces e imágenes, que dicen «Imagen» sin alt e «Imagen: …» con alt) y la lee con la voz del navegador, con ondas de sonido alrededor del tablero mientras suena.

4. Para no repetir mensajes, varios criterios pueden compartir un `grupo`: se revisan en orden y solo se muestra el mensaje del primero que falla. Así cada región o bloque recibe un solo mensaje.
5. Ejecuta `npm test`: la prueba del banco verifica que el reto esté completo.
6. Si un reto necesita un tipo de criterio nuevo, agrégalo en `src/evaluador/plantillas.js` con sus campos obligatorios y su prueba en `tests/evaluador.test.js`. Su comprobación devuelve `true` si se cumple y, si no, `false` o el texto del mensaje que explica la causa.
7. Para que el reto aparezca en el campus, agrégalo a la lista de su aula en `RETOS` (`src/escena/interacciones.js`). Un aula puede tener varios retos: ofrece el primero que no esté superado y, cuando todos lo están, el último, para repetirlo.
