// Funciones para revisar lo que llega de afuera ANTES de tocar la base de datos.
//
// Nunca se debe confiar en los datos que envía el navegador: las revisiones
// del formulario (required, min, maxLength) se pueden saltar fácilmente.
// Por eso el servidor repite todas las comprobaciones.
const { ErrorHttp } = require('./errores')

// Texto que no puede faltar. Devuelve el texto sin espacios sobrantes.
// "etiqueta" es el nombre del campo, para armar el mensaje de error.
function textoObligatorio(valor, etiqueta, maximo) {
  // Si un campo llega repetido, multer lo entrega como lista: no es texto
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new ErrorHttp(400, `El campo "${etiqueta}" es obligatorio`)
  }
  const texto = valor.trim()
  if (texto.length > maximo) {
    throw new ErrorHttp(
      400,
      `El campo "${etiqueta}" no puede pasar de ${maximo} caracteres`,
    )
  }
  return texto
}

// Texto que puede faltar. Si falta o está vacío devuelve null,
// que en la base de datos se guarda como "sin valor".
function textoOpcional(valor, etiqueta, maximo) {
  if (valor === undefined || valor === null) return null
  if (typeof valor !== 'string') {
    throw new ErrorHttp(400, `El campo "${etiqueta}" no es válido`)
  }
  const texto = valor.trim()
  if (texto === '') return null
  if (texto.length > maximo) {
    throw new ErrorHttp(
      400,
      `El campo "${etiqueta}" no puede pasar de ${maximo} caracteres`,
    )
  }
  return texto
}

// Número entero entre 1 y "maximo". Acepta "5" (texto, como llega en un
// formulario) y 5 (número, como llega en un JSON).
function enteroPositivo(valor, etiqueta, maximo) {
  let numero
  if (typeof valor === 'number') {
    numero = valor
  } else if (typeof valor === 'string' && /^\d{1,10}$/.test(valor.trim())) {
    // La expresión /^\d{1,10}$/ solo deja pasar dígitos: rechaza "1.5",
    // "-3", "1e3", "abc" y los textos vacíos.
    numero = Number(valor.trim())
  }

  if (!Number.isInteger(numero) || numero < 1 || numero > maximo) {
    throw new ErrorHttp(
      400,
      `El campo "${etiqueta}" debe ser un número entero entre 1 y ${maximo}`,
    )
  }
  return numero
}

// Número entero entre 0 y "maximo" que puede faltar. Sirve para campos como
// la cantidad mínima, donde 0 es un valor válido ("sin aviso").
// Si falta o llega vacío devuelve null: quien lo llama decide qué hacer
// (al crear usa 0; al editar deja el valor que ya tenía).
function enteroNoNegativoOpcional(valor, etiqueta, maximo) {
  if (valor === undefined || valor === null) return null
  if (typeof valor === 'string' && valor.trim() === '') return null

  let numero
  if (typeof valor === 'number') {
    numero = valor
  } else if (typeof valor === 'string' && /^\d{1,10}$/.test(valor.trim())) {
    numero = Number(valor.trim())
  }

  if (!Number.isInteger(numero) || numero < 0 || numero > maximo) {
    throw new ErrorHttp(
      400,
      `El campo "${etiqueta}" debe ser un número entero entre 0 y ${maximo}`,
    )
  }
  return numero
}

// El id que viene en la dirección (/api/productos/7). Siempre llega como
// texto, así que lo revisamos y lo convertimos a número.
function leerId(valor) {
  // Entre 1 y 2147483647, que es el número más grande que cabe en un INT
  if (typeof valor !== 'string' || !/^[1-9]\d{0,9}$/.test(valor) || Number(valor) > 2147483647) {
    throw new ErrorHttp(400, 'El id no es válido')
  }
  return Number(valor)
}

// ---------------------------------------------------------------------
// VERSIÓN 2 (app sin internet)
// ---------------------------------------------------------------------

// Identificador que genera la app para cada cosa creada sin internet
// (un UUID, ej. "3f2b8c1e-9a7d-4e21-b6f0-1c2d3e4f5a6b"). Sirve para no
// crear dos veces lo mismo si la sincronización se repite.
// Si no se envía, devuelve null (acción hecha en línea).
function uuidOpcional(valor) {
  if (valor === undefined || valor === null || valor === '') return null
  if (typeof valor !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor)) {
    throw new ErrorHttp(400, 'El identificador de sincronización no es válido')
  }
  return valor.toLowerCase()
}

// Cuándo pasó la acción en la vida real (la app sin internet la envía al
// sincronizar). Si no se envía, devuelve null (= ahora).
// No se acepta una fecha "del futuro": se permiten 5 minutos de margen
// por si el reloj del computador está un poco adelantado.
function fechaOpcional(valor) {
  if (valor === undefined || valor === null || valor === '') return null
  const fecha = typeof valor === 'string' ? new Date(valor) : null
  if (!fecha || Number.isNaN(fecha.getTime())) {
    throw new ErrorHttp(400, 'La fecha no es válida')
  }
  if (fecha.getTime() > Date.now() + 5 * 60 * 1000) {
    throw new ErrorHttp(400, 'La fecha no puede estar en el futuro (revisa la hora del computador)')
  }
  return fecha
}

// Verdadero solo si llega true (JSON) o "true" (formulario)
function booleanoOpcional(valor) {
  return valor === true || valor === 'true'
}

// (Versión 3) Precio por unidad: número desde 0, con máximo 2 decimales.
// Acepta "1500", "19.99" o "19,99" (con coma, como se escribe en Colombia).
// Si no se envía, devuelve null (sin precio / no cambiar).
const PRECIO_MAXIMO = 999999999999.99
function precioOpcional(valor) {
  if (valor === undefined || valor === null || valor === '') return null
  const texto = String(valor).trim().replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(texto)) {
    throw new ErrorHttp(400, 'El precio debe ser un número de 0 en adelante, con máximo 2 decimales')
  }
  const numero = Number(texto)
  if (numero > PRECIO_MAXIMO) throw new ErrorHttp(400, 'El precio es demasiado alto')
  return numero
}

// (Versión 3) Moneda del precio: solo dólares o pesos colombianos
const MONEDAS = ['USD', 'COP']
function monedaOpcional(valor) {
  if (valor === undefined || valor === null || valor === '') return null
  const texto = String(valor).trim().toUpperCase()
  if (!MONEDAS.includes(texto)) throw new ErrorHttp(400, 'La moneda debe ser USD o COP')
  return texto
}

// Precio y moneda van juntos: si llega uno, debe llegar el otro.
// Devuelve { precio, moneda } (los dos null si no se envió ninguno).
function precioConMoneda(cuerpo) {
  const precio = precioOpcional(cuerpo.precio)
  const moneda = monedaOpcional(cuerpo.moneda)
  if ((precio === null) !== (moneda === null)) {
    throw new ErrorHttp(400, 'Escribe el precio y elige su moneda (USD o COP)')
  }
  return { precio, moneda }
}

module.exports = {
  precioOpcional,
  monedaOpcional,
  precioConMoneda,
  uuidOpcional,
  fechaOpcional,
  booleanoOpcional,
  textoObligatorio,
  textoOpcional,
  enteroPositivo,
  enteroNoNegativoOpcional,
  leerId,
}