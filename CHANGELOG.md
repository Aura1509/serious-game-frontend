# Registro de cambios

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

### Agregado

- Portada animada: mientras carga el campus, la cámara lo sobrevuela y el título aparece con una animación. Comenzar lleva a la elección del avatar.
- Elección de avatar como en un videojuego: tres mujeres (Valentina, Amara y Sofía) y tres hombres (Mateo, Jamal y Kenji), con su retrato o con las flechas. El avatar aparece de frente sobre un aro de luz, da una vuelta de 360 grados y saluda. Al pulsar ¡A jugar!, la cámara lo rodea hasta quedar detrás. El juego recuerda la elección en el navegador.
- El jugador puede sentarse en las bancas y en las sillas libres de la zona de estudio: Enter para sentarse, y Enter o moverse para levantarse.
- Prototipo jugable: inicio, exploración del campus con el avatar del modelado, colisiones y escaleras, cámara en tercera persona y entrada al reto H1 desde el aula 1 del edificio HTML.
- HUD accesible con iconos en lugar de texto. Arriba a la izquierda, el lugar y el objetivo se leen al hacer clic, y un punto amarillo avisa de un objetivo nuevo. Arriba a la derecha, un menú reúne la ayuda, el consejo del robot, el cambio entre el día y la noche, los giros de la cámara y la pausa de las animaciones. También muestra los avisos de interacción y hace anuncios para lectores de pantalla.
- Campus real exportado desde Blender, con su archivo fuente en `modelado/`.
- Ambientación del campus (decisión 0005):
  - Cielo con nubes, montañas al fondo, sol con sombras suaves y postprocesado con oclusión ambiental y brillo.
  - Texturas CC0 de césped, losas, ladrillo, pañete, terrazo y madera, que conservan los colores del modelado.
  - Samanes, guayacanes rosados, gualandayes, palmas, arbustos con flores, bancas y canecas.
  - Personas que caminan por los senderos, dos sentadas en bancas, una en silla de ruedas y otra con bastón blanco y gafas oscuras. La silla y el bastón se generan por código a escala real.
- Diez avatares propios generados en Blender (decisión 0008): seis para que el jugador elija y ocho, con ropa y pelo de otros colores, para las 26 personas del campus. Ninguna persona del campus se ve igual a un avatar elegible.
  - Se mueven con animaciones de captura de movimiento de Rocketbox adaptadas a su esqueleto: caminan, pasean, se sientan, saludan y gesticulan al hablar. El jugador corre con la animación de carrera de su propio avatar.
  - Sus caras se animan como en el visor de los avatares: parpadean cada pocos segundos, mueven la boca con visemas al hablar y cambian de expresión con suavidad. Al saludar se sorprenden y luego sonríen, y el jugador se sorprende al saltar. Miran y saludan al jugador cuando pasa cerca.
  - Las piezas de cada avatar se unen al cargar, así que cada persona se dibuja en tres llamadas.
  - La persona en silla de ruedas y la persona ciega, con bastón y gafas oscuras a la medida de su cara, también usan los nuevos avatares.
