const { getPlatformType } = require('../libs/getPlatformType')
const { getPlatformArch } = require('../libs/getPlatformArch')

const { requester } = require('../libs/requester')
const { App } = require('../Providers/App/App')
const { Downloader } = require('../Providers/Downloader/Downloader')
const { Property } = require('../Providers/Channels/Listeners/Property')
const { Process } = require('../Providers/Process/Process')
const fs = require('fs')
const { getHashFile } = require('../libs/getHashFile')
const { Clients } = require('../Providers/Storage/Clients')
const { ClientSettings } = require('../Providers/Channels/Listeners/ClientSettings')
const { Logger } = require('./Logger')
const { DebugConsole } = require('../Providers/Channels/Listeners/DebugConsole')
const { CommonState } = require('./CommonState')

class Game {

  static cur_loader = null
  static mod_pack_name = null

  static async stop() {
    Game.cur_loader?.stop(Game.mod_pack_name)

    DebugConsole.warn('Download stopped')
    App.getMainWindow().setProgressBar(0)

    let mpn = Game.mod_pack_name
    if (mpn) mpn = '/' + mpn

    await App.getMainWindow().webContents.send('route', '/mod-packs' + mpn)
    await App.getMainWindow().webContents.send('set-update-state', {
      is_updating: false
    })

    let username = CommonState.getState().result?.session?.username

    if (username) {
      App.setActivity({
        title: 'Ник: ' + username,
        state: 'Выбирает сервер'
      })
    }
  }

  static getFiles(dir, split_separator, files = {}) {
    files = files || {}
    let allFiles = fs.readdirSync(dir)
    for (let i = 0; i < allFiles.length; i++) {
      let path = App.separate(dir, allFiles[i])
      if (fs.statSync(path).isDirectory()) {
        Game.getFiles(path, split_separator, files)
      } else {
        const split_path = path.split(split_separator + App.getFileSeparator())[1]

        files[split_path] = {
          path: split_path,
          size: fs.statSync(path).size,
          hash: getHashFile(path)
        }
      }
    }
    return files
  }

  static async getDownloadedJVM(jvm_dir_name) {

    const jvm_dir = App.separate(Clients.getJVMsFolder(), jvm_dir_name)

    if (!fs.existsSync(jvm_dir)) return {}

    return Game.getFiles(jvm_dir, jvm_dir_name)

  }

  static async getDownloadedCommon(client_dir_name) {

    const client_dir = App.separate(Clients.getCommonFolder(), client_dir_name)
    if (!fs.existsSync(client_dir)) return {}

    return Game.getFiles(client_dir, client_dir_name)

  }

  static async getDownloadedAssets(asset_index) {
    let assets = {}

    const path_index = App.separate('indexes', asset_index + '.json')
    const full_path_index = App.separate(Clients.getAssetsFolder(), path_index)

    if (fs.existsSync(full_path_index)) {
      assets[path_index] = {
        path: path_index,
        size: fs.statSync(full_path_index).size,
        hash: getHashFile(full_path_index)
      }

      const asset_index = JSON.parse(fs.readFileSync(full_path_index) ?? '')

      for (const key in asset_index.objects) {

        let obj = asset_index.objects[key]
        let index_hash = obj.hash
        let path = App.separate('objects', index_hash.substring(0, 2), index_hash)
        let system_path = App.separate(Clients.getAssetsFolder(), path)

        if (!fs.existsSync(system_path)) continue

        assets[path] = {
          path: path,
          size: fs.statSync(system_path).size,
          hash: getHashFile(system_path)
        }

      }
    }

    return assets
  }

  static async throwError(error_obj) {

    console.log(error_obj.message)
    console.log(JSON.stringify(error_obj))

    DebugConsole.log(error_obj.message)
    DebugConsole.log(JSON.stringify(error_obj))

    await App.getMainWindow().webContents.send('client-start-errored', error_obj)
  }

