export const format = (...args: (string | number)[]) => {
  let formatted = String(args[0]);
  for (let i = 0; i < args.length; i++) {
    let regexp = new RegExp('\\{' + i + '\\}', 'gi');
    formatted = formatted.replace(regexp, String(args[i + 1]));
  }
  return formatted;
}