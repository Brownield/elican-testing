const { Clients } = require('../Storage/Clients')
const fs = require('fs')
const path = require('path')

const { spawn } = require('node:child_process')
const { Debug } = require('./Debug')
const { ClientSettings } = require('../Channels/Listeners/ClientSettings')

const { Notification } = require('electron')
const { App } = require('../App/App')
const { getPlatformType } = require('../../libs/getPlatformType')
const { ProcessList } = require('./ProcessList')
const { LauncherSettings } = require('../Channels/Listeners/LauncherSettings')
const chokidar = require('chokidar')
const { GetClientInfo } = require('../Channels/Listeners/GetClientInfo')
const { Icon } = require('../../objects/Icon')
const { Version } = require('../../objects/Version')

class Process {

  started = false
  inject_watcher = null
  crash_watcher = null
  common_folder = ""

  static getAllFiles(dir) {
    return fs.readdirSync(dir).reduce((files, file) => {
      const name = path.join(dir, file)
      const isDirectory = fs.statSync(name).isDirectory()
      return isDirectory ? [ ...files, ...Process.getAllFiles(name) ] : [ ...files, name ]
    }, [])
  }

  static toDebug(debug_window, data) {
    if (!debug_window.isDestroyed()) debug_window.webContents.send('debug-log-event', `${data}`)
  }

  static getLibsSeparator() {
    let sep = ':'

    if (getPlatformType() === 'windows') {
      sep = ';'
    }

    return sep
  }

  static toSystemSeps(path) {

    if (getPlatformType() === 'windows') {
      path = path.replaceAll('/', '\\')
    } else {
      path = path.replaceAll('\\', '/')
    }

    return path
  }

  static getMemoryFlag(mod_pack_name, is_dev) {
    let memory = ClientSettings.getSettingField(mod_pack_name, is_dev, 'memory')

    memory = Number(memory)
    if (memory < 1024) memory = 1024
    if (memory > 32768) memory = 32768

    return '-Xmx' + String(memory) + 'M'
  }

  getLibsFromPaths(paths_array) {
    let libs = []

    for (const path of paths_array) {
      if (path.startsWith('!')) continue

      let abs_path = this.common_folder + App.getFileSeparator() + Process.toSystemSeps(path)
      abs_path = Process.toSystemSeps(abs_path)

      if (!fs.statSync(abs_path).isDirectory()) {
        libs.push(abs_path)
        continue
      }

      libs = [
        ...libs,
        ...Process.getAllFiles(abs_path)
      ]
    }

    const exclude_libs = []

    for (let path of paths_array) {
      if (!path.startsWith('!')) continue

      exclude_libs.push(
        this.common_folder + App.getFileSeparator() + Process.toSystemSeps(path.substring(1))
      )
    }

    return libs
      .filter(path => {
        let f = 1

        for (let ex of exclude_libs) f *= !path.startsWith(ex)

        return f
      })
      .join(Process.getLibsSeparator())
  }

  abort() {
    this.controller?.abort()
    this.started = false
    this.inject_watcher?.close()
    this.inject_watcher = null
  }

  static getFolderFiles(folder_path) {

    let files = []

    fs.readdirSync(folder_path).forEach(file => {
      files.push(file)
    })

    return files
  }

  watch_verify_files(update_verify, update_verify_exclusions) {

    let paths = []
    let paths_ignored = [ '*.DS_Store' ]

    update_verify.forEach(el => {
      paths.push(App.separate(this.common_folder, el))
    })

    update_verify_exclusions.forEach(el => {
      paths_ignored.push(App.separate(this.common_folder, el))
    })

    this.inject_watcher = chokidar.watch(paths, {
      persistent: true,
      ignoreInitial: true,
      ignored: paths_ignored
    })

    this.inject_watcher.on('all', (event, path) => {
      this.abort()

      if (this.debug_window) {
        Process.toDebug(this.debug_window, 'Client was offed, because inject file searched')
        Process.toDebug(this.debug_window, 'Inject file: ' + path)
        Process.toDebug(this.debug_window, 'Inject event: ' + event)
      }
    })
  }

  stop_check_crashes() {
    this.crash_watcher.close()
    this.crash_watcher = null
  }

  async start_check_crashes() {
    return await new Promise(resolve => {
        this.crash_watcher = chokidar.watch([
          App.separate(this.common_folder, 'crash-reports')
        ], {
          persistent: true,
          ignoreInitial: true
        })

        this.crash_watcher.on('add', path => {
          resolve(path.substring(path.lastIndexOf(App.getFileSeparator())))
        })
      }
    )
  }

  static async run(to_game_response, jvm_flags, all_marks) {
    return await (new Process()).startProcess(to_game_response, jvm_flags, all_marks)
  }

