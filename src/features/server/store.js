import { createEffect, createEvent, createStore } from 'effector'
import { requester } from '../../shared/libs/state/requester'
import { getPlatformType } from '../../shared/libs/string/getPlatformType'
import { getPlatformArch } from '../../shared/libs/string/getPlatformArch'

export const fetchServer = createEffect(mod_pack => requester('modpacks.single', {
  mod_pack_name: mod_pack,
  os_type: getPlatformType(),
  os_arch: getPlatformArch()
}, 'POST'))

export const reset = createEvent()

export const $server = createStore({
  isLoaded: false,
  result: false,
  error: false
})
  .on(
    fetchServer.doneData, (state, result) => {
      if (result.error) return {
        ...state,
        isLoaded: true,
        error: result.error
      }
      return {
        ...state,
        isLoaded: true,
        result: result.response
      }
    }
  )
  .on(reset, () => {
    return {
      isLoaded: false,
      result: false,
      error: false
    }
  })