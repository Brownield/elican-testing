import {Button} from '@/shared/ui'
import {ExternalLink} from '@/shared/ui/assets'
import s from './Login.module.css'
import {OAUTH_CLIENT_ID} from '@/shared/config'

const {shell} = window.require('electron')

export const Login = () => {
    const openOAuth = () => {
        shell
            .openExternal(
                'https://elician.ru/oauth?client_id=' +
                OAUTH_CLIENT_ID +
                '&response_type=token&redirect_uri=elician://login-callback')
            .then(() => null)
    }

    return (
        <div className={s.overlay}>
            <div className={s.container}>
                <p className={s.login}>elician login</p>
                <h1 className={s.title}>И снова привет!</h1>
                <p className={s.desc}>Всё уже позади, осталось лишь войти в аккаунт, что бы начать играть на наших
                    серверах.</p>
                <Button
                    onClick={openOAuth}
                    className={s.button}
                >
                    Войти через Elician.ru <ExternalLink className={''}/>
                </Button>
            </div>
        </div>
    )
}