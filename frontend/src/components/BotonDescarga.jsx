// Botón "Descargar para Windows": baja el instalador del programa de
// escritorio (el .exe que crea la carpeta "escritorio").
//
// El instalador está publicado en GitHub, en la sección "Releases" del
// repositorio. "releases/latest/download/..." siempre apunta a la ÚLTIMA
// versión publicada, así que este enlace no hay que cambiarlo nunca:
// basta con publicar una versión nueva en GitHub.
export const URL_INSTALADOR =
  'https://github.com/bry-07f-g/SistemaInventario/releases/latest/download/Sistema-de-Inventario-Setup.exe'

// ¿La página está abierta DENTRO del programa de escritorio?
// (ahí la dirección empieza con app://, no con https://)
function dentroDelPrograma() {
  return window.location.protocol === 'app:'
}

// ¿Es un celular o tableta? El instalador es solo para Windows.
function esCelular() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
}

// Recibe por props:
//  - className: clases extra para ubicarlo (header o login)
function BotonDescarga({ className = '' }) {
  // En el programa ya está instalado, y en el celular no sirve
  if (dentroDelPrograma() || esCelular()) return null

  return (
    <a
      className={`boton boton--descarga ${className}`}
      href={URL_INSTALADOR}
      title="Instala el programa en este computador para usarlo también sin internet"
    >
      ⬇ Descargar para Windows
    </a>
  )
}

export default BotonDescarga