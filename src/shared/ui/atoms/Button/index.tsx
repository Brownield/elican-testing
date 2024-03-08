import s from "./Button.module.css";
import { clsx } from "clsx";
import { MiniLoader } from "../MiniLoader";
import { CSSProperties, MouseEventHandler, ReactNode } from "react";
import { Link } from "react-router-dom";

interface ButtonsProps {
  disabled?: boolean;
  loading?: boolean;
  secondary?: boolean;
  errored?: boolean;
  className?: string;
  children?: ReactNode;
  onClick?:
    | (MouseEventHandler<HTMLButtonElement> &
        MouseEventHandler<HTMLAnchorElement>)
    | undefined;
  type?: "button" | "submit" | "reset";
  to?: any;
  style?: CSSProperties;
}

export const Button = ({
  disabled,
  loading,
  style,
  secondary,
  errored,
  className,
  children,
  onClick,
  type = "button",
  to,
}: ButtonsProps) => {
  const Component = to ? Link : "button";

  return (
    <Component
      style={style}
      className={clsx(
        s.button,
        disabled && s.disabled,
        loading && s.loading,
        secondary && s.secondary,
        errored && s.errored,
        className,
      )}
      title={loading ? "Идёт загрузка" : undefined}
      onClick={!(disabled || loading) ? onClick : undefined}
      type={type}
      disabled={disabled || loading}
      to={!(disabled || loading) ? to : null}
    >
      {loading ? (
        <div className={s.loaderBlock}>
          <MiniLoader className={s.loader} />
        </div>
      ) : null}

      <span>{children}</span>
    </Component>
  );
};
