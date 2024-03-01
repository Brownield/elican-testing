const { Listener } = require('./Listener')
const {shell} = require('electron')
const fs = require('fs')

class ViewFolder extends Listener {
  execute(_, folder_path) {

    if (!fs.existsSync(folder_path)) fs.mkdirSync(folder_path)

    shell.showItemInFolder(folder_path)

  }
}

exports.ViewFolder = ViewFolder