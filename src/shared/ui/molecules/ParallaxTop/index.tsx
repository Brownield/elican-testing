import { ReactNode, useEffect, useState } from 'react'

import s from './ParallaxTop.module.css'

interface ParallaxTopProps {
  children?: ReactNode
  image?: string
  height?: number
  parentRef?: any
  backgroundStyles?: any
}

export const ParallaxTop = ({ children, image, height, parentRef, backgroundStyles }: ParallaxTopProps) => {

  const [ scroll, setScroll ] = useState(0)

  const handleScroll = () => {
    setScroll(parentRef?.current?.scrollTop ?? 0)
  }

  useEffect(() => {
    parentRef?.current?.addEventListener('scroll', handleScroll)
    return () => parentRef?.current?.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className={s.wrapperHeader}>
      <div className={s.background} style={{
        backgroundImage: 'url(' + image + ')',
        transform: 'translate3d(0px, ' + scroll / 2 + 'px, 0px)',
        ...backgroundStyles
      }}/>
      <div className={s.line}/>
      <header className={s.header} style={{height: height ?? '400px'}}>
        <div className={s.wrapper} style={{ transform: 'translate3d(0px, ' + scroll / 4 + 'px, 0px)' }}>
          {children}
        </div>
      </header>
    </div>
  )
}