import s from './Prefix.module.css'

export const Prefix = ({children}) => {
  return <p className={s.prefix}>{children}</p>
}