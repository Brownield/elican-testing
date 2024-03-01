import { Link, useNavigate, useParams } from 'react-router-dom'

import s from './ModPack.module.css'
import { useEvent, useStore } from 'effector-react'
import { $server } from 'features/server/store'
import { createRef, useEffect, useState } from 'react'
import { Button, ParallaxTop, Preloader } from 'shared/ui'
import { Close, Develop, DownArrow, Play, Settings } from 'shared/ui/assets'
import { $update_info, set_update_info } from 'features/common/store'
import { useConfirm } from '../../shared/libs/hooks/useConfirm'
import { decl } from '../../shared/libs/string/decl'
import { API_URL } from '../../shared/config'

const { ipcRenderer } = window.require('electron')

export const ModPack = () => {

  const { server } = useParams()

  const [ is_open, set_is_open ] = useState(false)
  const [ is_open_dev, set_is_open_dev ] = useState(false)
  const [ is_shifting, set_is_shifting ] = useState(false)
  const [ is_pre_updating, set_is_pre_updating ] = useState(false)

  const handleOpenGame = res => {
    set_is_open_dev(res.is_open_dev)
    set_is_open(res.is_open)
  }

  useEffect(() => {
    ipcRenderer.invoke('get-client-info', server).then(handleOpenGame)
  }, [ server ])

  const { result, isLoaded } = useStore($server)

  const { is_updating } = useStore($update_info)
  const setUpdate = useEvent(set_update_info)

  const [ setOpened ] = useConfirm(
    error => <p>При попытке запустить клиент произошла ошибка: <br /><br />{error.message}</p>,
    () => null,
    () => null,
    'Понятно',
    'Не удалось запустить клиент',
    false
  )

  useEffect(() => {

    ipcRenderer.on('client-state-change', (_, res) => handleOpenGame(res))

    ipcRenderer.on('client-start-errored', (_, error) => {
      set_is_pre_updating(false)

      console.error('Ошибка при запуске клиента: ' + error.message)
      console.error(error)

      setOpened(true, error)

      setUpdate({
        is_updating: false
      })
    })

    document.addEventListener('keydown', e => {
      if (e.shiftKey) set_is_shifting(true)
      return true
    })

    document.addEventListener('keyup', e => {
      set_is_shifting(false)
    })
  }, [])

  const navigate = useNavigate()

  const close = is_dev => ipcRenderer.send('close-client', server, is_dev)
  const start = is_dev => {
    set_is_pre_updating(true)
    ipcRenderer.send('download-client', server, is_dev)
  }

  const ref = createRef()

  const getPlayTime = t => {
    t = Number(t)
    if (t === 0) return 'Не заходил(а)'
    if (t < 3600) return (t / 60).toFixed(0) + decl(t / 60, [' минута',' минуты',' минут'])
    return (t / 3600).toFixed(0) + decl(t / 3600, [' час',' часа',' часов'])
  }

  return (
    isLoaded ? (
      <div className={s.wrapper} ref={ref}>

        <ParallaxTop
          parentRef={ref}
          height={215}
          image={API_URL + 'picture.view?h=600&is_webp=true&webp_quality=50&hash=' + result.image_hash}
        >
          <h1>{result.slog}</h1>
          <h3>{result.name}</h3>
        </ParallaxTop>

        <main className={s.main}>

          <Link className={s.back} to={'/mod-packs'}><DownArrow /> Назад</Link>

          <h2 className={s.topName}>{result.name} {result.version}</h2>

          <div className={s.stats}>

            <div className={s.statCard}>
              <h4>Последний вайп</h4>
              <p>{result.last_vipe}</p>
            </div>

            <div className={s.statCard}>
              <h4>Время в игре</h4>
              <p>{getPlayTime(result.play_time)}</p>
            </div>

             <div className={s.statCard}>
              <h4>Последний запуск</h4>
              <p>{result.last_login}</p>
            </div>

          </div>

          <p className={s.desc}>{result.about}</p>

          <div className={s.buttonWrapper}>

            {is_open && !is_shifting ? (
              <Button
                className={s.startButton + ' ' + s.closeButton}
                onClick={() => close(false)}
              >
                <Close /> закрыть
              </Button>
            ) : (
              <Button
                loading={is_pre_updating}
                disabled={is_updating}
                className={s.startButton}
                onClick={() => start(false)}
              >
                <Play /> {is_open ? 'открыть' : 'играть'}
              </Button>
            )}

            <Button
              disabled={is_pre_updating || is_updating}
              onClick={() => navigate('settings')}
              className={s.settingsButton}
            >
              <Settings />
            </Button>

            {result?.client?.is_have_dev && result?.client?.is_have_dev_rights ? <Button
              onClick={() => is_open_dev && !is_shifting ? close(true) : start(true)}
              disabled={is_pre_updating || is_updating}
              className={s.settingsButton + ' ' + s.developButton}
            >
              {is_open_dev && !is_shifting ? <Close /> : <Develop />}
            </Button> : null}

          </div>
        </main>
      </div>
    ) : <Preloader />
  )
}