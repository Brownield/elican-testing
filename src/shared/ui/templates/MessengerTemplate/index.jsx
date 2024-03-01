import { Link, Outlet, useNavigate } from 'react-router-dom'

import s from './MessengerTemplate.module.css'
import { useEvent, useStore } from 'effector-react'
import { $messenger, fetchChannelsList, waitChannels } from 'features/messenger/store'
import { Preloader } from '../../molecules/Preloader'
import { ChannelCard } from '../../molecules/ChannelCard'
import { useEffect, useState } from 'react'
import { DownArrow } from '../../assets'
import { decl } from '../../../libs/string/decl'
import { NewChannelModal } from 'pages/Channel/UI/organisms/NewChannelModal'

export const MessengerTemplate = () => {

  const { isLoaded, result, error } = useStore($messenger)
  const getChannels = useEvent(fetchChannelsList)
  const updater = useEvent(waitChannels)

  const navigate = useNavigate()

  const channelsList = () => {
    let ctrl = new AbortController()

    if (result?.list) {
      let request = updater(
        {
          ctrl: ctrl,
          request: {
            channels: result?.list
          }
        }
      )

      request?.then(res => {
        if (res?.response?.type === 'reconnect') channelsList()
      }).catch(() => ctrl.abort())
    }

    return () => ctrl.abort()
  }

  useEffect(channelsList, [ result?.list ])

  useEffect(() => {
    getChannels().then(() => null)

    document.addEventListener('keydown', e => {
      if (e.code === 'Escape') navigate('/messenger')
      return true
    })
  }, [])

  const [ is_open, set_is_open ] = useState(false)

  return (
    <div className={s.container}>
      {is_open ? <NewChannelModal is_open={is_open} set_is_open={set_is_open} /> : null}
      <div className={s.channelsList}>

        <div className={s.backBlock}>
          <Link className={s.back} to='/mod-packs'>
            <DownArrow /> Вернуться
          </Link>

          <div onClick={() => set_is_open(true)} className={s.add}>
            +
          </div>
        </div>

        <h3>Список чатов</h3>

        {isLoaded ? (
          <div>
            {result?.list?.length < 1 ? (
              <div>
                <p>Вы ещё ни с кем не общались, начните уже сейчас.</p>
              </div>
            ) : null}

            {result?.list?.map(channel => <ChannelCard key={channel.id} state={channel} />)}

            {result?.list?.length > 0 ? (
              <div className={s.countBlock}>
                <hr />
                <p
                  className={s.count}
                >{result?.list?.length + ' ' + decl(result?.list?.length, [ 'чат', 'чата', 'чатов' ])}</p>
              </div>
            ) : null}
          </div>
        ) : <Preloader />}
      </div>
      <Outlet />
    </div>
  )
}