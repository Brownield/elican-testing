import s from './Property.module.css'
import { clsx } from 'clsx'

interface PropertyProps {
  title?: string
  className?: string
  value?: any
  condition?: boolean
}

export const Property = ({ title, value, className, condition = true }: PropertyProps) => {
  return (
    condition ? <dl className={clsx(s.dlWrapper, className)}>
      <dt className={s.name}><span>{title}</span></dt>
      <dd className={s.value}>{value}</dd>
    </dl> : null
  )
}