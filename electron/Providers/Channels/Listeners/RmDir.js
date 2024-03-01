const { Listener } = require('./Listener')
const fs = require('fs')

class RmDir extends Listener {
  execute(_, path) {
    fs.rmdirSync(path, {
      recursive: true,
    })
  }
}

exports.RmDir = RmDir