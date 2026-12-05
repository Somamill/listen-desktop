# listen. for qBittorrent

Open Groove light and dark themes share the listen. porcelain, cobalt and navy-slate palette. They style qBittorrent’s Qt desktop controls and transfer list. The WebUI and native macOS window chrome use their own appearance.

Select `listen-light.qbtheme` or `listen-dark.qbtheme` in qBittorrent → Preferences → Behavior → Use custom UI theme, then restart qBittorrent. Switching light/dark is manual. Disable that checkbox to restore the original theme. No network or proxy settings are changed.

Build with Qt 6: `rcc --binary light/resources.qrc -o listen-light.qbtheme` (and likewise for dark). Editable sources are included. See [official theme documentation](https://github.com/qbittorrent/qBittorrent/wiki/Create-custom-themes-for-qBittorrent).
