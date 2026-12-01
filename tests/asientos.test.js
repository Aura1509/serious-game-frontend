import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { asientoLibreCercano, crearAsientos } from '../src/escena/asientos.js';
import {
  actualizarCamara,
  crearEstadoCamara,
  salirDeLaVitrina,
  vistaDeVitrina,
} from '../src/escena/camara.js';
import {
  crearEstadoJugador,
  levantarJugador,
  presentarAvatar,
  quiereMoverse,
  sentarJugador,
} from '../src/escena/fisica.js';
import { describirInteraccion } from '../src/escena/interacciones.js';
import { procesarCampus } from '../src/escena/procesarCampus.js';

const PAISAJE = {
  bancas: [{ x: 0, z: 0, giro: 0 }],
  estudio: { sillas: [{ x: 5, z: 5, giro: Math.PI }] },
};

function campusPlano() {
  const escena = new THREE.Group();
  const material = new THREE.MeshStandardMaterial();
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), material);
  suelo.name = 'WALK_Suelo';
  const avatar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.5), material);
  avatar.name = 'Avatar';
  const inicio = new THREE.Object3D();
  inicio.name = 'SPAWN_Jugador';
  escena.add(suelo, avatar, inicio);
  return procesarCampus(escena);
}

describe('asientos del campus', () => {
  const asientos = crearAsientos(PAISAJE);

  it('cada banca ofrece dos puestos a los lados y cada silla uno, de frente', () => {
    expect(asientos.map((asiento) => asiento.nombre)).toEqual([
      'ASIENTO_banca_0',
      'ASIENTO_banca_1',
      'ASIENTO_silla_2',
    ]);
    expect(asientos[0].x).toBeCloseTo(-0.6);
    expect(asientos[1].x).toBeCloseTo(0.6);
    expect(asientos[0].z).toBeCloseTo(0.06);
    expect(asientos[2].z).toBeCloseTo(4.97);
  });

  it('elige el puesto libre más cercano y salta los que ya tienen a alguien', () => {
    const ocupada = { tipo: 'sentada', grupo: { position: new THREE.Vector3(0.6, 0, 0.06) } };
    expect(asientoLibreCercano({ x: 0.5, z: 0.5 }, asientos).nombre).toBe('ASIENTO_banca_1');
    expect(asientoLibreCercano({ x: 0, z: 0.7 }, asientos, [ocupada]).nombre).toBe('ASIENTO_banca_0');
    expect(asientoLibreCercano({ x: 12, z: 12 }, asientos)).toBeNull();
  });

  it('describe la acción de sentarse en una banca o en una silla', () => {
    expect(describirInteraccion('ASIENTO_banca_0')).toMatchObject({
      tipo: 'asiento',
      accion: 'Sentarte en la banca',
    });
    expect(describirInteraccion('ASIENTO_silla_2').accion).toBe('Sentarte en la silla');
  });

  it('sienta al jugador mirando al frente del asiento y lo levanta un paso adelante', () => {
    const campus = campusPlano();
    const estado = crearEstadoJugador();
    const asiento = { x: 2, z: 1, giro: Math.PI / 2, nombre: 'ASIENTO_banca_0' };
    campus.avatar.position.set(3, 0.4, 1);
    sentarJugador(campus, estado, asiento);
    expect(campus.avatar.position.toArray().map((v) => +v.toFixed(3))).toEqual([2, 0, 1]);
    expect(campus.avatar.rotation.y).toBeCloseTo(Math.PI / 2);
    expect(estado.sentado).toBe(asiento);
    levantarJugador(campus, estado);
    expect(campus.avatar.position.x).toBeCloseTo(2.8);
    expect(estado.sentado).toBeNull();
    sentarJugador(campus, estado, { x: 0, z: 0, giro: 0, clase: 'silla', nombre: 'ASIENTO_silla_2' });
    levantarJugador(campus, estado);
    expect(campus.avatar.position.z).toBeCloseTo(-0.75);
    expect(quiereMoverse(new Set(['KeyW']))).toBe(true);
    expect(quiereMoverse(new Set(['KeyQ']))).toBe(false);
  });
});

describe('presentación del avatar', () => {
  const avatarDePrueba = () => {
    const grupo = new THREE.Group();
    const avatar = new THREE.Group();
    avatar.userData.personaje = { grupo };
    return { avatar, grupo };
  };

  it('da una vuelta completa y luego saluda', () => {
    const { avatar, grupo } = avatarDePrueba();
    const estado = { vuelta: 0 };
    for (let i = 0; i < 24; i++) presentarAvatar(avatar, estado, true, 0.05, false);
    expect(grupo.rotation.y).toBeCloseTo(Math.PI, 1);
    for (let i = 0; i < 30; i++) presentarAvatar(avatar, estado, true, 0.05, false);
    expect(grupo.rotation.y).toBe(0);
    expect(estado.vuelta).toBe(-1);
    expect(estado.saludo).toBeGreaterThan(1);
  });

  it('no gira con el movimiento reducido', () => {
    const { avatar, grupo } = avatarDePrueba();
    const estado = { vuelta: 0 };
    for (let i = 0; i < 20; i++) presentarAvatar(avatar, estado, true, 0.05, true);
    expect(grupo.rotation.y).toBe(0);
  });
});

describe('cámara de la vitrina', () => {
  it('mira al avatar de frente y al jugar rodea hasta quedar detrás', () => {
    const avatar = new THREE.Object3D();
    avatar.rotation.y = Math.PI;
    const vista = vistaDeVitrina(avatar, { posicion: new THREE.Vector3(), mirar: new THREE.Vector3() });
    expect(vista.posicion.z).toBeLessThan(-2);
    expect(vista.mirar.y).toBeGreaterThan(0.5);
    const camara = new THREE.PerspectiveCamera();
    const estado = crearEstadoCamara();
    salirDeLaVitrina(estado, avatar);
    const opciones = {
      objetivo: avatar.position,
      bvh: null,
      teclas: new Set(),
      giro: { current: 0 },
      vista: null,
      delta: 0.05,
      reducirMovimiento: false,
    };
    for (let i = 0; i < 120; i++) actualizarCamara(camara, estado, opciones);
    expect(estado.yawObjetivo).toBeNull();
    expect(Math.cos(estado.yaw)).toBeCloseTo(1, 2);
    expect(camara.position.z).toBeGreaterThan(4);
    expect(estado.distancia).toBeCloseTo(6, 1);
  });
});
