
class UBuffer {
  static split(b, splitWith) {
    const ret = [];
    let s = 0;
    let i = b.indexOf(splitWith, s);
    while (i >= 0) {
        if (i >= 0) {
            ret.push(b.slice(s, i));
        }
        s = i + 1;
        i = b.indexOf(splitWith, s);
    }
    ret.push(b.slice(s));
    return ret;
}
}

exports.UBuffer = UBuffer