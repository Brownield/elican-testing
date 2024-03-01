import { createEffect, createEvent, createStore } from 'effector'
import { requester } from '../../shared/libs/state/requester'

export const fetchFeedback = createEffect(data => requester('client.feedback', data, 'POST'))
export const reset = createEvent()

export const $feedback = createStore({
  isLoaded: true,
  result: false,
  error: false
})
  .on(
    fetchFeedback.doneData, (state, result) => {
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
      isLoaded: true,
      result: false,
      error: false
    }
  })