import { useEffect, useRef, useState } from 'react';
import { ejecutarEnSandbox, mostrarVistaPrevia } from '../ejecucion/sandbox.js';
import { evaluar } from '../evaluador/plantillas.js';
import { componerRetroalimentacion } from '../retroalimentacion/mensajes.js';
import { elegirVariante } from './banco.js';

export function baseDeVariante(reto, variante) {
  return { ...reto.base, ...(variante?.base ?? {}) };
}

export function useControladorReto({ reto, progreso, alSuperar }) {
  const conVariantes = Boolean(reto.variantes?.length);
  const [variante, setVariante] = useState(() => elegirVariante(reto.variantes));
  const [averiado, setAveriado] = useState(false);
  const [cortes, setCortes] = useState(0);
  const base = conVariantes && averiado ? baseDeVariante(reto, variante) : reto.base;
  const [codigo, setCodigo] = useState(reto.base[reto.editable]);
  const [parte, setParte] = useState(0);
  const [retro, setRetro] = useState(null);
  const [superado, setSuperado] = useState(false);
  const [transicion, setTransicion] = useState(false);
  const [fallos, setFallos] = useState(0);
  const vistaPrevia = useRef(null);
  const espera = useRef(null);
  const ejecutando = useRef(false);
  const opciones = { etiquetas: reto.editable === 'html' };

  const completo = (texto) => ({ ...base, [reto.editable]: texto });
  const previsualizar = (texto) => mostrarVistaPrevia(vistaPrevia.current, completo(texto), opciones);

  useEffect(() => {
    mostrarVistaPrevia(vistaPrevia.current, reto.base, { etiquetas: reto.editable === 'html' });
    return () => clearTimeout(espera.current);
  }, [reto]);

  function mostrarVariante(eleccion) {
    const rota = baseDeVariante(reto, eleccion);
    clearTimeout(espera.current);
    setCodigo(rota[reto.editable]);
    mostrarVistaPrevia(vistaPrevia.current, rota, opciones);
  }

  function averiar() {
    if (!conVariantes) return;
    setAveriado(true);
    setCortes((previos) => Math.max(previos, 1));
    mostrarVariante(variante);
  }

  function escribir(texto) {
    setCodigo(texto);
    if (reto.editable === 'js' || ejecutando.current) return;
    clearTimeout(espera.current);
    espera.current = setTimeout(() => previsualizar(texto), 300);
  }

  async function ejecutar() {
    if (ejecutando.current || transicion || (conVariantes && !averiado)) return;
    ejecutando.current = true;
    clearTimeout(espera.current);
    const criterios = reto.partes.slice(0, parte + 1).flatMap((p) => p.criterios);
    try {
      const { documento, ventana, errores } = await ejecutarEnSandbox(vistaPrevia.current, completo(codigo));
      const nueva = componerRetroalimentacion(
        evaluar(documento, criterios, ventana),
        errores,
        reto.partes[parte].exito,
      );
      if (reto.editable !== 'js') previsualizar(codigo);
      if (nueva.aprobado && parte < reto.partes.length - 1) {
        setParte(parte + 1);
        setFallos(0);
        setTransicion(true);
      } else if (nueva.aprobado) {
        progreso.marcarSuperado(reto.id);
        setSuperado(true);
        alSuperar();
      } else {
        setFallos(fallos + 1);
      }
      setRetro(nueva);
    } catch (error) {
      setFallos(fallos + 1);
      setRetro({ aprobado: false, mensajes: [error.message] });
    } finally {
      ejecutando.current = false;
    }
  }

  function continuar() {
    setTransicion(false);
    setRetro(null);
  }

  function reiniciar() {
    clearTimeout(espera.current);
    setParte(0);
    setRetro(null);
    setSuperado(false);
    setTransicion(false);
    setFallos(0);
    if (conVariantes && averiado) {
      const otra = elegirVariante(reto.variantes, variante);
      setVariante(otra);
      setCortes((previos) => previos + 1);
      mostrarVariante(otra);
      return;
    }
    setCodigo(reto.base[reto.editable]);
    mostrarVistaPrevia(vistaPrevia.current, reto.base, opciones);
  }

  return {
    codigo,
    parte,
    retro,
    superado,
    transicion,
    fallos,
    vistaPrevia,
    conVariantes,
    variante,
    averiado,
    cortes,
    averiar,
    escribir,
    ejecutar,
    continuar,
    reiniciar,
  };
}
