import s from './StatusEdit.module.css'
import React, { createRef, useEffect, useState } from 'react'
import { changeStatusQuery } from '../../model'

export const StatusEdit = ({blockRef, status, setStatus, close}) => {

  const [ localStatus, setLocalStatus ] = useState(status ?? '')

  const editRef = createRef()

  useEffect(() => {
    if (!Boolean(localStatus)) {
      editRef.current.focus()
    }
  }, [editRef])

  const onChangeHandler = e => {
    let value = e.target.value;
    if (value.length > 140) return;
    setLocalStatus(value)
  }
  const handleSubmit = e => {
    e.preventDefault()

    changeStatusQuery.start(localStatus)
    setStatus(localStatus)
    close()
  }

  return (
    <form onSubmit={handleSubmit} className={s.statusEditWrapper} ref={blockRef}>
      <input
        onChange={onChangeHandler}
        ref={editRef}
        placeholder='Расскажите, как настроение'
        value={localStatus}
      />
      <button type='submit' onClick={handleSubmit} className={s.save}>Сохранить</button>
    </form>
  )
}