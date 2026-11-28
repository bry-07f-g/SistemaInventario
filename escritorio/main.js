// Programa de escritorio (Electron) del Sistema de Inventario.
//
// Electron es un Chrome pequeño que viene dentro del programa. Aquí NO hay
// otra versión de la app: se usa la MISMA página de React (frontend),
// construida y guardada dentro del programa en la carpeta "web".
// Así abre aunque no haya internet, y los datos sin conexión (IndexedDB)
// quedan guardados en el computador.
//
// El backend sigue siendo el de Render: con internet, la app habla con él;
// sin internet, trabaja con la cola de cambios (pasos 5a, 5b y 5c).
const { app, BrowserWindow, Menu, net, protocol, shell } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

// Carpeta con la página ya construida (la crea "npm run web")
const CARPETA_WEB = path.join(__dirname, 'web')

// La página se sirve con una dirección propia: app://inventario/
// "standard" y "secure" hacen que se comporte como una página https normal:
// rutas como /historial funcionan y el navegador guarda IndexedDB y
// localStorage para esta dirección. El backend la acepta (CORS) porque la
// agregamos en backend/src/app.js.
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
  },
])

// Solo UNA ventana del programa a la vez: dos copias abiertas podrían
// enviar la misma cola de cambios al mismo tiempo.
if (!app.requestSingleInstanceLock()) {
  app.quit()
}

let ventana = null

function crearVentana() {
  ventana = new BrowserWindow({
    width: 1366,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: 'Sistema de Inventario',
    icon: path.join(__dirname, 'icono.png'),
    backgroundColor: '#1f1a17', // el color del fondo mientras carga
    webPreferences: {
      // La página no tiene acceso a Node ni al computador: solo es una web
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  })

  // Sin la barra de menú (Archivo, Editar...) que trae Electron por defecto
  Menu.setApplicationMenu(null)

  ventana.loadURL('app://inventario/')

  // Los enlaces externos (por ejemplo el correo del pie de página) se abren
  // en el navegador o el programa de correo del computador, no aquí dentro.
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
  ventana.webContents.on('will-navigate', (evento, url) => {
    if (!url.startsWith('app://inventario')) {
      evento.preventDefault()
      shell.openExternal(url)
    }
  })
}

app.whenReady().then(() => {
  // Cada vez que la página pide algo de app://inventario/..., se responde
  // con el archivo de la carpeta "web". Si no existe (por ejemplo la ruta
  // /historial de React Router), se responde con index.html y React
  // decide qué pantalla mostrar.
  protocol.handle('app', (pedido) => {
    const ruta = decodeURIComponent(new URL(pedido.url).pathname)
    let archivo = path.normalize(path.join(CARPETA_WEB, ruta))
    const esValido =
      archivo.startsWith(CARPETA_WEB) && fs.existsSync(archivo) && fs.statSync(archivo).isFile()
    if (!esValido) archivo = path.join(CARPETA_WEB, 'index.html')
    return net.fetch(pathToFileURL(archivo).toString())
  })

  crearVentana()
})

// Si alguien abre el programa otra vez, se muestra la ventana que ya existe
app.on('second-instance', () => {
  if (ventana) {
    if (ventana.isMinimized()) ventana.restore()
    ventana.focus()
  }
})

app.on('window-all-closed', () => app.quit())