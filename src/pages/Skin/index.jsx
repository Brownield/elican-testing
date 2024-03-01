import { useEffect, useState } from 'react'

import s from './SkinPage.module.css'
import { Button, Dropzone, Preloader } from 'shared/ui'

import { useConfirm } from 'shared/libs/hooks/useConfirm'
import { nanoid } from 'shared/libs/string/nanoid'
import { clsx } from 'clsx'
import { dl } from 'shared/libs/string/dl'
import { API_URL } from '../../shared/config'
import { useEvent, useStore } from 'effector-react'
import {
  $buyCloak,
  $cloakUpload, $deleteCloak,
  $page,
  $skinUpload, fetchBuyCloak,
  fetchChangeType, fetchDeleteCloak,
  fetchSkinPage, fetchUploadCloak,
  fetchUploadSkin
} from '../../features/skin/store'
import { $common } from '../../features/common/store'

export const Skin = () => {

  const { result } = useStore($common)

  const skin = useStore($page)
  const skinUploadState = useStore($skinUpload)
  const cloakUploadState = useStore($cloakUpload)
  const deleteCloakState = useStore($deleteCloak)
  const buyCloakState = useStore($buyCloak)

  const changeSkinType = useEvent(fetchChangeType)
  const uploadSkin = useEvent(fetchUploadSkin)
  const uploadCloak = useEvent(fetchUploadCloak)
  const getSkinSettings = useEvent(fetchSkinPage)
  const deleteCloak = useEvent(fetchDeleteCloak)
  const buyCloak = useEvent(fetchBuyCloak)

  const [ salt, setSalt ] = useState(nanoid())

  useEffect(() => {
    if (!skin.result) getSkinSettings()
  }, [ skin.result, getSkinSettings ])

  const upload = (file, uploader) => {
    let data = new FormData()
    data.append('file', file, file.name)

    uploader(data)
  }

  const changeSkinTypeHandler = type => {
    if (type !== skin.result.format) changeSkinType(type)
  }

  const [ setOpened ] = useConfirm(
    () => <p>Обратите внимание, с вашего аккаунта
      спишется {dl('{0} монета', '{0} монеты', '{0} монет', skin.result.price)}. Вы уверены
      что хотите продолжить?</p>,
    buyCloak,
    () => null,
    'Продолжить',
    'Не удалось запустить клиент',
    false
  )

  useEffect(() => {
    setSalt(nanoid())
  }, [ cloakUploadState.result, skinUploadState.result, deleteCloakState.result ])

  return (
    skin.isLoaded ? <div className={s.overlay}>
      <h3 className={s.title}>Установка скина</h3>

      <p className={s.descTitle}>Обратите внимание, расширение файла может быть только PNG. Формат скина (Alex или
        Steve) поможет выбрать
        правильное отображение скина.</p>

      <div className={s.skinUpload}>
        {skinUploadState.isLoaded ? <div className={s.uploadBlock}>
          <div className={s.dropzone}>
            <div className={s.format}>
              <p
                onClick={() => changeSkinTypeHandler(1)}
                className={clsx(s.card, skin.result.format === 1 && s.active)}
              >Alex</p>
              <p
                onClick={() => changeSkinTypeHandler(2)}
                className={clsx(s.card, skin.result.format === 2 && s.active)}
              >Steve</p>
            </div>
            <Dropzone
              onChange={file => upload(file, uploadSkin)}
            />
          </div>
          {skinUploadState.result ? <p className={s.success}>{skinUploadState.result.result}</p> : null}
          {skinUploadState.error ? <p className={s.error}>{skinUploadState.error.message}</p> : null}
        </div> : <Preloader />}

        <div className={s.skinBlock}>
          <img
            alt={'Skin player: ' + result.session.username}
            src={API_URL + 'user.skin?id=' + result.session.id + '&mode=1&fields=noClock&hands=' + Number(skin.result.format + 2) + '&salt=' + salt}
          />
          <hr />
          <img
            alt={'Skin player: ' + result.session.username}
            src={API_URL + 'user.skin?id=' + result.session.id + '&mode=2&fields=noClock&hands=' + Number(skin.result.format + 2) + '&salt=' + salt}
          />
        </div>
      </div>

      <h3 className={s.title} style={{ marginTop: '15px' }}>Добавление плаща</h3>
      {!skin.result.can_set_cloak ? (
        <>
          <p className={s.descTitle}>Вы можете купить возможность устанавливать плащи
            за {dl('{0} монета', '{0} монеты', '{0} монет', skin.result.price)}</p>
          <Button
            loading={!buyCloakState.isLoaded}
            onClick={() => setOpened(true)}
            className={s.buyCloak}
          >
            Купить за {dl('{0} монета', '{0} монеты', '{0} монет', skin.result.price)}
          </Button>
        </>
      ) : (
        <>
          <p className={s.descTitle}>Вы можете загрузить игровой плащ, он будет отображаться в игре на всех серверах</p>

          <div className={s.skinUpload}>
            {cloakUploadState.isLoaded ? <div className={s.uploadBlock}>
              <div className={s.dropzone}>
                <Dropzone
                  onChange={file => upload(file, uploadCloak)}
                  texts={[
                    'Отпустите файл сюда...',
                    'Переместите плащ сюда или нажмите для выбора',
                    'Выбран файл'
                  ]}
                />
                {skin.result.isHaveCloak && deleteCloakState.isLoaded ?
                  <Button secondary errored className={s.delete} onClick={deleteCloak}>
                    Удалить
                  </Button> : null}
              </div>
              {cloakUploadState.result ? <p className={s.success}>{cloakUploadState.result.result}</p> : null}
              {cloakUploadState.error ? <p className={s.error}>{cloakUploadState.error.message}</p> : null}
            </div> : <Preloader />}
            <div className={s.skinBlock}>
              <img
                alt={'Skin with clock player: ' + result.session.username}
                src={API_URL + 'user.skin?id=' + result.session.id + '&mode=2&hands=' + Number(skin.result.format + 2) + '&salt=' + salt}
              />
            </div>
          </div>
        </>
      )}
    </div> : <Preloader />
  )
}