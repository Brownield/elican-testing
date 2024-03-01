const { Listener } = require('./Listener')
const { Storage } = require('../../Storage/Storage')

class GetSessionData extends Listener {
  async execute() {
    return {
      session: Storage.getSession()
    }
  }
}

exports.GetSessionData = GetSessionData