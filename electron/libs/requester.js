const { Storage } = require('../Providers/Storage/Storage')
const { cleanRequester } = require('./cleanRequester')

const requester = (url, data = undefined, method = "POST") => {
  const session = Storage.getSession();
  return cleanRequester(session?.access_token, url, data, method)
}

exports.requester = requester