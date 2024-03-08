import s from './MiniLoader.module.css';
import { clsx } from 'clsx';

interface MiniLoaderProps {
  className?: string;
}

export const MiniLoader = ({ className }: MiniLoaderProps) => {
  return <div className={clsx(s.loader, className)} />;
};
