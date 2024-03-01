const { Listener } = require('./Listener')
const os = require('os')

class GetTotalMemory extends Listener {
  async execute(_) {

    let total_memory = os.totalmem()

    total_memory /= 2**20

    total_memory = total_memory - (total_memory % 1024)

    if (total_memory > 32768) {
      total_memory = 32768
    }

    return total_memory

  }
}

exports.GetTotalMemory = GetTotalMemory