import {Link, useNavigate, useParams} from "react-router-dom";

import {$update_info, set_update_info} from "@/features/common/store";
import {API_URL} from "@/shared/config";
import {useConfirmModal} from "@/shared/libs/hooks/useConfirmModal.ts";
import {decl} from "@/shared/libs/string/decl";
import {Button, ParallaxTop} from "@/shared/ui";
import {Close, Develop, DownArrow, Play, Settings} from "@/shared/ui/assets";
import {useEvent, useStore, useUnit} from "effector-react";
import {createRef, useEffect, useState} from "react";
import s from "./ModPack.module.css";
import {clsx} from "clsx";
import {getModpackSingleQuery} from "@/pages/ModPack/model.ts";
import {getPlatformType} from "@/shared/libs/string/getPlatformType.ts";
import {getPlatformArch} from "@/shared/libs/string/getPlatformArch.ts";

const {ipcRenderer} = window.require("electron");

export const ModPack = () => {
    const {server} = useParams();

    const [is_open, set_is_open] = useState(false);
    const [is_open_dev, set_is_open_dev] = useState(false);
    const [is_shifting, set_is_shifting] = useState(false);
    const [is_pre_updating, set_is_pre_updating] = useState(false);

    const handleOpenGame = (res: any) => {
        set_is_open_dev(res.is_open_dev);
        set_is_open(res.is_open);
    };

    useEffect(() => {
        ipcRenderer.invoke("get-client-info", server).then(handleOpenGame);
    }, [server]);

    const {data} = useUnit(getModpackSingleQuery);

    const {is_updating} = useStore($update_info);
    const setUpdate = useEvent(set_update_info);

    const open = useConfirmModal({
        content: (error: any) => (
            <p>
                При попытке запустить клиент произошла ошибка: <br/>
                <br/>
                {error.message}
            </p>
        ),
        acceptName: "Понятно",
        title: "Не удалось запустить клиент",
        allow_decline: false,
    });

    useEffect(() => {
        ipcRenderer.on("client-state-change", (_: any, res: any) =>
            handleOpenGame(res),
        );

        getModpackSingleQuery.start({
            mod_pack_name: server,
            os_type: getPlatformType(),
            os_arch: getPlatformArch(),
        });

        ipcRenderer.on("client-start-errored", (_: any, error: any) => {
            set_is_pre_updating(false);

            console.error("Ошибка при запуске клиента: " + error.message);
            console.error(error);

            open(error);

            setUpdate({
                is_updating: false,
            });
        });

        document.addEventListener("keydown", (e) => {
            if (e.shiftKey) set_is_shifting(true);
            return true;
        });

        document.addEventListener("keyup", () => {
            set_is_shifting(false);
        });
    }, []);

    const navigate = useNavigate();

    const close = (is_dev: boolean) =>
        ipcRenderer.send("close-client", server, is_dev);
    const start = (is_dev: boolean) => {
        set_is_pre_updating(true);
        ipcRenderer.send("download-client", server, is_dev);
    };

    const ref = createRef<HTMLDivElement>();

    const getPlayTime = (t: number) => {
        t = Number(t);
        if (t === 0) return "Не заходил(а)";
        if (t < 3600)
            return (
                (t / 60).toFixed(0) + decl(t / 60, [" минута", " минуты", " минут"])
            );
        return (t / 3600).toFixed(0) + decl(t / 3600, [" час", " часа", " часов"]);
    };

    return (
        data && (
            <div className={s.wrapper} ref={ref}>
                <ParallaxTop
                    parentRef={ref}
                    height={215}
                    image={
                        API_URL +
                        "picture.view?h=600&is_webp=true&webp_quality=50&hash=" +
                        data.image_hash
                    }
                >
                    <h1>{data.slog}</h1>
                    <h3>{data.name}</h3>
                </ParallaxTop>

                <main className={s.main}>
                    <Link className={s.back} to={"/mod-packs"}>
                        <DownArrow/> Назад
                    </Link>

                    <h2 className={s.topName}>
                        {data.name} {data.version}
                    </h2>

                    <div className={s.stats}>
                        <div className={s.statCard}>
                            <h4>Последний вайп</h4>
                            <p>{data.last_vipe}</p>
                        </div>

                        <div className={s.statCard}>
                            <h4>Время в игре</h4>
                            <p>{getPlayTime(data.play_time)}</p>
                        </div>

                        <div className={s.statCard}>
                            <h4>Последний запуск</h4>
                            <p>{data.last_login}</p>
                        </div>
                    </div>

                    <p className={s.desc}>{data.about}</p>

                    <div className={s.buttonWrapper}>
                        {is_open && !is_shifting ? (
                            <Button
                                className={clsx(s.startButton, s.closeButton)}
                                onClick={() => close(false)}
                            >
                                <Close/> закрыть
                            </Button>
                        ) : (
                            <Button
                                loading={is_pre_updating}
                                disabled={is_updating}
                                className={s.startButton}
                                onClick={() => start(false)}
                            >
                                <Play/> {is_open ? "открыть" : "играть"}
                            </Button>
                        )}

                        <Button
                            disabled={is_pre_updating || is_updating}
                            onClick={() => navigate("settings")}
                            className={s.settingsButton}
                        >
                            <Settings/>
                        </Button>

                        {data?.client?.is_have_dev && data?.client?.is_have_dev_rights && (
                            <Button
                                onClick={() =>
                                    is_open_dev && !is_shifting ? close(true) : start(true)
                                }
                                disabled={is_pre_updating || is_updating}
                                className={clsx(s.settingsButton, s.developButton)}
                            >
                                {is_open_dev && !is_shifting ? <Close/> : <Develop/>}
                            </Button>
                        )}
                    </div>
                </main>
            </div>
        )
    );
};
