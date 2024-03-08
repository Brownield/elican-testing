import {useStore} from "effector-react";
import {AccountTemplate} from "@/pages/Account";
import {useEffect} from "react";
import {Route, Routes, To, useNavigate} from "react-router-dom";
import {$common} from "@/features/common/store";
import {Channel} from "@/pages/Channel";
import {ChannelNotExist} from "@/pages/Channel/UI/organisms/ChannelNotExist";
import {Downloading} from "@/pages/Downloading";
import {Login} from "@/pages/Login";
import {ModPack} from "@/pages/ModPack";
import {ModPacks} from "@/pages/ModPacks";
import {ServerSettings} from "@/pages/ServerSettings";
import {Settings} from "@/pages/Settings";
import {Skin} from "@/pages/Skin";
import {MainLoader} from "@/shared/ui";
import {Aside} from "@/shared/ui/templates/Aside";
import {Clean} from "@/shared/ui/templates/Clean";
import {Main} from "@/shared/ui/templates/Main";
import {MessengerTemplate} from "@/shared/ui/templates/MessengerTemplate";
import {ServerTemplate} from "@/shared/ui/templates/ServerTemplate";

const {ipcRenderer} = window.require("electron");

export const Routing = () => {
    const {result, isLoaded} = useStore<any>($common);

    const navigate = useNavigate();

    useEffect(() => {
        navigate(!result?.access_token ? "/login" : "/mod-packs");
    }, [isLoaded, result?.access_token]);

    useEffect(() => {
        ipcRenderer.on("route", (_: any, url: To) => navigate(url));
    });

    return (
        <>
            <MainLoader isLoaded={isLoaded}/>
            {isLoaded ? (
                <Routes>
                    <Route path="/" element={<Main/>}>
                        {result?.access_token ? (
                            <Route path="/" element={<Aside/>}>
                                <Route path="account" element={<AccountTemplate/>}/>
                                <Route path="skin" element={<Skin/>}/>
                                <Route path="downloading" element={<Downloading/>}/>

                                <Route path="mod-packs/*">
                                    <Route index element={<ModPacks/>}/>

                                    <Route path=":server/*" element={<ServerTemplate/>}>
                                        <Route index element={<ModPack/>}/>
                                        <Route path="settings" element={<ServerSettings/>}/>
                                    </Route>
                                </Route>

                                <Route path="settings" element={<Settings/>}/>
                            </Route>
                        ) : null}

                        <Route path="/" element={<Clean/>}>
                            <Route path="messenger/*" element={<MessengerTemplate/>}>
                                <Route index element={<ChannelNotExist/>}/>
                                <Route path=":channel" element={<Channel/>}/>
                            </Route>
                        </Route>

                        <Route path="login" element={<Login/>}/>
                    </Route>
                </Routes>
            ) : null}
        </>
    );
};
