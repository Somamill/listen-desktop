# Product engine roadmap — listen-desktop

**Audit baseline:** January 2, 2027, default branch `e29230834c79fb15ef2ccfed38bfd5313871415f`. This is a prioritized proposal with existing candidate references; it does not certify feature availability or approve publication. Current release status must be verified independently.

## Product purpose and baseline

Independent Mac Apple-silicon catalogue with local library and explicit download/client handoff. Never confuse this with the sovo. native offline player or its Electron preview. Main uses authenticated loopback Flask/Waitress, native AppKit/WebKit, Keychain and existing provider handoff. README documents signed/notarized direct distribution; candidate source is not the public release. Goodreads website/CSV is not bidirectional API sync. Only content authorized by the user or clearly documented public-domain media may enter tests; never retrieve protected work or enable unauthorized supply.

| Priority / engine | Design | Acceptance |
| --- | --- | --- |
| P0 Transfer recovery | `listen_app/server.py`, `transfers.py`, `library.py`, `settings.py`, static JS; [#20](https://github.com/Somamill/listen-desktop/pull/20)→[#21](https://github.com/Somamill/listen-desktop/pull/21)→[#22](https://github.com/Somamill/listen-desktop/pull/22) stale refresh/connection/snapshot and [#18](https://github.com/Somamill/listen-desktop/pull/18) marker race. Review tested candidate once, explicit current destination and only confirmed results. | Actual isolated NS/WKWebView focus/visibility, slow/out-of-order refresh, local folder changed and client disconnected, stale revision HTTP409, UI never moves old item; verified copy/size before remove and retain pending cleanup after restart. Existing destination never overwritten. Use authorized synthetic transfer fixture only. |
| P1 Edition identity and trust engine | Concrete source finding: `listen_app/catalog.py` `edition_key` strips both abridged and unabridged and `preferred_editions` selects a single best row per normalized title+language; distinct editions can collapse. Add versioned normalized work/edition identity including explicit edition/abridgment/narration, language/duration/format and unknowns; same-work grouping with alternatives visible; exact identical duplicate collapse only. Do not extend existing catalog access or retrieve audio. | Offline fixtures same title translated, different narrator, abridged/unabridged, distinct durations and series volume; all distinct retained even when codec differs, exact duplicate collapse, unknown stays unknown, confidence and sorting transparent; no live access. |
| P1 Local library duplicate audit | `listen_app/library.py`, `catalog.py` and `discovery.py`. Non-destructive inspectable local metadata, names, size, checksums and duration (if available) with dry-run copy/move preview; no automatic duplicate deletion or tagging. Keep pending client transfers separate from local catalog metadata. | Two genuine copies, similarly titled different narrators, symlinks, destination collisions, incomplete transfer, revoked/external disconnected path, checksum mismatch, cancel/relaunch. Exact stable source hashes; no original overwrite, no uploads. |
| P2 Discovery organization | [#17](https://github.com/Somamill/listen-desktop/pull/17) listening glance draft with Chromium-only evidence, [#16](https://github.com/Somamill/listen-desktop/pull/16) indexing. Add local saved searches/virtual shelves for status, author, language, narrator, format, ambiguous editions; user can rename/remove filters without deleting books. No extra polling. | 200 synthetic results across shelves; stable pagination and filters, keyboard focus, ten existing locales and project locale policy, RTL and native macOS layout; no added remote queries when using local filters. |
| P2 Portability and upgrade engine | Inspectable versioned local metadata and reading list exports with checksum manifest; explicit restore preview and conflict resolution. Preserve prefs, history and pending cleanup. No account token or credentials included. Book content and sovo data are not part of metadata export. | Corrupt manifest rejected, newer state not overwritten, interrupted restore rollback, exact old-to-new signed app identity and isolated profile; macOS minimum preserved. Native build/sign/notarization evidence distinct. |

## Market references

[Audiobookshelf metadata matching](https://audiobookshelf.org/docs/documentation/libraries/book-library/book-metadata/) uses manual match, duration comparison and ffprobe display; [Calibre virtual libraries](https://manual.calibre-ebook.com/en/virtual_libraries.html) and [Calibre](https://calibre-ebook.com/about) support local catalog organization and backup. [MusicBrainz Picard Quick Start](https://picard.musicbrainz.org/quick-start/) demonstrates matching clusters and inspect-before-save behavior; it is a music tagger analogy, not a guaranteed audiobook provider. The [Open Library documented API](https://openlibrary.org/developers/api) supports low-volume metadata queries only under its terms; use official licensed metadata if later approved, no bulk scraping or unauthorized media retrieval. No source mirroring or VPN/proxy modifications.

## Product quality

Local-first, independently maintained visual design, 10 interface catalogs currently documented; project language policy and actual UI must be checked before extra locales. No provider account changes, signing or updater publication under this roadmap. Keep the direct distribution and native package proof specific to exact commit.

## Discovery filters and durable metadata

[Libby format and availability filters](https://help.libbyapp.com/en-us/6064.htm) support an explicit list of format/status choices. New local filters should retain Unknown duration/availability, explain unverified provider status and never auto-transfer on selecting a filter; keyboard focus remains. Use stable edition identifier/content fingerprint, explicit local vs provider metadata provenance, atomic writes, and reversible conflict choices. [Audiobookshelf backups](https://audiobookshelf.org/docs/documentation/server-management/backups/) separates media from state; metadata-only default, optional explicitly included permitted files after size check, checksums and dry-run restoration. Actual media import/export permission and legal provenance remain independent.

See [LLM_PRODUCT_HANDOFF.md](LLM_PRODUCT_HANDOFF.md) for the implementation and evidence workflow.

## Competitor field research (January 2, 2027)

See [COMPETITOR_FIELD_NOTES.md](COMPETITOR_FIELD_NOTES.md) for observed competitor screenshots, publicly indexed YouTube walkthrough metadata, anecdotal Reddit friction, step-by-step workflow design and concrete additional acceptance tests. Resolve any overlapping candidates before coding; no new feature or runtime claim follows from these notes.

## Implementation queue (agent-ready, January 2, 2027)

This is the next work queue, not completed work. IDs are stable; the coding agent selects the first unblocked P0 task, then P1. Start by reading the current main, AGENTS.md, repo instructions, current open PR heads and review state. Reproduce against the exact source, pull relevant reviewed candidate changes into one isolated branch, don't double-apply a stack. Each task must produce a failing test or measurable baseline, implementation, passing regression, actual platform evidence where specified, and one scoped pushed PR. Do not work on Max's active checkout, run concurrent shared simulator/signing lanes, enable hosted CI, release/upload, use personal media, or change ads/payment/store settings. Authorized local or synthetic fixtures only. Record evidence in this same roadmap after completion: status (proposed/in progress/blocked/source-tested/native-tested/merged/released), base and final SHA, PR, exact command + result and test count, device/OS, before/after measurement, residual blocked gates and next task. Never label host-only or source checks native or production-ready. Update only the completed task status after verification; don't merge other people's work. Keep changes reversible and accessible.

### LISTEN-01 — P0, prevent edition identity loss
- Main `e29230834c79fb15ef2ccfed38bfd5313871415f`. Direct source defect in `listen_app/catalog.py` edition_key strips abridged/unabridged and ignores explicit separate narrator/duration; preferred_editions picks one per normalized title + language. Do not hide distinct editions. Separate work/edition/exact duplicate IDs, explicit Unknown metadata, exact checksum only for authorized local duplicates; preserve user marker IDs through migration. No protected provider scraping/downloading beyond user's lawful media.
- Test synthetic same-title narrators, abridged/unabridged, dramatized, same title different author/language/series, exact duplicate, unknown metadata; expect all distinguishable editions visible, stable IDs and independent progress. Add tests/test_app.py targeted or isolated catalog fixture, no network. `.venv/bin/python -m pytest tests -q`; `.venv/bin/python scripts/check_frontend.py`; verify actual Mac WebKit keyboard/search and no new unapproved downloads.

### LISTEN-02 — P0, reconcile stale state and marker concurrency
- #22 `5136e230cf9890023fd3bd204638c1680244e7d2` stacked #21/#20, 71/1 skip host and actual JS harness. #18 `157dbcbd716fc53ae0ee4dc9054f61b848f5e83e` independently solves threaded marker overwrite. `listen_app/server.py` invalidate_library_locked/save_library_settings/scan_library/local_library, `listen_app/static/js/library.js` invalidateActions/refreshLibrary/sendLocalItem, progress endpoint. Integrate one stack with exact source tests; no stale 200 after HTTP409, no status lies or overwriting another marker.
- Tests stale destination/client change during scan, old revision move rejected with no side effect, two writes different books concurrent, disconnect/reconnect/focus, process restart. `pytest tests -q` using venv, `node tests/library_snapshot_harness.cjs` plus download/connection harness under documented runner, `.venv/bin/python scripts/check_frontend.py` and actual WKWebView isolated profile. No app credential/VPN/network writes.

### LISTEN-03 — P1, visible metadata provenance and import review
- Dep 01/02. `listen_app/catalog.py`, `listen_app/library.py` items/transfer, `listen_app/server.py` local library endpoints. Display narrator, length, format, language, source provenance/conflicts, manually corrected value precedence. Preview exact grouping from authorized files and no auto transfer/delete; explicit confirm for each applicable action. 
- Fixture 30 items with mismatched embedded tags vs user edits; Unknown remains Unknown, 2/2.5/10 sort, alternate narrator no collapse, invalid external paths and denied access; local test suite + rendered frontend + native keyboard/VoiceOver. Don't fetch external protected works or access actual account.

### LISTEN-04 — P1, virtual shelves and search
- Dep 01. Review #16 indexing/#17 Discover glance, `listen_app/discovery.py`, `library.js`, existing templates. Saved non-destructive filters by status/format/duration/narrator/series, explicit local availability unknown, stable selected edition, keyboard arrows/preserved focus; no polling new provider or automatic transfers.
- 1000 synthetic authorized records, measure query p95, idle wakeups, selection/focus after reconnect; detect no duplicate IDs, unknown counts correct, reload preserves filters. Run local pytest+frontend and actual native window; no claimed media catalogue data from external scraping.

### LISTEN-05 — P1, durable portable backup and progress recovery
- Dep 01/02. Existing authenticated loopback service and settings read/write JSON. Portable metadata-only default, optional explicitly authorized media archive with size/hash and dry run restore conflicts; atomic transaction, preserve unknown/edition ID, no auto-deleting or moving originals. Distinguish multi-process vs in-process guarantees.
- Fixture interrupted write, missing file+permission revoke, two clients conflict, wrong narrator, outdated schema and oversized archive, exact source hash preserved. Run venv tests/isolated WebKit, no credentials, no user media or external access.

### LISTEN-06 — P2, desktop build and accessibility
- Dep 02/04. Native AppKit/WebKit + private authenticated loopback remains; read current `scripts/build_macos.py`, README/AGENTS. Verify local package in isolated scratch without new signing or upload, ensure frontend checks and keyboard/VoiceOver/scaling, native app opens local authenticated service after crash and no stale actions. Existing launch/notarization record not a claim of current build.
- `.venv/bin/python -m pytest tests -q`, `.venv/bin/python scripts/check_frontend.py`; use local build only if documented no-sign option and owner authorization, otherwise report native package gate. No system service, VPN, provider login or deployment changes.

## Android and mobile boundary extension

Read [ANDROID_PRODUCT_ROADMAP.md](ANDROID_PRODUCT_ROADMAP.md) for exact existing desktop/service status and prioritized, gated Android-facing tasks. No standalone Android build or store claim for this repo; preserve the separate app/service identity and original implementation task IDs. No source or release changes.

## Code candidate: audiobook availability integrity (2027-01-02)

- [listen-desktop #24](https://github.com/Somamill/listen-desktop/pull/24), head `c3df7bcc4de8c42631bad6a301ecee701e1739fe`, main `e29230834`. `has_audio` rejects root or nested linked audio candidates and requires an actual regular file. Folder containing only symlink/broken audio names no longer appears as a valid local audiobook. Synthetic direct, nested and broken links reproduced baseline AssertionError; same exact source with patch passed, leaving referenced original data intact.
- New `tests/test_library_links.py` regression. Scope is eligibility, not a comprehensive whole-tree symlink safety guarantee. Next merge-order gate: reconcile current #22 destination snapshot, run full pytest transfer and local settings error suite plus native WebKit, evaluate race-safe cross-filesystem transfers. No native package or release claim.

## Competitor video workflow pass 2 (2027-01-02)

See [VIDEO_RESEARCH_PASS_2.md](VIDEO_RESEARCH_PASS_2.md): five fresh video references with creator chapter metadata, two companion walkthroughs, separately inspected screenshots, original interface/reliability proposals and acceptance cases using existing task IDs. No claim of fresh playback/transcript observation where inaccessible, no source or release change.
