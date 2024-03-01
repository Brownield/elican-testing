const { Listener } = require('./Listener')
const { App } = require('../../App/App')
const { LauncherSettings } = require('./LauncherSettings');
const { Controlling } = require('../../../objects/Controlling');

class ControllingClose extends Listener {
  execute() {
    if (LauncherSettings.getField('hide_tray')) {
      App.getMainWindow().close()
    } else {
      Controlling.quit()
    }
  }
}

exports.ControllingClose = ControllingClose