import { ReactNode } from 'react';
import { usePopperTooltip } from 'react-popper-tooltip';
import { animated, useTransition } from 'react-spring';
import s from './Tip.module.css';

interface TipProps {
  config?: any;
  children: (setTriggerRef: any) => ReactNode;
  className?: string;
  tooltipClassName?: string;
  content?: string;
  setAllowClick?: (allow: boolean) => void;
}

export const Tip = ({
  config,
  children,
  className,
  tooltipClassName,
  content,
  setAllowClick
}: TipProps) => {
  const { getTooltipProps, setTooltipRef, setTriggerRef, getArrowProps, visible } =
    usePopperTooltip({
      delayHide: 50,
      interactive: true,
      placement: 'top',
      ...config
    });

  const transitions = useTransition(visible, {
    from: { opacity: 0 },
    enter: { opacity: 1 },
    leave: { opacity: 0 },
    config: {
      duration: 100
    }
  });

  return (
    <>
      {children(setTriggerRef)}
      {transitions(
        (styles, item) =>
          item && (
            <animated.div
              onMouseEnter={() => setAllowClick && setAllowClick(false)}
              onMouseLeave={() => setAllowClick && setAllowClick(true)}
              ref={setTooltipRef}
              {...getTooltipProps({
                style: { ...styles, opacity: styles.opacity.get() },
                className: s.wrapper + ' ' + className
              })}
            >
              <div className={s.tooltip + ' ' + tooltipClassName}>
                <div style={{ whiteSpace: 'pre-wrap' }}>{content}</div>
                <div {...getArrowProps({})} />
              </div>
            </animated.div>
          )
      )}
    </>
  );
};
