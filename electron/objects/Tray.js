const { Tray: ElectronTray, Menu } = require('electron')
const { Controlling } = require('./Controlling')

const { Config } = require('./Config')
const { App } = require('../Providers/App/App');
const { Icon } = require('./Icon');

class Tray {

  constructor() {
    const tray = new ElectronTray(Icon.getLogoTemplatePath())
    tray.setToolTip(Config.title)
    tray.setContextMenu(this.getContextMenu())

    tray.on('click', () => {
      App.showAllWindows()
    })

    this.tray = tray
  }

  getContextMenu() {
    return Menu.buildFromTemplate([
      // {
      //   label: 'Открыть клиент',
      //   click: () => ''
      // },
      {
        type: 'separator'
      },
      {
        label: 'Открыть окно',
        accelerator: 'CmdOrCtrl+O',
        click: () => App.showAllWindows()
      },
      {
        label: 'Закрыть',
        accelerator: 'CmdOrCtrl+Q',
        click: Controlling.quit
      }
    ])
  }
}

exports.Tray = Tray