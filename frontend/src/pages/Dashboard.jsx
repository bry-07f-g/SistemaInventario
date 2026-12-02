import { useState } from 'react'
import GraficaBarras from '../components/GraficaBarras.jsx'
import { PERIODOS, puedeVerIngresos, resumir } from '../utils/dashboard.js'
import { formatoMoneda, MONEDAS } from '../utils/dinero.js'

// Alto de cada gráfica: bajito para que el Dashboard quepa sin scroll
const ALTO_GRAFICA = 195

// Números enteros con punto de miles: 1.234
const entero = new Intl.NumberFormat('es-CO')

// (Versión 3) Pantalla de inicio: gráficas de la empresa elegida en el
// menú. Todo se calcula con el historial que ya está cargado (funciona
// también sin internet).
// Recibe por props:
//  - movimientos: el historial de la empresa elegida
//  - tasa: pesos por 1 dólar de hoy (o null), para convertir los ingresos
function Dashboard({ movimientos, tasa }) {
  // Filtros: periodo (hoy, semana, mes) y moneda de los ingresos
  const [periodo, setPeriodo] = useState('semana')
  const [moneda, setMoneda] = useState('COP')

  const { cajitas, totales, sinPrecio, sinTasa } = resumir(movimientos, periodo, moneda, tasa)
  const conIngresos = puedeVerIngresos(movimientos)

  // Con 24 o 30 barras no caben todas las etiquetas de abajo
  const cadaCuanto = periodo === 'hoy' ? 3 : periodo === 'mes' ? 5 : 1

  // Formatos para las gráficas. "corto" se usa en el eje: $ 1,2 M
  const unidades = (valor) => entero.format(valor)
  const dinero = (valor, corto) =>
    corto
      ? new Intl.NumberFormat('es-CO', {
          style: 'currency',
          currency: moneda,
          notation: 'compact',
          maximumFractionDigits: 1,
        }).format(valor)
      : formatoMoneda(valor, moneda)

  // Convierte las cajitas en los datos de UNA gráfica
  const serie = (campo) => cajitas.map((c) => ({ etiqueta: c.etiqueta, nombreLargo: c.nombreLargo, valor: c[campo] }))

  return (
    <section className="dashboard">
      <h2 className="pagina__titulo">Dashboard</h2>

      {/* ----- Filtros, en una sola fila ----- */}
      <div className="dashboard__filtros">
        <div className="segmentos" role="group" aria-label="Periodo">
          {PERIODOS.map((p) => (
            <button
              key={p.clave}
              type="button"
              className={periodo === p.clave ? 'segmentos__boton segmentos__boton--activo' : 'segmentos__boton'}
              aria-pressed={periodo === p.clave}
              onClick={() => setPeriodo(p.clave)}
            >
              {p.nombre}
            </button>
          ))}
        </div>

        {conIngresos && (
          <div className="segmentos" role="group" aria-label="Moneda de los ingresos">
            {MONEDAS.map((m) => (
              <button
                key={m}
                type="button"
                className={moneda === m ? 'segmentos__boton segmentos__boton--activo' : 'segmentos__boton'}
                aria-pressed={moneda === m}
                onClick={() => setMoneda(m)}
              >
                {m === 'COP' ? 'Pesos (COP)' : 'Dólares (USD)'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cuerpo: gráficas a la izquierda y totales a la derecha (en el
          celular, los totales arriba). Así todo cabe sin scroll. */}
      <div className="dashboard__cuerpo">
        {/* ----- Totales del periodo ----- */}
        <div className="dashboard__tarjetas">
          <div className="tarjeta-dato">
            <span className="tarjeta-dato__nombre">Unidades que entraron</span>
            <strong className="tarjeta-dato__valor">{unidades(totales.entradas)}</strong>
          </div>
          <div className="tarjeta-dato">
            <span className="tarjeta-dato__nombre">Unidades que salieron</span>
            <strong className="tarjeta-dato__valor">{unidades(totales.salidas)}</strong>
          </div>
          {conIngresos && (
            <div className="tarjeta-dato">
              <span className="tarjeta-dato__nombre">Ingresos generados</span>
              <strong className="tarjeta-dato__valor">{formatoMoneda(totales.ingresos, moneda)}</strong>
            </div>
          )}
          <div className="tarjeta-dato">
            <span className="tarjeta-dato__nombre">Movimientos</span>
            <strong className="tarjeta-dato__valor">{unidades(totales.movimientos)}</strong>
          </div>
        </div>

        {/* ----- Gráficas ----- */}
        <div className="dashboard__graficas">
          <GraficaBarras
            titulo="Entradas (unidades)"
            datos={serie('entradas')}
            color="var(--color-exito)"
            formato={unidades}
            cadaCuanto={cadaCuanto}
            alto={ALTO_GRAFICA}
            enteros
          />
          <GraficaBarras
            titulo="Salidas (unidades)"
            datos={serie('salidas')}
            color="var(--color-principal)"
            formato={unidades}
            cadaCuanto={cadaCuanto}
            alto={ALTO_GRAFICA}
            enteros
          />
          {conIngresos && (
            <div className="dashboard__ancha">
              <GraficaBarras
                titulo={`Ingresos generados (${moneda})`}
                datos={serie('ingresos')}
                color="var(--color-texto)"
                formato={dinero}
                cadaCuanto={cadaCuanto}
                alto={ALTO_GRAFICA}
              />
              {/* Avisos para que el total no engañe */}
              {sinPrecio > 0 && (
                <p className="texto-suave">
                  {sinPrecio} salida(s) de objetos sin precio no suman en los ingresos.
                </p>
              )}
              {sinTasa > 0 && (
                <p className="texto-suave">
                  {sinTasa} salida(s) no se pudieron convertir porque no hay tasa de cambio. Conéctate a
                  internet y pulsa Actualizar.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {conIngresos && (
        <p className="texto-suave dashboard__nota">
          Ingresos generados = cantidad despachada × precio por unidad que tenía el objeto ese día.
          {tasa ? ` Tasa de hoy: 1 USD = ${formatoMoneda(tasa, 'COP')}.` : ''}
        </p>
      )}
    </section>
  )
}

export default Dashboard