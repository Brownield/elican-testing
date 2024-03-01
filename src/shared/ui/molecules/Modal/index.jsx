import { Blackout } from 'shared/ui'

import s from './Modal.module.css'
import { Close } from '../../assets'
import { animated, useTransition } from 'react-spring'
import { useEffect } from 'react'

export const Modal = ({
    isOpen = true,
    title, closeHandler, children, style,
    width = 500,
    height = 300,
    allow_close_blackout = true,
    additional_height = 50
  }) => {

  const transition = useTransition(isOpen, {
    from: { opacity: 0, transform: 'translateY(-20px) rotateX(10deg) scale(0.9)' },
    enter: { opacity: 1, transform: 'translateY(0) rotateX(0) scale(1)' },
    config: {
      friction: 25,
      mass: 1,
      tension: 500
    }
  })

  const blackout = useTransition(isOpen, {
    from: { opacity: 0 },
    enter: { opacity: 1 },
    leave: { opacity: 0 }
  })

  const onKeyDown = e => {
    if (!closeHandler) return false
    if (e.code === 'Escape') closeHandler()
    return true
  }

  useEffect(() => {
    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [ closeHandler ])

  return transition((styles, item) => item && isOpen && (
    <div className={s.overlay}>
      <animated.div
        className={s.block} style={{
        width: width + 'px',
        minHeight: height + 'px',
        top: 'calc(50% - ' + ( ( height / 2 ) + additional_height ) + 'px)', ...style, ...styles
      }}
      >
        {title ? <h2>{title}</h2> : null}
        <div onClick={closeHandler} className={s.closeIcon}>
          <Close />
        </div>
        {children}
      </animated.div>
      {blackout((sts, it) => it && item &&
        <Blackout style={sts} onClick={allow_close_blackout ? closeHandler : null} />)}
    </div>
  ))
}