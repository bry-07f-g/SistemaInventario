// (Versión 3) Tasa de cambio: cuántos pesos colombianos (COP) vale 1 dólar.
//
// El backend la consulta sola en un servicio gratuito de internet y la
// guarda en la tabla "tasa_cambio" (una sola fila). Mientras la guardada
// tenga menos de 12 horas, se usa esa sin volver a consultar. Si el
// servicio no responde, se sigue usando la última guardada.
const pool = require('../config/database')

// Servicio gratuito, sin clave. TASA_URL permite cambiarlo (lo usan las
// pruebas para no depender de internet).
const URL_TASA = process.env.TASA_URL || 'https://open.er-api.com/v6/latest/USD'
const FUENTE = 'open.er-api.com'
const VIGENCIA_MINUTOS = 12 * 60 // 12 horas

// MySQL devuelve los DECIMAL como texto: los pasamos a número
function formato(fila) {
  if (!fila) return null
  return {
    copPorUsd: Number(fila.cop_por_usd),
    fuente: fila.fuente,
    actualizadaEn: fila.actualizada_en,
  }
}

// También devuelve cuántos minutos tiene la tasa guardada. Se calcula en
// la base de datos (TIMESTAMPDIFF) para no depender de la zona horaria
// del servidor.
async function leerGuardada() {
  const [filas] = await pool.query(
    `SELECT cop_por_usd, fuente, actualizada_en,
            TIMESTAMPDIFF(MINUTE, actualizada_en, NOW()) AS minutos
       FROM tasa_cambio WHERE id = 1`,
  )
  const tasa = formato(filas[0])
  if (tasa) tasa.minutos = Number(filas[0].minutos)
  return tasa
}

// Pide la tasa al servicio y la guarda. Lanza error si algo falla.
async function consultarEnInternet() {
  // Si el servicio tarda más de 8 segundos, se deja de esperar
  const respuesta = await fetch(URL_TASA, { signal: AbortSignal.timeout(8000) })
  if (!respuesta.ok) throw new Error(`El servicio de la tasa respondió ${respuesta.status}`)
  const datos = await respuesta.json()
  const cop = Number(datos?.rates?.COP)
  if (!Number.isFinite(cop) || cop <= 0) throw new Error('El servicio no devolvió la tasa de COP')

  // INSERT ... ON DUPLICATE KEY UPDATE: crea la fila 1 o la actualiza
  await pool.query(
    `INSERT INTO tasa_cambio (id, cop_por_usd, fuente, actualizada_en)
     VALUES (1, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE cop_por_usd = VALUES(cop_por_usd), fuente = VALUES(fuente), actualizada_en = NOW()`,
    [cop, FUENTE],
  )
  return leerGuardada()
}

// Si varias peticiones necesitan la tasa al mismo tiempo, se consulta
// internet UNA sola vez y todas esperan esa misma respuesta.
let consultando = null

// Devuelve la tasa actual { copPorUsd, fuente, actualizadaEn } o null si
// nunca se ha podido conseguir. Nunca lanza error.
async function tasaActual() {
  const guardada = await leerGuardada()
  if (guardada && guardada.minutos < VIGENCIA_MINUTOS) return sinMinutos(guardada)

  if (!consultando) {
    consultando = consultarEnInternet().finally(() => {
      consultando = null
    })
  }
  try {
    return sinMinutos(await consultando)
  } catch (error) {
    console.error('No se pudo actualizar la tasa de cambio:', error.message)
    return sinMinutos(guardada) // la última que se tenga (o null)
  }
}

// "minutos" solo se usa aquí adentro: no se envía al frontend
function sinMinutos(tasa) {
  if (!tasa) return null
  return { copPorUsd: tasa.copPorUsd, fuente: tasa.fuente, actualizadaEn: tasa.actualizadaEn }
}

module.exports = { tasaActual }