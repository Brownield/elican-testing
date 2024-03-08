import s from './Prefix.module.css';
import { ReactNode } from 'react';

interface PrefixProps {
  children?: ReactNode;
}

export const Prefix = ({ children }: PrefixProps) => {
  return <p className={s.prefix}>{children}</p>;
};
