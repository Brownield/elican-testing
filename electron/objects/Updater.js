const { Listener } = require('../Providers/Channels/Listeners/Listener')
const { App } = require('../Providers/App/App')
const isDev = require('electron-is-dev')
const { Config } = require('./Config')
const { getPlatformType } = require('../libs/getPlatformType')
const { getPlatformArch } = require('../libs/getPlatformArch')
const { NsisUpdater, autoUpdater } = require('electron-updater')
const { DebugConsole } = require('../Providers/Channels/Listeners/DebugConsole')

class Updater extends Listener {
  static check() {

    let AppUpdater

    if (getPlatformType() === 'windows') {

      AppUpdater = new NsisUpdater()
      AppUpdater.installDirectory = App.getInstallDir()

    } else if (getPlatformType() === 'macos') {

      AppUpdater = autoUpdater

    } else if (getPlatformType() === 'linux') {

      AppUpdater = autoUpdater

    }

    AppUpdater.setFeedURL({
      provider: 'generic',
      url: Config.update_server + 'dist/' + getPlatformType() + '/' + getPlatformArch()
    })

    if (!isDev) {
      AppUpdater.checkForUpdates().then(() => null)
      AppUpdater.checkForUpdatesAndNotify().then(() => null)
    } else {
      App.getMainWindow().webContents.send('skip-update-checking')
    }

    AppUpdater.on('checking-for-update', () => {
      App.getMainWindow().webContents.send('update-checking')
    })

    AppUpdater.on('update-available', info => {
      App.getMainWindow().webContents.send('update-available')
    })

    AppUpdater.on('update-not-available', info => {
      App.getMainWindow().webContents.send('update-not-available')
    })

    AppUpdater.on('error', (err) => {
      console.log(err)
      DebugConsole.error(err.message)
      App.getMainWindow().webContents.send('update-error', err)
    })

    AppUpdater.on('download-progress', progress => {
      App.getMainWindow().webContents.send('update-download-progress', progress)
    })

    AppUpdater.on('update-downloaded', (ev, info) => {
      App.getMainWindow().webContents.send('update-downloaded')

      setTimeout(function () {
        AppUpdater.quitAndInstall()
      }, 1000)
    })
  }
}

exports.Updater = Updater