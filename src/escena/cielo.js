import * as THREE from 'three';

export const HORIZONTE = new THREE.Color('#d3e6f1');
const CENIT = new THREE.Color('#3b8bd6');
const SUELO = new THREE.Color('#9fb79a');
const SUELO_REFLEJADO = new THREE.Color('#6f8f5a');
const SOL_INICIAL = new THREE.Vector3(0.4, 0.74, 0.54).normalize();

const vertice = /* glsl */ `
  varying vec3 vDireccion;
  void main() {
    vDireccion = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmento = /* glsl */ `
  uniform vec3 uSol;
  uniform vec3 uLuna;
  uniform vec3 uColorSol;
  uniform vec3 uCenit;
  uniform vec3 uHorizonte;
  uniform vec3 uSuelo;
  uniform vec3 uTinteNubes;
  uniform float uEstrellas;
  uniform float uTiempo;
  uniform float uNubes;
  varying vec3 vDireccion;

  float azar(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float azar3(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float ruido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = azar(i);
    float b = azar(i + vec2(1.0, 0.0));
    float c = azar(i + vec2(0.0, 1.0));
    float d = azar(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float valor = 0.0;
    float amplitud = 0.5;
    mat2 giro = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      valor += amplitud * ruido(p);
      p = giro * p * 2.03;
      amplitud *= 0.5;
    }
    return valor;
  }

  float estrellas(vec3 d) {
    vec3 p = d * 90.0;
    vec3 celda = floor(p);
    float semilla = azar3(celda);
    if (semilla < 0.992) return 0.0;
    vec3 desvio = vec3(azar3(celda + 1.0), azar3(celda + 2.0), azar3(celda + 3.0)) - 0.5;
    float distancia = length(p - (celda + 0.5 + desvio * 0.6));
    float tamano = 0.18 + 0.14 * azar3(celda + 4.0);
    float brillo = 1.0 - smoothstep(0.0, tamano, distancia);
    float titilar = 0.75 + 0.25 * sin(uTiempo * 2.0 + semilla * 300.0);
    return brillo * titilar * (0.5 + 0.5 * fract(semilla * 123.4));
  }

  void main() {
    vec3 d = normalize(vDireccion);
    float alto = max(d.y, 0.0);
    vec3 color = mix(uHorizonte, uCenit, pow(alto, 0.5));
    float solVisible = smoothstep(-0.03, 0.06, uSol.y);
    float haciaSol = max(dot(d, uSol), 0.0);
    color += uColorSol * (pow(haciaSol, 8.0) * 0.22 + pow(haciaSol, 90.0) * 0.5) * solVisible;
    color += uColorSol * smoothstep(0.99935, 0.9997, haciaSol) * 18.0 * solVisible;
    float lunaVisible = smoothstep(0.0, 0.05, uLuna.y);
    float haciaLuna = max(dot(d, uLuna), 0.0);
    color += vec3(0.75, 0.82, 1.0) * (pow(haciaLuna, 120.0) * 0.12 + smoothstep(0.99955, 0.9998, haciaLuna) * 2.2) * lunaVisible;
    color += vec3(0.85, 0.9, 1.0) * estrellas(d) * uEstrellas * smoothstep(0.0, 0.18, d.y) * 1.6;
    if (uNubes > 0.5 && d.y > 0.0) {
      vec2 plano = d.xz / (d.y + 0.1) * 1.7 + vec2(uTiempo * 0.004, uTiempo * 0.0015);
      float densidad = fbm(plano);
      float nube = smoothstep(0.5, 0.78, densidad);
      vec2 desdeLaLuz = mix(uLuna.xz, uSol.xz, solVisible);
      float haciaLuz = fbm(plano + desdeLaLuz * 0.18);
      float luz = clamp(1.0 - (haciaLuz - densidad) * 3.5, 0.0, 1.0);
      vec3 colorNube = mix(vec3(0.6, 0.67, 0.78), vec3(1.08, 1.07, 1.05), luz) * uTinteNubes;
      colorNube += uColorSol * pow(haciaSol, 10.0) * 0.4 * nube * solVisible;
      color = mix(color, colorNube, nube * smoothstep(0.0, 0.2, d.y) * 0.95);
    }
    color = mix(color, uSuelo, smoothstep(0.0, -0.2, d.y));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function crearMaterialCielo({ nubes = true } = {}) {
  return new THREE.ShaderMaterial({
    name: 'Cielo',
    uniforms: {
      uSol: { value: SOL_INICIAL.clone() },
      uLuna: { value: SOL_INICIAL.clone().negate() },
      uColorSol: { value: new THREE.Color('#fff3df') },
      uCenit: { value: CENIT.clone() },
      uHorizonte: { value: HORIZONTE.clone() },
      uSuelo: { value: SUELO.clone() },
      uTinteNubes: { value: new THREE.Color('#ffffff') },
      uEstrellas: { value: 0 },
      uTiempo: { value: 0 },
      uNubes: { value: nubes ? 1 : 0 },
    },
    vertexShader: vertice,
    fragmentShader: fragmento,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
}

export function actualizarCielo(uniformes, { sol, luna, cielo }) {
  uniformes.uSol.value.copy(sol.direccion);
  uniformes.uLuna.value.copy(luna.direccion);
  uniformes.uColorSol.value.copy(sol.color);
  uniformes.uCenit.value.copy(cielo.cenit);
  uniformes.uHorizonte.value.copy(cielo.horizonte);
  uniformes.uSuelo.value.copy(SUELO).multiplyScalar(cielo.ambiente);
  uniformes.uTinteNubes.value.copy(cielo.nubes);
  uniformes.uEstrellas.value = cielo.estrellas;
}

export function crearCapturaDelCielo(resolucion = 128) {
  const objetivo = new THREE.WebGLCubeRenderTarget(resolucion);
  objetivo.texture.type = THREE.HalfFloatType;
  const material = crearMaterialCielo({ nubes: false });
  const suelo = new THREE.MeshBasicMaterial({ color: SUELO_REFLEJADO });
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), material);
  const piso = new THREE.Mesh(new THREE.CircleGeometry(45, 32).rotateX(-Math.PI / 2), suelo);
  piso.position.y = -2;
  const escena = new THREE.Scene();
  escena.add(cupula, piso);
  const camara = new THREE.CubeCamera(1, 100, objetivo);
  return {
    hora: Infinity,
    montar(destino, intensidad) {
      destino.environment = objetivo.texture;
      destino.environmentIntensity = intensidad;
    },
    desmontar(destino) {
      if (destino.environment === objetivo.texture) destino.environment = null;
    },
    capturar(renderer, reloj) {
      actualizarCielo(material.uniforms, reloj);
      suelo.color
        .copy(SUELO_REFLEJADO)
        .multiplyScalar(reloj.cielo.ambiente)
        .lerp(reloj.cielo.luzSuelo, reloj.cielo.artificial * 0.5);
      const autoClear = renderer.autoClear;
      renderer.autoClear = true;
      camara.update(renderer, escena);
      renderer.autoClear = autoClear;
      this.hora = reloj.hora;
    },
    liberar() {
      objetivo.dispose();
      material.dispose();
      suelo.dispose();
      cupula.geometry.dispose();
      piso.geometry.dispose();
    },
  };
}
