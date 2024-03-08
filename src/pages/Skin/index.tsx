import {useEffect, useState} from "react";

import s from "./SkinPage.module.css";
import {Button, Dropzone, Preloader} from "@/shared/ui";
import {nanoid} from "@/shared/libs/string/nanoid";
import {clsx} from "clsx";
import {dl} from "@/shared/libs/string/dl";
import {API_URL} from "@/shared/config";
import {$common} from "@/features/common/store";
import {
  buyCloakQuery,
  changeSkinTypeQuery,
  deleteCloakQuery,
  getSkinPageQuery,
  uploadCloakQuery,
  uploadSkinQuery,
} from "./model.ts";
import {useUnit} from "effector-react";
import {useConfirmModal} from "@/shared/libs/hooks/useConfirmModal.ts";
import {useQueryError} from "@/shared/libs/hooks/useQueryError.ts";

export const Skin = () => {
    const {result} = useUnit<any>($common);

    const [salt, setSalt] = useState(nanoid());

    const {data} = useUnit(getSkinPageQuery);
    const {pending: pendingBuyCloak} = useUnit(buyCloakQuery);
    const {pending: pendingDeleteCloak, data: dataDeleteCloak} =
        useUnit(deleteCloakQuery);

    const {
        pending: pendingUploadSkin,
        data: dataUploadSkin,
        error: errorUploadSkin,
    } = useUnit(uploadSkinQuery);
    const {pending: pendingUploadCloak, data: dataUploadCloak} =
        useUnit(uploadCloakQuery);

    const {isError, message} = useQueryError(uploadCloakQuery);

    const upload = (file: any, uploader: any) => {
        let data = new FormData();
        data.append("file", file, file.name);

        uploader(data);
    };

    const open = useConfirmModal({
        content: (
            <p>
                Обратите внимание, с вашего аккаунта спишется{" "}
                {dl("{0} монета", "{0} монеты", "{0} монет", data?.price)}. Вы уверены
                что хотите продолжить?
            </p>
        ),
        onAccept: () => buyCloakQuery.start(),
        title: "Не удалось запустить клиент",
        allow_decline: false,
    });

    useEffect(() => {
        setSalt(nanoid());
        getSkinPageQuery.start();
    }, [dataUploadCloak, dataUploadSkin, dataDeleteCloak]);

    return (
        data && (
            <div className={s.overlay}>
                <h3 className={s.title}>Установка скина</h3>

                <p className={s.descTitle}>
                    Обратите внимание, расширение файла может быть только PNG. Формат
                    скина (Alex или Steve) поможет выбрать правильное отображение скина.
                </p>

                <div className={s.skinUpload}>
                    {!pendingUploadSkin ? (
                        <div className={s.uploadBlock}>
                            <div className={s.dropzone}>
                                <div className={s.format}>
                                    <p
                                        onClick={() =>
                                            data.format !== 1 && changeSkinTypeQuery.start(1)
                                        }
                                        className={clsx(s.card, data.format === 1 && s.active)}
                                    >
                                        Alex
                                    </p>
                                    <p
                                        onClick={() =>
                                            data.format !== 2 && changeSkinTypeQuery.start(2)
                                        }
                                        className={clsx(s.card, data.format === 2 && s.active)}
                                    >
                                        Steve
                                    </p>
                                </div>
                                <Dropzone
                                    onChange={(file) => upload(file, uploadSkinQuery.start)}
                                />
                            </div>
                            {dataUploadSkin && (
                                <p className={s.success}>{dataUploadSkin.result}</p>
                            )}
                            {errorUploadSkin ? (
                                <p className={s.error}>{(errorUploadSkin as Error).message}</p>
                            ) : null}
                        </div>
                    ) : (
                        <Preloader/>
                    )}

                    <div className={s.skinBlock}>
                        <img
                            alt={"Skin player: " + result.session.username}
                            src={
                                API_URL +
                                "user.skin?id=" +
                                result.session.id +
                                "&mode=1&fields=noClock&hands=" +
                                Number(data.format + 2) +
                                "&salt=" +
                                salt
                            }
                        />
                        <hr/>
                        <img
                            alt={"Skin player: " + result.session.username}
                            src={
                                API_URL +
                                "user.skin?id=" +
                                result.session.id +
                                "&mode=2&fields=noClock&hands=" +
                                Number(data.format + 2) +
                                "&salt=" +
                                salt
                            }
                        />
                    </div>
                </div>

                <h3 className={s.title} style={{marginTop: "15px"}}>
                    Добавление плаща
                </h3>
                {!data.can_set_cloak ? (
                    <>
                        <p className={s.descTitle}>
                            Вы можете купить возможность устанавливать плащи за{" "}
                            {dl("{0} монета", "{0} монеты", "{0} монет", data.price)}
                        </p>
                        <Button
                            loading={pendingBuyCloak}
                            onClick={open}
                            className={s.buyCloak}
                        >
                            Купить за{" "}
                            {dl("{0} монета", "{0} монеты", "{0} монет", data.price)}
                        </Button>
                    </>
                ) : (
                    <>
                        <p className={s.descTitle}>
                            Вы можете загрузить игровой плащ, он будет отображаться в игре на
                            всех серверах
                        </p>

                        <div className={s.skinUpload}>
                            {!pendingUploadCloak ? (
                                <div className={s.uploadBlock}>
                                    <div className={s.dropzone}>
                                        <Dropzone
                                            onChange={(file) => upload(file, uploadCloakQuery.start)}
                                            texts={[
                                                "Отпустите файл сюда...",
                                                "Переместите плащ сюда или нажмите для выбора",
                                                "Выбран файл",
                                            ]}
                                        />
                                        {data?.isHaveCloak && !pendingDeleteCloak && (
                                            <Button
                                                secondary
                                                errored
                                                className={s.delete}
                                                onClick={deleteCloakQuery.start}
                                            >
                                                Удалить
                                            </Button>
                                        )}
                                    </div>
                                    {dataUploadCloak && (
                                        <p className={s.success}>{dataUploadCloak.result}</p>
                                    )}
                                    {isError && <p className={s.error}>{message}</p>}
                                </div>
                            ) : (
                                <Preloader/>
                            )}
                            <div className={s.skinBlock}>
                                <img
                                    alt={"Skin with clock player: " + result.session.username}
                                    src={
                                        API_URL +
                                        "user.skin?id=" +
                                        result.session.id +
                                        "&mode=2&hands=" +
                                        Number(data.format + 2) +
                                        "&salt=" +
                                        salt
                                    }
                                />
                            </div>
                        </div>
                    </>
                )}
            </div>
        )
    );
};
