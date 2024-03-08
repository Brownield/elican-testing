import { animated, useTransition } from 'react-spring'

import { Logo } from '../../assets'
import { TopBar } from '../TopBar'
import styles from './MainLoader.module.css'

interface MainLoaderProps {
  isLoaded?: boolean
}

export const MainLoader = ({ isLoaded = false }: MainLoaderProps) => {
  const transitions = useTransition(!isLoaded, {
    from: { opacity: 1, transform: 'scale(1)' },
    leave: { opacity: 0, transform: 'scale(2.5)', pointerEvents: 'none' },
    delay: 250
  })

  return (
    <>
      {!isLoaded && <TopBar />}
      {transitions(
        (style, item) =>
          item && (
            <animated.div className={styles.overlay} style={style}>
              <div className={styles.block}>
                <Logo />
                <Logo />
              </div>
            </animated.div>
          )
      )}
    </>
  )
}
