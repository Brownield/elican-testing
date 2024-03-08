import {ReactNode, useEffect, useState} from 'react';
import {requester} from '../../../libs/state/requester';
import {TopBar} from '../../molecules/TopBar';

import styles from './AvailableStatus.module.css';
import {MainLoader} from '@/shared/ui';

const {ipcRenderer} = window.require('electron');

interface AvailableStatusProps {
    children?: ReactNode;
}

export const AvailableStatus = ({children}: AvailableStatusProps) => {
    const [state, set_state] = useState({

        isLoaded: false,
        result: false,
        error: false
    });

    const [is_online, set_is_online] = useState(navigator.onLine);

    const onError = () => {
        set_state({
            ...state,
            isLoaded: true,
            //@ts-ignores
            error: {
                message:
                    'Лаунчер не смог соединится с сервером. Такое бывает, если проект недоступен в вашей стране, на проекте идут технические работы или у вас нет подключения к интернету.'
            }
        });
    };

    const moreDetails = () => {
        ipcRenderer.send(
            'open-external-link',
            'https://forum.elician.ru/index.php?/topic/41-частые-проблемы-в-лаунчере-и-клиентах-и-их-решения'
        );
    };

    useEffect(() => {
        window.addEventListener('offline', () => {
            set_is_online(false);
        });

        window.addEventListener('online', () => {
            set_is_online(true);
        });
    }, []);

    useEffect(() => {
        requester('utils.ping')
            .then((result) => {
                if (result.error) {
                    set_state({
                        ...state,
                        isLoaded: true,
                        error: result.error
                    });
                } else if (result.response) {
                    set_state({
                        ...state,
                        isLoaded: true,
                        result: result.response
                    });
                } else {
                    onError();
                }
            })
            .catch(onError);
    }, []);

    if (is_online && !state.error)
        return (
            <>
                {!state.isLoaded ? <MainLoader/> : null}
                {
                    //@ts-ignores
                    state.isLoaded && state?.result?.type === 'success' ? children : null
                }
            </>
        );

    return (
        <div>
            <TopBar/>

            <div className={styles.overlay}>
                <div className={styles.block}>
                    {!is_online ? (
                        <>
                            <h3>Нет подключения к интернету</h3>
                            <p>
                                Лаунчер недоступен в оффлайн режиме, проверьте подключение к интернету.{' '}
                                <span className={styles.moreDetails} onClick={moreDetails}>
                  Подробнее
                </span>
                            </p>
                        </>
                    ) : (
                        <>
                            <h3>К сожалению, Elician недоступен</h3>
                            <p>
                                {
                                    //@ts-ignores
                                    state.error?.message
                                }{' '}
                                {
                                    //@ts-ignores
                                    state.error?.type !== 'execution' ? (
                                        <span className={styles.moreDetails} onClick={moreDetails}>
                      Подробнее
                    </span>
                                    ) : null
                                }
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
