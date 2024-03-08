import styles from './TopBar.module.css';
import { Close, Console, Line, Logo, Square } from '../../assets';
import { useEffect, useState } from 'react';

const { ipcRenderer } = window.require('electron');

export const TopBar = () => {
  const [debug_mode, set_debug_mode] = useState(false);

  useEffect(() => {
    ipcRenderer.invoke('get-launcher-setting', 'debug_mode').then(set_debug_mode);
  }, []);

  return (
    <header className={styles.header}>
      <div id={styles['headerContent']}>
        <div className={styles.icon}>
          <Logo className={''} />
        </div>
        <h4>Elician Client</h4>
      </div>
      <div className={styles.actions}>
        {debug_mode ? (
          <div onClick={() => ipcRenderer.send('open-debug-console')} className={styles.console}>
            <Console />
          </div>
        ) : null}
        <div onClick={() => ipcRenderer.send('controlling-minimize')} className={styles.hide}>
          <Line />
        </div>
        <div onClick={() => ipcRenderer.send('controlling-maximize')} className={styles.expand}>
          <Square />
        </div>
        <div onClick={() => ipcRenderer.send('controlling-close')} className={styles.close}>
          <Close />
        </div>
      </div>
    </header>
  );
};
