{
  "dll_files": [
    "D:\\GitHub\\ElicianClient\\electron\\sdk\\lib\\x86_64\\discord_game_sdk.dll",
    "/Users/dmitrijsidorov/Documents/GitHub/ElicianClient/electron/sdk/lib/aarch64/discord_game_sdk.dylib"
  ],
  "targets": [
    {
      "target_name": "dsdk",
      "conditions": [
        [
          "OS==\"mac\"",
          {
            "link_settings": {
              "libraries": [
                "/Users/dmitrijsidorov/Documents/GitHub/ElicianClient/electron/sdk/lib/aarch64/discord_game_sdk.dylib"
              ]
            },
            "copies": [
              {
                "destination": "<(module_root_dir)/build/Release/",
                "files": [
                  "/Users/dmitrijsidorov/Documents/GitHub/ElicianClient/electron/sdk/lib/aarch64/discord_game_sdk.bundle",
                  "/Users/dmitrijsidorov/Documents/GitHub/ElicianClient/electron/sdk/lib/aarch64/discord_game_sdk.dylib"
                ]
              }
            ]
          }
        ],
        [
          "OS==\"win\"",
          {
            "link_settings": {
              "libraries": [
                "D:\\GitHub\\ElicianClient\\electron\\sdk\\lib\\x86_64\\discord_game_sdk.dll.lib"
              ]
            },
            "copies": [
              {
                "destination": "<(module_root_dir)/build/Release/",
                "files": [
                  "D:\\GitHub\\ElicianClient\\electron\\sdk\\lib\\x86_64\\discord_game_sdk.dll",
                  "D:\\GitHub\\ElicianClient\\electron\\sdk\\lib\\x86_64\\discord_game_sdk.dll.lib"
                ]
              }
            ]
          }
        ],
        [
          "OS==\"linux\"",
          {
            "link_settings": {
              "libraries": [
                "/Users/dmitrijsidorov/Documents/GitHub/ElicianClient/electron/sdk/lib/aarch64/discord_game_sdk.bundle"
              ]
            }
          }
        ]
      ],
      "sources": [
        "electron/sdk/cpp/types.h",
        "electron/sdk/cpp/types.cpp",
        "electron/sdk/cpp/application_manager.h",
        "electron/sdk/cpp/application_manager.cpp",
        "electron/sdk/cpp/user_manager.h",
        "electron/sdk/cpp/user_manager.cpp",
        "electron/sdk/cpp/image_manager.h",
        "electron/sdk/cpp/image_manager.cpp",
        "electron/sdk/cpp/activity_manager.h",
        "electron/sdk/cpp/activity_manager.cpp",
        "electron/sdk/cpp/relationship_manager.h",
        "electron/sdk/cpp/relationship_manager.cpp",
        "electron/sdk/cpp/lobby_manager.h",
        "electron/sdk/cpp/lobby_manager.cpp",
        "electron/sdk/cpp/network_manager.h",
        "electron/sdk/cpp/network_manager.cpp",
        "electron/sdk/cpp/overlay_manager.h",
        "electron/sdk/cpp/overlay_manager.cpp",
        "electron/sdk/cpp/storage_manager.h",
        "electron/sdk/cpp/storage_manager.cpp",
        "electron/sdk/cpp/store_manager.h",
        "electron/sdk/cpp/store_manager.cpp",
        "electron/sdk/cpp/voice_manager.h",
        "electron/sdk/cpp/voice_manager.cpp",
        "electron/sdk/cpp/achievement_manager.h",
        "electron/sdk/cpp/achievement_manager.cpp",
        "electron/sdk/cpp/event.h",
        "electron/sdk/cpp/ffi.h",
        "electron/sdk/cpp/discord.h",
        "electron/sdk/cpp/core.h",
        "electron/sdk/cpp/core.cpp",
        "electron/sdk/dsdk.cc"
      ]
    }
  ]
}