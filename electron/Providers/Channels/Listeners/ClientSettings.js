const { Listener } = require('./Listener')
const { Storage } = require('../../Storage/Storage')
const os = require("os")

class ClientSettings extends Listener {

  static getSettings(mod_pack_name, is_dev) {
    const settings = Storage.getSettingsFile()

    let total_memory = os.totalmem();
    total_memory /= 2**20

    let default_mem = 2048

    if (total_memory > 6000) {
      default_mem += 1024
    }

    if (total_memory > 16000) {
      default_mem += 2048
    }


    let client_settings = {
      debug_mode: is_dev,
      memory: default_mem,
      fullscreen: false,
      optionals: {}
    }

    for (const key of Object.keys(client_settings)) {
      let value = settings?.clients?.[mod_pack_name]?.[is_dev ? 'dev' : 'main']?.[key]
      if (value !== undefined) client_settings[key] = value

    }

    return client_settings
  }

  static getSettingField(mod_pack_name, is_dev, field) {
    return ClientSettings.getSettings(mod_pack_name, is_dev)?.[field]
  }

  async execute(_, mod_pack_name, is_dev) {
    return ClientSettings.getSettings(mod_pack_name, is_dev)
  }
}

exports.ClientSettings = ClientSettings