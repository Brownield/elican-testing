const { app, BrowserWindow, dialog, ipcMain } = require('electron')
const path = require('path')

const isDev = require('electron-is-dev')
const { Controlling } = require('./objects/Controlling')
const { Tray } = require('./objects/Tray')
const { Config } = require('./objects/Config')
const { getQueryParameter } = require('./libs/getQueryParameter')
const { Storage } = require('./Providers/Storage/Storage')
const { App } = require('./Providers/App/App')
const { Channels } = require('./Providers/Channels/Channels')
const { getPlatformArch } = require('./libs/getPlatformArch')
const { Updater } = require('./objects/Updater')
const { LauncherSettings } = require('./Providers/Channels/Listeners/LauncherSettings')
const { DebugConsole } = require('./Providers/Channels/Listeners/DebugConsole')

App.initializeDataFolder()

const locked = app.requestSingleInstanceLock()
if (!locked) Controlling.quit()

if (getPlatformArch() === 'x32') {
  dialog.showErrorBox("Устаревшая система", "К сожалению, Elician не поддерживает x32 системы. Вы можете попробовать обновить вашу систему.")
  Controlling.quit()
}

if (LauncherSettings.getField('disable_hardware_acceleration')) {
  app.disableHardwareAcceleration()
}

DebugConsole.log("Start launcher engine")

try {
  App.initializeDiscordSDK()
} catch (e) {
  DebugConsole.error("Error load Discord SDK:")
  DebugConsole.error(e.message)
}

App.initialize()

function createMainWindow() {

  DebugConsole.log("Create main window")

  const window = new BrowserWindow({
    width: 1120,
    height: 670,
    show: false,
    resizable: true,
    frame: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: path.join(process.cwd(), 'electron/assets/logo@6x.png')
  })

  if (isDev) {
    window.loadURL('http://localhost:3000/').then(r => DebugConsole.log("Dev React is loaded"))
  } else {
    window.loadFile('buildReact/index.html').then(r => DebugConsole.log("React is loaded"))
  }

  window.removeMenu()

  // Open the DevTools.
  //window.webContents.openDevTools()

  return App.setMainWindow(window)
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {

  DebugConsole.log("Ready to show")

  App.processArgs(App.getArgs())

  let window = createMainWindow()

  app.on('activate', () => {
    const shift = BrowserWindow.getAllWindows().shift()
    if (shift) {
      window.show()
    } else {
      createMainWindow()
    }
  })

  app.on('second-instance', (e, argv) => onDeepLinkOpen(argv, window))
  app.on('open-url', (e, url) => parseDeepLinks(url, window))

  window.on('close', event => {
    if (window?.isVisible()) {
      event.preventDefault()
      window.hide()
    }
  })

  Channels.registerListeners()

  window.webContents.on('did-finish-load', () => onFinishLoad(window))
  window.webContents.once('ready-to-show', () => {
    window.show()
  })
  window.webContents.on('before-input-event', (event, input) => {
    if (input.shift && input.key.toLowerCase() === 'c') {
      event.preventDefault()
      window.webContents.openDevTools()
    }
  })

  setDeepLinkProtocol(Config.protocol)
})

function onFinishLoad(window) {

  const url = process.argv.find(arg => arg.startsWith(Config.protocol + '://'))
  if (url) onDeepLinkOpen(process.argv, window)

  new Tray()

  try {
    ipcMain.addListener('check-update', Updater.check)
  } catch (ignored) {}
}

function onDeepLinkOpen(argv, window) {
  if (process.platform !== 'darwin') {
    let url = argv.find(arg => arg.startsWith(Config.protocol + '://'))
    if (url) parseDeepLinks(url)
  }

  App.processArgs(argv)

  //activate the main window then a deep link was opened
  if (window) {
    if (window.isMinimized()) window.restore()
    window.show()
    window.focus()
  }
}

function parseDeepLinks(url) {

  const protocol = Config.protocol + '://';
  const cropped = url?.substring(protocol?.length)

  if (cropped.startsWith('login-callback')) {

    const session = {
      access_token: getQueryParameter('access_token', url),
      user_id: Number(getQueryParameter('user_id', url)),
      expires_in: getQueryParameter('expires_in', url),
      created_time: Math.floor(Date.now() / 1000)
    }

    Storage.setSession(session)
  }
}

function setDeepLinkProtocol(protocol) {
  if (process.defaultApp) {
    if (process.argv.length >= 2) {
      app.setAsDefaultProtocolClient(protocol, process.execPath, [
        path.resolve(process.argv[1])
      ])
    }
  } else {
    app.setAsDefaultProtocolClient(protocol)
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') Controlling.quit()
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
