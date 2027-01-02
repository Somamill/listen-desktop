# Local library settings snapshot — 2027-01-01

Candidate based on listen-desktop #21 at `cda46bbcee7cf830e4bd100dab601fde848f95f4`, stacked on #20. Independent direct Mac catalogue; source version remains 0.6.2. No release version or native package changes.

The authenticated Flask service caches a local library snapshot for 15 seconds. Changing the selected folder via the native folder picker (`POST /api/folder`) or client settings (`POST /api/settings`) did not invalidate that snapshot. An in-progress scan could also publish rows from the prior configuration. The previous rendered library script left actions enabled when refresh began or failed. A user could act on a row from the old folder despite the subsequent file revalidation being against the new configuration.

## Actual reproduction and verification

`tests/test_library_settings.py` exercises the real authenticated Flask routes, isolated temporary settings and mocked synthetic local rows. Two baseline tests failed: a successful folder selection still returned Old.wav instead of New.wav, and an in-flight old-client scan published Old.wav after the client settings changed. The candidate invalidates under the existing scan lock only when relevant client/folder/credential settings change; stale scanner revisions are discarded and rescanned, unrelated appearance preferences do not invalidate the cache. The local-browser API returns a revision and current destination under the same scan state. A revision-tagged local move is rejected with HTTP 409 if the configuration/mutation epoch is stale, still scanning, errored, or invalid; accepted moves receive the exact revalidated settings snapshot. Existing direct callers without the optional revision and separate Downloads torrent-ID operations retain their prior file-level validation.

The actual standalone library JS was run via `tests/library_snapshot_harness.cjs` with deferred fake HTTP and minimal deterministic DOM. The baseline fails at disabling an existing action during a new refresh. Candidate passes the fresh destination, disabled stale/error/mutation controls, exact revision, rejected-move recovery, no-destination and recovered-ready cases. All rows and paths are synthetic; no real provider, transfer, account or user files were accessed.

Run:

```sh
node tests/library_snapshot_harness.cjs
node tests/connection_badge_harness.cjs
python -m pytest tests -q
python scripts/check_frontend.py
python3 .agent-tools/check-instructions.py
python3 .agent-tools/run.py requirements
```

Linux Python 3.12 + Node 24 and existing declared runtime ranges: on #21, **67 passed, 1 skipped** and the shared badge regression **9/9**; on this candidate, **71 passed, 1 skipped** including all four new tests. The one skipped embedded/libraries case requires libtorrent, which is not installed in this host. Actual authenticated Flask five routes render and all 19 inline and available standalone scripts syntax-check. The agent link checks and committed/local shared requirements check passed (upstream checkout not rechecked). All committed Python test files and necessary source/resources were restored by exact GitHub blob hash; native icon/screenshot/theme binaries and the locked macOS packaging runtime are not required for these host tests, and were not restored. No real browser rendering, macOS WebKit, Finder picker or packaging/signing/release verified; those remain required. No new runtime dependencies or localization keys.
