import { createEvent, createStore } from 'effector'
import { ReactNode } from 'react'

export const openConfirmModal = createEvent<ConfirmModalProps>()
export const closeConfirmModal = createEvent()

export const $isOpen = createStore<boolean>(false)
  .on(closeConfirmModal, () => false)
  .on(openConfirmModal, () => true)

export interface ConfirmModalProps {
  onDecline?: (state?: any) => unknown
  onAccept?: (state?: any) => unknown
  content: ((state?: any) => string | ReactNode) | string | ReactNode
  acceptName?: string
  declineName?: string
  state?: any
  title?: string
  allow_decline?: boolean
  allow_close_blackout?: boolean
}

export const $confirmState = createStore<ConfirmModalProps>({
  onDecline: () => null,
  onAccept: () => null,
  content: ''
})
  .on(openConfirmModal, (st, payload: ConfirmModalProps) => ({
    ...st,
    ...payload
  }))