import { Link } from "react-router-dom";

import s from "./ModPackCard.module.css";
import { Circle, ServerStatusLap } from "@/shared/ui";

interface ModPackCardProps {
  mod_pack: any;
}

export const ModPackCard = ({ mod_pack }: ModPackCardProps) => {
  const getColor = (mp: { status: number; color: any }) => {
    if (mp.status === 2) return "#fc3549";
    if (mp.status === 3) return "#FF9F40";
    return mp.color;
  };

  const getPlaceholder = (mp: { status: number; online: { current: any } }) => {
    if (mp.status === 2) return "off";
    if (mp.status === 3) return "rel";
    return mp.online.current;
  };

  const getPercent = (mp: {
    status: number;
    online: { current: number; maximum: any };
  }) => {
    if (mp.status !== 1) return 0;
    return (mp.online.current / (mp.online.maximum ?? 1)) * 100;
  };

  return (
    <Link to={"/mod-packs/" + mod_pack.name} className={s.card}>
      <div className={s.infoBlock}>
        <Circle
          text={getPlaceholder(mod_pack)}
          color={getColor(mod_pack)}
          percent={getPercent(mod_pack)}
        />

        <div>
          <h3>{mod_pack.name}</h3>
          <p className={s.type}>
            {mod_pack.type?.title} {mod_pack.version}
          </p>
        </div>
      </div>

      {mod_pack.servers.length > 1 ? (
        <div className={s.servers}>
          {mod_pack.servers.map((server: any) => (
            <div key={server.id} className={s.server}>
              <ServerStatusLap status={server.status} />
              <p>
                {mod_pack.short} {server.postfix}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </Link>
  );
};
