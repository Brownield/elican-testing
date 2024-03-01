const { Listener } = require('./Listener')
const { Storage } = require('../../Storage/Storage');

class LauncherSettings extends Listener {

  static get() {
    let default_settings = {
      hide_tray: false,
      show_hide_notification: true,
      hide_in_game: true,
      disable_hardware_acceleration: false,
      debug_mode: false,
    }

    let settings = Storage.getSettingsFile();
    if (!settings) settings = {}

    for (const key of Object.keys(default_settings)) {
      if (settings[key] !== undefined) {
        default_settings[key] = settings[key]
      }
    }

    return default_settings
  }

  static getField(name) {
    return LauncherSettings.get()[name]
  }

  async execute(_) {
    return LauncherSettings.get()
  }
}

exports.LauncherSettings = LauncherSettings