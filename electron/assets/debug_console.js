const { ipcRenderer } = require('electron')

ipcRenderer.on('debug-console-event', (event, line) => {

  let p = document.createElement("p")
  p.innerText = String(line).trim()

  document.getElementById("debug").prepend(p)
})