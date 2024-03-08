import s from './Error.module.css';
import { TopBar } from '../../molecules/TopBar';

export const Error = () => {
  return (
    <>
      <TopBar />
      <div className={s.error}>
        <div className={s.block}>
          <h2>Упс... ошибочка</h2>
          <p>
            К сожалению, у нас что-то пошло не так. Попробуйте перезагрузить приложение либо зайти
            позже. Если ошибка повторяется, сообщите администраторам.
          </p>
        </div>
      </div>
    </>
  );
};
