import { animated } from 'react-spring'
import s from './Blackout.module.css'

export const Blackout = ({ onClick, style, title = 'Нажмите, чтобы закрыть окно' }) => {
  return (
    <animated.div
      title={title}
      style={style}
      onClick={onClick}
      className={s.blackout}
    />
  )
}