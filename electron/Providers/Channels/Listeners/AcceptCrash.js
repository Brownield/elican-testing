const { Listener } = require('./Listener')
const { requester } = require('../../../libs/requester')
const fs = require('fs')
const archiver = require('archiver')
const { app } = require('electron')

class AcceptCrash extends Listener {

  static getMimeType(path) {
    if (path.endsWith(".txt")) return 'text/plain'
    if (path.endsWith(".log")) return 'text/plain'
    if (path.endsWith(".zip")) return 'application/x-zip-compressed'
    if (path.endsWith(".tar")) return 'application/x-tar'

    return 'image/png'
  }

  static getAttachFile(full_path) {

    if (!fs.existsSync(full_path)) return false;

    return {
      name: full_path.substring(full_path.lastIndexOf('/')),
      mime: AcceptCrash.getMimeType(full_path),
      content: fs.readFileSync(full_path).toString('base64')
    }
  }

  async execute(_, data) {

    let request = data
    let attachments = []

    for (const index in data.crash_files) {

      let name = data.crash_files[index]
      let full_path = data.mod_pack.folder + '/crash-reports/' + name
      let attach = AcceptCrash.getAttachFile(full_path)
      if (attach) attachments.push(attach)
    }

    let attach = AcceptCrash.getAttachFile(data.mod_pack.folder + '/logs/latest.log')
    if (attach) attachments.push(attach)

    let archive_path = app.getPath('temp') + '/other.tar'
    let optionals_path = app.getPath('temp') + '/optionals.txt'

    let optionals_content = "Список опциональных модов\n\n";

    for (const key in data.mod_pack.all_marks) {
      let mark = data.mod_pack.all_marks[key]

      optionals_content += key + ": " + (mark ? "Включено" : "Выключено") + "\n"
    }

    fs.writeFileSync(optionals_path, optionals_content);

    const archive = archiver('tar', {})
    const output = fs.createWriteStream(archive_path)
    archive.pipe(output)

    let debug = data.mod_pack.folder + '/logs/debug.log'
    let options = data.mod_pack.folder + '/options.txt'
    let optionsof = data.mod_pack.folder + '/optionsof.txt'

    if (fs.existsSync(debug)) archive.file(debug, {name: 'debug.log'})
    if (fs.existsSync(options)) archive.file(options, {name: 'options.txt'})
    if (fs.existsSync(optionsof)) archive.file(optionsof, {name: 'optionsof.txt'})
    if (fs.existsSync(optionals_path)) archive.file(optionals_path, {name: 'optionals.txt'})

    await archive.finalize()

    attachments.push(AcceptCrash.getAttachFile(archive_path))

    fs.rmSync(archive_path)
    fs.rmSync(optionals_path)

    request.attachments = attachments
    delete request.crash_files

    const { response, error } = await requester('client.crash_report', request)

    if (error || response?.type !== 'success') {
      console.error(error?.message)
      console.error(error)
    }

  }
}

exports.AcceptCrash = AcceptCrash