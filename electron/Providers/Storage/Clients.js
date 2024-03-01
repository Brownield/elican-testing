const { Storage } = require('./Storage')
const fs = require('fs')
const { App } = require('../App/App');

class Clients {
  static getCommonFolder() {
    let path = Storage.getStorageFolder() + App.getFileSeparator() + 'common';
    if (!fs.existsSync(path)) fs.mkdirSync(path)
    return path
  }

  static getAssetsFolder() {
    let path = Storage.getStorageFolder() + App.getFileSeparator() + 'assets';
    if (!fs.existsSync(path)) fs.mkdirSync(path)
    return path
  }

  static getJVMsFolder() {
    let path = Storage.getStorageFolder() + App.getFileSeparator() + 'jvms';
    if (!fs.existsSync(path)) fs.mkdirSync(path)
    return path
  }
}

exports.Clients = Clients