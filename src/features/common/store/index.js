import { createEffect, createStore } from 'effector'

export const set_common = createEffect(local_session => local_session)

export const $common = createStore({
  isLoaded: false,
  result: false,
  error: false
}).on(
  set_common, (state, result) => result,
)

export const set_local_session = createEffect(local_session => local_session)

export const $local_session = createStore({
  access_token: null,
  user_id: null,
  expires_in: null,
  created_time: null
}).on(set_local_session, (_, res) => res)


export const set_update_info = createEffect(local_session => local_session)

export const $update_info = createStore({
  is_updating: false,
  step: 1,
  title: 'Проверка загруженных файлов'
}).on(set_update_info, (prev, res) => ( {
  ...prev,
  ...res
} ))


export const set_confirm_modal = createEffect(confirm_modal => confirm_modal)

export const $confirm_modal = createStore({
  is_open: false,
  state: {}
}).on(set_confirm_modal, (_, { is_open, state }) => ( {
  is_open: is_open,
  state: state
} ))