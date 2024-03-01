const { Listener } = require('./Listener')
const { Storage } = require('../../Storage/Storage');
const fs = require('fs');

class LauncherSettingSet extends Listener {
  async execute(_, field, value) {

    const settings_old = Storage.getSettingsFile()

    const settings = {
      ...settings_old,
      [field]: value
    }

    fs.writeFileSync(Storage.getSettingsFilePath(), JSON.stringify(settings, null, '\t'));

  }
}

exports.LauncherSettingSet = LauncherSettingSet