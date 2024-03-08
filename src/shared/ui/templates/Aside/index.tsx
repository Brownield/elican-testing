import {NavLink, Outlet} from "react-router-dom";

import s from "./Aside.module.css";
import {useEvent, useStore, useUnit} from "effector-react";
import {$common, $update_info, set_local_session,} from "@/features/common/store";
import {Account, Crown, Download, ExternalLink, Friends, Logout, Servers, Settings, Skins,} from "../../assets";
import {useEffect, useState} from "react";
import {useConfirmModal} from "@/shared/libs/hooks/useConfirmModal";
import {FeedbackModal} from "@/shared/ui";
import {dl} from "@/shared/libs/string/dl";
import {API_URL} from "@/shared/config";
import {clsx} from "clsx";

const {ipcRenderer} = window.require("electron");

export const Aside = () => {
    const {result} = useUnit<any>($common);

    const {is_updating} = useStore($update_info);

    const setSession = useEvent(set_local_session);
    const openExternal = (href: string) =>
        ipcRenderer.send("open-external-link", href);

    const [percent, set_percent] = useState(0);
    const [is_open_feedback, set_is_open_feedback] = useState(false);

    const openCrash = useConfirmModal({
        content: (
            <p>
                Кажется, клиент аварийно завершил работу.
                <br/>
                <br/>
                Хотите отправить отчёт о краше администрации проекта?
            </p>
        ),
        onAccept: (data) => ipcRenderer.send("client-crash-accept", data),
        acceptName: "Да, отправить",
        declineName: "Что-то пошло не так",
    });

    useEffect(() => {
        ipcRenderer.on(
            "updating-client-event",
            (_: any, data: { downloaded: number; total: number }) => {
                set_percent((data?.downloaded / data?.total) * 100);
            },
        );

        ipcRenderer.on("client-crashed", (_: any, data: any) => {
            set_is_open_feedback(false);
            openCrash(data);
        });

        ipcRenderer.on("exit-game", (_: any, data: any) => {
            set_is_open_feedback(data.mod_pack.name);
        });
    }, []);

    const logout = () => {
        ipcRenderer.send("event-logout");
        setSession({});
    };

    const open = useConfirmModal({
        content: (
            <p>
                Вы уверены, что хотите выйти из аккаунт? <br/>
                <br/> Вам придётся входить снова, а все настройки будут сброшены.
            </p>
        ),
        onAccept: logout,
    });

    return (
        <div className={s.overlay}>
            {is_open_feedback && (
                <FeedbackModal
                    is_open={is_open_feedback}
                    handler={set_is_open_feedback}
                />
            )}
            <aside className={s.aside}>
                <div>
                    <div className={s.user}>
                        <div
                            className={s.avatar}
                            style={{
                                backgroundImage:
                                    "url(" +
                                    API_URL +
                                    "user.skin?for=" +
                                    result.session.username +
                                    ")",
                            }}
                        />
                        <div className={s.info}>
                            <h3>{result.session.username}</h3>
                            <p>
                                {dl(
                                    "{0} монеты",
                                    "{0} монеты",
                                    "{0} монет",
                                    result.session.coins,
                                )}
                            </p>
                        </div>
                    </div>
                    <div className={s.links}>
                        <NavLink
                            className={(st) => clsx(s.link, st.isActive && s.active)}
                            to="/account"
                        >
                            <Account/> Мой аккаунт
                        </NavLink>

                        <NavLink
                            className={(st) =>
                                clsx(s.link, s.serverIcon, st.isActive && s.active)
                            }
                            to="/mod-packs"
                        >
                            <Servers/> Наши сборки
                        </NavLink>

                        <NavLink
                            className={(st) => clsx(s.link, st.isActive && s.active)}
                            to="/skin"
                        >
                            <Skins/> Скин и плащ
                        </NavLink>

                        {/*<NavLink*/}
                        {/*  className={(st) =>*/}
                        {/*    st.isActive*/}
                        {/*      ? s.link + " " + s.messengerIcon + " " + s.active*/}
                        {/*      : s.link + " " + s.messengerIcon*/}
                        {/*  }*/}
                        {/*  to="/messenger"*/}
                        {/*>*/}
                        {/*  <Chat /> Мессенджер*/}
                        {/*</NavLink>*/}

                        <p
                            className={s.link}
                            onClick={() => openExternal("https://elician.ru/shop/donate")}
                        >
                            <Crown/> Привилегии <ExternalLink/>
                        </p>

                        <p
                            className={s.link + " " + s.forum}
                            onClick={() => openExternal("https://forum.elician.ru")}
                        >
                            <Friends/> Форум <ExternalLink/>
                        </p>

                        <NavLink
                            className={(st) =>
                                st.isActive ? s.link + " " + s.active : s.link
                            }
                            to="settings"
                        >
                            <Settings/> Настройки
                        </NavLink>
                    </div>
                </div>
                <div className={s.bottomAside}>
                    {is_updating && (
                        <NavLink
                            to="/downloading"
                            className={(st) =>
                                st.isActive
                                    ? s.link + " " + s.download + " " + s.active
                                    : s.link + " " + s.download
                            }
                        >
                            <Download/> Загрузка
                            {!isNaN(percent) && isFinite(percent) && (
                                <div className={s.percent}>{percent.toFixed(0)}%</div>
                            )}
                        </NavLink>
                    )}

                    <p onClick={open} className={s.link + " " + s.logout}>
                        <Logout/> Выйти из аккаунта
                    </p>
                </div>
            </aside>
            <div className={s.content}>
                <Outlet/>
            </div>
        </div>
    );
};
