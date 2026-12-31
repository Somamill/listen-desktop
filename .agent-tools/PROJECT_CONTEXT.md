# listen-desktop project context

Independent desktop audiobook discovery/search, torrent-client handoff and local library app. Not a dot. suite app or the native sovo. Store player. Preserve bundle ID io.github.somamill.listen, listen:// scheme, ~/Library/Application Support/listen and existing Keychain service IDs. Never reuse Somamill/listen: it redirects to Somamill/sovo.

Source extraction: full Git history retained from 4273af7975c59c69fe2d15ee69000ccf3af48f91. Current native Store paths removed; previous commits remain source/license provenance. Ownership: listen_app/, native/, extras/, scripts/build_macos.py, desktop Python tests and dependencies. Native ios/, app-store/ and dot. branding belong to Somamill/sovo. Actions remain disabled.

Design: DESIGN.md and listen_app/static/css/tokens.css and brand.css. Local Flask/Waitress with authenticated loopback access, WebKit Mac wrapper. Background tests use isolated LISTEN_DATA_DIR; never user media/config. Build via scripts/build_macos.py on Mac. Genuine native/rendered evidence required; headless browser verifies web surface only. UI localization and independent fresh-clone/signing/update checks must be verified before claims.

Current QA: 47 Python tests and rendered JS checks passed; native arm64 self-contained local QA ZIP/DMG built. Ten interface catalogs each include426 matching keys across static, native and dynamic text, with system preference negotiation, explicit selection and Arabic RTL. Provider websites and book metadata remain separate. Qualified linguistic review is not claimed. Developer ID/notarization unavailable; do not publish ad-hoc artifacts as production signed.

Fresh public clone f7e0edd independently built the arm64 app/ZIP/DMG; native Cmd+, German menu/settings and disposable legacy-app replacement passed without modifying installed apps/data. Local Developer ID helper supports nested runtime signing using an explicit isolated keychain; credential/notarization approval remains with migration owner. All build inputs are independent of sovo.; full source history preserved.

Latest independent evidence: exact public source `0c2fc6b` fresh-clone build and 47 tests passed; native English/Arabic captures documented in docs/images/manifest.json. Live legal-title catalog search returned six results without download. Legacy installed app/self-contained runtime and default magnet handler retained; old frozen updater needs one-time manual migration installer. Only own QA services/browser/temporary registrations were cleaned up. Public production binaries remain gated on legitimate Developer ID signing/notarization.

Shared technical tooling is referenced at Somamill/mac-development-tools commit b0d92d21f6e2b19ab8480a63b5027d012719b0a1. It is an optional private reference, not a public build dependency or product membership. The shared repo owns serial validation/artifact helpers; listen-desktop owns build/sign/notarize/release and keeps secrets outside any queue. `python3 .agent-tools/run.py requirements` verifies local independent requirements; optional `--shared-checkout /path/to/mac-development-tools` verifies the reviewed helper hashes without running them. No service or job is installed.

2026-11-20 live acceptance: isolated installed Transmission4.1.4 real add/status/remove passes through listen's adapter/RPC with official Ubuntu metadata, stopped/no payload, required temporary auth, loopback listeners and process-level deny-external-egress sandbox. Temporary daemon/profile/credentials cleaned. qB5.2.3 remains unstarted because production watchdog targets process name/fixedAPIport regardless of profile; PIA/download/leak validation remains unverified. Evidence docs/verification/client-acceptance-2026-11-20.json. No production settings/data, Keychain, phone or signing changes.

## Desktop appearance

The sound-aperture mark is rendered by `scripts/make_icon.swift` for the sidebar, browser and AppKit bundle icon. The independent listen. palette and shared layout treatment live in `listen_app/static/css/refresh.css`. Verify all five rendered routes and the embedded native resources when changing these assets.

The optional standalone engine uses libtorrent 2.1.3 in a separate process with a macOS network policy, a single TCP-only SOCKS5 relay, and no direct fallback. Packaging requires the arm64 optional lock file and macOS 15. Keep authenticated tracker/peer transfer and blocked-proxy tests before distributing engine builds. External client behavior and default magnet handoff remain separate.

Updater checks distinguish the standard and standalone-engine packages by the installed build, even if the user currently uses an external client. The UI reads the cache on navigation and links the exact compatible official asset after a manual check.

The Liquid Glass shell uses translucent navigation, search and dialogs over opaque operational surfaces. Verify both appearances, reduced transparency and narrow RTL layout with isolated data before repeating package captures.

The independent desktop app adopts the shared README presentation guidance and owner contact destinations. Its native About panel includes creator, feedback email, source, Max’s Reddit and Ko-fi. Direct macOS distribution and Apple Store delivery remain separate from sovo.

Direct release 0.5.0 supersedes the earlier signing blocker. Existing team Developer ID credentials signed the app and arm64 DMG through the non-graphical runner. Apple notarization, stapling and Gatekeeper passed. Distribute the notarized DMG through the independent GitHub release.

Transfer cleanup now uses a cancellable idle event, serial completion, adaptive backoff and an authenticated redacted status endpoint. Pending jobs retain their on-disk format and are not cleared on temporary omissions, provider failures or shutdown. The independent instruction validator is part of the local requirements check. See [the transfer and packaging receipt](../docs/verification/transfer-monitor.md). This work does not change the signed 0.5.0 public release.

## Open Groove

The AppKit icon and web PNG use the approved Open Groove master. The desktop palette uses porcelain and cobalt, with navy slate in dark mode. The companion qBittorrent light and dark themes use the same palette through its existing Qt theme support. Packaging, local service, torrent routes and data ownership continue to use the existing paths.

Open Groove refinement removes translucent materials and promotional copy from the desktop shell. The AppKit window and lock screen use standard opaque system backgrounds, and the loopback interface uses the existing porcelain, slate and cobalt palette. Discover, Settings, Downloads and Local library retain their existing actions while using flatter layouts and shorter copy. qBittorrent's independent companion theme needs no update for this pass.

Discover possible-download badges now index the current client snapshot once per request instead of reparsing every provider name per shelf book. Existing first-match order and local progress remain unchanged; no persistent cache or new network access. The synthetic 500-book/1,000-row benchmark and backend route regression are documented in [Discover shelf performance](../docs/DEVELOPMENT.md#discover-shelf-performance). Native WebKit and signed Mac packaging remain unverified for this change.
