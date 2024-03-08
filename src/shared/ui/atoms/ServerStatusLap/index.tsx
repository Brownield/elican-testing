import s from './ServerStatusLap.module.css';

interface ServerStatusLapProps {
  status?: number;
}

export const ServerStatusLap = ({ status }: ServerStatusLapProps) => {
  return (
    <>
      {status === 1 ? (
        <div className={s.onlineServerStatus + ' ' + s.started}>
          <div className={s.onlineServerStatusCircle} />
        </div>
      ) : null}
      {status === 2 ? (
        <div className={s.onlineServerStatus + ' ' + s.offed}>
          <div className={s.onlineServerStatusCircle} />
        </div>
      ) : null}
      {status === 3 ? (
        <div className={s.onlineServerStatus + ' ' + s.restart}>
          <div className={s.onlineServerStatusCircle} />
        </div>
      ) : null}
      {status === 4 ? (
        <div className={s.onlineServerStatus + ' ' + s.staring}>
          <div className={s.onlineServerStatusCircle} />
        </div>
      ) : null}
    </>
  );
};
