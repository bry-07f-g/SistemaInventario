import { useId } from 'react'
import { convertir, formatoMoneda, leerPrecio, otraMoneda } from '../utils/dinero.js'

// (Versión 3) Campo de precio: el número y, al lado, la moneda (USD o COP).
// Debajo muestra cuánto es en la otra moneda con la tasa de hoy, para que
// la persona vea la conversión mientras escribe.
//
// No usa <Campo> porque aquí hay DOS cuadros (número y moneda) y Campo
// solo sabe manejar uno; por dentro hace lo mismo (etiqueta, ayuda, error).
//
// Recibe por props:
//  - etiqueta: texto de arriba ("Precio por unidad")
//  - precio, moneda: lo que está escrito y la moneda elegida
//  - onCambiar: función que recibe { precio, moneda } con lo nuevo
//  - tasa: pesos por 1 dólar (o null si no se ha podido consultar)
//  - ayuda, error: textos opcionales debajo
//  - completo: si es true, ocupa las dos columnas del formulario
function CampoPrecio({ etiqueta, precio, moneda, onCambiar, tasa, ayuda, error, completo = false }) {
  const id = useId()

  // Conversión en vivo: solo si lo escrito es un número válido
  const numero = leerPrecio(precio)
  const otra = otraMoneda(moneda)
  const equivalente = numero === null ? null : convertir(numero, moneda, otra, tasa)

  const descripcion = [`${id}-ayuda`, error ? `${id}-error` : ''].filter(Boolean).join(' ')

  return (
    <div className={['campo', completo ? 'campo--completo' : '', error ? 'campo--error' : ''].join(' ')}>
      <label htmlFor={id}>{etiqueta}</label>
      <div className="campo-precio">
        <input
          id={id}
          type="text"
          // inputMode="decimal": en el celular abre el teclado de números
          inputMode="decimal"
          value={precio}
          onChange={(e) => onCambiar({ precio: e.target.value, moneda })}
          placeholder="0"
          aria-invalid={error ? true : undefined}
          aria-describedby={descripcion}
        />
        <select
          aria-label="Moneda del precio"
          value={moneda}
          onChange={(e) => onCambiar({ precio, moneda: e.target.value })}
        >
          <option value="COP">COP (pesos)</option>
          <option value="USD">USD (dólares)</option>
        </select>
      </div>
      <small className="campo__ayuda" id={`${id}-ayuda`}>
        {equivalente !== null
          ? `≈ ${formatoMoneda(equivalente, otra)} con la tasa de hoy. `
          : ''}
        {ayuda}
      </small>
      {error && (
        <small className="campo__error" id={`${id}-error`}>
          {error}
        </small>
      )}
    </div>
  )
}

export default CampoPrecio