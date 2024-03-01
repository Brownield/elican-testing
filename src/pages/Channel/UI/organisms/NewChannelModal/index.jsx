import { Input, Modal, Preloader } from 'shared/ui'
import { useEffect, useState } from 'react'

import s from './NewChannelModal.module.css'
import { useEvent, useStore } from 'effector-react'
import {
  $createChannel,
  $createChannelModal,
  createChannelFx,
  findUsers,
  resetCreateChannel
} from 'features/messenger/store'
import { API_URL } from 'shared/config'
import { DownArrow } from 'shared/ui/assets'
import { useDebounce } from 'shared/libs/hooks/useDebounce'
import { useNavigate } from 'react-router-dom'

export const NewChannelModal = ({is_open, set_is_open}) => {

  const close = () => set_is_open(false)
  const navigate = useNavigate()

  const [ value, set_value ] = useState('')
  const searchUsers = useEvent(findUsers)
  const createChannel = useEvent(createChannelFx)
  const resetChannel = useEvent(resetCreateChannel)
  const { isLoaded, result, error } = useStore($createChannelModal)
  const create_state = useStore($createChannel)

  const { value: debouncedValue } = useDebounce(value, 1000)

  useEffect(() => {
    searchUsers(debouncedValue)
  }, [debouncedValue])


  useEffect(() => {
    if (create_state?.result?.channel?.id > 0) {
      navigate('/messenger/' + create_state?.result?.channel?.id)
      resetChannel()
      close()
    }
  }, [create_state?.result])

  return (
    <Modal is_open={is_open} closeHandler={close}>
      <h3 className={s.title}>Написать личное сообщение</h3>
      <Input
        focusOnMount={true}
        value={value}
        onChange={e => set_value(e.target.value)}
        placeholder='Начните вводить ник'
      />

      {isLoaded ? (
        <div className={s.container}>
          {result?.list?.map(user => (
            <div key={user.username} onClick={() => createChannel(user.id)} className={s.user}>
              <div
                className={s.avatar}
                style={{ backgroundImage: 'url('+API_URL+'user.skin?for=' + user.username + ')' }}
              />
              <div>
                <h4>{user.username}</h4>
                {user.is_friend ? <p>У вас в друзьях</p> : null}
              </div>
              <div className={s.icon}>
                <DownArrow />
              </div>
            </div>
          ))}
        </div>
      ) : <Preloader />}
    </Modal>
  )
}