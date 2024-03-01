//https://www.electron.build/configuration/configuration#afterpack
exports.default = async function (context) {
  let fs = require('fs')
  let localeDir = context.appOutDir + '/locales/'

  fs.readdir(localeDir, function(err, files){

    if(!(files && files.length)) return;
    for (let i = 0, len = files.length; i < len; i++) {
      let matchEn = files[i].match(/en-US\.pak/);
      let matchRu = files[i].match(/ru\.pak/);
      if(matchEn === null && matchRu === null) {
        fs.unlinkSync(localeDir+files[i]);
      }
    }
  });
}