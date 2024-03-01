const { Listener } = require('./Listener')
const { LauncherSettings } = require('./LauncherSettings')

class LauncherSettingGet extends Listener {
  async execute(_, field_name) {

    return LauncherSettings.getField(field_name)

  }
}

exports.LauncherSettingGet = LauncherSettingGet