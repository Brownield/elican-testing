const { Listener } = require('./Listener')
const { CommonState } = require('../../../objects/CommonState')
const { App } = require('../../App/App')
const { Storage } = require('../../Storage/Storage')

class LoadCommonState extends Listener {
  execute() {

    let session = Storage.getSession()

    CommonState.load(session?.access_token).then(state => {
      App.getMainWindow().webContents.send('common-state-changed', state)
    })
  }
}

exports.LoadCommonState = LoadCommonState