# Contexto del proyecto

Serious game Web 3D del trabajo de grado de la Escuela de Ingeniería de Sistemas y Computación, Universidad del Valle. El documento de grado es la referencia: si el código y el documento no coinciden, se consulta antes de cambiar cualquiera de los dos.

## Stack

- React 19 para la interfaz y React Three Fiber 9 con drei 10 para la escena 3D, con JavaScript (decisión 0004 en `docs/decisiones/`). El documento de grado (RT-02, Tabla 16, apartados 4.5 y B.13) todavía describe el stack sin frameworks.
- three.js 0.187 sobre WebGL (RT-01). Colisiones con three-mesh-bvh. Postprocesado con `@react-three/postprocessing` (N8AO, Bloom, SMAA y ToneMapping) (decisión 0005).
- Texturas CC0 en `public/texturas/`. Diez avatares propios generados en Blender (comprimidos con Draco; el decodificador está en `public/draco/`) y animaciones de Rocketbox (MIT) en `public/models/personas/`; `src/escena/elenco.js` une sus piezas, los tiñe y adapta las animaciones a su esqueleto (decisión 0008). Origen y licencias en `CREDITOS.md`.
- No activar `halfRes` en N8AO: su render target de varias texturas falla con three.js 0.187.
- El campus sale de `modelado/campus_univalle_laura.blend`; las convenciones de nombres están en `public/models/LEEME.md`.
- Vite 6, Vitest con jsdom, ESLint y Prettier. Sin backend (RT-05).

## Skills del proyecto

Están en `.claude/skills/`; su origen y sus licencias, en `.claude/skills/LICENCIAS.md`.

- `three-best-practices`: rendimiento de three.js, carga de glTF y memoria. Escrita para three.js 0.182 o superior.
- `threejs-react-three-fiber`, `threejs-asset-pipeline` y `threejs-interaction`: escena con React Three Fiber, optimización del glTF y selección con el ratón. Escritas para three.js r186 y React Three Fiber 9.
- `vercel-react-best-practices`: rendimiento y organización de React. Las reglas de Next.js y de servidor no aplican.
- `accessibility`: auditoría WCAG. La tesis exige lo básico de WCAG 2.1 AA (contraste, uso del color, teclado e instrucciones claras); el resto es opcional.

Al usarlas:

- Comprobar que cada API que recomienden exista en las versiones instaladas del proyecto.
- Omitir las partes de WebGPU, TSL y WebXR: el prototipo usa WebGLRenderer.
- Omitir los import maps y las CDN: las dependencias se instalan con npm y las empaqueta Vite.
- Preguntar antes de ejecutar herramientas que instalen o descarguen algo, como Lighthouse o gltf-transform.

## Dependencias descartadas

- Mixamo: su licencia no permite redistribuir los modelos ni las animaciones en un repositorio público.
- Personajes generados completos con Meshy: se probaron en noviembre de 2026 y la usuaria los descartó porque en el juego se veían peor que la imagen de referencia. Los avatares actuales solo conservan el esqueleto y los pesos de sus modelos base de Meshy.
- Quaternius: se reemplazó por los avatares propios el 16 de noviembre de 2026, y su licencia actual no permite redistribuir los modelos sueltos.
- `@react-three/viverse` y `@pmndrs/viverse`: dependen del SDK de VIVERSE, cuya licencia solo permite usarlo en aplicaciones que se conectan a VIVERSE y prohíbe redistribuirlo.

## Convenciones

- Comentarios solo si son imprescindibles, de una línea y con puntuación simple.
- Cada reto es un JSON en `data/retos/` que sigue `data/esquema-reto.json` (ver `docs/como-agregar-un-reto.md`).
- Antes de dar un cambio por terminado: `npm run lint`, `npm run format:check` y `npm test`.
