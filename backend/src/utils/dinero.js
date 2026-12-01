// (Versión 3) Todo lo de dinero en un solo lugar: mostrar precios,
// convertir entre dólares (USD) y pesos colombianos (COP) y validar lo
// que escribe la persona.
//
// La "tasa" es cuántos pesos vale 1 dólar (por ejemplo 4000).

export const MONEDAS = ['USD', 'COP']

// Formato colombiano: punto para miles y coma para decimales.
//   USD -> "US$ 1.234,50"     COP -> "$ 4.936.000"
export function formatoMoneda(valor, moneda) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: moneda,
    // Los pesos casi nunca llevan centavos; los dólares sí
    minimumFractionDigits: moneda === 'COP' ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(valor)
}

// Convierte un valor de una moneda a otra con la tasa dada.
// Devuelve null si no se puede (no hay tasa).
export function convertir(valor, de, a, tasa) {
  if (de === a) return valor
  if (!tasa) return null
  return de === 'USD' ? valor * tasa : valor / tasa
}

// La otra moneda: USD <-> COP
export function otraMoneda(moneda) {
  return moneda === 'USD' ? 'COP' : 'USD'
}

// Texto del precio con su equivalente: "US$ 10,00 (≈ $ 40.000)".
// Si no hay tasa, solo el precio original.
export function precioConEquivalente(precio, moneda, tasa) {
  const original = formatoMoneda(precio, moneda)
  const otra = otraMoneda(moneda)
  const equivalente = convertir(precio, moneda, otra, tasa)
  return equivalente === null ? original : `${original} (≈ ${formatoMoneda(equivalente, otra)})`
}

// Lo que escribe la persona -> número. Acepta coma o punto decimal
// ("12,50" o "12.50"). Devuelve null si está vacío o no es válido.
export function leerPrecio(texto) {
  const limpio = String(texto ?? '').trim().replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null
  return Number(limpio)
}

// El precio más alto que cabe en la base de datos (DECIMAL de 14 dígitos)
const PRECIO_MAXIMO = 999999999999.99

// Validación para los formularios: devuelve el mensaje de error o null.
// Las mismas reglas que el backend (número de 0 en adelante, máximo 2
// decimales), con un mensaje distinto si es obligatorio y está vacío.
export function validarPrecio(texto, obligatorioSiVacio) {
  if (String(texto ?? '').trim() === '') {
    return obligatorioSiVacio ? 'Escribe el precio por unidad.' : null
  }
  const numero = leerPrecio(texto)
  if (numero === null) return 'Escribe un número, con máximo 2 decimales (por ejemplo 12500 o 12,50).'
  if (numero > PRECIO_MAXIMO) return 'El precio es demasiado alto.'
  return null
}

// ¿Este objeto o movimiento trae precio? El backend QUITA el campo
// "precio" a quien no tiene permiso de verlo, por eso se revisa si existe.
export function vePrecios(dato) {
  return dato !== undefined && dato !== null && 'precio' in dato
}