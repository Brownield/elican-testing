import s from "./StatusEdit.module.css";
import { createRef, useEffect, useState } from "react";
import { changeStatusQuery } from "../../model";

interface StatusEditProps {
  blockRef?: any;
  status?: any;
  setStatus?: any;
  close?: any;
}

export const StatusEdit = ({
  blockRef,
  status,
  setStatus,
  close,
}: StatusEditProps) => {
  const [localStatus, setLocalStatus] = useState(status ?? "");

  const editRef = createRef<HTMLInputElement>();

  useEffect(() => {
    if (!Boolean(localStatus)) {
      //@ts-ignore
      editRef.current.focus();
    }
  }, []);

  const onChangeHandler = (e: { target: { value: any } }) => {
    let value = e.target.value;
    if (value.length > 140) return;
    setLocalStatus(value);
  };
  const handleSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();

    changeStatusQuery.start(localStatus);
    setStatus(localStatus);
    close();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={s.statusEditWrapper}
      ref={blockRef}
    >
      <input
        onChange={onChangeHandler}
        ref={editRef}
        placeholder="Расскажите, как настроение"
        value={localStatus}
      />
      <button type="submit" onClick={handleSubmit} className={s.save}>
        Сохранить
      </button>
    </form>
  );
};
