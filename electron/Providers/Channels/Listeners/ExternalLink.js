const { Listener } = require('./Listener')
const shell = require('electron').shell

class ExternalLink extends Listener {
  execute(_, href) {
    shell.openExternal(href).then(r => null)
  }
}

exports.ExternalLink = ExternalLink