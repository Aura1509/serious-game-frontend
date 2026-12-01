const DIBUJOS = {
  lugar: (
    <>
      <path className="suave" d="M12 21.5c-4.2-4.4-7-8-7-11.6a7 7 0 0 1 14 0c0 3.6-2.8 7.2-7 11.6z" />
      <circle cx="12" cy="9.9" r="2.6" />
    </>
  ),
  objetivo: (
    <>
      <path d="M6 21V3.5" />
      <path className="suave" d="M6 4.5h12l-2.8 4.2L18 13H6" />
    </>
  ),
  medalla: (
    <>
      <path d="M8 2.8l3 6M16 2.8l-3 6" />
      <circle className="suave" cx="12" cy="15" r="6.2" />
      <path d="M12 12.2v5.6M9.6 15h4.8" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  cerrar: <path d="M6 6l12 12M18 6 6 18" />,
  ayuda: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.7v.4M12 17h.01" />
    </>
  ),
  robot: (
    <>
      <rect className="suave" x="4.5" y="8" width="15" height="11" rx="3.5" />
      <path d="M12 8V5.3" />
      <circle cx="12" cy="4.2" r="1.1" />
      <circle className="relleno" cx="9.3" cy="13.4" r="0.7" />
      <circle className="relleno" cx="14.7" cy="13.4" r="0.7" />
    </>
  ),
  girarIzquierda: (
    <>
      <path d="M4.6 13.3A7.5 7.5 0 1 0 6.26 7.18" />
      <path d="M9.74 6.87 6.26 7.18 5.95 3.69" />
    </>
  ),
  girarDerecha: (
    <>
      <path d="M19.4 13.3A7.5 7.5 0 1 1 17.74 7.18" />
      <path d="M14.26 6.87 17.74 7.18 18.05 3.69" />
    </>
  ),
  sol: (
    <>
      <circle className="suave" cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.4 5.4 7 7M17 17l1.6 1.6M5.4 18.6 7 17M17 7l1.6-1.6" />
    </>
  ),
  luna: <path className="suave" d="M19.6 14.8A8.2 8.2 0 0 1 9.2 4.4a8.2 8.2 0 1 0 10.4 10.4z" />,
  pausa: <path d="M9 6v12M15 6v12" strokeWidth="3.2" />,
  reanudar: <path className="relleno" d="M8 6v12l10-6z" />,
  altavoz: (
    <>
      <path className="suave" d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" />
      <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8" />
    </>
  ),
  detener: <rect className="suave" x="6.5" y="6.5" width="11" height="11" rx="2" />,
};

export default function Icono({ nombre }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {DIBUJOS[nombre]}
    </svg>
  );
}
