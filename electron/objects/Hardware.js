const si = require('systeminformation')
const { requester } = require('../libs/requester')

class Hardware {
  static async getInfo() {

    const os = await si.osInfo()
    const cpu = await si.cpu()
    const system = await si.system()
    const baseboard = await si.baseboard()
    const mem = await si.mem()
    const battery = await si.battery()
    const uuid = await si.uuid()
    const graphics = await si.graphics()

    return {
      battery: {
        hasBattery: battery.hasBattery
      },
      memory: {
        total: mem.total,
        swaptotal: mem.swaptotal,
      },
      baseboard: {
        manufacturer: baseboard.manufacturer,
        model: baseboard.model,
        serial: baseboard.serial,
      },
      system: {
        manufacturer: system.manufacturer,
        model: system.model,
        serial: system.serial,
        uuid: system.uuid,
        virtual: system.virtual
      },
      os: {
        serial: os.serial,
        uuid: uuid.os,
        hardware_uuid: uuid.hardware,
        distro: os.distro
      },
      cpu: {
        manufacturer: cpu.manufacturer,
        brand: cpu.brand,
        physicalCores: cpu.physicalCores,
        cores: cpu.cores
      },
      graphics: {
        controllers: graphics.controllers
      }
    }
  }

  static async sync() {
    const { response, error } = await requester('client.hardware', {
      system: await Hardware.getInfo()
    })
  }
}

exports.Hardware = Hardware