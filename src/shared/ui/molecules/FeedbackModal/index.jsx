import { Modal } from '../Modal'
import { useEffect, useState } from 'react'
import { SmileJoyful, SmileNeutral, SmileSad, Success } from '../../assets'

import s from './FeedbackModal.module.css'
import { CheckBox } from '../../atoms/CheckBox'
import { TextArea } from '../TextArea'
import { Button } from '../../atoms/Button'
import { $feedback, fetchFeedback, reset } from 'features/feedback/store'
import { useEvent, useStore } from 'effector-react'

export const FeedbackModal = ({ is_open, handler }) => {

  const [ smile, set_smile ] = useState(0)
  const [ details, set_details ] = useState('')
  const [ particular, set_particular ] = useState([])

  const feedback = useStore($feedback)
  const sendFeedback = useEvent(fetchFeedback)
  const reset_request = useEvent(reset)

  const handleSubmit = e => {
    e.preventDefault()

    sendFeedback({
      smile: smile,
      details: details,
      mod_pack_name: is_open,
      particular: particular
    })
  }

  const changeBox = title => {
    if (particular.includes(title)) {
      set_particular(particular.filter(val => val !== title))
    } else {
      set_particular([
        ...particular,
        title
      ])
    }
  }

  useEffect(() => {
    if (feedback.result) {
      set_smile(0)
      setTimeout(() => {
        reset_request()
        handler(false)
      }, 1000)
    }
  }, [ feedback.result ])

  const set_emoji = (smile_type) => {
    if (!feedback.isLoaded) return
    set_smile(smile_type)
  }

  return (
    <Modal
      additional_height={smile ? 0 : 50}
      allow_close_blackout={false}
      isOpen={Boolean(is_open)}
      style={{ marginBottom: 0, padding: '20px' }}
      width={520}
      height={feedback.result ? 300 : ( smile ? 511 : 200 )}
      closeHandler={() => handler(false)}
    >
      {feedback.result ? (
        <div className={s.success}>
          <Success />
          <h3>Спасибо!</h3>
          <p>Мнение игроков очень важно для нас.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <h3>Как вам {is_open} сегодня?</h3>

          <div className={s.smiles}>

            <div
              onClick={() => set_emoji(1)}
              className={s.joyful + ' ' + ( smile === 1 ? s.selected : '' )}
            >
              <SmileJoyful />
            </div>
            <div
              onClick={() => set_emoji(2)}
              className={s.neutral + ' ' + ( smile === 2 ? s.selected : '' )}
            >
              <SmileNeutral />
            </div>
            <div
              onClick={() => set_emoji(3)}
              className={s.sad + ' ' + ( smile === 3 ? s.selected : '' )}
            >
              <SmileSad />
            </div>

          </div>

          {smile ? (
            <div>
              <h3>Почему сделали такой выбор?</h3>

              {smile === 1 ? (
                <div className={s.checkboxes}>
                  <CBox title='Классно провёл(а) время' change={changeBox} />
                  <CBox title='Нравится сервер и его идеи' change={changeBox} />
                  <CBox title='Дружелюбное сообщество' change={changeBox} />
                </div>
              ) : null}

              {smile === 2 ? (
                <div className={s.checkboxes}>
                  <CBox title='Встречал(а) много багов' change={changeBox} />
                  <CBox title='Сервер или сборка тормозит' change={changeBox} />
                  <CBox title='Не ясно что делать, мало информации' change={changeBox} />
                </div>
              ) : null}

              {smile === 3 ? (
                <div className={s.checkboxes}>
                  <CBox title='Не смог попасть на сервер' change={changeBox} />
                  <CBox title='Не понравилась идея сервера' change={changeBox} />
                  <CBox title='Злое сообщество' change={changeBox} />
                </div>
              ) : null}

              <h3>Расскажите подробнее</h3>

              <TextArea
                disabled={!feedback.isLoaded}
                onChange={e => set_details(e.target.value)}
                value={details}
                overlayClassName={s.areaWrapper}
                className={s.area}
                placeholder='Необязательно, расскажите об опыте или предложите что-то новое'
              />

              <div className={s.buttonWrapper}>
                <Button
                  loading={!feedback.isLoaded}
                  className={s.button}
                  secondary={true}
                  type='submit'
                >
                  Отправить
                </Button>
              </div>

            </div>
          ) : null}
        </form> )}

    </Modal>
  )
}

const CBox = ({ title, change }) => {

  const feedback = useStore($feedback)

  return (
    <CheckBox
      onChange={() => change(title)}
      disabled={!feedback.isLoaded}
      disablePadding={true}
      placeholder={title}
    />
  )
}