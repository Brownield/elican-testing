import s from './ContextMenu.module.css'
import { NavLink } from 'react-router-dom'
import { DownArrow } from '../../assets'

export const ContextMenu = ({toBack, points, className, style }) => {
  return (
    <nav style={style} className={s.menu + ' ' + className}>

      {toBack ? (
        <NavLink
          end={true}
          to={toBack}
          className={s.back}
        >
          <DownArrow /> Назад
        </NavLink>
      ) : null}

      {points.map(point => !point.disable ? (
        point.event ? (
          <p onClick={point.event} className={point.active ? s.active : ''} key={point.name}>{point.name}</p>
        ) : (
          <NavLink
            onClick={point.onClick}
            key={point.path}
            className={st => (st.isActive ? s.active : '')}
            end={point.end}
            to={point.path}
          >
            {point.name}
          </NavLink>
        )
      ) : null)}
    </nav>
  )
}