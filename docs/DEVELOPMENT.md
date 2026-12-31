# Development

Python 3.13, uv, Node.js and Apple command-line developer tools are required for the native Mac build. Use the commands in README.md; build dependencies stay inside .venv. The complete native AppKit/WebKit wrapper is native/Listen.swift. Flask routes/authentication live in listen_app/server.py; catalog, covers, client adapters, Goodreads, transfer journals and local library each keep their existing modules.

UI templates/static resources ship inside the PyInstaller backend. scripts/build_macos.py compiles the wrapper, embeds the backend/resources/licenses, verifies code signatures and exercises fresh loopback startup, neutral defaults, authentication and all main pages before making ZIP/DMG and SHA-256 sums. By default this is ad-hoc signing for local QA, not notarized public distribution. LISTEN_SIGN_IDENTITY must identify a valid existing Developer ID certificate to prepare a distribution candidate; notarization must then be validated separately before publication.

Local data uses LISTEN_DATA_DIR or ~/Library/Application Support/listen. The installed desktop bundle remains io.github.somamill.listen and accepts listen://; do not change these as branding. sovo. is a separate application/container. Tests set an isolated root; never point automated fixtures at the owner’s real library.

The UI uses local semantic tokens in listen_app/static/css/tokens.css and brand.css. It has no runtime dot. branding dependency. Interface locale is distinct from catalog-language filters. Sources in locales/en.json cover static templates, dynamic errors/statuses and native UI. Each requested locale has matching keys; native .lproj resources are generated into the app at build time. Preserve placeholders, brands, links, and user media; no guessed translations of metadata.

Shared technical tooling is referenced at Somamill/mac-development-tools commit b0d92d21f6e2b19ab8480a63b5027d012719b0a1. It is an optional private reference, not a public build dependency or product membership. The shared repo owns serial validation/artifact helpers; listen-desktop owns build/sign/notarize/release and keeps secrets outside any queue. `python3 .agent-tools/run.py requirements` verifies local independent requirements; optional `--shared-checkout /path/to/mac-development-tools` verifies the reviewed helper hashes without running them. No service or job is installed.

## Standalone torrent engine

On Apple silicon with macOS 15 or later, install both committed lock files in a CPython 3.13 build environment and run `python scripts/build_macos.py --embedded-engine --dmg`. The separate engine build includes libtorrent 2.1.3 and runs without a qBittorrent installation. The regular macOS 13 build remains available. Settings → Torrent client → Built-in torrent engine requires an explicit `socks5://IP:port`. Set the SOCKS username and password if required. The password uses the existing macOS credential store. The app does not copy external qBittorrent preferences and opting in does not change them.

The engine runs under a macOS process network policy. Its worker can only connect over TCP to its own loopback relay, which forwards to the configured numeric SOCKS5 endpoint. No direct peer or tracker path is permitted by that policy. The app also requests proxy hostname resolution and disables DHT, PEX, local discovery, incoming peers, UPnP/NAT-PMP and uTP. Hostname resolution depends on your proxy, and a provider outage or rejected authentication blocks new downloads and resumes. The guard applies to torrent traffic only. Use a trusted provider and verify its egress independently.

The built-in client accepts magnet links with HTTP(S) trackers. UDP-only and DHT-only links are unsupported. Jobs persist in a local journal and can be paused, resumed and removed without deleting files. For a completed download, remove it from Downloads while keeping its files, then use Local library to transfer it. External client integration retains its existing automatic transfer path.

The existing updater matches stable GitHub assets to the installed architecture and engine variant. Standalone assets use `-embedded` in their filename. Settings offers the exact matching installer and its release notes. Background checks use a 24-hour cache. Opening or navigating the UI only reads that cache, so it never starts a network request on its own. Manual checking refreshes the result and never installs the update.

## Transfer monitoring and locked builds

The service owns one transfer worker. It waits indefinitely with no jobs, rechecks immediately after enrolment, and applies bounded backoff when the provider is moving a torrent or the job needs attention. The authenticated loopback endpoint `GET /api/transfers/status` reports a fixed state code, pending count, next retry (Unix seconds), and an English action when applicable. It omits raw provider errors, paths, credentials and torrent identifiers. See [transfer monitor verification](verification/transfer-monitor.md).

On arm64, create a clean Python 3.13 environment and sync `requirements-macos-arm64.lock` before running `scripts/build_macos.py --dmg`. This lock is for packaging. Install pytest separately in a test environment. The bundle includes ten catalogs and corresponding native resources (ar, de, en, es, fr, id, ja, pt, ru, zh). Runtime provider content and developer diagnostics are outside that translation coverage.

## Local library scan

The downloads list resolves each client content path once per refresh, then checks local audio items against that snapshot. A move takes a fresh client snapshot to check current progress before touching files.

The library refreshes in place. It announces scan progress and shows the empty-folder state only after a successful scan returns no items. A failed scan shows its diagnostic. Refresh remains available throughout the scan, and assistive technology can read the list’s busy state until results or an error arrive.

The Hallmark rendered audit covered Local library, Downloads, and Settings with isolated data in Chromium. It identified a two-line navigation label at 768 px. After widening the compact sidebar, the rendered route checks passed. Separate browser checks exercised loading, success, failure and explicit refresh at 390, 768 and 1280 px. These checks cover the web content in the desktop shell.

## Discover shelf performance

The possible-download status on Discover uses a request-local index of the current client snapshot's name tokens. Each candidate name is tokenized at most once; a book's tokens are intersected starting with its rarest token. The earliest matching row wins as before. Single-token titles still receive no inferred match, badges still say “Possible,” and an unavailable client produces no match. No persistent provider cache, new network request, or download is introduced.

Reproduce the isolated backend measurement with `.venv/bin/python scripts/benchmark_discovery.py --rounds 5` (synthetic data and mocked client, no torrent downloads). On 31 December 2026, Linux CPython 3.12.16, using 500 books and 1,000 provider rows, medians after one warm-up were:

| Path | Baseline `8a89c7b70160617f99886f056dfdd48b2aa81357` | Candidate |
| --- | ---: | ---: |
| `library_tracking` | 802.145 ms | 32.960 ms |
| Authenticated `GET /discover` (Flask render) | 786.710 ms | 158.350 ms |

The separate matching and route timings are independent samples. Both produce 250 possible matches. These numbers measure local matching and backend rendering, not live client/network delay, native WebKit rendering or macOS power consumption. The route regression guards one parse per provider name, first-match order, duplicate tokens, single-token exclusion, fresh snapshots and unavailable-client behavior without a flaky wall-clock threshold.
