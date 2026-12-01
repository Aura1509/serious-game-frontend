import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  CAMINAR,
  CENTRO_DEL_LIMITE,
  CORRER,
  LIMITE,
  animarAvatar,
  colocarEnInicio,
  crearEstadoJugador,
  moverJugador,
  presentarAvatar,
  reiniciarGiroManual,
  tocaElSuelo,
} from '../src/escena/fisica.js';
import { describirInteraccion, retoDelPunto } from '../src/escena/interacciones.js';
import { giroDe, procesarCampus } from '../src/escena/procesarCampus.js';
import { buscarCercano, zonaDe } from '../src/escena/proximidad.js';

function malla(nombre, geometria, material, posicion = [0, 0, 0]) {
  const objeto = new THREE.Mesh(geometria, material);
  objeto.name = nombre;
  objeto.position.set(...posicion);
  return objeto;
}

function punto(nombre, posicion) {
  const objeto = new THREE.Object3D();
  objeto.name = nombre;
  objeto.position.set(...posicion);
  return objeto;
}

function campusDePrueba() {
  const escena = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ name: 'M_Ladrillo' });
  escena.add(
    malla('WALK_Suelo', new THREE.PlaneGeometry(100, 100).rotateX(-Math.PI / 2), material),
    malla('COL_Muro', new THREE.BoxGeometry(1, 3, 10), material, [5, 1.5, 0]),
    malla('HTML_Muro_1', new THREE.BoxGeometry(1, 1, 1), material, [10, 0, 0]),
    malla('HTML_Muro_2', new THREE.BoxGeometry(1, 1, 1), material, [12, 0, 0]),
    malla('Rotulo_HTML_Tablero_A1', new THREE.PlaneGeometry(4, 2), material, [0, 2, -6]),
    malla('FLOAT_Holo', new THREE.BoxGeometry(1, 1, 1), material, [0, 3, 0]),
    malla('Avatar', new THREE.BoxGeometry(0.5, 1.2, 0.5).translate(0, 0.6, 0), material, [2, 0, 2]),
    malla('Avatar_armL', new THREE.BoxGeometry(0.15, 0.55, 0.15), material, [1.7, 1.17, 2]),
    punto('SPAWN_Jugador', [0, 0, 0]),
    punto('INT_HTML_Aula_A1', [0, 0, -4]),
    punto('EDIFICIO_HTML', [-40, 0, 0]),
  );
  return escena;
}

describe('procesamiento del campus', () => {
  const campus = procesarCampus(campusDePrueba());

  it('oculta colisiones y suelos y arma un colisionador con BVH', () => {
    expect(campus.escenario.getObjectByName('COL_Muro').visible).toBe(false);
    expect(campus.escenario.getObjectByName('WALK_Suelo').visible).toBe(false);
    expect(campus.colisionador.geometry.boundsTree).toBeDefined();
  });

  it('separa el avatar y deja sus extremidades listas para animarse', () => {
    expect(campus.avatar.children.map((parte) => parte.name)).toEqual(['Avatar']);
    const brazo = campus.avatar.getObjectByName('Avatar_armL');
    expect(brazo.parent.name).toBe('Avatar');
    brazo.geometry.computeBoundingBox();
    expect(brazo.geometry.boundingBox.max.y).toBeCloseTo(0);
    expect(campus.avatar.userData.partes.brazos).toEqual([brazo]);
    expect(campus.escenario.getObjectByName('Avatar')).toBeUndefined();
  });

  it('encuentra puntos, vistas de tablero, zonas y objetos animados', () => {
    expect(Object.keys(campus.puntos)).toEqual(
      expect.arrayContaining(['SPAWN_Jugador', 'INT_HTML_Aula_A1', 'EDIFICIO_HTML']),
    );
    expect(campus.vistas.INT_HTML_Aula_A1.posicion.z).toBeGreaterThan(-6);
    expect(campus.zonas.map((zona) => zona.nombre)).toContain('el edificio HTML');
    expect(campus.animados).toHaveLength(1);
  });

  it('une las mallas estáticas que comparten material y no repite el trabajo', () => {
    expect(campus.mallasFusionadas).toBe(1);
    expect(procesarCampus(campus.escenario)).toBe(campus);
  });
});

function caminar(campus, estado, teclas, segundos, camara) {
  for (let i = 0; i < Math.round(segundos * 60); i++) {
    moverJugador(campus, estado, teclas, camara, 1 / 60);
    animarAvatar(campus.avatar, estado, 1 / 60, false);
  }
}

