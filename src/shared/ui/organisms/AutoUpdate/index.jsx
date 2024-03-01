import { useEffect, useState } from 'react';
import { TopBar } from '../../molecules/TopBar'
import s from './AutoUpdate.module.css'
import { Preloader } from '../../molecules/Preloader';
import { MainLoader } from '../../molecules/MainLoader';

const { ipcRenderer } = window.require('electron')

export const AutoUpdate = ({ children }) => {

  const [ update_checking, set_update_checking ] = useState(true)
  const [ update_available, set_update_available ] = useState(false)
  const [ update_progress, set_update_progress ] = useState({})
  const [ update_error, set_update_error ] = useState(false)

  useEffect(() => {
    ipcRenderer.on('update-checking', (event, data) => {
      set_update_checking(true)
    })

    ipcRenderer.on('update-not-available', (event, data) => {
      set_update_available(false)
      set_update_checking(false)
    })

    ipcRenderer.on('update-available', (event, data) => {
      set_update_available(true)
      set_update_checking(false)
    })

    ipcRenderer.on('update-download-progress', (_, progress) => {
      set_update_progress(progress)
    })

    ipcRenderer.on('update-downloaded', () => {

    })

    ipcRenderer.on('skip-update-checking', () => {
      set_update_available(false)
      set_update_checking(false)
    })

    ipcRenderer.on('update-error', (_, error) => {
      console.error(error?.message)
      console.error(error)
      set_update_error(true)
    })

    ipcRenderer.send('check-update')
  }, [])

  if (!update_checking && !update_available) return children

  return (
    <div>
      <TopBar />
      {update_checking ? <MainLoader /> : null}
      <div className={s.overlay}>
        {update_error ? (
          <div className={s.wrapper}>
            <h3>Ошибка обновления</h3>

            <p className={s.text}>Перезайдите в лаунчер. Если ошибка не исправится, напишите сообщение нам в Discord (ds.elician.ru), мы быстро решим проблему.</p>
          </div>
        ) : (
          <div className={s.wrapper}>
            <h3>
              {update_available ? 'Загрузка обновления ' + ( update_progress?.percent ? ( update_progress?.percent?.toFixed(1) + '%' ) : '' ) : null}
            </h3>
            <Preloader />
          </div>
        )}
      </div>
    </div>
  )
}