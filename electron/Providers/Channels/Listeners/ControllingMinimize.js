const { Listener } = require('./Listener')
const { App } = require('../../App/App')
const { Controlling } = require('../../../objects/Controlling')

class ControllingMinimize extends Listener {
  execute() {
    Controlling.minimize(App.getMainWindow())
  }
}

exports.ControllingMinimize = ControllingMinimize