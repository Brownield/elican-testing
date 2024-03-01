const fs = require('fs');
const path = require('path');

const getDirSize = dir_path => {
  let size = 0;
  const files = fs.readdirSync(dir_path);

  for (let i = 0; i < files.length; i++) {
    const filePath = path.join(dir_path, files[i])
    const stats = fs.statSync(filePath)

    if (stats.isFile()) {
      size += stats.size;
    } else if (stats.isDirectory()) {
      size += getDirSize(filePath)
    }
  }

  return size;
}

exports.getDirSize = getDirSize