- En la elección de avatar se puede girar el avatar arrastrando con el ratón o con el dedo.
- Tecla X para despedir al robot: se aleja y no vuelve hasta que se lo llame con R, hasta un premio o hasta un reto.
- De noche, los edificios HTML, CSS y JavaScript muestran un contorno tenue de su color sobre los bordes de fachadas, ornamentos y ventanas, y sus entradas reciben luz.
- Las imágenes de retos y ejercicios se guardan en `public/retos/` y se escriben en el código con ruta relativa, por ejemplo `src="afiche-feria.svg"`.
- Ciclo de día y noche: un día del juego dura 16 minutos y empieza a las 9:00. El sol recorre el cielo, atardece y de noche salen la luna y las estrellas; se encienden los faroles, las ventanas de los edificios y las luces de las aulas. En la ayuda, la opción «Hora del día» deja el ciclo o fija mañana, tarde o noche. La tecla N, o Cambiar a noche y Cambiar a día en el menú, pasan del día a la noche y al revés, y la elección se guarda en esa misma opción.
- Anfiteatro con vida: los tres paneles detrás de las gradas tienen murales pintados por código (la Facultad de Ingeniería con el logosímbolo de Univalle; la web como estructura, presentación y comportamiento; y «La web es para todas las personas», sobre accesibilidad), y seis estudiantes sentados en las gradas estudian, comen o descansan, con portátil y cuaderno sobre la grada y sándwich, jugo o café en la mano. Conversan con el jugador como las demás personas.
- Más personas con discapacidad en el campus: Daniel recorre los caminos en silla de ruedas, Nicolás camina con un audífono y Manuela descansa en una banca de la plaza con sus muletas al lado. Sus conversaciones cuentan qué necesitan de una página web accesible: uso con teclado, texto alternativo, subtítulos y regiones bien marcadas.
- Opción «El robot me acompaña siempre» en la ayuda, para quien prefiera tenerlo al lado todo el tiempo.
- Profesores de Desarrollo de Software I, Desarrollo de Software II y Proyecto Integrador I en la plazoleta y frente a los edificios. Dan consejos de desarrollo para los retos y llevan su nombre y su curso sobre la cabeza. Los que tienen foto en la página de la EISC llevan el color de pelo, las gafas, la barba y la ropa de su foto.
- El juego empieza antes de la entrada, a 11 m del arco, con estudiantes y bancas que indican ir a la plazoleta para hacer las actividades.
- Zona de estudio antes de la entrada: losas, cuatro mesas con sillas de colores, portátiles y cuadernos. Los estudiantes cuentan que están estudiando para los retos, que van en los primeros semestres o que acaban de empezar Ingeniería de Sistemas.
- Ejercicios con los estudiantes de la zona de estudio: los seis que están sentados frente a un portátil piden ayuda con un ejercicio corto (`data/ejercicios/`, con su esquema `data/esquema-ejercicio.json`). Al acercarse, el aviso dice «Ayudar a NOMBRE con su ejercicio» y Enter abre un panel con su petición, la consigna, una vista previa, el editor, una pista y la retroalimentación. Hay dos de HTML (una lista sin cerrar y una imagen sin texto alternativo), dos de CSS (un selector equivocado y un botón sin fondo) y dos de repaso de JavaScript, de los conocimientos previos a los retos (una función sin `return` y un evento de clic incompleto). Al terminar, el estudiante agradece y da un consejo, el robot celebra y la ayuda queda guardada. Al cerrar el panel, el estudiante te habla en su viñeta y cuenta qué logró (campo `despues` del ejercicio), y cada vez que vuelves a hablarle dice esas frases.
- Tipos de criterio nuevos para retos y ejercicios: `atributo` (un atributo con valor), `clic` (hace clic y revisa el texto resultante) y la opción `exacto` en `texto` y `clic`.
- Límite del recorrido justo después del primer samán que hay pasando la zona de estudio. Al llegar, el robot avisa que lo demás se abrirá más adelante y propone volver a la plazoleta.
- Conversaciones: al acercarse a una persona aparece Hablar con su nombre. Enter abre un cuadro con sus frases, Siguiente avanza y Escape termina. Dan pistas del reto H1, de los caminos y del campus.
- Puertas que se abren al acercarse en los edificios abiertos.
- Medallas: cada uno de los 20 retos tiene una medalla con diseño propio. Al superar un reto aparece su medalla con una animación de premio sobre todo el juego; si se supera otra vez, la celebración se repite.
- Llaves y edificios en orden (decisión 0007): con todas las medallas de un edificio se gana su llave (de estructura, de presentación, de comportamiento y del laboratorio), con su propia animación, y se abre el edificio siguiente. Los edificios cerrados no abren la puerta, no dejan pasar y su entrada dice qué llave falta.
- Cartelera de logros en la pantalla de la cúpula: medallas ganadas y pendientes de cada edificio, la medalla más reciente con brillo y las llaves.
- Tablero de bienvenida en la entrada: mapa del campus con «Estás aquí», los edificios abiertos, cerrados o completos, y el avance de cada uno.
- Logosímbolo de la Universidad del Valle en el piso de la cúpula.
- Icono de medalla en el HUD con las medallas y llaves obtenidas.
- Movimiento natural del avatar:
  - Acelera y frena de forma gradual, y gira hacia donde camina.
  - Mueve brazos y piernas al ritmo de la velocidad, con balanceo e inclinación.
  - Corre con Shift y baja escaleras sin pequeños saltos.
