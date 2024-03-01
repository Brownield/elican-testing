class ProcessList {
  static list = []

  static add(process) {
    ProcessList.list.push(process)
  }

  static remove(pid) {
    ProcessList.list = ProcessList.list.filter(p => p.pid !== pid)
  }

  static getList() {
    return ProcessList.list
  }

  static is_have(pid) {
    return ProcessList.list.filter(p => p.pid === pid)?.length > 0
  }

  static get(pid) {
    return ProcessList.list.filter(p => p.pid === pid)[0] ?? null
  }

  static is_have_mod_pack(mod_pack_name, is_dev) {
    return ProcessList.list.filter(p => p?.mod_pack?.name === mod_pack_name && p?.mod_pack?.is_dev === is_dev)?.length > 0
  }

  static closeAll(mod_pack_name, is_dev) {
    ProcessList.getList().filter(p => p?.mod_pack?.name === mod_pack_name && p?.mod_pack?.is_dev === is_dev).forEach(process => {
      process.controller.abort()
      ProcessList.remove(process.pid)
    })
  }
}

exports.ProcessList = ProcessList