  async startProcess(to_game_response, jvm_flags, all_marks) {

    if (!jvm_flags) jvm_flags = []

    const mod_pack = to_game_response.mod_pack
    const debug_mode = ClientSettings.getSettingField(mod_pack.name, to_game_response.is_dev, 'debug_mode')

    let debug_window
    if (debug_mode) debug_window = await Debug.createDebugWindow()

    if (debug_mode) Process.toDebug(debug_window, 'Start forming child process')

    this.common_folder = App.separate(Clients.getCommonFolder(), mod_pack.folder)

    let java_path = App.separate(Clients.getJVMsFolder(), mod_pack.jvm_dir_name, 'bin', 'java')
    let natives = App.separate(this.common_folder, 'natives')
    let libraries = App.separate(this.common_folder, 'libraries')
    let natives_system = App.separate(natives, to_game_response.os_type, to_game_response.os_arch)
    let version = Version.at(mod_pack.version)

    if (fs.existsSync(natives_system) && fs.statSync(natives_system).isDirectory()) {
      natives = natives_system
    }

    let args = []

    args.push(Process.getMemoryFlag(mod_pack.name, to_game_response.is_dev))
    args.push('-Xms1G')
    args.push('-Xmn128M')

    args.push('-Djava.library.path=' + natives)

    args.push('-cp')
    args.push(this.getLibsFromPaths(mod_pack.class_path))

    if (version.moreEqualsThen('1.18')) {
      args.push('-DlibraryDirectory=' + libraries)

      args.push('-p')
      args.push(this.getLibsFromPaths(mod_pack.module_path))
    }

    args.push('-Dminecraft.applet.TargetDirectory=' + this.common_folder)
    args.push('-Dmod.pack.id=' + mod_pack.id)

    for (const jvm_flag of jvm_flags) {
      args.push(jvm_flag)
    }

    for (let flag of mod_pack.java_flags) {

      if (flag.startsWith('-Dfml.pluginLayerLibraries') || flag.startsWith('-Dfml.gameLayerLibraries')) {
        flag = flag.replaceAll(',', Process.getLibsSeparator())
      }

      args.push(flag)
    }

    args.push(mod_pack.java_main_class)

    args.push('--gameDir')
    args.push(this.common_folder)

    args.push('--assetsDir')
    args.push(Clients.getAssetsFolder())

    args.push('--username')
    args.push(to_game_response.username)

    args.push('--uuid')
    args.push(to_game_response.uuid)

    args.push('--version')
    args.push(mod_pack.version)

    args.push('--assetIndex')
    args.push(mod_pack.asset_index)

    args.push('--accessToken')
    args.push(to_game_response.session.key)

    args.push('--userProperties')
    args.push('[]')

    let fullscreen = ClientSettings.getSettingField(mod_pack.name, to_game_response.is_dev, 'fullscreen')

    if (Boolean(fullscreen)) {
      args.push('--fullscreen')
      args.push('true')
    }

    args.push('--width')
    args.push('1120')

    args.push('--height')
    args.push('670')

    for (const flag of mod_pack.client_flags) {
      args.push(flag)
    }

    const controller = new AbortController()

    const child = spawn(java_path, args, {
      stdio: [ 'ignore', 'pipe', 'pipe' ],
      cwd: this.common_folder,
      signal: controller.signal
    })

    this.pid = child.pid
    this.controller = controller
    this.debug_window = debug_mode ? debug_window : null

    child.stdout.setEncoding('utf-8')
    child.stderr.setEncoding('utf-8')

    ProcessList.add({
      mod_pack: {
        id: mod_pack.id,
        name: mod_pack.name,
        is_dev: to_game_response.is_dev
      },
      pid: this.pid,
      child: child,
      controller: controller,
      process: this
    })

    App.setActivity({
      title: 'Ник: ' + to_game_response.username,
      state: 'Играет на ' + mod_pack.name + ( to_game_response.is_dev ? ' Dev' : '' ),
      start_at: String(Math.floor(Date.now() / 1000))
    })

    await App.getMainWindow().webContents.send('client-state-change', GetClientInfo.getData(mod_pack.name))

    if (debug_mode) Process.toDebug(debug_window, 'Child process started with pid: ' + child.pid)

    if (LauncherSettings.getField('show_hide_notification')) {
      new Notification({
        title: 'Лаунчер скрыт в область уведомлений',
        body: 'Вы можете снова открыть лаунчер, кликнув по его иконке. Если лаунчер закрыть, игра закроется вместе с ним.',
        silent: true,
        icon: Icon.getLogo()
      }).show()
    }

    if (LauncherSettings.getField('hide_in_game')) {
      App.getMainWindow().close()
    }

    child.stdout.on('data', data => {
      if (debug_mode) Process.toDebug(debug_window, data)
    })

    child.stderr.on('data', data => {
      if (debug_mode) Process.toDebug(debug_window, data)
    })

    child.on('error', error => {
      if (debug_mode) Process.toDebug(debug_window, 'Stderr: ' + error)
    })

    child.on('close', () => {
      ProcessList.remove(child.pid)

      this.abort()
      this.stop_check_crashes()

      App.getMainWindow().webContents.send('client-state-change', GetClientInfo.getData(mod_pack.name))

      if (!to_game_response.is_dev) {
        App.getMainWindow().webContents.send('exit-game', {
          mod_pack: {
            id: mod_pack.id,
            name: mod_pack.name
          }
        })
      }

      App.setActivity({
        title: 'Ник: ' + to_game_response.username,
        state: 'Выбирает сервер'
      })

      App.showAllWindows()
    })

    this.start_check_crashes().then(crash_file => {

      App.getMainWindow().webContents.send('client-crashed', {
        mod_pack: {
          id: mod_pack.id,
          name: mod_pack.name,
          folder: this.common_folder,
          is_dev: to_game_response.is_dev,
          version: mod_pack.version,
          all_marks: all_marks
        },
        os_type: to_game_response.os_type,
        os_arch: to_game_response.os_arch,
        crash_files: [ crash_file ]
      })

    }).then(this.stop_check_crashes)

    this.watch_verify_files(
      mod_pack.update_verify,
      mod_pack.update_verify_exclusions
    )

  }
}

exports.Process = Process