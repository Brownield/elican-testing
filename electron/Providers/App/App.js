const { app, BrowserWindow } = require('electron')
const { getPlatformType } = require('../../libs/getPlatformType')

const isDev = require('electron-is-dev')
const path = require('path')
const { DebugConsole } = require('../Channels/Listeners/DebugConsole')

class App {

  static main_window
  static discord

  static getApp() {
    return app
  }

  static getMainWindow() {
    return this.main_window
  }

  static showAllWindows() {
    BrowserWindow.getAllWindows().forEach(browser_window => {
      browser_window.show()
    })
  }

  static getFileSeparator() {
    switch (getPlatformType()) {
      case 'windows':
        return '\\'
      default:
        return '/'
    }
  }

  static toSystemSeps(path) {

    if (getPlatformType() === 'windows') {
      path = path.replaceAll('/', '\\')
    } else {
      path = path.replaceAll('\\', '/')
    }

    return path
  }

  static separate(...paths) {
    return path.normalize(paths.join(App.getFileSeparator()))
  }

  static getInstallDir() {
    let exe = app.getPath('exe')
    return exe.substring(0, exe.lastIndexOf(App.getFileSeparator()))
  }

  static initialize() {

    //Only windows
    if (getPlatformType() === 'windows') {
      app.setUserTasks([ {
        program: process.execPath,
        arguments: '--debug-mode',
        iconPath: process.execPath,
        iconIndex: 0,
        title: 'Открыть в Debug режиме',
        description: 'Открывает лаунчер в режиме отладки. Используется для поиска ошибок.'
      } ])
    }
  }

  static getArgs() {
    return process.argv
  }

  static hasArg(arr, argument) {
    return Boolean(arr.find(a => a === argument)?.[0])
  }

  static processArgs(argv) {
    if (App.hasArg(argv ?? [], '--debug-mode')) {
      let debug = new DebugConsole()
      debug.execute().then(() => null)
    }
  }

  static initializeDiscordSDK() {
    this.discord = require('../../../build/Release/dsdk')
    let success = this.discord.create('928334185867911278')
    success = Boolean(success)

    if (success) {
      setInterval(() => {
        this.discord.runCallback()
      }, 1000 / 2)
    } else {
      this.discord = null
    }
  }

  static getDiscord() {
    return this.discord
  }

  static setActivity(activity) {
    this.discord?.updateActivity(JSON.stringify(activity ?? {}))
  }

  static initializeDataFolder() {
    app.setPath('userData', App.getDefaultDataFolder())
  }

  static getDefaultDataFolder() {
    const platform = getPlatformType()
    const sep = App.getFileSeparator()

    switch (platform) {
      case 'windows':
        let exe_path

        if (isDev) {
          exe_path = app.getPath('appData') + sep + 'Elician'
        } else {
          exe_path = app.getPath('exe')
          exe_path = exe_path.substring(0, exe_path.lastIndexOf(sep))
          exe_path = exe_path.substring(0, exe_path.lastIndexOf(sep))
        }

        return exe_path + sep + 'Data'

      default:
        return app.getPath('home') + sep + 'Elician'
    }

  }

  static setMainWindow(win) {
    this.main_window = win
    return this.getMainWindow()
  }
}

exports.App = App