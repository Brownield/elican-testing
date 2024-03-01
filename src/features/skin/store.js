import { createEffect, createStore } from 'effector'
import { requester } from '../../shared/libs/state/requester'

export const fetchSkinPage = createEffect(() => requester('user.skinSettings', {}, 'POST'))
export const fetchChangeType = createEffect(f => requester('user.skin', { format: f }, 'PUT'))
export const fetchUploadSkin = createEffect(data => requester('user.skin', data, 'POST', undefined, {
  'Content-Type': 'multipart/form-data'
}))
export const fetchUploadCloak = createEffect(data => requester('user.cloak', data, 'POST', undefined, {
  'Content-Type': 'multipart/form-data'
}))
export const fetchDeleteCloak = createEffect(() => requester('user.cloak', {}, 'DELETE'))
export const fetchBuyCloak = createEffect(() => requester('user.cloak', {}, 'GET'))

export const $page = createStore({
  isLoaded: false,
  result: false,
  error: false
})
  .on(
    fetchSkinPage.doneData, (state, result) => {
      if (result.error) return { ...state, isLoaded: true, error: result.error }
      return { ...state, isLoaded: true, result: result.response }
    }
  )
  .on(
    fetchBuyCloak.doneData, (state, result) => {
      if (result.error) return { ...state, isLoaded: true, error: result.error }
      return { ...state, isLoaded: true, result: result.response }
    }
  )
  .on(
    fetchChangeType.doneData, (state, result) => {
      return { ...state, isLoaded: true, result: { ...state.result, format: result.response.format } }
    }
  )
  .on(
    fetchDeleteCloak.doneData, state => {
      return { ...state, isLoaded: true, result: { ...state.result, isHaveCloak: false } }
    }
  ).on(
    fetchUploadCloak.doneData, state => {
      return { ...state, isLoaded: true, result: { ...state.result, isHaveCloak: true } }
    }
  )

export const $skinUpload = createStore({
  isLoaded: true,
  result: false,
  error: false
})
  .on(
    fetchUploadSkin.doneData, (state, result) => {
      if (result.error) return { ...state, isLoaded: true, error: result.error }
      return { ...state, error: false, isLoaded: true, result: result.response }
    }
  )
  .on(
    fetchUploadSkin, state => {
      return { ...state, isLoaded: false }
    }
  )

export const $cloakUpload = createStore({
  isLoaded: true,
  result: false,
  error: false
})
  .on(
    fetchUploadCloak.doneData, (state, result) => {
      if (result.error) return { ...state, isLoaded: true, error: result.error }
      return { ...state, error: false, isLoaded: true, result: result.response }
    }
  )
  .on(
    fetchUploadCloak, state => {
      return { ...state, isLoaded: false }
    }
  )

export const $deleteCloak = createStore({
  isLoaded: true,
  result: false,
  error: false
})
  .on(
    fetchDeleteCloak.doneData, (state, result) => {
      if (result.error) return { ...state, isLoaded: true, error: result.error }
      return { ...state, isLoaded: true, result: result.response }
    }
  )
  .on(
    fetchDeleteCloak, state => {
      return { ...state, isLoaded: false }
    }
  )

export const $buyCloak = createStore({
  isLoaded: true
})
  .on(
    fetchBuyCloak.doneData, state => {
      return { ...state, isLoaded: true }
    }
  )
  .on(
    fetchBuyCloak, state => {
      return { ...state, isLoaded: false }
    }
  )