import s from './Confirm.module.css'
import { Button } from '../../ui'
import { useCallback } from 'react'
import { useEvent } from 'effector-react';
import { set_confirm_modal } from 'features/common/store';

export const useConfirm = (text, onAccept, onDecline = () => null, acceptText = '', title = 'Подтверждение действия', allow_decline = true, allow_close_blackout = true) => {

  const set_confirm = useEvent(set_confirm_modal)

  const decline = useCallback(() => {
    set_confirm({
      is_open: false,
      state: {}
    })
    onDecline()
  }, [ onDecline, set_confirm ])

  const accept = useCallback(state => {
    set_confirm({
      is_open: false,
      state: {}
    })
    onAccept(state)
  }, [ onAccept, set_confirm ])

  return [
    (val, state = false) => {
      set_confirm({
        is_open: val,
        state: {
          content: <Modal state={state} text={text(state)} accept={accept} decline={decline} acceptText={acceptText} title={title} allow_decline={allow_decline} />,
          close: decline,
          allow_close_blackout: allow_close_blackout
        }
      })
    }
  ]
}

const Modal = ({ text, accept, decline, acceptText, title, allow_decline, state = false }) => {
  return (
    <div className={s.overlay}>
      <h3>{title}</h3>
      <div className={s.text}>{text}</div>
      <div className={s.actions}>
        <div className={s.buttons}>
          {allow_decline ? <Button className={s.button} errored onClick={decline} secondary>
            Отмена
          </Button> : null}
          <Button className={s.button} onClick={() => accept(state)}>
            {acceptText ? acceptText : 'Отправить'}
          </Button>
        </div>
      </div>
    </div>
  )
}