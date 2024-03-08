import { useEffect, useState } from "react";
import s from "./Downloading.module.css";
import { Button, CheckBox } from "@/shared/ui";
import { useEvent, useStore } from "effector-react";
import { $update_info, set_update_info } from "@/features/common/store";
import { Bar } from "react-chartjs-2";

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";

const { ipcRenderer } = window.require("electron");

export const Downloading = () => {
  const setUpdate = useEvent(set_update_info);
  const { step, title, mod_pack_name } = useStore<any>($update_info);

  const [total, set_total] = useState(0);
  const [downloaded, set_downloaded] = useState(0);
  // @ts-ignore
  const [processed, set_processed] = useState(0);
  const [percentage_downloading, set_percentage_downloading] = useState(0);
  const [percentage_processing, set_percentage_processing] = useState(0);
  const [speed, set_speed_downloading] = useState(0);

  const [chart_downloading, set_chart_downloading] = useState(
    [...Array(60)].map(() => 0),
  );

  const getSpeedFormat = (speed: any) => {
    return (speed / 1048576).toFixed(1);
  };

  useEffect(() => {
    ipcRenderer.send("set-property", "enter_game_after_update", true);

    ipcRenderer.on(
      "updating-client-event",
      (
        _: any,
        data: {
          total: any;
          downloaded: any;
          processed: any;
          speed_downloading: any;
        },
      ) => {
        if (data?.total !== undefined) set_total(data.total);
        if (data?.downloaded !== undefined) set_downloaded(data.downloaded);
        if (data?.processed !== undefined) set_processed(data.processed);
        if (data?.speed_downloading !== undefined)
          set_speed_downloading(data.speed_downloading);

        if (
          //@ts-ignore
          getSpeedFormat(data?.speed_downloading) !==
          chart_downloading[chart_downloading.length - 1]
        ) {
          let arr_downloading = chart_downloading;
          arr_downloading.shift();
          arr_downloading.push(Number(getSpeedFormat(data?.speed_downloading)));

          set_chart_downloading(arr_downloading);
        }

        set_percentage_downloading(data?.downloaded / data?.total);
        set_percentage_processing(data?.processed / data?.total);
      },
    );
  }, []);

  const [open_after, set_open_after] = useState(true);

  const getTitle = (bytes: number, fraction = 0) => {
    if (bytes > 1572864) {
      return (bytes / 1048576).toFixed(fraction) + " MB";
    }

    return (bytes / 1024).toFixed(0) + " KB";
  };

  ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    BarElement,
    Tooltip,
  );

  return (
    <div className={s.overlay}>
      <h3>{title ?? "Проверка загруженных файлов"}</h3>

      <div>
        {step === 2 && total > 0 ? (
          <p className={s.downloaded}>
            Загружено {getTitle(downloaded)} из {getTitle(total)},{" "}
            {getTitle(speed, 1)}/s
          </p>
        ) : (
          <p className={s.downloaded}>
            Подождите, пока мы проверим игровые файлы
          </p>
        )}

        <div className={s.progress}>
          {step === 2 && total > 0 ? (
            <div
              className={s.line}
              style={{ transform: "scaleX(" + percentage_downloading + ")" }}
            />
          ) : (
            <div className={s.line + " " + s.lineLoader} />
          )}
        </div>

        <div className={s.progress}>
          <div
            className={s.line + " " + s.processed}
            style={{
              transform:
                "scaleX(" + (step === 2 ? percentage_processing : 0) + ")",
            }}
          />
        </div>

        <div className={s.chart}>
          <h3>Скорость загрузки</h3>

          <Bar
            data={{
              labels: chart_downloading.map(() => ""),
              datasets: [
                {
                  label: "Скорость загрузки",
                  data: chart_downloading,
                  backgroundColor: "#33C767",
                  borderWidth: 0,
                  // @ts-ignore
                  tension: 0.3,
                },
              ],
            }}
            type="scale"
            options={{
              maintainAspectRatio: false,
              animation: false,
              // @ts-ignore
              legend: false,
              scales: {
                y: {
                  grace: "15%",
                  beginAtZero: true,
                },
              },
            }}
          />
        </div>

        <CheckBox
          disablePadding
          value={open_after}
          onChange={() => {
            set_open_after(!open_after);
            ipcRenderer.send(
              "set-property",
              "enter_game_after_update",
              !open_after,
            );
          }}
          placeholder="Открыть игру по завершении"
        />

        <div className={s.wrapperButton}>
          <Button
            className={s.button}
            secondary
            errored
            onClick={() => {
              ipcRenderer.invoke("stop-downloading", mod_pack_name).then(() => {
                setUpdate({ is_updating: false });
              });
            }}
          >
            Отменить загрузку
          </Button>
        </div>
      </div>
    </div>
  );
};
