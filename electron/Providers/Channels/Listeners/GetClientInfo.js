const { Listener } = require('./Listener')
const { ProcessList } = require('../../Process/ProcessList')

class GetClientInfo extends Listener {

  static getData(mod_pack_name) {
    let is_open = ProcessList.is_have_mod_pack(mod_pack_name, false)
    let is_open_dev = ProcessList.is_have_mod_pack(mod_pack_name, true)

    return {
      is_open: is_open,
      is_open_dev: is_open_dev
    }
  }

  async execute(_, mod_pack_name) {
    return GetClientInfo.getData(mod_pack_name)
  }
}

exports.GetClientInfo = GetClientInfo