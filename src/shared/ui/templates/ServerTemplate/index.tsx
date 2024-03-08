import { useEffect } from "react";
import { Outlet, useParams } from "react-router-dom";
import { getModpackSingleQuery } from "@/pages/ModPack/model.ts";
import { getPlatformType } from "@/shared/libs/string/getPlatformType.ts";
import { getPlatformArch } from "@/shared/libs/string/getPlatformArch.ts";

export const ServerTemplate = () => {
  const { server } = useParams();

  useEffect(() => {
    getModpackSingleQuery.start({
      mod_pack_name: server,
      os_type: getPlatformType(),
      os_arch: getPlatformArch(),
    });
    return () => getModpackSingleQuery.reset();
  }, [server]);

  return <Outlet />;
};
