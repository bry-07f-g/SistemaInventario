// NavLink es un enlace que, además, sabe si es la página actual
// (le agrega solo la clase "active" para que podamos resaltarlo).
import { NavLink } from 'react-router-dom'
import { useSyncExternalStore } from 'react'
import Icono from './Icono.jsx'
import BotonActualizar from './BotonActualizar.jsx'
import BotonDescarga from './BotonDescarga.jsx'
import SelectorInventario from './SelectorInventario.jsx'

// ¿La pantalla es chica (celular o tableta)? Debe coincidir con el
// "@media (max-width: 900px)" del CSS.
const PANTALLA_CHICA = '(max-width: 900px)'

// useSyncExternalStore necesita: cómo "suscribirse" a los cambios (girar
// el celular, achicar la ventana) y cómo leer el valor actual.
function suscribirPantalla(avisar) {
  const consulta = window.matchMedia(PANTALLA_CHICA)
  consulta.addEventListener('change', avisar)
  return () => consulta.removeEventListener('change', avisar)
}
const esPantallaChica = () => window.matchMedia(PANTALLA_CHICA).matches

// Menú lateral (versión 3). Tiene tres partes:
//  1) Arriba: logo, botón para contraer y el selector de empresa
//  2) En el medio: los módulos, según los permisos en la empresa elegida
//  3) Abajo: Actualizar, Descargar para Windows y Cerrar sesión
//
// Recibe por props:
//  - usuario, inventarioId, onCambiarInventario: quién es y qué empresa ve
//  - permisos: permisos en la empresa elegida (o undefined si no hay)
//  - contraido / onContraer: en computador, si se ve solo con íconos
//  - abierto / onCerrar: en celular, si está abierto encima de la página
//  - onSalir, actualizadoEn, actualizando, onActualizar: botones de abajo
function MenuLateral({
  usuario,
  inventarioId,
  onCambiarInventario,
  permisos,
  contraido: contraidoGuardado,
  onContraer,
  abierto,
  onCerrar,
  onSalir,
  actualizadoEn,
  actualizando,
  onActualizar,
}) {
  // En celular el menú NUNCA va contraído (se abre completo encima)
  const pantallaChica = useSyncExternalStore(suscribirPantalla, esPantallaChica)
  const contraido = contraidoGuardado && !pantallaChica

  const hayEmpresa = inventarioId !== null && permisos
  const puedeMover = Boolean(permisos?.ingresar || permisos?.despachar)

  // Lista de módulos. "mostrar" dice si este usuario lo ve.
  // Así agregar un módulo nuevo es agregar una línea aquí.
  const modulos = [
    { ruta: '/', icono: 'dashboard', texto: 'Dashboard', mostrar: hayEmpresa && permisos.dashboard },
    { ruta: '/inventario', icono: 'inventario', texto: 'Inventario', mostrar: hayEmpresa },
    { ruta: '/movimientos', icono: 'movimientos', texto: 'Ingresar o despachar', mostrar: hayEmpresa && puedeMover },
    { ruta: '/historial', icono: 'historial', texto: 'Historial', mostrar: hayEmpresa },
    { ruta: '/usuarios', icono: 'usuarios', texto: 'Usuarios', mostrar: usuario.esSuperAdmin },
    { ruta: '/empresas', icono: 'empresas', texto: 'Empresas', mostrar: usuario.esSuperAdmin },
  ]

  // Las clases cambian según el estado; CSS hace el resto.
  const clases = ['menu', contraido ? 'menu--contraido' : '', abierto ? 'menu--abierto' : '']

  return (
    <aside className={clases.join(' ')} id="menu-lateral" aria-label="Menú principal">
      {/* ---------- 1) Arriba ---------- */}
      <div className="menu__arriba">
        {/* Fila de arriba: logo a la izquierda, botones a la derecha */}
        <div className="menu__marca">
          {/* alt="": el nombre ya está escrito al lado, el logo es decoración */}
          <img className="menu__logo" src="/Forage-logo.png" alt="" />
          {!contraido && <span className="menu__nombre">Forage</span>}

          {/* Contraer / expandir (solo se ve en computador) */}
          <button
            type="button"
            className="menu__contraer"
            onClick={onContraer}
            aria-label={contraido ? 'Expandir el menú' : 'Contraer el menú'}
            aria-expanded={!contraido}
            title={contraido ? 'Expandir el menú' : 'Contraer el menú'}
          >
            <Icono nombre={contraido ? 'expandir' : 'contraer'} />
          </button>

          {/* Cerrar (solo se ve en celular, con el menú abierto) */}
          <button type="button" className="menu__cerrar" onClick={onCerrar} aria-label="Cerrar el menú">
            ✕
          </button>
        </div>

        {/* El selector de empresa. Contraído no cabe: se oculta */}
        {!contraido && usuario.inventarios.length > 0 && (
          <SelectorInventario
            inventarios={usuario.inventarios}
            valor={inventarioId}
            onElegir={onCambiarInventario}
          />
        )}
      </div>

      {/* ---------- 2) Módulos ---------- */}
      <nav className="menu__nav">
        {modulos
          .filter((modulo) => modulo.mostrar)
          .map((modulo) => (
            <NavLink
              key={modulo.ruta}
              to={modulo.ruta}
              // "end": "/" solo se marca en el Dashboard, no en todas
              end={modulo.ruta === '/'}
              className="menu__enlace"
              // Contraído, el nombre aparece al pasar el mouse
              title={contraido ? modulo.texto : undefined}
              aria-label={contraido ? modulo.texto : undefined}
              // En celular, al elegir un módulo se cierra el menú
              onClick={onCerrar}
            >
              <Icono nombre={modulo.icono} />
              {!contraido && <span>{modulo.texto}</span>}
            </NavLink>
          ))}
      </nav>

      {/* ---------- 3) Abajo ---------- */}
      <div className="menu__abajo">
        <BotonActualizar
          actualizadoEn={actualizadoEn}
          actualizando={actualizando}
          onActualizar={onActualizar}
          compacto={contraido}
        />
        <BotonDescarga compacto={contraido} />
        <button
          type="button"
          className="menu__accion menu__accion--salir"
          onClick={onSalir}
          aria-label="Cerrar sesión"
          title={contraido ? 'Cerrar sesión' : undefined}
        >
          <Icono nombre="salir" />
          {!contraido && <span>Cerrar sesión</span>}
        </button>
      </div>
    </aside>
  )
}

export default MenuLateral