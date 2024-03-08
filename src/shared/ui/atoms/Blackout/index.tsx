import { animated } from 'react-spring';
import s from './Blackout.module.css';

interface BlackoutProps {
  onClick?: () => void;
  style?: any;
  title?: string;
}

export const Blackout = ({
  onClick,
  style,
  title = 'Нажмите, чтобы закрыть окно'
}: BlackoutProps) => {
  return <animated.div title={title} style={style} onClick={onClick} className={s.blackout} />;
};
