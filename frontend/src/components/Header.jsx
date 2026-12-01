import Icono from './Icono.jsx'

// Header de la versión 3: ahora es una barra sencilla. Los módulos y los
// botones (actualizar, descargar, salir) se mudaron al menú lateral.
// Recibe por props:
//  - usuario: quién inició sesión (nombre y si es super admin)
//  - empresa: nombre de la empresa elegida (o undefined)
//  - onAbrirMenu: abre el menú lateral (botón ☰, solo en celular)
function Header({ usuario, empresa, onAbrirMenu }) {
  return (
    <header className="header">
      {/* ☰ Solo se ve en pantallas pequeñas (lo controla el CSS) */}
      <button
        type="button"
        className="header__menu"
        onClick={onAbrirMenu}
        aria-label="Abrir el menú"
        aria-controls="menu-lateral"
      >
        <Icono nombre="menu" />
      </button>

      {/* El saludo lleva el nombre de quien inició sesión */}
      <h1 className="header__saludo">
        Bienvenido a Forage, <span className="header__nombre">{usuario.nombre}</span>
      </h1>

      <div className="header__usuario">
        {usuario.esSuperAdmin && <span className="insignia">Super administrador</span>}
        {/* Recordatorio de en qué empresa estás trabajando */}
        {empresa && <span className="header__empresa">{empresa}</span>}
      </div>
    </header>
  )
}

export default Header