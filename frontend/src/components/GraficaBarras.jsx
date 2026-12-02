// (Versión 3) Gráfica de barras hecha a mano con SVG (sin librerías).
// SVG dibuja con coordenadas: (0,0) es la esquina de arriba a la izquierda
// y "y" crece hacia ABAJO, por eso las barras se dibujan desde la base.
//
// Recibe por props:
//  - titulo: nombre de la gráfica ("Entradas")
//  - datos: [{ etiqueta, nombreLargo, valor }] una barra por elemento
//  - color: color de las barras (una variable CSS)
//  - formato: función que convierte un número en texto ("12", "$ 40.000")
//  - cadaCuanto: cada cuántas barras (como mínimo) se escribe la etiqueta de abajo
//    (con 24 o 30 barras no caben todas)
//  - enteros: true si los valores son unidades (el eje sin decimales)
//  - alto: alto del dibujo en píxeles (por defecto 220)
import { useEffect, useRef, useState } from 'react'

// Medidas del dibujo en píxeles. El ancho se mide en vivo (ver abajo) para
// que las letras siempre tengan el mismo tamaño, sea la gráfica ancha o angosta.
// El alto llega por props (ALTO es una variable más abajo).
const IZQUIERDA = 56 // espacio para los números del eje
const ABAJO = 28 // espacio para las etiquetas de abajo
const ARRIBA = 12

// Un máximo "redondo" para el eje: 7 -> 8, 132 -> 150, 4800 -> 5000
// Con "enteros", además se sube hasta un múltiplo de 4 para que las 4
// divisiones del eje sean números enteros (nada de "2,25 unidades").
function maximoRedondo(valor, enteros) {
  if (valor <= 0) return 4
  const potencia = 10 ** Math.floor(Math.log10(valor))
  let maximo = 10 * potencia
  for (const paso of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    if (paso * potencia >= valor) {
      maximo = paso * potencia
      break
    }
  }
  return enteros ? Math.ceil(maximo / 4) * 4 : maximo
}

function GraficaBarras({ titulo, datos, color, formato, cadaCuanto = 1, enteros = false, alto: ALTO = 220 }) {
  // Barra que tiene el mouse (o el foco del teclado) encima
  const [activa, setActiva] = useState(null)

  // Ancho real de la gráfica en pantalla. ResizeObserver avisa cada vez
  // que cambia (al girar el celular, contraer el menú, achicar la ventana).
  const caja = useRef(null)
  const [ancho, setAncho] = useState(600)
  useEffect(() => {
    const observador = new ResizeObserver(([entrada]) => {
      setAncho(Math.max(280, Math.round(entrada.contentRect.width)))
    })
    observador.observe(caja.current)
    return () => observador.disconnect()
  }, [])

  const maximo = maximoRedondo(Math.max(...datos.map((d) => d.valor)), enteros)
  const altoUtil = ALTO - ARRIBA - ABAJO
  const anchoUtil = ancho - IZQUIERDA
  const columna = anchoUtil / datos.length
  const grosor = Math.max(4, Math.min(28, columna * 0.6)) // barras delgadas
  // Las etiquetas de abajo necesitan unos 50px cada una: en pantallas
  // angostas se escriben más espaciadas para que no se monten
  const salto = Math.max(cadaCuanto, Math.ceil(50 / columna))
  const y = (valor) => ARRIBA + altoUtil - (valor / maximo) * altoUtil

  // 4 líneas guía: 0, 1/4, 2/4, 3/4 y el máximo
  const guias = [0, 0.25, 0.5, 0.75, 1].map((f) => f * maximo)

  const sinDatos = datos.every((d) => d.valor === 0)
  const detalle = activa !== null ? datos[activa] : null

  return (
    <figure className="grafica" ref={caja}>
      <figcaption className="grafica__titulo">
        {titulo}
        {/* Lo que dice la barra señalada (o una pista si no hay ninguna) */}
        <span className="grafica__detalle" aria-live="polite">
          {detalle
            ? `${detalle.nombreLargo}: ${formato(detalle.valor)}`
            : sinDatos
              ? 'Sin movimientos en este periodo'
              : 'Señala una barra para ver su valor'}
        </span>
      </figcaption>

      <svg
        className="grafica__svg"
        width={ancho}
        height={ALTO}
        viewBox={`0 0 ${ancho} ${ALTO}`}
        role="img"
        aria-label={`${titulo}: gráfica de barras`}
        onMouseLeave={() => setActiva(null)}
      >
        {/* Líneas guía y números del eje (grises, para no competir con las barras) */}
        {guias.map((valor) => (
          <g key={valor}>
            <line className="grafica__guia" x1={IZQUIERDA} x2={ancho} y1={y(valor)} y2={y(valor)} />
            <text className="grafica__eje" x={IZQUIERDA - 8} y={y(valor) + 4} textAnchor="end">
              {formato(valor, true)}
            </text>
          </g>
        ))}

        {datos.map((d, i) => {
          const centro = IZQUIERDA + columna * i + columna / 2
          const alto = (d.valor / maximo) * altoUtil
          const radio = Math.min(4, grosor / 2, alto) // punta redondeada
          const x = centro - grosor / 2
          const base = ARRIBA + altoUtil
          // Barra con las esquinas de ARRIBA redondeadas y la base recta
          const camino =
            alto > 0
              ? `M${x},${base} V${base - alto + radio} Q${x},${base - alto} ${x + radio},${base - alto}
                 H${x + grosor - radio} Q${x + grosor},${base - alto} ${x + grosor},${base - alto + radio} V${base} Z`
              : null

          return (
            <g
              key={d.etiqueta}
              className={activa === i ? 'grafica__barra grafica__barra--activa' : 'grafica__barra'}
              onMouseEnter={() => setActiva(i)}
              onFocus={() => setActiva(i)}
              onBlur={() => setActiva(null)}
              tabIndex={0}
              aria-label={`${d.nombreLargo}: ${formato(d.valor)}`}
            >
              {/* Zona invisible más grande que la barra: así es fácil señalarla */}
              <rect x={centro - columna / 2} y={ARRIBA} width={columna} height={altoUtil} fill="transparent" />
              {camino && <path d={camino} fill={color} />}
              {/* Etiqueta de abajo, solo cada "salto" barras */}
              {i % salto === 0 && (
                <text className="grafica__eje" x={centro} y={ALTO - 8} textAnchor="middle">
                  {d.etiqueta}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      {/* Los mismos datos en tabla (para leer los números exactos y para
          lectores de pantalla) */}
      <details className="grafica__tabla">
        <summary>Ver como tabla</summary>
        <table className="tabla">
          <thead>
            <tr>
              <th>Periodo</th>
              <th>{titulo}</th>
            </tr>
          </thead>
          <tbody>
            {datos.map((d) => (
              <tr key={d.etiqueta}>
                <td>{d.nombreLargo}</td>
                <td>{formato(d.valor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

export default GraficaBarras