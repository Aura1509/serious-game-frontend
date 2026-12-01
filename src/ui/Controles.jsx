const CONTROLES = [
  ['W A S D o flechas', 'Moverte por el campus'],
  ['Mantener Shift', 'Correr, o caminar si activaste Correr siempre'],
  ['Espacio', 'Saltar, o hablar si estás junto a una persona'],
  ['Arrastrar con el ratón, Q y E, o Girar en el menú', 'Girar la cámara'],
  ['Rueda del ratón, o las teclas + y -', 'Acercar o alejar la cámara'],
  ['X', 'Despedir al robot hasta que lo llames con R'],
  ['Enter', 'Interactuar, entrar a un aula o sentarte'],
  ['Escape', 'Salir del reto o terminar una conversación'],
  ['R', 'Pedirle un consejo al robot'],
  ['H', 'Abrir la ayuda'],
  ['N', 'Cambiar entre el día y la noche, también desde el menú'],
  ['Pausar animaciones, en el menú', 'Detener el movimiento decorativo del campus'],
];

export default function Controles() {
  return (
    <>
      <dl className="controles">
        {CONTROLES.map(([tecla, accion]) => (
          <div key={tecla}>
            <dt>{tecla}</dt>
            <dd>{accion}</dd>
          </div>
        ))}
      </dl>
      <p className="nota">
        Las teclas funcionan cuando el campus tiene el foco: haz clic en él o llega con Tab.
      </p>
    </>
  );
}
