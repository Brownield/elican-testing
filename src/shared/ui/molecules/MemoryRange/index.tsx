import s from './MemoryRange.module.css'
import { Info } from '../../assets'

interface MemoryRangeProps {
  value?: any
  onChange?: (e: any) => void
  limit?: number
}

export const MemoryRange = ({ value, onChange, limit = 16384 }: MemoryRangeProps) => {
  return (
    <div>
      <div className={s.wrapper}>
        <input
          className={s.range}
          min={1024}
          max={limit}
          value={value ?? ''}
          step={256}
          onChange={onChange}
          type="range"
        />
        <div className={s.label}>
          {[ ...Array(Math.floor(limit / 1024)) ].map((_: any, ix: number) => (
            <div key={ix} className={s.dot} />
          ))}
        </div>

        <div className={s.tips}>
          {[ ...Array(Math.floor(limit / 1024)) ].map((_: any, ix: number) => (
            <p key={ix} className={s.gb}>
              {ix + 1}G
            </p>
          ))}
        </div>
      </div>

      {value > 6144 && (
        <p className={s.info}>
          <Info /> Обратите внимание! Вы выделили очень много оперативной памяти. Игра может не
          запустится, если свободной памяти не хватит.
        </p>
      )}
    </div>
  )
}