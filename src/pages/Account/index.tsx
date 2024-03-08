import { useUnit } from "effector-react";
import { createRef, useEffect, useState } from "react";
import { $common } from "@/features/common/store";
import { API_URL } from "@/shared/config";
import { useOnClickOutside } from "@/shared/libs/hooks/useOnClickOutside";
import { decl } from "@/shared/libs/string/decl";
import { Property } from "@/shared/ui";
import { accountQuery } from "./model.ts";
import { StatusEdit } from "./ui/StatusEdit";

import s from "./AccountTemplate.module.css";

export const AccountTemplate = () => {
  const { result } = useUnit<any>($common);
  const { data } = useUnit(accountQuery);

  const ref = createRef<HTMLDivElement>();

  const [isOpenEditStatus, setOpenEditStatus] = useState(false);
  const [status, setStatus] = useState(data?.status);
  useOnClickOutside(ref, () => setOpenEditStatus(false));

  useEffect(() => {
    if (data) setStatus(data.status);
    if (!data) accountQuery.start();
  }, [data]);

  return (
    data && (
      <div className={s.container}>
        <header className={s.header}>
          <div
            className={s.head}
            style={{
              backgroundImage:
                "url(" +
                API_URL +
                "user.skin?for=" +
                result.session.username +
                "&mode=1&size=110px)",
            }}
          />
          <div className={s.user}>
            <h1>{result.session.username}</h1>
            <div className={s.status}>
              <div className={s.onlineStatus} />
              {isOpenEditStatus ? (
                <StatusEdit
                  setStatus={setStatus}
                  status={status}
                  close={() => setOpenEditStatus(false)}
                  blockRef={ref}
                />
              ) : !status ? (
                <p
                  className={s.selectStatus}
                  onClick={() => setOpenEditStatus(true)}
                >
                  Установить статус
                </p>
              ) : (
                <p
                  onClick={() => setOpenEditStatus(true)}
                  className={s.statusText}
                >
                  {status}
                </p>
              )}
            </div>
          </div>
        </header>

        <h3>Финансы</h3>
        <div className={s.wrapperFinances}>
          <div className={s.currencyBlock}>
            <p>Ваши монеты</p>
            <h3>{result.session.coins.toLocaleString()}</h3>
          </div>
          <div className={s.currencyBlock}>
            <p>Баланс серверов</p>
            <h3>{data.balance.summary.toLocaleString()}</h3>
          </div>
        </div>
        <h3>Основная информация</h3>
        <div>
          <Property
            title="День рождения"
            value={data.birthDate}
            condition={data.birthDate}
          />
          <Property title="Ваше имя" value={data.name} condition={data.name} />
          <Property title="Зарегистрирован" value={data.registered} />
          <Property title="Роль" value={result.session.role.display_name} />
          <Property
            title="Наиграно времени"
            value={data.online + decl(data.online, [" час", " часа", " часов"])}
          />
        </div>
      </div>
    )
  );
};
