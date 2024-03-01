const crypto = require('crypto')

const getHash = (data, name = 'sha1') => {

  const hashSum = crypto.createHash(name)
  hashSum.update(data)

  return hashSum.digest('hex')

}

exports.getHash = getHash