import s from './CheckBox.module.css'
import { nanoid } from '../../../libs/string/nanoid'
import React, { useState } from 'react'

export const CheckBox = ({ disabled, value, onChange, name, placeholder, disablePadding, className, style}) => {

  const [ uuid ] = useState(nanoid())

  return (
    <div style={style} className={className + ' ' + s.overlay}>
      {disabled ? <div className={s.loader}/> : null}
      <input
        className={s.checkbox}
        id={uuid}
        type='checkbox'
        name={name}
        checked={value}
        onChange={onChange}
      />
      <label style={{margin: disablePadding ? 0 : ''}} htmlFor={uuid}>{placeholder}</label>
    </div>
  )
}