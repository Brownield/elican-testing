const { Listener } = require('./Listener')
const { ProcessList } = require('../../Process/ProcessList')
const { App } = require('../../App/App');
const { GetClientInfo } = require('./GetClientInfo');

class CloseClient extends Listener {
  execute(_, mod_pack_name, is_dev) {

    ProcessList.closeAll(mod_pack_name, is_dev)

    setTimeout(() => {
      App.getMainWindow().webContents.send('client-state-change', GetClientInfo.getData(mod_pack_name))
    }, 500)

  }
}

exports.CloseClient = CloseClient