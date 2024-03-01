const { Config } = require('../objects/Config')
const { fetch } = require('electron').net

const cleanRequester = (access_token, url, data = undefined, method = "POST") => {
  return fetch(Config.api_url + url, {
    method: method,
    body: data ? JSON.stringify(data) : undefined,
    headers: {
      'AccessToken': access_token,
      'Content-Type': 'application/json'
    }
  })
    .then(req => req.json())
    .catch(err => {
      console.error("Custom request errored")
      console.error(err)
    })
}

exports.cleanRequester = cleanRequester