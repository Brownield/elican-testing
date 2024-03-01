const { cleanRequester } = require('../libs/cleanRequester')
const { App } = require('../Providers/App/App')

class CommonState {

  static state = {
    isLoaded: false,
    error: false,
    result: false
  }

  static setState(new_state) {
    CommonState.state = new_state
  }

  static getState() {
    return CommonState.state
  }

  static async load(access_token) {

    App.setActivity({
      title: 'Авторизируется'
    })

    const { response, error } = await cleanRequester(access_token, 'common.init', {
      system: {}
    })

    if (error) CommonState.setState({
      ...CommonState.getState(),
      isLoaded: true,
      error: error
    })

    if (response) {
      CommonState.setState({
        ...CommonState.getState(),
        isLoaded: true,
        result: {
          ...response,
          access_token: access_token ?? null
        }
      })

      if (response?.session?.username) {
        App.setActivity({
          title: 'Ник: ' + response?.session?.username,
          state: 'Выбирает сервер'
        })
      }
    }

    return CommonState.getState()

  }

}

exports.CommonState = CommonState