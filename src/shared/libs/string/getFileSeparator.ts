import { getPlatformType } from './getPlatformType'

export const getFileSeparator = () => {
  switch (getPlatformType()) {
    case "windows":
      return '\\'
    default:
      return '/'
  }
}