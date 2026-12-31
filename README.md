# listen.

Independent Apple silicon Mac audiobook catalogue and discovery app with local library and external client handoff.

[Mac releases](https://github.com/Somamill/listen-desktop/releases) · [Open an issue](https://github.com/Somamill/listen-desktop/issues)

**Documentation:** English · [日本語](OVERVIEW.ja.md) · [Deutsch](OVERVIEW.de.md)

<img src="listen_app/static/images/app-icon.png" width="96" alt="listen. Open Groove icon">

[![Issues: Open](https://img.shields.io/badge/Issues-Open-26374D?style=flat&logo=github&logoColor=white)](https://github.com/Somamill/listen-desktop/issues) [![Reddit: Max on dot.](https://img.shields.io/badge/Reddit-Max%20on%20dot.-AD3000?style=flat&logo=reddit&logoColor=white)](https://www.reddit.com/user/dot-app/)

[Issues](https://github.com/Somamill/listen-desktop/issues) | [Max on Reddit](https://www.reddit.com/user/dot-app/) | [Contact](#contact) | [Support Max on Ko-fi](https://ko-fi.com/somamill)

Audiobook discovery, torrent-client handoff and a local library for macOS.

**Independent from [sovo.](https://apps.apple.com/app/id6834434329), the native Apple audiobook player.** listen. does not install, replace or use sovo.’s library.

![listen. settings in light mode](docs/images/desktop-refresh-settings.png)

*Open Groove settings preview with isolated data.*

[Search](docs/images/open-groove-search.png) · [Dark mode](docs/images/open-groove-downloads.png) · [Matching light and dark qBittorrent desktop themes](extras/qbittorrent/README.md)

## Install

[Download listen. for Apple silicon Macs](https://github.com/Somamill/listen-desktop/releases/latest). The DMG is signed with Developer ID and notarized by Apple. Open it and drag listen. into Applications. Choose the standard build for macOS 13 or later, or the standalone build for the protected built-in engine on macOS 15 or later.

To build the app from source on a Mac:

```sh
git clone https://github.com/Somamill/listen-desktop.git
cd listen-desktop
uv venv --python 3.13
uv pip sync --python .venv/bin/python requirements-macos-arm64.lock
.venv/bin/python scripts/build_macos.py --dmg
```

Open the locally built app, choose a torrent client in Settings, and select a library folder. With the default magnet handoff, any registered magnet-capable client can receive links without a WebUI login. Direct status/health and verified completed-file moves require the configured client integration.

## What it does

- Search catalog editions, filter audiobook languages/categories and rank matching editions by format and metadata.
- The Discover glance shows how many imported books you have manually marked as listening. One click shows those books across Goodreads shelves, with quick links to the local library and Downloads. It is an in-app widget, not a system widget or playback session, and performs no new background requests.
- Bring Goodreads shelves via its independent in-app website session, CSV, Safari or a browser handoff. Goodreads availability and authentication are controlled by Goodreads; this is not a two-way API sync.
- Send chosen downloads to qBittorrent, Transmission, Deluge Web or the default magnet app. No download starts merely from importing a reading list.
- Show live client progress and available peer/seed health. Unknown or unavailable health stays explicit.
- Download locally first. Move completed books to your chosen library only when requested, verify files before removing a managed torrent, and retain pending cleanup across restart. Existing destinations are never overwritten.
- Check official desktop updates automatically once a day while the app runs, or manually from Settings, the Mac menu or `listen-update --check`. Checks never install or execute an update.

Only import or download content you are authorized to use. Catalog requests and Goodreads browsing use their own connections. A torrent proxy is not a VPN, and listen. does not guarantee anonymity or modify system networking.

## Current readiness

The independent source and self-contained arm64 ZIP/DMG build work locally. The Apple silicon DMG is signed and notarized for direct distribution. The app ships ten interface catalogs and matching native menu resources. The new developer-facing transfer diagnostics use English. Interface language follows the supported system preferences or your selection, separately from audiobook filters. Arabic RTL and long-text layouts are checked below; provider website language remains controlled by that provider. See [release readiness](docs/RELEASE_READINESS.md).

[Arabic RTL interface](docs/images/desktop-refresh-arabic.png) · [Extraction and one-time migration](docs/EXTRACTION.md)

## Develop and verify

```sh
uv pip install --python .venv/bin/python pytest
python3 .agent-tools/run.py requirements
.venv/bin/python -m pytest tests -q
.venv/bin/python scripts/check_frontend.py
```

The app wraps an authenticated loopback Flask/Waitress service in a native AppKit/WebKit window. Credentials use the macOS credential store. Fresh-install tests use an isolated data directory. See [architecture/setup](docs/DEVELOPMENT.md), [privacy](docs/PRIVACY.md), [source extraction and compatibility](docs/EXTRACTION.md), [support](https://github.com/Somamill/listen-desktop/issues) and [license](LICENSE).

GitHub Actions remain disabled. Build, test and signing automation is local; no hosted checks or automated Store delivery are enabled.

### Standalone downloads on Apple silicon

Build with `--embedded-engine` to include [libtorrent](https://www.libtorrent.org/). This optional macOS 15+ build runs torrents without another client. Select the built-in engine in Settings and configure your SOCKS5 endpoint. See [standalone engine setup and limits](docs/DEVELOPMENT.md#standalone-torrent-engine).

## Development roadmap

The independent Mac catalogue has transfer monitoring, localized menus and a signed direct-download build. The [release record](docs/RELEASE_READINESS.md) distinguishes fixture results, live-client checks and notarization evidence by candidate.

- **Recover a transfer.** With an authorized test file and an isolated client profile, interrupt a transfer, restart the app, reconnect and complete it. Check that exactly one completed item appears and the app explains an unavailable client. Repeat separately for each supported client.
- **Reduce idle work.** Measure polling while idle, during a new job and after a client error. Compare wakeups and time to show the job before changing backoff. [Transfer-monitor regressions](tests/test_transfer_monitor.py)
- **Protect the upgrade path.** Use a disposable profile to install the next signed candidate over a previous version. Check catalogue settings, pending transfers, menu language and the existing system handler. Reconcile the release record against that specific build.

## Contact

Questions, ideas, or spotted a bug? [Email Max](mailto:max@miller-max.com). Feedback is always welcome.

[Support Max on Ko-fi](https://ko-fi.com/somamill)
