import {Outlet} from 'react-router-dom'
import {TopBar} from '@/shared/ui/molecules/TopBar'

import styles from './Main.module.css'

export const Main = () => {
    return (
        <div>
            <TopBar/>
            <div className={styles.wrapper}>
                <Outlet/>
            </div>
        </div>
    )
}