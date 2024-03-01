const { Listener } = require('./Listener')
const fs = require('fs')
const { Hardware } = require('../../../objects/Hardware')

class SyncHardware extends Listener {
  execute() {
    Hardware.sync().then(() => null)
  }
}

exports.SyncHardware = SyncHardware