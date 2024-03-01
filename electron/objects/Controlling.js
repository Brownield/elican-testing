const { BrowserWindow, app } = require('electron')

class Controlling {

  static maximize(window) {
    if(window.isMaximized()) {
      window.unmaximize()
    } else {
      window.maximize()
    }
  }

  static minimize(window) {
    window.minimize()
  }

  static quit() {
    BrowserWindow.getAllWindows().forEach(w => w.destroy())
    app.quit()
  }

}

exports.Controlling = Controlling