const { BrowserWindow } = require('electron')
const path = require('path')

class Debug {
  static async createDebugWindow() {
    const window = new BrowserWindow({
      width: 670,
      height: 450,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
        enableRemoteModule: true,
      },
      icon: path.join(process.cwd(), 'electron/assets/logo@6x.png')
    })

    window.removeMenu()

    window.on('close', () => {
      window.close()
    })

    window.loadFile('electron/assets/debug.html')

    window.webContents.once('ready-to-show', () => {
      window.show()
    })

    let is_loaded = false

    window.webContents.on('did-finish-load', () => {
      is_loaded = true
    })

    while (!is_loaded) {
      await new Promise(resolve => setTimeout(resolve, 100))
    }

    return window
  }
}

exports.Debug = Debug