import {Modal} from "../Modal";
import {SetStateAction, useEffect, useState} from "react";
import {SmileJoyful, SmileNeutral, SmileSad, Success} from "../../assets";

import s from "./FeedbackModal.module.css";
import {Button, CheckBox, TextArea} from "@/shared/ui";
import {$feedback} from "@/features/feedback/store";
import {useStore, useUnit} from "effector-react";
import {clsx} from "clsx";
import {sendFeedbackModalQuery} from "./model.ts";

interface FeedbackModalProps {
    is_open?: boolean;
    handler?: any;
}

export const FeedbackModal = ({is_open, handler}: FeedbackModalProps) => {
    const [smile, set_smile] = useState(0);
    const [details, set_details] = useState("");
    const [particular, set_particular] = useState<string[]>([]);

    const {data, pending} = useUnit(sendFeedbackModalQuery);

    // const feedback = useStore($feedback);

    const handleSubmit = (e: { preventDefault: () => void }) => {
        e.preventDefault();

        sendFeedbackModalQuery.start({
            smile: smile,
            details: details,
            mod_pack_name: is_open,
            particular: particular,
        });
    };

    const changeBox = (title: string) => {
        if (particular.includes(title)) {
            set_particular(particular.filter((val) => val !== title));
        } else {
            set_particular([...particular, title]);
        }
    };

    useEffect(() => {
        if (data) {
            set_smile(0);
            setTimeout(() => {
                sendFeedbackModalQuery.reset();
                handler(false);
            }, 1000);
        }
    }, [data]);

    const set_emoji = (smile_type: SetStateAction<number>) => {
        if (pending) return;
        set_smile(smile_type);
    };

    return (
        <Modal
            additional_height={smile ? 0 : 50}
            allow_close_blackout={false}
            isOpen={Boolean(is_open)}
            style={{marginBottom: 0, padding: "20px"}}
            width={520}
            height={data ? 300 : smile ? 511 : 200}
            onClose={() => handler(false)}
        >
            {data ? (
                <div className={s.success}>
                    <Success/>
                    <h3>Спасибо!</h3>
                    <p>Мнение игроков очень важно для нас.</p>
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <h3>Как вам {is_open} сегодня?</h3>

                    <div className={s.smiles}>
                        <div
                            onClick={() => set_emoji(1)}
                            className={clsx(s.joyful, smile === 1 && s.selected)}
                        >
                            <SmileJoyful/>
                        </div>
                        <div
                            onClick={() => set_emoji(2)}
                            className={clsx(s.neutral, smile === 2 && s.selected)}
                        >
                            <SmileNeutral/>
                        </div>
                        <div
                            onClick={() => set_emoji(3)}
                            className={clsx(s.sad, smile === 3 && s.selected)}
                        >
                            <SmileSad/>
                        </div>
                    </div>

                    {smile ? (
                        <div>
                            <h3>Почему сделали такой выбор?</h3>

                            {smile === 1 ? (
                                <div className={s.checkboxes}>
                                    <CBox title="Классно провёл(а) время" change={changeBox}/>
                                    <CBox title="Нравится сервер и его идеи" change={changeBox}/>
                                    <CBox title="Дружелюбное сообщество" change={changeBox}/>
                                </div>
                            ) : null}

                            {smile === 2 ? (
                                <div className={s.checkboxes}>
                                    <CBox title="Встречал(а) много багов" change={changeBox}/>
                                    <CBox title="Сервер или сборка тормозит" change={changeBox}/>
                                    <CBox
                                        title="Не ясно что делать, мало информации"
                                        change={changeBox}
                                    />
                                </div>
                            ) : null}

                            {smile === 3 ? (
                                <div className={s.checkboxes}>
                                    <CBox title="Не смог попасть на сервер" change={changeBox}/>
                                    <CBox
                                        title="Не понравилась идея сервера"
                                        change={changeBox}
                                    />
                                    <CBox title="Злое сообщество" change={changeBox}/>
                                </div>
                            ) : null}

                            <h3>Расскажите подробнее</h3>

                            <TextArea
                                disabled={pending}
                                onChange={(e) => set_details(e.target.value)}
                                value={details}
                                overlayClassName={s.areaWrapper}
                                className={s.area}
                                placeholder="Необязательно, расскажите об опыте или предложите что-то новое"
                            />

                            <div className={s.buttonWrapper}>
                                <Button
                                    loading={pending}
                                    className={s.button}
                                    secondary={true}
                                    type="submit"
                                >
                                    Отправить
                                </Button>
                            </div>
                        </div>
                    ) : null}
                </form>
            )}
        </Modal>
    );
};

interface CBoxProps {
    title: string;
    change: (value: string) => void;
}

const CBox = ({title, change}: CBoxProps) => {
    const feedback = useStore($feedback);

    return (
        <CheckBox
            onChange={() => change(title)}
            disabled={!feedback.isLoaded}
            disablePadding={true}
            placeholder={title}
        />
    );
};
