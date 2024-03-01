// hello.cc
#include <node.h>
#include <inttypes.h>
#include <stdio.h>
#include <string>
#include "cpp/discord.h"
#include <map>

discord::Core *core{};

namespace demo {

    using v8::FunctionCallbackInfo;
    using v8::Isolate;
    using v8::Local;
    using v8::Object;
    using v8::String;
    using v8::Value;
    using v8::Number;
    using v8::Boolean;

    int64_t S64(const char *s) {
        int64_t i;
        char c;
        int scanned = sscanf(s, "%"
        SCNd64
        "%c", &i, &c);
        if (scanned == 1) return i;
        if (scanned > 1) {
            // TBD about extra data found
            return i;
        }
        // TBD failed to scan;
        return 0;
    }

    void Create(const FunctionCallbackInfo <Value> &args) {

        Isolate *isolate = args.GetIsolate();
        v8::String::Utf8Value clientArg(isolate, args[0]);
        std::string client_id(*clientArg);

        discord::Result result = discord::Core::Create(
                S64(client_id.c_str()),
                DiscordCreateFlags_NoRequireDiscord,
                &core);

        if (result != discord::Result::Ok) {
          args.GetReturnValue().Set(String::NewFromUtf8(isolate, "").ToLocalChecked());
        } else {
          args.GetReturnValue().Set(String::NewFromUtf8(isolate, "success").ToLocalChecked());
        }

    }

    void Activity(const FunctionCallbackInfo <Value> &args) {

        Isolate *isolate = args.GetIsolate();

        v8::String::Utf8Value argsJson(isolate, args[0]);
        std::string data(*argsJson);

        std::map <std::string, std::string> values;
        bool openString = false;

        bool isValue = false;
        std::string value = "";
        std::string key = "";
        for (int i = 0; i < data.size(); i++) {
            if (data[i] == '"') {
                if (openString) {
                    openString = false;
                    if (isValue) {
                        values[key] = value;
                        isValue = false;
                        key = "";
                        value = "";
                    } else {
                        isValue = true;
                    }
                } else {
                    openString = true;
                }
                continue;
            }
            if (openString) {
                if (!isValue) {
                    key += data[i];
                } else {
                    value += data[i];
                }
            }
        }

        discord::Activity activity{};
        activity.SetDetails(values["title"].c_str());
        activity.SetState(values["state"].c_str());

        activity.GetAssets().SetLargeImage("largemain");
        activity.GetAssets().SetLargeText("У нас самые продуманные сборки Minecraft! Заходи к нам!");
//         activity.GetAssets().SetSmallImage("smallmain");
//         activity.GetAssets().SetSmallText("Играет где-то, дурачок");

        if (values.find("start_at") != values.end()) {
            activity.GetTimestamps().SetStart((int64_t) atoll(values["start_at"].c_str()));
        }

        if (values.find("party_id") != values.end()) {
            activity.GetParty().SetId(values["party_id"].c_str());

            activity.GetParty().GetSize().SetCurrentSize((int32_t) atoll(values["party_cur_size"].c_str()));
            activity.GetParty().GetSize().SetMaxSize((int32_t) atoll(values["party_max_size"].c_str()));
        }

        activity.SetInstance(true);

        if (values.find("secret_join") != values.end()) {
            activity.GetSecrets().SetJoin(values["secret_join"].c_str());
        }

        if (values.find("secret_match") != values.end()) {
            activity.GetSecrets().SetJoin(values["secret_match"].c_str());
        }

        if (values.find("secret_spectate") != values.end()) {
            activity.GetSecrets().SetJoin(values["secret_spectate"].c_str());
        }

        core->ActivityManager().UpdateActivity(activity, [](discord::Result result) {});

    }

    void Tick(const FunctionCallbackInfo <Value> &args) {

        ::core->RunCallbacks();

    }

    void Initialize(Local <Object> exports) {
        NODE_SET_METHOD(exports, "create", Create);
        NODE_SET_METHOD(exports, "updateActivity", Activity);
        NODE_SET_METHOD(exports, "runCallback", Tick);
    }

    NODE_MODULE(
            NODE_GYP_MODULE_NAME,
            Initialize
    )
}