import { useRef } from 'react';

export default function Editor({ codigo, archivo = 'codigo.txt', alEscribir }) {
  const fondo = useRef(null);
  const lineas = codigo.split('\n');
  return (
    <div className="editor">
      <div className="editor-barra" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{archivo}</span>
      </div>
      <div className="editor-cuerpo">
        <pre ref={fondo} className="editor-fondo" aria-hidden="true">
          {lineas.map((linea, i) => (
            <span key={i} className="editor-linea">
              {linea || ' '}
            </span>
          ))}
        </pre>
        <label htmlFor="editor" className="visually-hidden">
          Código
        </label>
        <textarea
          id="editor"
          spellCheck={false}
          value={codigo}
          onChange={(evento) => alEscribir(evento.target.value)}
          onScroll={(evento) => {
            if (fondo.current) fondo.current.scrollTop = evento.target.scrollTop;
          }}
        />
      </div>
    </div>
  );
}
