const {Listener} = require('./Listener')
const {BrowserWindow} = require('electron')
const path = require('path')

class DebugConsole extends Listener {

	static console_window = null
	static log_arr = []

	static async createWindow() {
		const window = new BrowserWindow({
			width: 670,
			height: 450,
			webPreferences: {
				nodeIntegration: true,
				contextIsolation: false,
				enableRemoteModule: true,
			},
			icon: path.join(process.cwd(), 'electron/assets/logo@6x.png')
		})

		window.removeMenu()

		window.on('close', () => {
			window.close()
		})

		window.loadFile('electron/assets/debug_console.html')

		window.webContents.once('ready-to-show', () => window.show())

		let is_loaded = false

		window.webContents.on('did-finish-load', () => {
			is_loaded = true
		})

		while (!is_loaded) {
			await new Promise(resolve => setTimeout(resolve, 100))
		}

		return window
	}

	static _toLog(str, type) {

		const log_data = {
			type: type,
			content: str
		}

		DebugConsole.log_arr.push(log_data)

		if (DebugConsole.console_window) {
			DebugConsole._toDebugConsole(DebugConsole.console_window, log_data)
		}
	}

	static log(str) {
		DebugConsole._toLog(str, 'log')
	}

	static error(str) {
		DebugConsole._toLog(str, 'error')
	}

	static warn(str) {
		DebugConsole._toLog(str, 'warn')
	}

	static _toDebugConsole(debug_window, log_data) {
		if (debug_window && !debug_window.isDestroyed()) {
			let date = new Date()

			let hours = date.getHours().toString().padStart(2, '0')
			let minutes = date.getMinutes().toString().padStart(2, '0')

			let day = date.getDay().toString().padStart(2, '0')
			let month = date.getMonth().toString().padStart(2, '0')

			const getType = (type) => {
				switch (type) {
					case "log": {
						return "[INFO]"
					}
					case "warn": {
						return "[WARN]"
					}
					case "error": {
						return "[ERROR]"
					}
				}
			}

			let data = {
				text: `[${day}.${month} ${hours}:${minutes}] ${getType(log_data.type)} ${log_data.content}`,
				type: log_data.type
			}

			debug_window.webContents.send(
				'debug-console-event',
				data
			)
		}
	}

	async execute() {

		DebugConsole.console_window = await DebugConsole.createWindow()

		for (const log_data of DebugConsole.log_arr) {
			DebugConsole._toDebugConsole(DebugConsole.console_window, log_data)
		}
	}
}

exports.DebugConsole = DebugConsole