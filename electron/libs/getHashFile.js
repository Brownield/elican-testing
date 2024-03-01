const { getHash } = require('./getHash');
const fs = require('fs');

const getHashFile = (path, name = 'sha1') => {
  return getHash(fs.readFileSync(path), name)
}

exports.getHashFile = getHashFile