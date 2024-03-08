import { useUnit } from 'effector-react'
import { ConfirmModalProps, openConfirmModal } from '@/_modals/Confirm/model.ts'

export const useConfirmModal = ({
  acceptName,
  declineName,
  content,
  onDecline,
  onAccept,
  title,
  allow_decline = true,
  allow_close_blackout = true
}: ConfirmModalProps) => {

  const open = useUnit(openConfirmModal)

  return (state?: any) => {
    open({
      onDecline: onDecline,
      onAccept: onAccept,
      content: content,
      acceptName: acceptName,
      declineName: declineName,
      state: state,
      title: title,
      allow_decline: allow_decline,
      allow_close_blackout: allow_close_blackout
    })
  }
}