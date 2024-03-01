import s from './ChannelNotExist.module.css'

export const ChannelNotExist = () => {
  return (
    <div className={s.wrapper}>
      <h3>Ничего не выбрано</h3>
      <p>Выберите диалог чтобы начать общаться</p>
    </div>
  )
}