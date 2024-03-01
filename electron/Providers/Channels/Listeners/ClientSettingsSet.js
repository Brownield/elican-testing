const { Listener } = require('./Listener')
const { Storage } = require('../../Storage/Storage')
const fs = require('fs');

class ClientSettingsSet extends Listener {
  async execute(event, mod_pack_name, is_dev, new_settings) {

    const settings_old = Storage.getSettingsFile()

    const settings = {
      ...settings_old,
      clients: {
        ...settings_old.clients,
        [mod_pack_name]: {
          ...(settings_old.clients?.[mod_pack_name] ?? {}),
          [is_dev ? 'dev' : 'main']: new_settings
        }
      }
    }

    fs.writeFileSync(Storage.getSettingsFilePath(), JSON.stringify(settings, null, '\t'));

  }
}

exports.ClientSettingsSet = ClientSettingsSet