- Opciones en la ayuda: Correr siempre, Gráficos ligeros, Consejos del robot y Voz del robot. Si el rendimiento baja de 24 cuadros por segundo, el juego activa solo los gráficos ligeros y lo anuncia.
- `CREDITOS.md` con el origen y la licencia de las texturas y los personajes.
- Salto con Espacio, con un pequeño margen para saltar justo después de dejar un borde y una flexión al aterrizar.
- Cámara para interiores: choca con paredes, techos y pisos visibles, se acerca y baja bajo techo, y nunca atraviesa un muro. Dentro de los edificios una luz cálida sigue al jugador.
- Diálogos como viñetas de cómic sobre la cabeza de cada persona, y un aviso Espacio · Hablar cuando el jugador está cerca. Espacio o Enter abren la conversación.
- Robot asistente (RL-06), generado por código con figuras básicas como lo describe el Anexo B (B.5, Tabla B3):
  - Vuela al lado del jugador, se inclina al moverse, esquiva paredes y techos, y gira la cabeza hacia el estudiante.
  - Su cara es una pantalla con ojos verdes que parpadean, una boca que se mueve al hablar y expresiones de alegría, duda y preocupación.
  - Habla con viñetas que sirven de subtítulos y, si se activa en la ayuda, con la voz del navegador.
  - Da consejos: saluda al empezar, presenta cada edificio la primera vez, enseña los controles cuando el jugador se queda quieto y con R explica lo que hay cerca o señala el camino.
  - En el aula presenta la teoría por partes con un ejemplo animado (RP-07), explica la causa de cada error, da pistas graduales y celebra al superar el reto.
- Pistas graduales en los retos: tres por parte en H1, de la más general a la respuesta exacta, y se desbloquea una por intento.
- Campos opcionales `ejemplo` y `pistas` en las partes de cada reto.
- Retos en 3D:
  - La cartelera del estudiante se proyecta en vivo sobre el tablero del aula.
  - El robot asistente acompaña junto al tablero con viñetas y celebra con destellos al superar el reto.
  - El panel es una libreta flotante con pasos, tarjetas plegables y un editor con números de línea.
- Vegetación con follaje de tarjetas de hojas dibujadas en el navegador, sombras moteadas y viento.
- Pasto con hojas que se mueven con el viento alrededor del jugador, solo en el césped y solo con gráficos altos.
- Colinas con relieve, una cordillera al oeste con bruma, bosque en las laderas y otros edificios de la universidad al fondo.

