const { Listener } = require('./Listener')
const { Clients } = require('../../Storage/Clients')
const { App } = require('../../App/App')
const { getDirSize } = require('../../../libs/getDirSize')
const fs = require('fs');

class CommonFolder extends Listener {
  execute(_, mod_pack_folder_name) {

    let mod_pack_folder = Clients.getCommonFolder() + App.getFileSeparator() + mod_pack_folder_name

    return {
      folder: mod_pack_folder,
      size: fs.existsSync(mod_pack_folder) ? getDirSize(mod_pack_folder) : 0,
    }
  }
}

exports.CommonFolder = CommonFolder