import { Modal } from 'shared/ui'
import { useStore } from 'effector-react';
import { $confirm_modal } from 'features/common/store';

export const ConfirmModal = () => {

  const { is_open, state } = useStore($confirm_modal)

  return (
    <Modal allow_close_blackout={state?.allow_close_blackout} isOpen={is_open} style={{padding: '20px'}} width={400} height={150} closeHandler={state?.close}>
      {state?.content}
    </Modal>
  )
}