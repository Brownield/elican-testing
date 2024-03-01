const path = require('path')

class Icon {
  static getLogoTemplatePath() {
    return path.join(__dirname, '../assets/logoTrayTemplate.png')
  }

  static getLogo() {
    return path.join(process.cwd(), 'electron/assets/logo.png')
  }
}

exports.Icon = Icon