const { Listener } = require('./Listener')
const { Game } = require('../../../objects/Game')

class StopDownloading extends Listener {
  async execute(_, mod_pack_name) {
    await Game.stop(mod_pack_name)
  }
}

exports.StopDownloading = StopDownloading