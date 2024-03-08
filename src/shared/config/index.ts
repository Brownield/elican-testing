const getEnvVar = (key: string) => {
  if (import.meta.env[key] === undefined) {
    throw new Error(`Env variable ${key} is required`)
  }
  return import.meta.env[key] || ''
}

export const NODE_ENV = import.meta.env.MODE
export const isDevEnv = NODE_ENV === 'development'
export const isProdEnv = NODE_ENV === 'production'

export const API_URL = isDevEnv ? getEnvVar('VITE_API_URL_DEV') : getEnvVar('VITE_API_URL_PROD')
export const OAUTH_CLIENT_ID = 'DAShsj24'