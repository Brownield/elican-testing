const { DownloaderHelper } = require('node-downloader-helper')
const { Storage } = require('../Storage/Storage')
const fs = require('fs')
const { App } = require('../App/App')
const { Config } = require('../../objects/Config')
const { PassThrough } = require('node:stream')
const { DebugConsole } = require('../Channels/Listeners/DebugConsole')
const { FilesProcessing } = require('./FilesProcessing')

class Downloader {

  stopped = false

  isStopped() {
    return this.stopped
  }

  async stop() {
    this.stopped = true
  }

  static getDownloaderInstance(options) {
    const session = Storage.getSession()

    return new DownloaderHelper(Config.api_url + 'client.downloadResources', Storage.getStorageDownloadingFolder(), {
      method: 'POST',
      headers: {
        'AccessToken': session?.access_token,
        'User-Agent': 'ElicianClient/1.0',
        'Content-Type': 'application/json'
      },
      resumeOnIncomplete: true,
      progressThrottle: 50,
      override: true,
      timeout: 10000,
      retry: {
        maxRetries: 3,
        delay: 2000
      },
      ...options
    })
  }

  static update(total, downloaded, processed, speed = 0) {

    App.getMainWindow().setProgressBar(downloaded / ( total ?? 1 ))
    if (processed === total) App.getMainWindow().setProgressBar(0)

    App.getMainWindow().webContents.send('updating-client-event', {
      downloaded: downloaded ?? 0,
      processed: processed ?? 0,
      total: total ?? 0,
      speed_downloading: speed ?? 0
    })
  }

  static ins() {
    return new Downloader()
  }

  async sync(data, request_data, type, jvm_flags, sub_folder = '') {

    if (this.isStopped()) return

    Downloader.update(0, 0, 0)

    let download_id = type + '-' + String(Date.now())
    let storage_path = App.separate(Storage.getStorageFolder(), type, sub_folder)

    let transfer_ended = false

    const f_proc = FilesProcessing.ins(storage_path)

    let request = JSON.stringify({
      ...request_data,
      data: data,
      type: type
    })

    const downloader = Downloader.getDownloaderInstance({
      body: request,
      fileName: download_id
    })

    downloader.on('error', err => {
      if (this.isStopped()) return

      console.log(JSON.stringify(err))

      DebugConsole.error('Download error with status code ' + err.status)
    })

    downloader.on('timeout', () => {
      if (this.isStopped()) return

      console.log('Download timeout')

      DebugConsole.error('Download timeout, please retry it')
    })

    downloader.on('retry', attempt => {
      if (this.isStopped()) return

      console.log('Retry... Attempt: ' + attempt + '.')

      DebugConsole.error('Retry... Attempt: ' + attempt + '.')
    })

    downloader.on('warning', err => {
      if (this.isStopped()) return

      console.log(JSON.stringify(err))

      DebugConsole.error('Download intentionally error: ' + err.message)
    })

    downloader.on('end', () => {

      Downloader.update(
        f_proc.getCommonSize(),
        f_proc.getCommonSize(),
        f_proc.getProcessingBytes()
      )

      //Delete download cache

      let cache_path = App.separate(Storage.getStorageDownloadingFolder(), download_id)

      fs.unlink(cache_path, err => {
        if (!err) return

        DebugConsole.error('Delete cache error:')
        DebugConsole.error('Cache path: ' + cache_path)
        DebugConsole.error(err.message)
      })

      f_proc.stopProcessing().then(() => {
        transfer_ended = true
      })
    })

    downloader.on('progress.throttled', ({ _, downloaded, speed }) => {
      Downloader.update(
        f_proc.getCommonSize(),
        downloaded,
        f_proc.getProcessingBytes(),
        speed
      )
    })

    downloader.on('progress', () => {
      if (this.isStopped()) downloader.stop()
    })

    let readStream = downloader.pipe(new PassThrough())
    readStream.on('data', chk => f_proc.pushBuffer(Buffer.from(chk)))

    downloader.start().then(() => null)
    await f_proc.start()

    while (!transfer_ended || f_proc.getProcessingBytes() !== f_proc.getCommonSize()) {
      f_proc.debugProgress()

      Downloader.update(
        f_proc.getCommonSize(),
        f_proc.getCommonSize(),
        f_proc.getProcessingBytes()
      )

      await new Promise(resolve => setTimeout(resolve, 200))
    }

    let common_size = f_proc.getCommonSize()
    Downloader.update(common_size, common_size, common_size)

    await new Promise(resolve => setTimeout(resolve, 500))

    jvm_flags.push(...f_proc.getCommonFlags())

    DebugConsole.log('All processes ended (' + f_proc.getProcessingBytes() + ' / ' + common_size + ')')
  }

}

exports.Downloader = Downloader