function camaraMirandoA(x, z) {
  const camara = new THREE.PerspectiveCamera();
  camara.position.set(0, 2, 0);
  camara.lookAt(x, 2, z);
  return camara;
}

describe('objetos que giran', () => {
  it('los engranajes giran sobre su eje delgado, sin meterse en la pared, y alternan el sentido', () => {
    const material = new THREE.MeshStandardMaterial();
    const rueda = (nombre, radio) =>
      malla(nombre, new THREE.CylinderGeometry(radio, radio, 0.3, 24).rotateZ(Math.PI / 2), material);
    const techo = malla('SPIN_Engranaje_Techo', new THREE.CylinderGeometry(0.8, 0.8, 0.2, 24), material);
    const cubo = malla('SPIN_Cubo', new THREE.BoxGeometry(1, 1, 1), material);
    expect(giroDe(rueda('SPIN_JS_Engranaje_1', 1.6))).toEqual({ eje: 'x', velocidad: expect.closeTo(0.6) });
    expect(giroDe(techo).eje).toBe('y');
    expect(giroDe(techo).velocidad).toBeCloseTo(0.9);
    expect(giroDe(cubo)).toEqual({ eje: 'y', velocidad: 0.6 });
    const escena = campusDePrueba();
    escena.add(rueda('SPIN_JS_Engranaje_1', 1.6), rueda('SPIN_JS_Engranaje_2', 1));
    const engranajes = procesarCampus(escena).animados.filter((animado) =>
      /Engranaje/.test(animado.objeto.name),
    );
    expect(engranajes.map((animado) => animado.eje)).toEqual(['x', 'x']);
    expect(engranajes.map((animado) => animado.sentido)).toEqual([1, -1]);
  });
});

describe('movimiento del jugador', () => {
  it('cae hasta el suelo y no atraviesa un muro', () => {
    const campus = procesarCampus(campusDePrueba());
    colocarEnInicio(campus);
    campus.avatar.position.set(0, 2, 0);
    const estado = crearEstadoJugador();
    const camara = new THREE.PerspectiveCamera();
    camara.position.set(-10, 2, 0);
    camara.lookAt(0, 2, 0);
    for (let i = 0; i < 120; i++) moverJugador(campus, estado, new Set(['KeyW']), camara, 1 / 60);
    expect(campus.avatar.position.y).toBeLessThan(0.1);
    expect(campus.avatar.position.x).toBeLessThan(4.5);
    expect(campus.avatar.position.x).toBeGreaterThan(3);
  });
});

describe('vitrina del avatar', () => {
  it('el giro con el raton se suma a la presentacion y se olvida al salir de la vitrina', () => {
    const avatar = new THREE.Group();
    avatar.userData.personaje = { grupo: new THREE.Group() };
    const estado = crearEstadoJugador();
    estado.vuelta = -1;
    avatar.userData.giroManual = 0.7;
    presentarAvatar(avatar, estado, true, 0.05, false);
    expect(avatar.userData.personaje.grupo.rotation.y).toBeCloseTo(0.7);
    presentarAvatar(avatar, estado, false, 0.05, false);
    expect(avatar.userData.personaje.grupo.rotation.y).toBe(0);
    reiniciarGiroManual(avatar);
    expect(avatar.userData.giroManual).toBe(0);
  });
});