  static async enter(mod_pack_name, is_dev) {

    Game.cur_loader = Downloader.ins()
    Game.mod_pack_name = mod_pack_name

    const settings = ClientSettings.getSettings(mod_pack_name, is_dev)

    const os_type = getPlatformType()
    const os_arch = getPlatformArch()

    let request_data = {
      mod_pack_name: mod_pack_name,
      os_type: os_type,
      os_arch: os_arch,
      is_dev: is_dev,
      marks: settings?.optionals
    }

    const {
      response: response_before_update,
      error: error_before_update
    } = await requester('client.beforeUpdate', request_data)

    if (error_before_update) {
      await Game.throwError(error_before_update)
      return
    }

    App.setActivity({
      title: 'Ник: ' + response_before_update.username,
      state: 'Скачивает ' + mod_pack_name
    })

    request_data.mod_pack_id = response_before_update.id

    DebugConsole.log('Start checking JVM files')

    await App.getMainWindow().webContents.send('set-update-state', {
      is_updating: true,
      mod_pack_name: mod_pack_name,
      title: 'Проверка игровых файлов',
      step: 1
    })
    await App.getMainWindow().webContents.send('route', '/downloading')

    let jvm_data = await Game.getDownloadedJVM(response_before_update.jvm_dir_name)

    DebugConsole.log('Start downloading JVM files')

    await App.getMainWindow().webContents.send('set-update-state', {
      title: 'Загрузка игровых файлов - 1 из 3',
      step: 2
    })

    let jvm_flags = []
    await Game.cur_loader?.sync(jvm_data, request_data, 'jvms', jvm_flags, response_before_update.jvm_dir_name)
    Game.cur_loader = Downloader.ins()

    DebugConsole.log('Start checking Assets files')

    await App.getMainWindow().webContents.send('set-update-state', {
      title: 'Загрузка игровых файлов - 2 из 3',
      step: 2
    })
    await App.getMainWindow().webContents.send('updating-client-event', { total: 0 })

    let assets_data = await Game.getDownloadedAssets(response_before_update.asset_index)
    DebugConsole.log('Start downloading Assets files')
    await Game.cur_loader?.sync(assets_data, request_data, 'assets', jvm_flags)
    Game.cur_loader = Downloader.ins()

    DebugConsole.log('Start checking Game files')

    await App.getMainWindow().webContents.send('set-update-state', {
      title: 'Загрузка игровых файлов - 3 из 3',
      step: 2
    })

    let common_data = await Game.getDownloadedCommon(response_before_update.folder_name)
    DebugConsole.log('Start downloading Game files')
    await Game.cur_loader?.sync(common_data, request_data, 'common', jvm_flags, response_before_update.folder_name)

    await App.getMainWindow().webContents.send('set-update-state', {
      title: 'Запуск игры',
      step: 3
    })

    await new Promise(resolve => setTimeout(resolve, 700))

    await App.getMainWindow().webContents.send('set-update-state', {
      is_updating: false
    })

    await App.getMainWindow().webContents.send('route', '/mod-packs/' + mod_pack_name)

    if (!Property.getProperty('enter_game_after_update')) return

    const { response, error: to_game_error } = await requester('client.toGame', request_data)

    if (to_game_error) {
      await Game.throwError(to_game_error)

      App.setActivity({
        title: 'Ник: ' + response_before_update.username,
        state: 'Выбирает сервер'
      })

      return
    }

    let all_marks = {}

    for (const index in response_before_update.optionals) {
      let el = response_before_update.optionals[index]
      if (!el?.visible) continue
      all_marks[el?.name] = el?.mark
    }

    App.setActivity({
      title: 'Ник: ' + response_before_update.username,
      state: 'Заходит в игру'
    })

    DebugConsole.log('Client starting...')

    Process.run(response, jvm_flags, all_marks).then(() => {
      Logger.log('Client started')
      DebugConsole.log('Client started')
    })

  }
}

exports.Game = Game