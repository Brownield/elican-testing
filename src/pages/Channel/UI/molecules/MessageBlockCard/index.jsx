import s from './MessageBlockCard.module.css'
import { API_URL } from 'shared/config';
import { DoubleMark, Logo, Mark } from 'shared/ui/assets'
import { getStringTime } from 'shared/libs/string/getStringTime'
import { Tip } from '../../../../../shared/ui'

export const MessageBlockCard = ({user_block}) => {

  const getTime = unix => {
    let date = new Date(unix * 1000)

    return getStringTime(
      date.getHours(),
      date.getMinutes()
    )
  }

  return (
    <div className={s.messageLine + ' ' + (user_block.sender.is_mine ? s.is_mine : '')}>

      {!user_block.sender.is_mine ? (
        <div
          className={s.avatar}
          style={{backgroundImage: 'url(' + API_URL + 'user.skin?for=' + user_block.sender.username + ')'}}
        />
      ) : null}

      <div className={s.container + ' ' + (user_block.sender.is_mine ? s.is_mine : '')}>
        {user_block.list.map((message, ix) => (
          <div key={message.id} className={s.message + ' ' + (message.sender.is_mine ? s.is_mine : '') + ' ' + (ix === 0 ? s.first : '')}>
            {ix === 0 && !message.sender.is_mine ? (
              <h4>
                {message.sender.username}
                {message.sender.is_staff ? (
                  <Tip
                    config={{
                      interactive: false
                    }}
                    tooltipClassName={s.tooltip}
                    content={message.sender.username + ' является частью дружной команды проекта Elician!'}
                  >
                    {ref => <div ref={ref} className={s.staff}><Logo /></div>}
                  </Tip>
                ) : null}
              </h4>
            ) : null}
            <p className={s.content}>{message.content}</p>
            <div className={s.timeBlock}>
              <time title={(new Date(message.create_time * 1000)).toLocaleString()}>{getTime(message.create_time)}</time>
              {user_block.sender.is_mine ? <div className={s.markStatus + ' ' + (message.is_read ? s.is_read : '')}>
                {message.sending ? <Mark /> : <DoubleMark />}
              </div> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}