import { useEvent } from 'effector-react';
import { useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import { set_common, set_update_info } from '@/features/common/store';
import { ErrorBoundary } from '@/shared/ui';
import { Routing } from './routes';

const { ipcRenderer } = window.require('electron');

export const App = () => {
  const setUpdate = useEvent(set_update_info);
  const setCommon = useEvent(set_common);

  useEffect(() => {
    ipcRenderer.on('set-update-state', (_event: any, data: any) => {
      setUpdate(data);
    });

    ipcRenderer.on('log-event', (_: any, data: any, type: string) => {
      if (type === 'log') console.log(data);
      if (type === 'error') console.error(data);
      if (type === 'warn') console.warn(data);
    });

    ipcRenderer.on('common-state-changed', (_: any, state: { result: { access_token: any } }) => {
      setCommon(state);
      const token = state.result?.access_token;
      sessionStorage.setItem('AccessToken', token ?? null);
    });

    ipcRenderer.send('load-common-state');
    ipcRenderer.send('sync-hardware');
  }, []);

  return (
    <HashRouter basename='/'>
      <ErrorBoundary>
        <Routing />
      </ErrorBoundary>
    </HashRouter>
  );
};
