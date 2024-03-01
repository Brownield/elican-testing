export const format = (...args) => {
  let formatted = args[0]
  for (let i = 0; i < args.length; i++) {
    let regexp = new RegExp('\\{' + i + '\\}', 'gi')
    formatted = formatted.replace(regexp, args[i + 1])
  }
  return formatted
}