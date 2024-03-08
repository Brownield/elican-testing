import { $common } from '@/features/common/store';
import { useStore } from 'effector-react';
import { ReactNode } from 'react';
import { animated, useTransition } from 'react-spring';

interface ModPacksListProps {
  array?: any[];
  wrapperClass?: string;
  children: (mod_pack: any) => ReactNode;
}

export const ModPacksList = ({ array, wrapperClass, children }: ModPacksListProps) => {
  const { result } = useStore<any>($common);

  const transition = useTransition(array ?? result?.mod_packs?.list, {
    trail: 300 / (array?.length ?? result?.mod_packs?.list?.length),
    from: { opacity: 0, scale: 0 },
    enter: { opacity: 1, scale: 1 },
    leave: { opacity: 0, scale: 0 },
    config: {
      tension: 180,
      friction: 12
    }
  });

  return transition((style, mod_pack) => (
    <animated.div key={mod_pack.id} style={style} className={wrapperClass}>
      {children(mod_pack)}
    </animated.div>
  ));
};
