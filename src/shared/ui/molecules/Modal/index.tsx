import {Blackout, Preloader} from '@/shared/ui'

import s from './Modal.module.css'
import {Close} from '../../assets'
import {animated, useTransition} from 'react-spring'
import {CSSProperties, ReactNode, useEffect} from 'react'
import {useUnit} from 'effector-react'
import {Query} from '@farfetched/core'
import {useKeyDown} from '@/shared/libs/hooks/useKeyDown'

interface ModalProps {
    isOpen?: boolean
    width?: number
    height?: number
    style?: CSSProperties
    children?: ReactNode
    Loader?: ReactNode
    onClose: () => void
    onOpenQuery?: Query<any, any, any>
    queryPayload?: any
    allow_close_blackout?: boolean
    additional_height?: number
}

export const Modal = ({
                          Loader,
                          onOpenQuery,
                          isOpen = true,
                          onClose,
                          children,
                          style,
                          queryPayload,
                          additional_height = 50,
                          allow_close_blackout = true,
                          width = 500,
                          height = 300
                      }: ModalProps) => {

    const transition = useTransition(isOpen, {
        from: {opacity: 0, transform: 'translateY(-20px) rotateX(10deg) scale(0.9)'},
        enter: {opacity: 1, transform: 'translateY(0) rotateX(0) scale(1)'},
        config: {
            friction: 25,
            mass: 1,
            tension: 500
        }
    })

    const blackout = useTransition(isOpen, {
        from: {opacity: 0},
        enter: {opacity: 1},
        leave: {opacity: 0}
    })

    useKeyDown('Escape', onClose)

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden'
            document.body.style.marginRight = '7px'
        }

        return () => {
            document.body.style.overflow = 'auto'
            document.body.style.marginRight = '0'
        }
    }, [isOpen])

    return transition((styles, item) => item && isOpen && (
        <div className={s.overlay}>
            <animated.div
                className={s.block}
                style={{
                    width: width + 'px',
                    minHeight: height + 'px',
                    top: 'calc(50% - ' + ((height / 2) + Number(additional_height)) + 'px)',
                    ...style,
                    ...styles
                }}
            >
                {onOpenQuery ? <Wrapper onOpenQuery={onOpenQuery} queryPayload={queryPayload}>
                    {(pending, error) => (
                        <Content
                            pending={pending}
                            error={error}
                            onClose={onClose}
                            Loader={Loader}
                        >{children}</Content>
                    )}
                </Wrapper> : (
                    <Content
                        onClose={onClose}
                        Loader={Loader}
                    >{children}</Content>
                )}
            </animated.div>
            {blackout((sts, it) => it && item &&
							<Blackout style={sts} onClick={allow_close_blackout ? onClose : undefined}/>)}
        </div>
    ))
}

interface ContentProps {
    pending?: boolean
    error?: Error,
    Loader?: ReactNode
    onClose: () => void,
    children: ReactNode
}

const Content = ({pending = false, error, onClose, Loader, children}: ContentProps) => {
    return (
        <>
            <div onClick={onClose} className={s.closeIcon}>
                <Close/>
            </div>
            {!pending ? (

                error ? (

                    <div className={s.error}>
                        <h3>Что-то пошло не так</h3>
                        <p>{error.message}</p>
                    </div>

                ) : children

            ) : (Loader ?? <Preloader/>)}
        </>
    )
}

interface WrapperProps {
    onOpenQuery?: Query<unknown, any, unknown>
    queryPayload?: any
    children: (pending: boolean, error?: Error) => ReactNode
}

const Wrapper = ({onOpenQuery, children, queryPayload}: WrapperProps) => {

    useEffect(() => {
        onOpenQuery?.start(queryPayload)
    }, [queryPayload])

    const unit = useUnit<any>(onOpenQuery)

    return children(Boolean(unit?.pending), unit?.error as (Error | undefined))
}