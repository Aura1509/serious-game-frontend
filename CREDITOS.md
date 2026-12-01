# Créditos de recursos

Los recursos de terceros del juego tienen licencias libres: CC0 (dominio público), CC-BY o MIT. Aquí se registran su origen, su autoría y su licencia.

## Texturas (`public/texturas/`)

Mapas en JPG de 1K. De Poly Haven: color (`diff`), normal en formato OpenGL (`nor_gl`) y ARM (oclusión, aspereza y metal).

| Carpeta              | Uso en el campus                     | Origen                                                   | Autoría                            | Tamaño real |
| -------------------- | ------------------------------------ | -------------------------------------------------------- | ---------------------------------- | ----------- |
| `red_brick`          | Fachadas de ladrillo                 | [Poly Haven](https://polyhaven.com/a/red_brick)          | Rob Tuytel                         | 1,4 m       |
| `beige_wall_001`     | Relieve de muros pintados y concreto | [Poly Haven](https://polyhaven.com/a/beige_wall_001)     | Dimitrios Savva y Rico Cilliers    | 3 m         |
| `concrete_tiles_02`  | Losas de la plaza y de los caminos   | [Poly Haven](https://polyhaven.com/a/concrete_tiles_02)  | Charlotte Baglioni                 | 1,8 m       |
| `short_bricks_floor` | Gradas y escalones de ladrillo       | [Poly Haven](https://polyhaven.com/a/short_bricks_floor) | Dimitrios Savva                    | 1,9 m       |
| `terrazzo_tiles`     | Pisos interiores                     | [Poly Haven](https://polyhaven.com/a/terrazzo_tiles)     | Amal Kumar                         | 2 m         |
| `laminate_floor_02`  | Madera de pupitres, puertas y bancas | [Poly Haven](https://polyhaven.com/a/laminate_floor_02)  | Dario Barresi y Charlotte Baglioni | 1,7 m       |
| `Grass004`           | Césped (solo color y aspereza)       | [ambientCG](https://ambientcg.com/view?id=Grass004)      | ambientCG                          | 1,6 m       |

Descargados el 2026-11-08 desde la API de Poly Haven y desde ambientCG.

## Personas (`public/models/personas/`)

- **Avatares (`avatares/`):** los diez avatares los generó la autora con un script de Blender (`generar_avatares.py`, fuera del repositorio). La cabeza, la cara con sus gestos, el pelo, la ropa y los zapatos se modelan por código. De dos modelos base hechos con [Meshy](https://www.meshy.ai), con licencia CC BY 4.0, se conservan el esqueleto (con la nomenclatura de Mixamo, sin archivos de Mixamo), los pesos de la piel y las animaciones de caminar y correr que trae cada archivo, que el juego no usa.
- **Animaciones (`rocketbox/`):** captura de movimiento de [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), con licencia MIT (`public/models/personas/rocketbox/LICENSE.md`). Se convirtieron a GLB sin desplazamiento, y el juego las adapta al esqueleto de los avatares (`src/escena/elenco.js`).
- **Decodificador Draco (`public/draco/`):** los avatares vienen comprimidos con Draco. El decodificador de Google (Apache 2.0) se copió del paquete `three` instalado con npm, para no depender de una CDN.

## Logosímbolo de la Universidad del Valle (`public/texturas/univalle/`)

`logosimbolo.png` (378 × 500 píxeles) es una copia del logosímbolo que la autora ya tenía. Es propiedad de la Universidad del Valle y se usa en el piso de la cúpula según su [Manual de Identidad Visual Corporativa](https://www.univalle.edu.co/la-universidad/nuestros-simbolos/manual-de-identidad-visual-corporativa): en sus colores originales, rojo y blanco, y sin transparencia. Al cargarlo, el juego solo lo amplía y afila sus bordes, sin cambiar su forma ni sus colores. Conviene reemplazarlo por la versión oficial que entrega la Dirección de Comunicaciones Universitarias.

## Generado por código

El cielo, las nubes, las montañas del fondo, los árboles (samán, guayacán rosado, gualanday y palmas), los arbustos, las bancas y las canecas se generan en el juego, sin archivos externos. También la silla de ruedas, el bastón blanco y las gafas (`src/escena/ayudas.js` y `src/escena/personajes.js`), las mesas, sillas, portátiles y cuadernos de la zona de estudio (`src/escena/paisaje.js`) las medallas y las llaves (`src/logros/dibujos.js`), y la cartelera de logros y el mapa del tablero de bienvenida (`src/escena/carteles.js`). Si los personajes no cargan, el juego usa humanos generados por código (`src/escena/humano.js`). El robot asistente es un diseño propio hecho con figuras básicas, y su cara se dibuja con un shader (`src/escena/robot.js`).

## Descartados

- Quaternius: sus paquetes Ultimate Modular de 2022 (CC0) se usaron hasta el 16 de noviembre de 2026 y se reemplazaron por los avatares propios. Su licencia actual, la Quaternius Asset License v1.0 (28 de agosto de 2026), prohíbe redistribuir los modelos sueltos.
- Mixamo: su licencia prohíbe distribuir los archivos de personajes y animaciones.
- Personajes generados completos con Meshy: se probaron dos en noviembre de 2026 y en el juego se veían mucho peor que la imagen de referencia. De Meshy solo quedan el esqueleto y los pesos de los modelos base de los avatares.
