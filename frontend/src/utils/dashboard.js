// (Versión 3) Cálculos del Dashboard. Todo se calcula aquí, en el
// navegador, con el historial que ya está cargado: por eso el Dashboard
// funciona también sin internet y no necesita pedir nada al servidor.
import { convertir } from './dinero.js'

// Los tres periodos del filtro
export const PERIODOS = [
  { clave: 'hoy', nombre: 'Hoy' },
  { clave: 'semana', nombre: 'Semana' },
  { clave: 'mes', nombre: 'Mes' },
]

// Medianoche (00:00) del día de "fecha", en la hora del equipo
function inicioDelDia(fecha) {
  const copia = new Date(fecha)
  copia.setHours(0, 0, 0, 0)
  return copia
}

// Arma las "cajitas" (barras) vacías del periodo:
//  - hoy: 24, una por hora (0 a 23)
//  - semana: 7, una por día (los últimos 7 días, contando hoy)
//  - mes: 30, una por día (los últimos 30 días, contando hoy)
// Cada cajita sabe desde y hasta cuándo va, y cómo se llama.
function armarCajitas(periodo, ahora) {
  const hoy = inicioDelDia(ahora)
  const cajitas = []

  if (periodo === 'hoy') {
    for (let hora = 0; hora < 24; hora++) {
      const desde = new Date(hoy)
      desde.setHours(hora)
      const hasta = new Date(desde)
      hasta.setHours(hora + 1)
      cajitas.push({ desde, hasta, etiqueta: `${hora}h`, nombreLargo: `De ${hora}:00 a ${hora + 1}:00` })
    }
    return cajitas
  }

  const dias = periodo === 'semana' ? 7 : 30
  for (let i = dias - 1; i >= 0; i--) {
    const desde = new Date(hoy)
    desde.setDate(hoy.getDate() - i) // setDate maneja solo el cambio de mes
    const hasta = new Date(desde)
    hasta.setDate(desde.getDate() + 1)
    cajitas.push({
      desde,
      hasta,
      // Semana: "lun 30". Mes: "30 nov"
      etiqueta:
        periodo === 'semana'
          ? desde.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric' })
          : desde.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }),
      nombreLargo: desde.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }),
    })
  }
  return cajitas
}

// Valor en dinero de un movimiento, en la moneda pedida. Usa la tasa que
// el movimiento guardó ese día; si no tiene, la de hoy.
// Devuelve null si no tiene precio o no se puede convertir.
function valorDe(movimiento, moneda, tasaHoy) {
  if (movimiento.precio === null || movimiento.precio === undefined) return null
  const total = movimiento.cantidad * movimiento.precio
  return convertir(total, movimiento.moneda, moneda, movimiento.tasa ?? tasaHoy)
}

// ---------------------------------------------------------------------
// Resumen del periodo. Devuelve:
//  - cajitas: [{ etiqueta, nombreLargo, entradas, salidas, ingresos }]
//  - totales: { entradas, salidas, ingresos, movimientos }
//  - sinPrecio: cuántas salidas no tienen precio (no suman ingresos)
//  - sinTasa: cuántas no se pudieron convertir por falta de tasa
// Solo cuentan los movimientos que de verdad pasaron: los despachos
// pendientes o cancelados (de la app sin internet) no se suman.
// ---------------------------------------------------------------------
export function resumir(movimientos, periodo, moneda, tasaHoy, ahora = new Date()) {
  const cajitas = armarCajitas(periodo, ahora).map((c) => ({ ...c, entradas: 0, salidas: 0, ingresos: 0 }))
  const inicio = cajitas[0].desde
  const fin = cajitas[cajitas.length - 1].hasta
  const totales = { entradas: 0, salidas: 0, ingresos: 0, movimientos: 0 }
  let sinPrecio = 0
  let sinTasa = 0

  for (const m of movimientos) {
    if (m.estado === 'pendiente' || m.estado === 'cancelado') continue
    const fecha = new Date(m.fecha)
    if (fecha < inicio || fecha >= fin) continue

    const cajita = cajitas.find((c) => fecha >= c.desde && fecha < c.hasta)
    totales.movimientos++

    if (m.tipo === 'entrada') {
      cajita.entradas += m.cantidad
      totales.entradas += m.cantidad
    } else {
      cajita.salidas += m.cantidad
      totales.salidas += m.cantidad
      // Ingresos generados = valor de lo que SALE (lo despachado)
      const valor = valorDe(m, moneda, tasaHoy)
      if (valor !== null) {
        cajita.ingresos += valor
        totales.ingresos += valor
      } else if (m.precio === null || m.precio === undefined) {
        sinPrecio++
      } else {
        sinTasa++
      }
    }
  }

  return { cajitas, totales, sinPrecio, sinTasa }
}

// ¿Esta persona puede ver precios? El servidor solo manda el campo
// "precio" a quien tiene permiso; si ningún movimiento lo trae, no.
// (Con el historial vacío se asume que sí: no hay nada que ocultar.)
export function puedeVerIngresos(movimientos) {
  return movimientos.length === 0 || movimientos.some((m) => 'precio' in m)
}