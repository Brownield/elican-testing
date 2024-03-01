const { Listener } = require('./Listener')
const { App } = require('../../App/App')
const { Controlling } = require('../../../objects/Controlling')

class ControllingMaximize extends Listener {
  execute() {
    Controlling.maximize(App.getMainWindow())
  }
}

exports.ControllingMaximize = ControllingMaximize