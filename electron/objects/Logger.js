const { App } = require('../Providers/App/App');

class Logger {
  static error(err) {
    console.error(err?.message)
    console.error(err)
    App.getMainWindow().webContents.send('log-event', err?.message, 'error')
    App.getMainWindow().webContents.send('log-event', err, 'error')
  }

  static log(info) {
    console.log(info)
    App.getMainWindow().webContents.send('log-event', info, 'log')
  }

  static warn(info) {
    console.warn(info)
    App.getMainWindow().webContents.send('log-event', info, 'warn')
  }
}

exports.Logger = Logger