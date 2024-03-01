const { Listener } = require('./Listener')
const { Game } = require('../../../objects/Game')

class DownloadClient extends Listener {

  async execute(_, mod_pack_name, is_dev) {
    await Game.enter(mod_pack_name, is_dev)
  }
}

exports.DownloadClient = DownloadClient