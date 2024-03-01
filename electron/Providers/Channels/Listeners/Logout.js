const { Storage } = require('../../Storage/Storage')
const { Listener } = require('./Listener')
const { App } = require('../../App/App')

class Logout extends Listener {
  execute() {
    Storage.deleteSession()

    const app = App.getApp()

    app.relaunch()
    app.exit()
  }
}

exports.Logout = Logout