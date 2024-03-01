import s from './Channel.module.css'
import { useParams } from 'react-router-dom'
import { Input, Preloader } from 'shared/ui'
import { useEffect, useState } from 'react'
import { useEvent, useStore } from 'effector-react'
import {
  $channel,
  addLocalMessage,
  fetchCreateMessage,
  fetchMessagesList, typingFx,
  waitMessages
} from 'features/messenger/store'
import { MessageBlockCard } from './UI/molecules/MessageBlockCard'
import { API_URL } from '../../shared/config'
import { nanoid } from 'nanoid'
import { Send } from '../../shared/ui/assets'
import { Typing } from './UI/atoms/Typing'
import { $common } from '../../features/common/store'

export const Channel = () => {

  const { channel } = useParams()
  const [ message, setMessage ] = useState('')
  const { isLoaded, result, error } = useStore($channel)
  const { result: commonResult } = useStore($common)

  const getMessages = useEvent(fetchMessagesList)
  const updater = useEvent(waitMessages)
  const createMessage = useEvent(fetchCreateMessage)
  const addMessage = useEvent(addLocalMessage)
  const typing = useEvent(typingFx)

  useEffect(() => {
    getMessages(channel)
  }, [ channel ])

  const messagesList = () => {
    let ctrl = new AbortController()

    if (result?.list && channel) {

      let last_message_id = result?.list?.filter(message => !message.sending && message.id).reverse()[0]?.id

      let request = updater(
        {
          ctrl: ctrl,
          request: {
            last_message_id: last_message_id,
            channel: result?.channel
          }
        }
      )

      request?.then(res => {
        if (res?.response?.type === 'reconnect') messagesList()
      }).catch(() => null)

      return () => ctrl.abort()
    }
  }

  useEffect(messagesList, [
    channel,
    result?.list?.filter(message => !message.sending && message.id).reverse()[0]?.id,
    result?.channel
  ])

  const mapMessages = list => {
    let flag = false
    let arr = []
    let ids = []

    list
      .sort((prev, next) => prev.create_time - next.create_time)
      .map(msg => {

        //Remove duplicates
        if (msg.id !== 0 && ids.includes(msg.id)) return
        ids.push(msg.id)

        if (msg.sender.id === flag) {
          arr[arr.length - 1]?.list?.push(msg)
        } else {
          arr.push({
            sender: msg.sender,
            list: [ msg ]
          })
        }

        flag = msg.sender.id
      })

    return arr.reverse()
  }

  const onSubmit = e => {
    e.preventDefault()

    if (!message) return
    let temp_id = nanoid()

    addMessage({
      id: 0,
      content: message,
      create_time: Math.floor(Date.now() / 1000),
      sending: true,
      is_read: false,
      sender: {
        id: commonResult.session.id,
        username: commonResult.session.username,
        is_mine: true
      },
      temp_id: temp_id
    })
    createMessage({
      content: message,
      channel_id: channel,
      state: {
        temp_id: temp_id
      }
    })

    setMessage('')
  }

  return (
    isLoaded ? <div className={s.overlay}>
      <header>
        <div
          className={s.avatar}
          style={{ backgroundImage: 'url(' + API_URL + 'user.skin?for=' + result.channel.recipient.username + ')' }}
        />
        <div>
          <h4>{result.channel?.recipient?.username}</h4>

          {result.channel?.typings?.length > 0 ? <Typing /> : (
            <p className={s.status}>Был в сети недавно</p>
          )}
        </div>
      </header>
      <main>
        {result.channel?.typings?.length > 0 ? (
          <div className={s.typing}>
            <p>{result.channel?.recipient?.username} печатает</p>
          </div>
        ) : null}
        {mapMessages(result.list).map(user_block => <MessageBlockCard
          key={JSON.stringify(user_block)}
          user_block={user_block}
        />)}
      </main>
      <footer>
        {result.channel?.can_send_messages ? <form className={s.form} onSubmit={onSubmit}>
          <Input
            focusOnMount={true}
            value={message}
            onChange={e => {
              let value = e.target.value
              if (value) typing(result.channel?.id)
              setMessage(value)}
            }
            classNameOverlay={s.input}
            disablePadding
            placeholder='Введите сообщение'
          />

          <button disabled={message.length < 1} type='submit' className={s.send}>
            <Send />
          </button>
        </form> : null}
      </footer>
    </div> : <Preloader />
  )
}