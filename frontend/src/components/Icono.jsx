// Íconos del menú, dibujados con SVG (líneas). Así no hace falta ninguna
// librería extra y se ven nítidos en cualquier tamaño.
// "currentColor" hace que tomen el color del texto que los rodea.
//
// Recibe por props:
//  - nombre: cuál ícono ('inventario', 'historial', 'salir'...)
//  - className: clases extra (por ejemplo, para que gire)
const TRAZOS = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  contraer: 'M15 18l-6-6 6-6',
  expandir: 'M9 18l6-6-6-6',
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  inventario: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
  movimientos: 'M4 7h14M14 3l4 4-4 4M20 17H6M10 13l-4 4 4 4',
  historial: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM12 7v5l3 2',
  usuarios:
    'M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 1 0 0 7zM22 20v-1a4 4 0 0 0-3-3.9M16 4.1a3.5 3.5 0 0 1 0 6.8',
  empresas: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4',
  actualizar: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  descargar: 'M12 3v12M7 10l5 5 5-5M5 21h14',
  salir: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3',
}

function Icono({ nombre, className = '' }) {
  return (
    <svg
      className={`icono ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true" // es decoración: el texto del botón ya dice qué es
    >
      <path d={TRAZOS[nombre]} />
    </svg>
  )
}

export default Icono