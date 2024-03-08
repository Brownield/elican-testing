const {ipcRenderer} = require('electron')

ipcRenderer.on('debug-console-event', (event, data) => {

	let div = document.createElement("div")
	const {type, text} = data

	switch (type) {
		case "log": {
			div.innerHTML = `<p class="debug_log"> ${String(text).trim()}</p>`;
			break
		}
		case "warn": {
			div.innerHTML = `<p class="debug_warn"> ${String(text).trim()}</p>`;
			break
		}
		case "error": {
			div.innerHTML = `<p class="debug_error"> ${String(text).trim()}</p>`;
			break
		}
	}

	document.getElementById("debug").prepend(div)
})