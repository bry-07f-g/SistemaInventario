import { useEffect, useState, useSyncExternalStore } from 'react'
import Icono from './Icono.jsx'
import { estadoConexion, suscribir } from '../services/offline/conexion.js'

// Convierte una hora en texto corto: "hace un momento", "hace 5 min"...
function tiempoDesde(momento, ahora) {
  const segundos = Math.max(0, Math.floor((ahora - momento) / 1000))
  if (segundos < 60) return 'hace un momento'
  const minutos = Math.floor(segundos / 60)
  if (minutos < 60) return `hace ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `hace ${horas} h`
  return `hace ${Math.floor(horas / 24)} d`
}

// Botón "Actualizar" del menú: vuelve a pedir al servidor los datos
// (objetos, historial, empresas, usuarios) sin recargar toda la página.
// Sirve cuando OTRA persona u otro equipo hizo cambios: esta ventana no se
// entera sola hasta que se actualiza.
// Recibe por props:
//  - actualizadoEn: hora (en milisegundos) de la última vez que se trajeron
//    datos del servidor, o null si todavía no
//  - actualizando: true mientras se están pidiendo los datos
//  - onActualizar: función de App que hace el trabajo
//  - compacto: true con el menú contraído (solo se ve el ícono)
function BotonActualizar({ actualizadoEn, actualizando, onActualizar, compacto = false }) {
  // ¿Hay internet? Sin conexión no hay datos nuevos que traer
  const { enLinea } = useSyncExternalStore(suscribir, estadoConexion)

  // "ahora" se renueva cada 30 segundos para que el texto
  // "hace X min" vaya cambiando solo
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 30000)
    return () => clearInterval(reloj)
  }, [])

  let texto = 'Sin actualizar'
  // Math.max: justo después de actualizar, "ahora" todavía es la hora vieja
  // del reloj; así el texto dice "hace un momento" de inmediato
  if (actualizadoEn) texto = `Actualizado ${tiempoDesde(actualizadoEn, Math.max(ahora, actualizadoEn))}`
  if (!enLinea) texto = 'Sin conexión'

  return (
    <div className="actualizar">
      {/* role="status": los lectores de pantalla anuncian el cambio.
          Con el menú contraído el texto se oculta (queda en el "title") */}
      {!compacto && (
        <small className="actualizar__texto" role="status">
          {texto}
        </small>
      )}
      <button
        type="button"
        className="menu__accion"
        onClick={onActualizar}
        disabled={actualizando || !enLinea}
        aria-label={actualizando ? 'Actualizando' : 'Actualizar'}
        title={
          enLinea
            ? `${texto}. Traer los cambios que hicieron otras personas u otros equipos`
            : 'Necesitas internet para traer datos nuevos'
        }
      >
        {/* El ícono gira mientras se actualiza */}
        <Icono nombre="actualizar" className={actualizando ? 'icono--girando' : ''} />
        {!compacto && <span>{actualizando ? 'Actualizando...' : 'Actualizar'}</span>}
      </button>
    </div>
  )
}

export default BotonActualizar