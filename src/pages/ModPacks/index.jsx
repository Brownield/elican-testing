import { ModPackCard, ModPacksList } from 'shared/ui'

import s from './ModPacks.module.css'
import { useStore } from 'effector-react'
import { $common } from '../../features/common/store'
import { Navigate } from 'react-router-dom'

export const ModPacks = () => {

  return (
    <div className={s.container}>
      <h3 className={s.title}>Список сборок</h3>
      <div className={s.wrapper}>
        <ModPacksList wrapperClass={s.mod_pack}>{mp => <ModPackCard key={mp.id} mod_pack={mp} />}</ModPacksList>
      </div>
    </div>
  )
}