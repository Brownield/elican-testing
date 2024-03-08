import { SetStateAction, useEffect, useState } from 'react'
import { CheckBox, Tip } from '@/shared/ui'
import { Info } from '@/shared/ui/assets'
import s from './Settings.module.css'

const { ipcRenderer } = window.require('electron')

interface SettingsProps {
  hide_tray?: boolean
  show_hide_notification?: boolean
  hide_in_game?: boolean
  disable_hardware_acceleration?: boolean
  debug_mode?: boolean
}

export const Settings = () => {
  const [ settings, set_settings ] = useState<SettingsProps>({})

  useEffect(() => {
    ipcRenderer.invoke('launcher-settings').then((res: SetStateAction<{}>) => {
      set_settings(res)
    })
  }, [])

  const change = (field: any, value: any) => {
    set_settings({
      ...settings,
      [field]: value
    })
    ipcRenderer.send('set-launcher-setting', field, value)
  }

  return (
    <div className={s.overlay}>
      <h3>Настройки лаунчера</h3>

      <p className={s.desc}>Версия приложения: {process.env['REACT_APP_VERSION']}</p>

      <CheckBox
        placeholder="Скрывать лаунчер вместо закрытия"
        value={settings.hide_tray}
        onChange={() => {
          change('hide_tray', !settings.hide_tray)
        }}
      />

      <CheckBox
        placeholder="Показывать уведомление при запуске игры"
        value={settings.show_hide_notification}
        onChange={() => {
          change('show_hide_notification', !settings.show_hide_notification)
        }}
      />

      <CheckBox
        placeholder="Скрывать лаунчер во время запуска игры"
        value={settings.hide_in_game}
        onChange={() => {
          change('hide_in_game', !settings.hide_in_game)
        }}
      />

      <CheckBox
        placeholder={
          <>
            Отключить аппаратное ускорение{' '}
            <Tip
              content={
                'Отключает использование GPU для отрисовки. Лаунчер будет работать медленнее, однако у других приложений будет больше ресурсов GPU. Для применения нужно перезапустить приложение. Вероятнее всего, изменение этой настройки ни на что не повлияет.'
              }
            >
              {(ref) => (
                <div className={s.info} ref={ref}>
                  <Info />
                </div>
              )}
            </Tip>
          </>
        }
        value={settings.disable_hardware_acceleration}
        onChange={() => {
          change('disable_hardware_acceleration', !settings.disable_hardware_acceleration)
        }}
      />

      <CheckBox
        placeholder="Режим отладки лаунчера"
        value={settings.debug_mode}
        onChange={() => {
          change('debug_mode', !settings.debug_mode)
        }}
      />
    </div>
  )
}
