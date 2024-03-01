const { Listener } = require('./Listener')

class Property extends Listener {
  static properties = {
    enter_game_after_update: true
  }

  execute(_, name, value) {
    Property.properties[name] = value
  }

  static getProperty(name) {
    return Property.properties[name] ?? false
  }
}

exports.Property = Property