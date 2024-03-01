import { API_URL } from '../../config'

export const requester = (url, data = undefined, method = 'GET', ctrl = undefined, request_headers = {}) => {
  const token = sessionStorage.getItem('AccessToken')

  const headers = {
    'AccessToken': token,
    'Content-Type': 'application/json',
    ...request_headers
  }

  let request_data = method !== 'GET' ? JSON.stringify(data) : null

  if (headers['Content-Type'] === 'multipart/form-data') {
    delete headers['Content-Type']
    request_data = data
  }

  return fetch(API_URL + url, {
    method: method,
    body: request_data,
    headers: headers,
    signal: ctrl?.signal
  }).then(req => req.json())
}