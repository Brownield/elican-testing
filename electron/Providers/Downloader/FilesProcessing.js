const { DebugConsole } = require('../Channels/Listeners/DebugConsole')
const { UBuffer } = require('../Utils/UBuffer')
const { App } = require('../App/App')
const fs = require('fs')
const async = require('async')

class FilesProcessing {

  buffers = []
  bytes_processed = 0
  storage_path = ''
  common_json = null
  is_processing = false

  sep_end = Buffer.from('-----END_FILE-----', 'utf8')
  sep_meta = Buffer.from('-----META_INFO-----', 'utf8')
  sep_files = Buffer.from('-----FILES-----', 'utf8')

  pushBuffer(buffer) {
    this.buffers.push(buffer)
  }

  unshiftBuffer(buffer) {
    this.buffers.unshift(buffer)
  }

  processBytes(bytes) {
    if (!bytes || bytes < 1) return
    this.bytes_processed += bytes
  }

  getProcessingBytes() {
    return this.bytes_processed
  }

  setBuffers(buffers) {
    this.buffers = buffers
  }

  setCommonJson(common_json) {
    this.common_json = common_json
    return common_json
  }

  getCommonJson() {
    return this.common_json
  }

  getCommonSize() {
    return this.getCommonJson()?.size ?? 0
  }

  getCommonFlags() {
    return this.getCommonJson()?.flags ?? []
  }

  getBuffer() {

    let buffers = []
    let len = this.buffers.length

    for (let i = 0; i < len; i++) {
      buffers.push(this.buffers.shift())
    }

    return Buffer.concat(buffers)
  }

  getCleanBuffer() {
    return Buffer.concat(this.buffers)
  }

  static deleteExtraFiles(storage_path, extra_array) {

    let extra_keys = Object.keys(extra_array ?? {})

    if (extra_array && extra_keys.length > 0) {

      extra_keys.forEach(key => {
        let data = extra_array[key]
        let full_path = App.separate(storage_path, App.toSystemSeps(data.path))

        DebugConsole.log('Remove extra file: ' + full_path)

        if (data?.action === 'delete') fs.unlinkSync(full_path)
      })
    }
  }

  findBufferCommonMeta() {

    if (this.getCommonJson()) return

    let buffer = this.getBuffer()

    let files_split = UBuffer.split(buffer, this.sep_files)

    if (files_split.length === 2) {

      const common_json = this.setCommonJson(JSON.parse(files_split[0].toString()))
      buffer = files_split[1].slice(this.sep_files.length - 1)

      DebugConsole.log('Download meta information: ')
      DebugConsole.log(JSON.stringify(common_json))

      FilesProcessing.deleteExtraFiles(this.getStoragePath(), common_json?.extra)
    }

    this.unshiftBuffer(buffer)

  }

  findBufferError() {

    if (this.getCommonJson()) return false

    const buffer = this.getCleanBuffer()

    if (buffer.length === 0) return false

    try {
      let parsed = JSON.parse(buffer.toString())

      if (parsed?.error) {
        DebugConsole.error('Download handled error: ' + parsed?.error?.message)
        return true
      }
    } catch (e) {
      return false
    }

    return false

  }

  constructor(storage_path) {
    this.storage_path = storage_path
    this.is_processing = true

    this.queue = async.queue(({ path, content }, callback) => {

      fs.writeFile(path, content, err => callback(err))

    }, 250)
  }

  static ins(storage_path) {
    return new FilesProcessing(storage_path)
  }

  async stopProcessing() {
    this.is_processing = false

    await new Promise(resolve => setTimeout(resolve, 100))

    this.process()
  }

  getProcessPercentage() {
    return ( this.getProcessingBytes() / ( this.getCommonSize() ?? 1 ) * 100 ).toFixed(2)
  }

  getStoragePath() {
    return this.storage_path
  }

  debugProgress() {
    DebugConsole.log('Processing: ' + this.getProcessingBytes() + ' - ' + this.getProcessPercentage() + '%')
  }

  async start() {

    let tick = 0

    while (this.is_processing) {
      this.process()

      if (tick % 10 === 0 && this.getCommonJson()) {
        this.debugProgress()
      }

      await new Promise(resolve => setTimeout(resolve, 100))

      tick++
    }
  }

  process() {

    if (this.findBufferError()) return
    this.findBufferCommonMeta()

    if (!this.getCommonJson()) return

    let buffer = this.getBuffer()

    if (buffer.length === 0) return

    let last_index = buffer.lastIndexOf(this.sep_end)

    let split = UBuffer.split(buffer.slice(0, last_index > 0 ? last_index : buffer.length), this.sep_end)

    split.map(buff => {

      let json_split = UBuffer.split(buff, this.sep_meta)

      if (json_split.length !== 2) return

      let meta_bytes = json_split[1].slice(this.sep_meta.length - 1).toString()
      if (meta_bytes === '') return

      let meta_info = JSON.parse(meta_bytes)
      let file_content = json_split[0]

      if (file_content.includes(this.sep_end.slice(1))) {
        file_content = file_content.slice(this.sep_end.length - 1)
      }

      let full_path = App.separate(this.getStoragePath(), App.toSystemSeps(meta_info.path))
      let folder = full_path.substring(0, full_path.lastIndexOf(App.getFileSeparator()))

      if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true })
      if (fs.existsSync(full_path)) fs.unlinkSync(full_path)

      this.queue.push({ path: full_path, content: file_content }, err => {
        if (err) {
          DebugConsole.error("write file: " + err.message)
          console.log(err)
        }
        this.processBytes(fs?.statSync(full_path)?.size)
      })

      // fs.writeFileSync(full_path, file_content)
      // this.processBytes(fs?.statSync(full_path)?.size)
    })

    if (last_index > 0) buffer = buffer.slice(last_index + this.sep_end.length)
    this.unshiftBuffer(buffer)

  }

}

exports.FilesProcessing = FilesProcessing