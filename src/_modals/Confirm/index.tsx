import { useUnit } from "effector-react";
import { $confirmState, $isOpen, closeConfirmModal } from "./model";

import s from "./Confirm.module.css";
import { Button, Modal } from "@/shared/ui";

export const Confirm = () => {
  const close = useUnit(closeConfirmModal);
  const isOpen = useUnit($isOpen);

  const {
    onAccept,
    onDecline,
    content,
    acceptName,
    declineName,
    state,
    title,
    allow_decline,
  } = useUnit($confirmState);

  return (
    <Modal width={400} height={150} isOpen={isOpen} onClose={close}>
      <div className={s.overlay}>
        <h3>{title ?? "Подтверждение действия"}</h3>

        <div className={s.content}>
          {typeof content === "function" ? content(state) : content}
        </div>

        <div className={s.actions}>
          {allow_decline && (
            <Button
              errored
              secondary
              className={s.btn}
              onClick={() => {
                onDecline?.(state);
                close();
              }}
            >
              {declineName ?? "Отменить"}
            </Button>
          )}
          <Button
            className={s.btn}
            onClick={() => {
              onAccept?.(state);
              close();
            }}
          >
            {acceptName ?? "Подтвердить"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
