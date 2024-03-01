import { createEffect, createEvent, createStore } from 'effector'
import { requester } from '../../shared/libs/state/requester'

export const fetchChannelsList = createEffect(() => requester('direct.channels'))
export const fetchMessagesList = createEffect(channel_id => requester('direct.messages', {
  channel_id: channel_id
}, 'POST'))

export const waitMessages = createEffect({
  async handler({ctrl, request}) {
    return requester('direct.waitMessages', request, 'POST', ctrl)
  }
})
export const waitChannels = createEffect({
  async handler({ctrl, request}) {
    return requester('direct.waitChannels', request, 'POST', ctrl)
  }
})

export const findUsers = createEffect({
  async handler(search_value) {
    return requester('direct.findUsers', {
      value: search_value
    }, 'POST')
  }
})
export const typingFx = createEffect({
  async handler(channel_id) {
    return requester('direct.typing', {
      channel_id: channel_id
    }, 'POST')
  }
})

export const createChannelFx = createEffect({
  async handler(recipient_id) {
    return requester('direct.createChannel', {
      recipient_id: recipient_id
    }, 'POST')
  }
})

export const resetCreateChannel = createEvent()

export const fetchCreateMessage = createEffect(state => requester('direct.createMessage', {
  content: state.content,
  channel_id: state.channel_id,
  state: state.state
}, 'POST'))
export const addLocalMessage = createEffect()

export const $messenger = createStore({
  isLoaded: false,
  result: false,
  error: false
})
  .on(
    fetchChannelsList.doneData, (state, result) => {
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
  .on(
    waitChannels.doneData, (state, result) => {
      if (!result?.response?.list) return state;

      return {
        ...state,
        result: {
          ...state.result,
          list: result?.response?.list
        }
      }
    }
  )

export const $channel = createStore({
  isLoaded: false,
  result: false,
  error: false
})
  .on(fetchMessagesList, st => ({
    ...st,
    isLoaded: false
  }))
  .on(
    fetchMessagesList.doneData, (state, result) => {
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
  .on(
    fetchCreateMessage.doneData, (state, result) => {
      return {
        ...state,
        result: {
          ...state.result,
          list: state.result.list.map(message => {
            if (message.temp_id === result.response.state.temp_id) {
              return {
                ...message,
                sending: false,
                id: result.response.message_id,
                create_time: result.response.create_time
              }
            }

            return message
          })
        }
      }
    }
  )
  .on(
    addLocalMessage, (state, result) => {
      return {
        ...state,
        result: {
          ...state.result,
          list: [
            ...state.result.list,
            result
          ]
        }
      }
    }
  )
  .on(
    waitMessages.doneData, (state, result) => {
      return {
        ...state,
        result: {
          ...state.result,
          channel: result?.response?.channel ? result?.response?.channel : state.result?.channel,
          list: [
            ...(state?.result?.list ?? []),
            ...(result?.response?.list?.length > 0 ? result?.response?.list : [])
          ]
        }
      }
    }
  )

export const $createChannel = createStore({
  isLoaded: false,
  result: false,
  error: false
})
  .on(
    createChannelFx.doneData, (state, result) => {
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
  .on(
    resetCreateChannel, () => ({
      isLoaded: false,
      result: false,
      error: false
    })
  )

export const $createChannelModal = createStore({
  isLoaded: false,
  result: false,
  error: false
})
  .on(findUsers, (state) => ({
    ...state,
    isLoaded: false
  }))
  .on(
    findUsers.doneData, (state, result) => {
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