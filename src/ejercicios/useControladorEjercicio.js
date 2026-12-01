import { useEffect, useRef, useState } from 'react';
import { ejecutarEnSandbox, mostrarVistaPrevia } from '../ejecucion/sandbox.js';
import { evaluar } from '../evaluador/plantillas.js';
import { componerRetroalimentacion } from '../retroalimentacion/mensajes.js';

export function useControladorEjercicio({ ejercicio, progreso, alSuperar }) {
  const inicial = ejercicio.base[ejercicio.editable];
  const [codigo, setCodigo] = useState(inicial);
  const [retro, setRetro] = useState(null);
  const [superado, setSuperado] = useState(false);
  const vistaPrevia = useRef(null);
  const espera = useRef(null);
  const ejecutando = useRef(false);

  const completo = (texto) => ({ ...ejercicio.base, [ejercicio.editable]: texto });
  const previsualizar = (texto) => mostrarVistaPrevia(vistaPrevia.current, completo(texto));

  useEffect(() => {
    mostrarVistaPrevia(vistaPrevia.current, ejercicio.base);
    return () => clearTimeout(espera.current);
  }, [ejercicio]);

  function escribir(texto) {
    setCodigo(texto);
    if (ejercicio.editable === 'js' || ejecutando.current) return;
    clearTimeout(espera.current);
    espera.current = setTimeout(() => previsualizar(texto), 300);
  }

  async function ejecutar() {
    if (ejecutando.current) return;
    ejecutando.current = true;
    clearTimeout(espera.current);
    try {
      const { documento, ventana, errores } = await ejecutarEnSandbox(vistaPrevia.current, completo(codigo));
      const nueva = componerRetroalimentacion(
        evaluar(documento, ejercicio.criterios, ventana),
        errores,
        ejercicio.exito,
      );
      if (ejercicio.editable !== 'js') previsualizar(codigo);
      if (nueva.aprobado && !superado) {
        progreso.marcarAyuda(ejercicio.id);
        alSuperar();
      }
      setSuperado(nueva.aprobado);
      setRetro(nueva);
    } catch (error) {
      setRetro({ aprobado: false, mensajes: [error.message] });
    } finally {
      ejecutando.current = false;
    }
  }

  function reiniciar() {
    clearTimeout(espera.current);
    setCodigo(inicial);
    setRetro(null);
    setSuperado(false);
    mostrarVistaPrevia(vistaPrevia.current, ejercicio.base);
  }

  return { codigo, retro, superado, vistaPrevia, escribir, ejecutar, reiniciar };
}
