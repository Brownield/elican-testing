const { App } = require('../App/App')
const { ipcMain } = require('electron')
const { Logout } = require('./Listeners/Logout')
const { Listener } = require('./Listeners/Listener')
const { ControllingClose } = require('./Listeners/ControllingClose')
const { ControllingMaximize } = require('./Listeners/ControllingMaximize')
const { ControllingMinimize } = require('./Listeners/ControllingMinimize')
const { DownloadClient } = require('./Listeners/DownloadClient')
const { Property } = require('./Listeners/Property')
const { ClientSettings } = require('./Listeners/ClientSettings')
const { ClientSettingsSet } = require('./Listeners/ClientSettingsSet')
const { ExternalLink } = require('./Listeners/ExternalLink')
const { GetTotalMemory } = require('./Listeners/GetTotalMemory')
const { GetSessionData } = require('./Listeners/GetSessionData')
const { LauncherSettingSet } = require('./Listeners/LauncherSettingSet')
const { LauncherSettings } = require('./Listeners/LauncherSettings')
const { AcceptCrash } = require('./Listeners/AcceptCrash')
const { CommonFolder } = require('./Listeners/CommonFolder')
const { ViewFolder } = require('./Listeners/ViewFolder')
const { GetClientInfo } = require('./Listeners/GetClientInfo')
const { CloseClient } = require('./Listeners/CloseClient')
const { LoadCommonState } = require('./Listeners/LoadCommonState')
const { RmDir } = require('./Listeners/RmDir')
const { SyncHardware } = require('./Listeners/SyncHardware')
const { StopDownloading } = require('./Listeners/StopDownloading')
const { LauncherSettingGet } = require('./Listeners/LauncherSettingGet')
const { DebugConsole } = require('./Listeners/DebugConsole')

class Channels {
  static registerListeners() {
    Channels.abstractRegister('event-logout', new Logout())
    Channels.abstractRegister('controlling-close', new ControllingClose())
    Channels.abstractRegister('controlling-maximize', new ControllingMaximize())
    Channels.abstractRegister('controlling-minimize', new ControllingMinimize())

    Channels.abstractRegister('set-property', new Property())

    Channels.abstractRegister('download-client', new DownloadClient())
    Channels.abstractRegister('open-external-link', new ExternalLink())
    Channels.abstractRegister('load-common-state', new LoadCommonState())

    Channels.abstractRegister('client-crash-accept', new AcceptCrash())
    Channels.abstractRegister('open-debug-console', new DebugConsole())

    Channels.abstractRegister('set-client-settings', new ClientSettingsSet())
    Channels.abstractSyncRegister('client-settings', new ClientSettings())

    Channels.abstractRegister('set-launcher-setting', new LauncherSettingSet())
    Channels.abstractSyncRegister('launcher-settings', new LauncherSettings())
    Channels.abstractSyncRegister('get-launcher-setting', new LauncherSettingGet())

    Channels.abstractSyncRegister('get-folder-info', new CommonFolder())
    Channels.abstractSyncRegister('get-total-memory', new GetTotalMemory())
    Channels.abstractSyncRegister('get-session-data', new GetSessionData())
    Channels.abstractSyncRegister('get-client-info', new GetClientInfo())
    Channels.abstractSyncRegister('stop-downloading', new StopDownloading())
    Channels.abstractRegister('view-folder', new ViewFolder())
    Channels.abstractRegister('close-client', new CloseClient())
    Channels.abstractRegister('rm-dir', new RmDir())
    Channels.abstractRegister('sync-hardware', new SyncHardware())
  }

  static abstractRegister(name, listener) {
    if (!( listener instanceof Listener )) {
      throw new Error('Listener not correct implicated')
    }
    ipcMain.addListener(name, listener.execute)
  }

  static abstractSyncRegister(name, listener) {
    if (!( listener instanceof Listener )) {
      throw new Error('Listener not correct implicated')
    }
    ipcMain.handle(name, listener.execute)
  }

  static send(name, args) {
    App.getMainWindow().webContents.send(name, args)
  }
}

exports.Channels = Channels