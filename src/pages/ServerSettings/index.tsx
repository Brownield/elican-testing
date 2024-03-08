import {useParams} from "react-router-dom";

import s from "./ServerSettings.module.css";
import {CheckBox, ContextMenu, MemoryRange} from "@/shared/ui";
import {useEffect, useState} from "react";
import {useUnit} from "effector-react";
import {getSizeText} from "@/shared/libs/string/getSizeText";
import {useConfirmModal} from "@/shared/libs/hooks/useConfirmModal.ts";
import {Folder} from "@/shared/ui/assets";
import {clsx} from "clsx";
import {getModpackSingleQuery} from "@/pages/ModPack/model.ts";
import {getPlatformType} from "@/shared/libs/string/getPlatformType.ts";
import {getPlatformArch} from "@/shared/libs/string/getPlatformArch.ts";

const {ipcRenderer} = window.require("electron");

export const ServerSettings = () => {
    const {server} = useParams();
    const [is_dev, set_is_dev] = useState(false);

    const [settings, setSettings] = useState<any>({});

    const [total_mem, set_total_mem] = useState(0);
    const [folder, set_folder] = useState("");
    const [folder_size, set_folder_size] = useState(0);

    const {data} = useUnit(getModpackSingleQuery);

    useEffect(() => {
        ipcRenderer.invoke("client-settings", server, is_dev).then((res: any) => {
            setSettings(res);
            set_marks(res.optionals ?? {});
        });
    }, [server, is_dev]);

    useEffect(() => {
        getModpackSingleQuery.start({
            mod_pack_name: server,
            os_type: getPlatformType(),
            os_arch: getPlatformArch(),
        });

        ipcRenderer
            .invoke(
                "get-folder-info",
                data.client[is_dev ? "dev" : "main"]?.folder_name,
            )
            .then((data: any) => {
                set_folder(data.folder);
                set_folder_size(data.size);
            });

        ipcRenderer
            .invoke("get-total-memory", server, is_dev)
            .then((memory: any) => {
                set_total_mem(memory);
            });
    }, [is_dev, server]);

    const setValue = (name: string, value: any) => {
        const new_settings = {
            ...settings,
            [name]: value,
        };
        setSettings(new_settings);
        ipcRenderer.send("set-client-settings", server, is_dev, new_settings);
    };

    const [marks, set_marks] = useState<any>({});

    const onClick = (optional: any) => {
        let new_mark = !(optional.name in marks
            ? marks[optional.name]
            : optional.mark);

        let new_marks = {
            ...marks,
            [optional.name]: new_mark,
        };

        if (optional.conflictFile?.length > 0)
            for (const conflict_object of optional.conflictFile) {
                new_marks = {
                    ...new_marks,
                    [conflict_object.name]: false,
                };
            }

        if (optional.dependenciesFile?.length > 0 && new_mark)
            for (const dependency_object of optional.dependenciesFile) {
                new_marks = {
                    ...new_marks,
                    [dependency_object.name]: true,
                };
            }

        set_marks(new_marks);
        setValue("optionals", new_marks);
    };

    const open = useConfirmModal({
        content: (
            <p>
                Вы уверены что хотите удалить папку клиента {server}? <br/>
                <br/>
                Вам придётся заново загружать все данные.
            </p>
        ),
        onAccept: () => {
            ipcRenderer.send("rm-dir", folder);
            set_folder_size(0);
        },
    });

    return (
        data && (
            <div className={s.container}>
                <div className={s.contextMenu}>
                    <ContextMenu
                        toBack={"/mod-packs/" + server}
                        points={[
                            {
                                event: () => set_is_dev(false),
                                active: !is_dev,
                                name: "Основные",
                            },
                            {
                                event: () => set_is_dev(true),
                                active: is_dev,
                                name: "Клиент разработки",
                                disable:
                                    !data?.client?.is_have_dev ||
                                    !data?.client?.is_have_dev_rights,
                            },
                        ]}
                    />

                    <div
                        onClick={() => ipcRenderer.send("view-folder", folder)}
                        className={s.quickFolder}
                    >
                        <Folder/>
                    </div>
                </div>

                <h3>
                    Настройки {is_dev ? "dev " : ""} сборки {server}
                </h3>

                <MemoryRange
                    limit={total_mem}
                    value={settings.memory}
                    onChange={(e) => setValue("memory", Number(e.target.value))}
                />

                <CheckBox
                    value={settings.debug_mode}
                    onChange={() => setValue("debug_mode", !settings.debug_mode)}
                    placeholder="Debug режим"
                />

                <CheckBox
                    value={settings.fullscreen}
                    onChange={() => setValue("fullscreen", !settings.fullscreen)}
                    placeholder="Запускать в полном экране"
                />

                <h3 className={s.title}>Опциональные моды</h3>

                {data.client[is_dev ? "dev" : "main"].optionals
                    .filter((o: any) => o.visible)
                    .map((optional: any) => (
                        <div
                            key={optional.name}
                            style={{
                                marginLeft: ((optional.subTreeLevel ?? 1) - 1) * 15 + "px",
                            }}
                            className={s.optional}
                        >
                            <CheckBox
                                disablePadding
                                value={
                                    optional.name in marks ? marks[optional.name] : optional.mark
                                }
                                onChange={() => onClick(optional)}
                            />
                            <div>
                                <h4 onClick={() => onClick(optional)}>{optional.name}</h4>
                                <p>{optional.info}</p>
                            </div>
                        </div>
                    ))}

                <h3 className={s.title}>Каталог клиента</h3>

                <p className={s.dataSize}>Размер данных: {getSizeText(folder_size)}</p>

                <div className={s.folderWrapper}>
                    <p
                        className={clsx(s.folder, s.folderItem)}
                        onClick={() => ipcRenderer.send("view-folder", folder)}
                    >
                        {folder}
                    </p>

                    {folder_size > 0 && (
                        <div onClick={open} className={clsx(s.clearData, s.folderItem)}>
                            Очистить
                        </div>
                    )}
                </div>
            </div>
        )
    );
};