describe('colisiones con el campus visible', () => {
  it('no atraviesa un muro visible aunque no tenga pieza de colision', () => {
    const escena = campusDePrueba();
    escena.add(
      malla(
        'Muro_Decorativo',
        new THREE.BoxGeometry(1, 3, 10),
        new THREE.MeshStandardMaterial({ name: 'M_Ladrillo' }),
        [-3, 1.5, 0],
      ),
    );
    const campus = procesarCampus(escena);
    expect(campus.bvhJugador).toBeDefined();
    colocarEnInicio(campus);
    campus.avatar.position.set(0, 0.1, 0);
    const estado = crearEstadoJugador();
    const camara = new THREE.PerspectiveCamera();
    camara.position.set(10, 2, 0);
    camara.lookAt(0, 2, 0);
    for (let i = 0; i < 120; i++) moverJugador(campus, estado, new Set(['KeyW']), camara, 1 / 60);
    expect(campus.avatar.position.x).toBeGreaterThan(-2.5);
    expect(campus.avatar.position.x).toBeLessThan(-1.8);
  });

  it('sube a un anden visible de 24 cm en vez de atravesarlo', () => {
    const escena = campusDePrueba();
    escena.add(
      malla(
        'Plaza_Borde',
        new THREE.BoxGeometry(2, 0.24, 10).translate(0, 0.12, 0),
        new THREE.MeshStandardMaterial({ name: 'M_Ladrillo' }),
        [-3, 0, 0],
      ),
    );
    const campus = procesarCampus(escena);
    colocarEnInicio(campus);
    campus.avatar.position.set(0, 0.1, 0);
    const estado = crearEstadoJugador();
    const camara = new THREE.PerspectiveCamera();
    camara.position.set(10, 2, 0);
    camara.lookAt(0, 2, 0);
    for (let i = 0; i < 120; i++) moverJugador(campus, estado, new Set(['KeyW']), camara, 1 / 60);
    expect(campus.avatar.position.x).toBeLessThan(-2.6);
    expect(campus.avatar.position.y).toBeGreaterThan(0.2);
  });
});

describe('proximidad e interacciones', () => {
  const puntos = {
    INT_HTML_Aula_A1: new THREE.Vector3(0, 0, -4),
    INT_HTML_Aula_A2: new THREE.Vector3(0, 4.2, -4),
    SPAWN_Jugador: new THREE.Vector3(),
  };

  it('encuentra el punto cercano del mismo piso', () => {
    expect(buscarCercano(new THREE.Vector3(0, 0, -3), puntos)).toBe('INT_HTML_Aula_A1');
    expect(buscarCercano(new THREE.Vector3(0, 4.2, -3), puntos)).toBe('INT_HTML_Aula_A2');
    expect(buscarCercano(new THREE.Vector3(0, 0, 3), puntos)).toBeNull();
  });

  it('nombra la zona donde está el jugador', () => {
    const zonas = [{ nombre: 'la plaza central', centro: new THREE.Vector3(), radio: 20 }];
    expect(zonaDe(new THREE.Vector3(1, 0, 1), zonas)).toBe('la plaza central');
    expect(zonaDe(new THREE.Vector3(30, 0, 0), zonas)).toBeNull();
  });

  it('describe el reto H1 y los avisos con buen español', () => {
    expect(describirInteraccion('INT_HTML_Aula_A1')).toMatchObject({
      tipo: 'reto',
      reto: 'H1',
      lugar: 'Aula 1 del edificio HTML',
      accion: 'Empezar el reto H1: De div a semántica',
    });
    expect(describirInteraccion('INT_GENAI_Puerta').lugar).toBe('Entrada del laboratorio de IA');
    expect(describirInteraccion('INT_CSS_Aula_A2').tipo).toBe('aviso');
  });

  it('el aula 2 ofrece H2 y, cuando está superado, H3; el aula 3 ofrece H4', () => {
    expect(describirInteraccion('INT_HTML_Aula_A2')).toMatchObject({
      tipo: 'reto',
      reto: 'H2',
      lugar: 'Aula 2 del edificio HTML',
      accion: 'Empezar el reto H2: La receta del champús',
    });
    expect(describirInteraccion('INT_HTML_Aula_A2', { superados: ['H1', 'H2'] })).toMatchObject({
      reto: 'H3',
      accion: 'Empezar el reto H3: El menú roto',
    });
    expect(describirInteraccion('INT_HTML_Aula_A2', { superados: ['H2', 'H3'] })).toMatchObject({
      reto: 'H3',
      accion: 'Repetir el reto H3: El menú roto',
    });
    expect(describirInteraccion('INT_HTML_Aula_A2', { superados: ['H3'] }).reto).toBe('H2');
    expect(describirInteraccion('INT_HTML_Aula_A3', { superados: ['H1', 'H2', 'H3'] })).toMatchObject({
      reto: 'H4',
      lugar: 'Aula 3 del edificio HTML',
      accion: 'Empezar el reto H4: Dale voz a la foto',
    });
    expect(retoDelPunto('INT_HTML_Puerta')).toBeNull();
  });

  it('las entradas ya no prometen retos para próximos sprints', () => {
    const html = describirInteraccion('INT_HTML_Puerta', { abiertos: ['HTML'] });
    expect(html.aviso).toContain('H2 y H3, en el aula 2');
    expect(html.aviso).toContain('H4, en el aula 3');
    expect(html.aviso).not.toContain('sprint');
    expect(describirInteraccion('INT_CSS_Puerta', { abiertos: ['HTML', 'CSS'] }).aviso).not.toContain(
      'sprint',
    );
  });
});

