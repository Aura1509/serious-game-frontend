import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { repartirFaroles, ubicarFaroles } from '../src/escena/faroles.js';
import {
  DURACION_DEL_DIA,
  HORA_INICIAL,
  avanzarReloj,
  cieloPorHora,
  crearReloj,
  direccionDelSol,
  esDeNoche,
  horaDeJuego,
  horaFija,
  lunaPorHora,
  modoDeHorario,
  solPorHora,
} from '../src/escena/horario.js';

const luminancia = (color) => 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
const direccion = (astro) => direccionDelSol(astro.elevacion, astro.azimut);

function avanzar(reloj, segundos, modo) {
  for (let i = 0; i < Math.round(segundos * 60); i++) avanzarReloj(reloj, 1 / 60, modo);
}

describe('hora de juego', () => {
  it('empieza a las 9, avanza con los segundos reales y vuelve a empezar cada día', () => {
    expect(horaDeJuego(0)).toBe(HORA_INICIAL);
    expect(horaDeJuego(DURACION_DEL_DIA / 24)).toBeCloseTo(10);
    expect(horaDeJuego(DURACION_DEL_DIA / 2)).toBeCloseTo(21);
    expect(horaDeJuego(DURACION_DEL_DIA)).toBeCloseTo(HORA_INICIAL);
    expect(horaDeJuego(DURACION_DEL_DIA * 0.75, 0)).toBeCloseTo(18);
    for (const segundos of [0, 100, 500, 959, 2000, 100000]) {
      const hora = horaDeJuego(segundos);
      expect(hora).toBeGreaterThanOrEqual(0);
      expect(hora).toBeLessThan(24);
    }
  });
});

describe('sol', () => {
  it('sale hacia las 6, está alto a mediodía y se pone hacia las 18', () => {
    expect(solPorHora(6).elevacion).toBeCloseTo(0, 5);
    expect(solPorHora(9).elevacion).toBeGreaterThan(0.5);
    expect(solPorHora(12).elevacion).toBeGreaterThan(solPorHora(9).elevacion);
    expect(solPorHora(18).elevacion).toBeCloseTo(0, 5);
    expect(solPorHora(0).elevacion).toBeLessThan(0);
    expect(solPorHora(22).elevacion).toBeLessThan(0);
  });

  it('cruza el cielo de un lado al otro', () => {
    expect(direccion(solPorHora(7)).dot(direccion(solPorHora(17)))).toBeLessThan(0);
    expect(direccion(solPorHora(12)).y).toBeGreaterThan(0.9);
  });

  it('se apaga de noche y se vuelve cálido al atardecer', () => {
    expect(solPorHora(12).intensidad).toBe(1);
    expect(solPorHora(21).intensidad).toBe(0);
    expect(solPorHora(3).intensidad).toBe(0);
    const tarde = solPorHora(17.5);
    expect(tarde.intensidad).toBeGreaterThan(0);
    expect(tarde.intensidad).toBeLessThan(1);
    expect(tarde.color.r).toBeGreaterThan(tarde.color.b * 1.5);
  });

  it('deja una luna azulada que solo ilumina de noche', () => {
    expect(lunaPorHora(0).intensidad).toBe(1);
    expect(lunaPorHora(12).intensidad).toBe(0);
    expect(lunaPorHora(0).color.b).toBeGreaterThan(lunaPorHora(0).color.r);
    expect(direccion(lunaPorHora(0)).y).toBeGreaterThan(0.9);
  });
});

describe('cielo', () => {
  it('muestra estrellas y luces artificiales solo de noche, con transiciones suaves', () => {
    expect(cieloPorHora(12).estrellas).toBe(0);
    expect(cieloPorHora(12).artificial).toBe(0);
    expect(cieloPorHora(0).estrellas).toBe(1);
    expect(cieloPorHora(22).artificial).toBe(1);
    const alba = cieloPorHora(6);
    expect(alba.estrellas).toBeGreaterThan(0);
    expect(alba.estrellas).toBeLessThan(1);
    const ocaso = cieloPorHora(18);
    expect(ocaso.artificial).toBeGreaterThan(0);
    expect(ocaso.artificial).toBeLessThan(1);
  });

  it('oscurece el cielo, la bruma y la luz ambiente de noche', () => {
    const dia = cieloPorHora(12);
    const noche = cieloPorHora(23);
    expect(noche.ambiente).toBeLessThan(dia.ambiente);
    expect(luminancia(noche.cenit)).toBeLessThan(luminancia(dia.cenit));
    expect(luminancia(noche.horizonte)).toBeLessThan(luminancia(dia.horizonte));
    expect(luminancia(noche.bruma)).toBeLessThan(luminancia(dia.bruma));
    expect(cieloPorHora(24.5).estrellas).toBe(cieloPorHora(0.5).estrellas);
  });
});