- Segunda parte del reto H1: el estudiante decide si la noticia, la agenda y la fila de botones van en article, section o div.
- Tipo de criterio `contenedor` y campo `grupo`, para mostrar un solo mensaje por región o bloque.
- Consigna visible en el panel y vista previa que se actualiza mientras se escribe HTML o CSS.
- En los retos de HTML, el tablero marca cada contenedor con su etiqueta y con lo que entiende un lector de pantalla (por ejemplo, «<header> · banner» o «<div> · sin significado»), así que cambiar una etiqueta se ve al instante.
- Al terminar una parte del reto aparece una tarjeta de parte superada que avisa que el reto sigue, con el botón para empezar la parte siguiente; el robot lo anuncia y explica la nueva teoría al empezarla.
- Campo `solucion` en los retos y pruebas que verifican la base, la solución y los errores frecuentes de H1.
- Reto H2 «La receta del champús», en el aula 2 del edificio HTML: la sección Cafetería llega en párrafos sueltos y el estudiante marca el título de la cartelera con h1, el de la receta con h2, los ingredientes en ul y los pasos en ol. La retroalimentación explica por qué cambia la lista (los pasos desordenados dañan el champús, los ingredientes se compran en cualquier orden) y avisa si hay dos h1 o un li fuera de una lista.
- Reto H3 «El menú roto», complemento del aula 2: el nav de la cartelera trae un enlace sin href, otro con la ruta mal escrita y un ancla a #contacto sin destino. Cada mensaje nombra el enlace y su ruta; sin href, el robot pregunta «¿A dónde voy?». La parte a la que llega cada enlace reparado se resalta en el tablero.
- Reto H4 «Dale voz a la foto», en el aula 3: la cartelera trae la foto de la plazoleta (`public/retos/plazoleta.svg`) sin alt. El botón «Escuchar como lector de pantalla» transcribe la cartelera y la lee con la voz del navegador (dice «Imagen» sin alt e «Imagen: …» con alt), con ondas de sonido alrededor del tablero mientras suena y la transcripción en el panel. La retroalimentación señala el problema concreto (vacío, nombre de archivo, «imagen de», demasiado corto) y al final muestra una respuesta modelo.
- Tipos de criterio nuevos: `cantidad` con `minimo` y `maximo`, `orden` (los elementos contienen ciertos textos en ese orden), `ancla` (href presente y destino que existe, con un mensaje por cada falla) y `alternativo` (alt no vacío, que no es nombre de archivo, no empieza por «imagen de» y tiene un mínimo de caracteres, con un mensaje por cada falla). Los mensajes admiten `{texto}`, `{href}`, `{alt}` y `{archivo}`, y `texto` se cumple si alguno de los elementos del selector contiene el fragmento.
- Reto final HF «El cortocircuito», en el vestíbulo del tercer piso del edificio HTML: el robot repasa las tres aulas, intenta guardar la cartelera y hace cortocircuito (ojos rojos en X, boca en zigzag, chispas y humo, voz entrecortada); la cartelera del tablero se distorsiona y algunas etiquetas «caen al piso» en una tarjeta del panel, que dice qué se perdió pero no dónde iba. Hay cuatro variantes de dificultad equivalente (RF-08): el menú suelto, los pasos sin orden, la foto muda y el pie perdido; se elige una al azar y otra distinta al reiniciar. Cada variante trae tres pistas graduales (zona, tipo de etiqueta, etiqueta exacta) y los criterios reúnen lo de H1 a H4. Al superarlo se completan las cinco medallas y se gana la llave de estructura, que abre el edificio CSS.
- H1 más cercano al documento: en el tablero, las regiones y contenedores con significado se encienden con un contorno luminoso de su color, y el panel «Lo que reconoce el lector de pantalla» va marcando las regiones reconocidas (banner, navegación, contenido principal, complementario e información de contacto) y, dentro de main, los artículos y secciones, mientras se escribe.
- Cuando el siguiente reto todavía no está en el juego pero su edificio ya está abierto, el objetivo y la columna de luz llevan a la entrada de ese edificio (por ejemplo, el edificio CSS tras ganar la llave de estructura).
- Un aula puede tener varios retos: el aula 2 ofrece H2 y, al superarlo, H3; con todos superados ofrece el último para repetirlo. La entrada del edificio HTML dice en qué aula está cada reto.

### Cambiado

- La noche se ve más iluminada: el cielo queda de un azul de luna, suben la luz ambiente y la de la luna, y alrededor del jugador se encienden cinco faroles con más alcance (tres con gráficos ligeros). El borde de color de los edificios deja de brillar como neón y queda como un contorno tenue.
- Las personas que caminan ya no se amontonan: cada una va por su derecha del sendero, guarda distancia con quien va delante, rodea a quien está quieto y, si el final de su ruta está ocupado, da la vuelta antes de llegar.
- El editor de código de los retos y los ejercicios ajusta las líneas largas al ancho del panel, sin scroll lateral, y conserva la numeración; el panel de ejercicios es más ancho y alto, y la cámara se corre para dejarle sitio. El ejercicio E2 usa una imagen pequeña en vez de un SVG incrustado en el código.
- El robot desaparece del todo cuando no tiene nada que decir o cuando se despide con X: se aleja encogiéndose hasta no verse, y mientras está despedido no da consejos automáticos ni narra los lugares (el aviso del borde del recorrido queda solo para lectores de pantalla). Vuelve con R, al ganar un premio o al entrar a un reto o a un ejercicio.
- Los avatares masculinos caminan con la animación «Walking» de su propio archivo en vez de la captura de caminar rápido de Rocketbox, que era femenina y les daba un movimiento de cadera que no correspondía.
- El robot ya no sigue al jugador todo el tiempo: viene cuando tiene algo que decir o cuando se le llama con R, habla y, a los seis segundos de silencio, se aleja a descansar detrás de la cámara, para que su viñeta no tape el escenario. Cuando está cerca vuela un poco más alto y más a un lado.
- Las capturas de Rocketbox se ajustan a cada avatar para que la altura de los hombros coincida con la pose propia del modelo (su clip Idle). Las mujeres ya no quedan con los hombros encogidos y se ven con la silueta de los renders de Blender.
- Las personas sentadas en bancas ocupan las bancas más cercanas a la plaza.
- El botón Comenzar y los demás botones grandes del juego tienen las esquinas menos redondeadas.
- La interfaz pasa a React 19 y la escena a React Three Fiber 9 con drei 10; three.js sube de 0.170 a 0.187 (decisión 0004).
- Las mallas estáticas del campus se unen por superficie al cargar, para reducir las llamadas de dibujo.
- Los botones del HUD devuelven el foco al campus cuando se pulsan con el ratón, y la ayuda empieza en su título.
- El avatar se vuelve transparente cuando la cámara queda muy cerca, por ejemplo dentro de un aula.
- Las superficies curvas del campus se sombrean suaves (normales con pliegue de 35 grados), sin perder las aristas de las cajas.

