import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { File } from 'shared/ui/assets'

import { clsx } from 'clsx'
import styles from './Dropzone.module.css'

export const Dropzone = ({onChange, texts, style}) => {

  const [ name, setName ] = useState(false)

  const onDrop = useCallback(file => {
    setName(file[0].name)
    onChange(file[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop })

  return (
    <div
      style={style}
      className={clsx(styles.overlay, isDragActive && styles.dragged, name && styles.selected)}
      {...getRootProps()}
    >
      <div className={styles.wrapper}>
        <input {...getInputProps()} />
        <File />
        {
          !name ?
            isDragActive ?
            <p>{texts ? texts[0] : "Отпустите файл сюда..."}</p> :
            <p>{texts ? texts[1] : "Переместите скин сюда или нажмите для выбора"}</p>
            : <p>{texts ? texts[2] : "Выбран файл"} "{name}"</p>
        }
      </div>
    </div>
  )
}