describe('modos', () => {
  it('fija la hora de cada modo y deja correr el ciclo', () => {
    expect(horaFija('manana')).toBe(10);
    expect(horaFija('tarde')).toBe(17.5);
    expect(horaFija('noche')).toBe(21);
    expect(horaFija('ciclo')).toBeNull();
    expect(horaFija('otro')).toBeNull();
    expect(modoDeHorario('noche')).toBe('noche');
    expect(modoDeHorario('cualquiera')).toBe('ciclo');
  });

  it('distingue el día de la noche', () => {
    expect(esDeNoche(21)).toBe(true);
    expect(esDeNoche(3)).toBe(true);
    expect(esDeNoche(12)).toBe(false);
    expect(esDeNoche(6)).toBe(false);
    expect(esDeNoche(30)).toBe(false);
  });
});

describe('reloj de la escena', () => {
  it('avanza con el tiempo en el ciclo', () => {
    const reloj = crearReloj('ciclo');
    expect(reloj.hora).toBe(HORA_INICIAL);
    avanzar(reloj, 40, 'ciclo');
    expect(reloj.hora).toBeCloseTo(10, 1);
    expect(reloj.sol.intensidad).toBe(1);
    expect(reloj.cielo.estrellas).toBe(0);
  });

  it('pasa a la hora fija en menos de dos segundos y con suavidad', () => {
    const reloj = crearReloj('ciclo');
    avanzarReloj(reloj, 1 / 60, 'noche');
    expect(reloj.hora).toBeGreaterThan(HORA_INICIAL);
    expect(reloj.hora).toBeLessThan(HORA_INICIAL + 1);
    avanzar(reloj, 0.75, 'noche');
    expect(reloj.hora).toBeGreaterThan(12);
    expect(reloj.hora).toBeLessThan(20);
    avanzar(reloj, 1.25, 'noche');
    expect(reloj.hora).toBe(21);
    expect(reloj.cielo.estrellas).toBe(1);
    expect(reloj.sol.intensidad).toBe(0);
    expect(reloj.luna.intensidad).toBeGreaterThan(0);
  });

  it('empieza en la hora del modo guardado y respeta una hora forzada', () => {
    const reloj = crearReloj('noche');
    expect(reloj.hora).toBe(21);
    reloj.forzada = 13;
    avanzarReloj(reloj, 1 / 60);
    expect(reloj.hora).toBe(13);
    expect(reloj.cielo.artificial).toBe(0);
  });
});

describe('luces de noche', () => {
  it('ubica cada farol en su cabeza emisiva', () => {
    const escena = new THREE.Group();
    const farol = new THREE.Group();
    farol.name = 'Farol_1';
    const poste = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 4, 0.2).translate(0, 2, 0),
      new THREE.MeshStandardMaterial({ name: 'M_Paleta' }),
    );
    const cabeza = new THREE.Mesh(
      new THREE.SphereGeometry(0.3),
      new THREE.MeshStandardMaterial({ name: 'M_Paleta_Emisivo' }),
    );
    cabeza.position.y = 4;
    cabeza.visible = false;
    farol.add(poste, cabeza);
    farol.position.set(10, 0, -5);
    const colision = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1));
    colision.name = 'COL_Farol_1';
    escena.add(farol, colision);
    escena.updateMatrixWorld(true);
    const faroles = ubicarFaroles(escena);
    expect(faroles).toHaveLength(1);
    expect(faroles[0].x).toBeCloseTo(10);
    expect(faroles[0].y).toBeCloseTo(4);
    expect(faroles[0].z).toBeCloseTo(-5);
  });

  it('reparte las luces entre los faroles cercanos con fundidos, sin saltos', () => {
    const estados = [
      { farol: -1, nivel: 0 },
      { farol: -1, nivel: 0 },
    ];
    repartirFaroles(estados, [0, 1, 2, 3], 2, 0.3);
    expect(estados.map((estado) => estado.farol)).toEqual([0, 1]);
    repartirFaroles(estados, [0, 1, 2, 3], 2, 1);
    expect(estados.map((estado) => estado.nivel)).toEqual([1, 1]);
    repartirFaroles(estados, [2, 0, 1, 3], 2, 0.3);
    expect(estados[1].farol).toBe(1);
    expect(estados[1].nivel).toBeCloseTo(0.5);
    repartirFaroles(estados, [2, 0, 1, 3], 2, 0.3);
    expect(estados[1].farol).toBe(2);
    expect(estados[1].nivel).toBe(0);
    repartirFaroles(estados, [2, 0, 1, 3], 2, 0.3);
    expect(estados[1].nivel).toBeCloseTo(0.5);
    expect(estados[0]).toEqual({ farol: 0, nivel: 1 });
  });
});
