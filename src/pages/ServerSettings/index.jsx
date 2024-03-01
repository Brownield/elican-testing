import { useParams } from 'react-router-dom'

import s from './ServerSettings.module.css'
import { CheckBox, ContextMenu, MemoryRange } from 'shared/ui'
import { useEffect, useState } from 'react'
import { useStore } from 'effector-react'
import { $server } from '../../features/server/store'
import { getSizeText } from '../../shared/libs/string/getSizeText'
import { useConfirm } from '../../shared/libs/hooks/useConfirm'
import { Folder } from '../../shared/ui/assets'

const { ipcRenderer } = window.require('electron')

export const ServerSettings = () => {

  const { server } = useParams()
  const [ is_dev, set_is_dev ] = useState(false)

  const [ settings, setSettings ] = useState({})

  const [ total_mem, set_total_mem ] = useState(0)
  const [ folder, set_folder ] = useState('')
  const [ folder_size, set_folder_size ] = useState(0)

  const { result } = useStore($server)

  useEffect(() => {
    ipcRenderer.invoke('client-settings', server, is_dev).then(res => {
      setSettings(res)
      set_marks(res.optionals ?? {})
    })
  }, [ server, is_dev ])

  useEffect(() => {

    ipcRenderer.invoke('get-folder-info', result.client[is_dev ? 'dev' : 'main']?.folder_name).then(result => {
      set_folder(result.folder)
      set_folder_size(result.size)
    })

    ipcRenderer.invoke('get-total-memory', server, is_dev).then(memory => {
      set_total_mem(memory)
    })
  }, [ is_dev, server ])

  const setValue = (name, value) => {
    const new_settings = {
      ...settings,
      [name]: value
    }
    setSettings(new_settings)
    ipcRenderer.send('set-client-settings', server, is_dev, new_settings)
  }

  const [ marks, set_marks ] = useState({})

  const onClick = optional => {

    let new_mark = !( ( optional.name in marks ) ? marks[optional.name] : optional.mark )

    let new_marks = {
      ...marks,
      [optional.name]: new_mark
    }

    if (optional.conflictFile?.length > 0) for (const conflict_object of optional.conflictFile) {
      new_marks = {
        ...new_marks,
        [conflict_object.name]: false
      }
    }

    if (optional.dependenciesFile?.length > 0 && new_mark) for (const dependency_object of optional.dependenciesFile) {
      new_marks = {
        ...new_marks,
        [dependency_object.name]: true
      }
    }

    set_marks(new_marks)
    setValue('optionals', new_marks)

  }

  const [ setOpened ] = useConfirm(
    () => <p>Вы уверены что хотите удалить папку клиента {server}? <br /><br />Вам придётся заново загружать все данные.
    </p>,
    () => {
      ipcRenderer.send('rm-dir', folder)
      set_folder_size(0)
    },
    () => null,
    'Продолжить'
  )

  return (
    <div className={s.container}>

      <div className={s.contextMenu}>
        <ContextMenu
          toBack={'/mod-packs/' + server}
          points={[
            { event: () => set_is_dev(false), active: !is_dev, name: 'Основные' },
            {
              event: () => set_is_dev(true),
              active: is_dev,
              name: 'Клиент разработки',
              disable: !result?.client?.is_have_dev || !result?.client?.is_have_dev_rights
            }
          ]}
        />

        <div onClick={() => ipcRenderer.send('view-folder', folder)} className={s.quickFolder}>
          <Folder />
        </div>
      </div>

      <h3>Настройки {is_dev ? 'dev ' : ''} сборки {server}</h3>

      <MemoryRange
        limit={total_mem}
        value={settings.memory}
        onChange={(e) => setValue('memory', Number(e.target.value))}
      />

      <CheckBox
        value={settings.debug_mode}
        onChange={() => setValue('debug_mode', !settings.debug_mode)}
        placeholder='Debug режим'
      />

      <CheckBox
        value={settings.fullscreen}
        onChange={() => setValue('fullscreen', !settings.fullscreen)}
        placeholder='Запускать в полном экране'
      />

      <h3 className={s.title}>Опциональные моды</h3>

      {result.client[is_dev ? 'dev' : 'main'].optionals.filter(o => o.visible).map(optional => (
        <div
          key={optional.name} style={{ marginLeft: ( ( optional.subTreeLevel ?? 1 ) - 1 ) * 15 + 'px' }}
          className={s.optional}
        >
          <CheckBox
            disablePadding
            value={( optional.name in marks ) ? marks[optional.name] : optional.mark}
            onChange={() => onClick(optional)}
          />
          <div>
            <h4 onClick={() => onClick(optional)}>{optional.name}</h4>
            <p>{optional.info}</p>
          </div>
        </div>
      ))}

      <h3 className={s.title}>Каталог клиента</h3>

      <p className={s.dataSize}>Размер данных: {getSizeText(folder_size)}</p>

      <div className={s.folderWrapper}>

        <p
          className={s.folder + ' ' + s.folderItem} onClick={() => ipcRenderer.send('view-folder', folder)}
        >{folder}</p>

        {folder_size > 0 ? <div onClick={() => setOpened(true)} className={s.clearData + ' ' + s.folderItem}>
          Очистить
        </div> : null}
      </div>

    </div>
  )
}