# 0008. Avatares propios generados en Blender

- **Estado:** aceptada
- **Fecha:** 2026-11-16
- **Reemplaza a:** [0006](0006-personajes-quaternius.md)

## Contexto

La autora generó diez avatares con un script de Blender (`generar_avatares.py`): cinco mujeres y cinco hombres. La cara con sus gestos, el pelo, la ropa y los zapatos se modelan por código sobre el esqueleto de dos modelos base hechos con Meshy. Pidió que el jugador pudiera elegir tres mujeres y tres hombres, y repartir los avatares en el campus. También pidió mantener a la persona en silla de ruedas, a la persona ciega y a los profesores, y duplicar avatares con otra ropa si hacían falta más.

Cada avatar tiene unos 50 000 triángulos, unos 20 materiales y 9 gestos de la cara: parpadeo, cuatro formas de boca, sonrisa, tristeza, sorpresa y enojo. Cada archivo trae además sus animaciones de reposo, caminar y correr. Viene comprimido con Draco y pesa 1,3 MB.

## Decisión

- **Elección:** el jugador elige entre Valentina, Amara y Sofía, o Mateo, Jamal y Kenji. Las 26 personas del campus usan ocho modelos (todos menos Valentina y Mateo) con ropa y pelo de otros colores, así que ninguna se ve igual a un avatar elegible.
- **Preparación al cargar** (`src/escena/elenco.js`): las piezas de cada malla se unen en una sola, con el color de cada material en los vértices. La cabeza conserva dos grupos, uno mate y otro brillante para los ojos, los dientes y las gafas. Así cada persona se dibuja en tres llamadas y no en veinte.
- **Ropa distinta:** cada persona puede teñir la parte de arriba, la de abajo, el pelo (las cejas siguen al pelo, más oscuras) y los zapatos. La piel no cambia. Las personas con los mismos colores comparten la geometría.
- **Animaciones:** las capturas de Rocketbox se adaptan al esqueleto de los avatares, que usa la nomenclatura de Mixamo, con el mismo método de la decisión 0006. El jugador corre con la animación `Running` de su propio avatar y, si el avatar es hombre, camina con su animación `Walking`; las dos ya están en el sitio y su zancada se mide en los pies que tocan el suelo. La captura de caminar rápido de Rocketbox solo existe en versión femenina y les daba a los hombres un balanceo de cadera que no les corresponde. El clip `Idle` de cada archivo sirve de referencia de pose: la altura de los hombros de cada captura adaptada se mide y se corrige girando las clavículas hasta que coincide con la del `Idle` propio, porque las capturas femeninas de Rocketbox dejaban los hombros encogidos unos 2 a 4 cm y las mujeres se veían con silueta masculina. Las demás animaciones que traen los archivos no se usan.
- **Cara:** se anima como en el visor de los avatares (`visor.html`): parpadeo de 0,16 s cada 2 a 5 s, una de las cuatro bocas al azar cada 0,08 a 0,18 s mientras habla, y expresiones que se acercan a su valor con suavidad. Al saludar, las personas se sorprenden y luego sonríen; el jugador se sorprende al saltar. Con movimiento reducido no hay parpadeo ni bocas y las expresiones cambian sin transición.
- **Gafas oscuras:** al preparar el modelo se marca el frente de cada ojo en la cabeza, para ajustar las gafas de la persona ciega a cada cara.
- **Carga:** el decodificador Draco se sirve desde `public/draco/`, copiado del paquete `three`, sin depender de una CDN.

## Consecuencias

- La carga de personajes sube de 2,7 MB a 13,5 MB.
- En el equipo de desarrollo, dibujar un cuadro con 23 personas a la vista toma unos 3,9 ms, frente a 1,4 ms sin ellas. Las personas no proyectan sombra y no se dibujan a más de 75 m.
- Se eliminan los modelos de Quaternius, las caras dibujadas en un lienzo (`caras.js`) y el ajuste de caderas (`cuerpo.js`).
- Las pruebas usan un esqueleto de prueba con los mismos nombres de huesos, porque Node no decodifica Draco.
- Hay que atribuir a Meshy (CC BY 4.0) el esqueleto y los pesos de los modelos base, y declarar en el documento de grado el uso de IA generativa para esos modelos.
