import { format } from './format'

export const dl = (f1: string, f2: string, f5: string, ...args: number[]) => {
  let n = Math.abs(args[0]) % 100
  let n1 = n % 10
  let text = f5
  if (n > 10 && n < 20) {
    text = f5
  }
  if (n1 > 1 && n1 < 5) {
    text = f2
  }
  if (n1 === 1) {
    text = f1
  }

  return format(text, ...args)
}