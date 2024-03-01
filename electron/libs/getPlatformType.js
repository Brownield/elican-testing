const getPlatformType = () => {
  let os_type = process.platform

  if (os_type === 'win32') return 'windows'
  if (os_type === 'darwin') return 'macos'
  if (os_type === 'linux') return 'linux'

  return os_type
}

exports.getPlatformType = getPlatformType