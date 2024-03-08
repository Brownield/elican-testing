import s from './ChannelCard.module.css';
import { API_URL } from '../../../config';
import { NavLink } from 'react-router-dom';
import { Typing } from '@/pages/Channel/UI/atoms/Typing';
import { getStringTime } from '@/shared/libs/string/getStringTime.ts';

interface ChannelCardProps {
  state?: any;
}

export const ChannelCard = ({ state }: ChannelCardProps) => {
  const getDate = (update_time: any) => {
    update_time *= 1000;
    let unix_now = Math.floor(Date.now() / 1000);
    let create_date = new Date(update_time);
    let now = new Date();

    let create_day: any = create_date.getDate();
    let create_month: any = create_date.getMonth() + 1;
    let create_year: any = create_date.getFullYear();

    let this_day: any = now.getDate();
    let this_month: any = now.getMonth() + 1;
    let this_year: any = now.getFullYear();

    if (create_month === this_month && create_year === this_year && create_day === this_day) {
      return getStringTime(create_date.getHours(), create_date.getMinutes());
    }

    if (unix_now - update_time <= 86400 * 7) {
      let week_day = create_date.getUTCDay();

      if (week_day === 0) return 'Вс';
      if (week_day === 1) return 'Пн';
      if (week_day === 2) return 'Вт';
      if (week_day === 3) return 'Ср';
      if (week_day === 4) return 'Чт';
      if (week_day === 5) return 'Пт';
      if (week_day === 6) return 'Сб';
    }

    if (create_month < 10) create_month = '0' + create_month;
    if (create_day < 10) create_day = '0' + create_day;

    let str = create_day + '.' + create_month;

    if (create_year !== this_year) {
      str += '.' + create_year;
    }

    return str;
  };

  return (
    <NavLink
      to={'/messenger/' + state.id}
      className={(st) => (st.isActive ? s.wrapper + ' ' + s.active : s.wrapper)}
    >
      <div
        className={s.avatar}
        style={{
          backgroundImage: 'url(' + API_URL + 'user.skin?for=' + state.recipient.username + ')'
        }}
      />
      <div className={s.info}>
        <div className={s.firstLine}>
          <h4>{state.recipient.username}</h4>
          <span>{getDate(state?.last_message?.create_time)}</span>
        </div>
        {state.typings?.length > 0 ? (
          <Typing />
        ) : (
          <div className={s.secondLine}>
            <p className={s.lastMessage}>
              {(state.last_message.sender.is_mine ? 'Вы: ' : '') + state.last_message.content}
            </p>
            {state.badges_count > 0 ? (
              <div className={s.badges}>
                <p>{state.badges_count}</p>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </NavLink>
  );
};
