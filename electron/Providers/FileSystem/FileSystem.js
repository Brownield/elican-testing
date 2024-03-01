const { App } = require('../App/App')

class FileSystem {

  static getAppPath() {
    return App.getApp().getPath('userData')
  }

}

exports.FileSystem = FileSystem