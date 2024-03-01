const { FileSystem } = require('../FileSystem/FileSystem')
const fs = require('fs')
const { dialog } = require('electron')
const { App } = require('../App/App')
const { CommonState } = require('../../objects/CommonState')

class Storage {

  static getStorageFolder() {
    let path = FileSystem.getAppPath() + App.getFileSeparator() + 'storage'
    if (!fs.existsSync(path)) fs.mkdirSync(path)
    return path
  }

  static getStorageDownloadingFolder() {
    let path = Storage.getStorageFolder() + App.getFileSeparator() + 'downloading'
    if (!fs.existsSync(path)) fs.mkdirSync(path)
    return path
  }

  static getSessionFilePath() {
    return FileSystem.getAppPath() + App.getFileSeparator() + 'session.json'
  }

  static getSettingsFilePath() {
    return FileSystem.getAppPath() + App.getFileSeparator() + 'settings.json'
  }

  static getSettingsFile() {
    let file_path = Storage.getSettingsFilePath()
    if (!fs.existsSync(file_path)) fs.writeFileSync(file_path, '{}')
    return JSON.parse(fs.readFileSync(file_path) ?? '') ?? false
  }

  static getSession() {
    let result

    try {

      let session_path = Storage.getSessionFilePath()
      if (!fs.existsSync(session_path)) fs.writeFileSync(session_path, '{}')

      let data = fs.readFileSync(session_path, 'utf8')

      result = JSON.parse(data) ?? false

    } catch (err) {
      console.error(err)
      result = false
    }

    return result
  }

  static setSession(object_data) {
    try {

      let path = Storage.getSessionFilePath()

      if (!fs.existsSync(path)) fs.writeFileSync(path, '{}')

      fs.writeFileSync(path, JSON.stringify(object_data, null, '\t'), { flag: 'w' })
    } catch (err) {
      dialog.showErrorBox('Error', JSON.stringify(err))
      dialog.showErrorBox('View path storage', Storage.getSessionFilePath())
      console.error(err)
    }

    CommonState.load(object_data?.access_token).then(state => {
      App.getMainWindow().webContents.send('common-state-changed', state)
    })
  }

  static deleteSession() {
    if (fs.existsSync(Storage.getSessionFilePath())) {
      fs.rmSync(Storage.getSessionFilePath())
    }
  }
}

exports.Storage = Storage