- Los retos se organizan en `partes`, cada una con su teoría, su consigna y sus criterios.
- La base de H1 es la cartelera completa armada solo con div, como la describe la Tabla 12.
- Los criterios de H1 comprueban también qué contenido quedó dentro de cada región.
- Reiniciar devuelve también la parte y la vista previa del reto a su estado inicial.
- En los retos, el robot busca un sitio junto al tablero que se vea en pantalla y no quede tapado por la vista previa ni por paredes (en el vestíbulo, abajo a la derecha del tablero).
- Al superar un reto, la medalla aparece de inmediato y el robot dice qué se ganó y explica la dinámica: cuántas medallas lleva el edificio, qué llave se gana con todas y qué edificio abre. Al continuar, el reto se cierra, el robot indica el siguiente reto y la columna de luz y el objetivo llevan al siguiente destino (el aula del siguiente reto; si ese reto aún no está en el juego, la entrada de su edificio o la cartelera de la cúpula).
- El panel del reto es más ancho (hasta 760 px) y el editor más alto; la cámara corre y aleja un poco el tablero para que quepa al lado.

### Corregido

- El avatar ya no queda caminando en el aire después de bajar una colina.
- El avatar sube escalones de hasta 45 cm caminando, como los de la plazoleta, las gradas del anfiteatro y la tarima, sin quedarse trabado.
- El avatar sube las escaleras y rampas a la misma velocidad que en el plano y ya no pierde velocidad al caer sobre una pendiente.
- Los avatares hombre ya no corren con la animación de caminar acelerada: usan las capturas de caminar rápido y de carrera.
- El avatar ya no atraviesa el borde de la plaza, los andenes ni otras piezas visibles del campus que no tenían pieza de colisión: el colisionador del jugador ahora incluye toda la geometría sólida visible (muros, mobiliario, bordes), además de las piezas COL* y WALK*. Las personas del campus pisan las mismas superficies y ya no hunden los pies en los bordes.
- Los engranajes del edificio JS giran sobre su propio eje y ya no atraviesan la fachada.
- Los enlaces de la vista previa ya no cargan el juego dentro del tablero: los que llevan a una sección (#) bajan hasta ella y, si un enlace sale a otra página, el tablero vuelve a mostrar la cartelera.
- La vista previa ya no se queda en blanco al entrar al reto: se carga sin scripts en el mismo proceso de la página.
- El tablero de bienvenida ya no queda cortado por los postes y se lee nítido: más resolución, filtrado anisotrópico y un material sin luz que no se desenfoca con el brillo.

### Eliminado

- `src/main.js`, `src/escena/campus.js`, `src/retos/controlador.js` y `src/ui/panel-reto.js`, reemplazados por componentes de React.

## [0.1.0] - 2026-11-03

### Agregado

- Estructura del proyecto con Vite y three.js.
- Módulos de la arquitectura: escena, banco y controlador de retos, ejecución aislada, evaluador por plantillas, retroalimentación, progreso y panel del reto.
- Reto H1 «De div a semántica» como primer reto del banco.
- Guardado local del progreso y código de continuación.
- Pruebas automáticas, integración continua y despliegue en GitHub Pages.
