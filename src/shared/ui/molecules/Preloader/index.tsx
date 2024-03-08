
import s from './Preloader.module.css'

export const Preloader = () => {
  return (
    <div className={s.overlay}>
      <div className={s.requesterShellLoadingIndicatorWrapper}>
        <div className={s.loadingIndicator} />
      </div>
    </div>
  )
}