describe('movimiento natural', () => {
  it('acelera de a poco, corre con Shift y frena sin detenerse en seco', () => {
    const campus = procesarCampus(campusDePrueba());
    colocarEnInicio(campus);
    campus.avatar.position.set(0, 0, 10);
    const estado = crearEstadoJugador();
    const camara = camaraMirandoA(0, 30);
    caminar(campus, estado, new Set(), 0.3, camara);
    caminar(campus, estado, new Set(['KeyW']), 1 / 60, camara);
    expect(estado.rapidez).toBeGreaterThan(0);
    expect(estado.rapidez).toBeLessThan(CAMINAR / 2);
    caminar(campus, estado, new Set(['KeyW']), 1, camara);
    expect(estado.rapidez).toBeCloseTo(CAMINAR, 0);
    caminar(campus, estado, new Set(['KeyW', 'ShiftLeft']), 1, camara);
    expect(estado.rapidez).toBeCloseTo(CORRER, 0);
    caminar(campus, estado, new Set(), 1 / 60, camara);
    expect(estado.rapidez).toBeGreaterThan(CAMINAR);
    caminar(campus, estado, new Set(), 1, camara);
    expect(estado.rapidez).toBeLessThan(0.05);
  });

  it('mueve piernas y brazos en sentidos opuestos al caminar', () => {
    const campus = procesarCampus(campusDePrueba());
    colocarEnInicio(campus);
    campus.avatar.position.set(0, 0, 10);
    const estado = crearEstadoJugador();
    caminar(campus, estado, new Set(['KeyW']), 0.9, camaraMirandoA(0, 30));
    const { brazos, cuerpo } = campus.avatar.userData.partes;
    expect(Math.abs(brazos[0].rotation.x)).toBeGreaterThan(0.01);
    expect(cuerpo.rotation.x).toBeGreaterThan(0);
  });

  it('baja una rampa pegado al suelo, sin pequeños saltos', () => {
    const escena = campusDePrueba();
    const rampa = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 10).rotateX(-Math.PI / 2).rotateX(-0.5),
      new THREE.MeshStandardMaterial(),
    );
    rampa.name = 'WALK_Rampa';
    rampa.position.set(-20, 2.4, 0);
    escena.add(rampa);
    const campus = procesarCampus(escena);
    colocarEnInicio(campus);
    campus.avatar.position.set(-20, 4.5, 3.6);
    const estado = crearEstadoJugador();
    const camara = camaraMirandoA(0, -30);
    caminar(campus, estado, new Set(), 0.5, camara);
    let despegues = 0;
    for (let i = 0; i < 60; i++) {
      caminar(campus, estado, new Set(['KeyW']), 1 / 60, camara);
      if (!estado.enSuelo) despegues++;
    }
    expect(campus.avatar.position.z).toBeLessThan(2);
    expect(campus.avatar.position.y).toBeLessThan(3.5);
    expect(despegues).toBe(0);
  });

  it('no toma el error de redondeo de un choque como suelo', () => {
    expect(tocaElSuelo(1e-9, 0, 1 / 60)).toBe(false);
    expect(tocaElSuelo(0.0027, -0.16, 1 / 60)).toBe(true);
    expect(tocaElSuelo(0.0004, -0.16, 1 / 60)).toBe(false);
  });

  it('cae al suelo al pasar el borde de una plataforma, sin caminar en el aire', () => {
    const escena = campusDePrueba();
    const plataforma = new THREE.Mesh(new THREE.BoxGeometry(6, 2, 6), new THREE.MeshStandardMaterial());
    plataforma.name = 'WALK_Plataforma';
    plataforma.position.set(-20, 1, 20);
    escena.add(plataforma);
    const campus = procesarCampus(escena);
    colocarEnInicio(campus);
    campus.avatar.position.set(-20, 2.2, 20);
    const estado = crearEstadoJugador();
    const camara = camaraMirandoA(0, 60);
    caminar(campus, estado, new Set(), 0.5, camara);
    expect(campus.avatar.position.y).toBeGreaterThan(1.9);
    caminar(campus, estado, new Set(['KeyW']), 3, camara);
    expect(campus.avatar.position.z).toBeGreaterThan(23.5);
    expect(campus.avatar.position.y).toBeLessThan(0.1);
  });

  it('sube escalones de hasta 45 cm caminando, sin quedarse trabado', () => {
    for (const alto of [0.3, 0.38, 0.45]) {
      const escena = campusDePrueba();
      escena.add(
        malla('WALK_Escalon', new THREE.BoxGeometry(6, alto, 6), new THREE.MeshStandardMaterial(), [
          -30,
          alto / 2,
          -6,
        ]),
      );
      const campus = procesarCampus(escena);
      campus.avatar.position.set(-30, 0, 0);
      const estado = crearEstadoJugador();
      const camara = camaraMirandoA(0, -100);
      caminar(campus, estado, new Set(), 0.3, camara);
      caminar(campus, estado, new Set(['KeyW']), 2.2, camara);
      expect(campus.avatar.position.y).toBeCloseTo(alto, 1);
      expect(campus.avatar.position.z).toBeLessThan(-3.5);
    }
  });

  it('no trepa un muro más alto que un escalón', () => {
    const escena = campusDePrueba();
    escena.add(
      malla(
        'COL_Muro_Bajo',
        new THREE.BoxGeometry(6, 0.7, 6),
        new THREE.MeshStandardMaterial(),
        [-30, 0.35, -6],
      ),
    );
    const campus = procesarCampus(escena);
    campus.avatar.position.set(-30, 0, 0);
    const estado = crearEstadoJugador();
    const camara = camaraMirandoA(0, -100);
    caminar(campus, estado, new Set(), 0.3, camara);
    caminar(campus, estado, new Set(['KeyW']), 2.2, camara);
    expect(campus.avatar.position.y).toBeLessThan(0.1);
    expect(campus.avatar.position.z).toBeGreaterThan(-3);
  });

  it('sube una escalera inclinada casi tan rápido como en plano', () => {
    const recorrido = (conRampa) => {
      const escena = campusDePrueba();
      if (conRampa) {
        const rampa = malla(
          'WALK_Escalera',
          new THREE.PlaneGeometry(4, 8).rotateX(-Math.PI / 2).rotateX(0.61),
          new THREE.MeshStandardMaterial(),
          [-40, 2.29, -5],
        );
        escena.add(rampa);
      }
      const campus = procesarCampus(escena);
      campus.avatar.position.set(-40, 0, -1.5);
      const estado = crearEstadoJugador();
      const camara = camaraMirandoA(0, -100);
      caminar(campus, estado, new Set(), 0.3, camara);
      caminar(campus, estado, new Set(['KeyW']), 2.5, camara);
      return campus.avatar.position.clone();
    };
    const plano = recorrido(false);
    const subida = recorrido(true);
    expect(subida.y).toBeGreaterThan(2);
    expect(-1.5 - subida.z).toBeGreaterThan(0.85 * (-1.5 - plano.z));
  });

  it('no deja salir del campus y avisa al llegar al borde', () => {
    const escena = campusDePrueba();
    escena.add(
      malla(
        'WALK_Afueras',
        new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2),
        new THREE.MeshStandardMaterial(),
        [0, -0.001, 0],
      ),
    );
    const campus = procesarCampus(escena);
    colocarEnInicio(campus);
    campus.avatar.position.set(0, 0, CENTRO_DEL_LIMITE.z + LIMITE - 3);
    const estado = crearEstadoJugador();
    const camara = camaraMirandoA(0, 400);
    caminar(campus, estado, new Set(['KeyW', 'ShiftLeft']), 3, camara);
    const { x, z } = campus.avatar.position;
    expect(Math.hypot(x - CENTRO_DEL_LIMITE.x, z - CENTRO_DEL_LIMITE.z)).toBeLessThanOrEqual(LIMITE + 1e-6);
    expect(estado.enElBorde).toBe(true);
  });

  it('deja llegar hasta el primer samán de la entrada y no mucho más allá', () => {
    const distancia = (x, z) => Math.hypot(x - CENTRO_DEL_LIMITE.x, z - CENTRO_DEL_LIMITE.z);
    expect(distancia(4, 64)).toBeLessThan(LIMITE);
    expect(CENTRO_DEL_LIMITE.z + LIMITE).toBeLessThan(68);
    for (const [x, z] of [
      [-42.6, -58.6],
      [43.6, -59.6],
      [55.6, 15],
      [-54, 13.4],
    ])
      expect(distancia(x, z)).toBeLessThan(LIMITE);
  });
});
