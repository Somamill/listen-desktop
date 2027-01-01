# Downloads refresh scheduler — 2027-01-01

Baseline main `8a89c7b70160617f99886f056dfdd48b2aa81357`. This is the
independent listen. Mac catalogue, not the native sovo. player. Its
existing source version 0.6.2 and earlier signed release are unchanged.

## Reproduction

The authenticated local Flask `/status` route renders an empty shell;
the first JS request loads the client rows. The old page then called
`setInterval(refreshDownloads,15000)` independently of request completion,
visibility, or a pending explicit action. A late response could replace a
newer result and re-render enabled actions while a move was still pending;
an error left prior actions usable. Refresh also rebuilt a keyboard-focused
control without returning focus. No client or download is needed to reproduce.

Run with the existing Python runtime/test dependencies and Node:

```sh
python -m pytest tests/test_download_refresh.py tests/test_transfer_monitor.py -q -s
python scripts/check_frontend.py
```

The new Python test actually renders authenticated Flask/Jinja Downloads
and asks the actual /api/torrents endpoint through a mocked local client.
The exact rendered page script is executed by Node's deterministic DOM,
focus, deferred-fetch and timer harness, using fictional row metadata and
no network, downloads, user profile or real client. To measure the same
baseline, copy these two test files into an isolated unmodified baseline
checkout and run `PYTHONPATH=. python tests/test_download_refresh.py --measure-only`.
These are rendered frontend/JS behavior checks, not browser screenshots,
native WebKit tests, or network/energy measurements.

| Controlled workload | Baseline | Candidate |
| --- | ---: | ---: |
| Unsettled status read over 45 virtual seconds | 4 GETs, 4 concurrent | 1 GET, max 1 concurrent |
| Hidden page over 120 virtual seconds | 8 new status GETs | 0 |
| Late old response replaces newer rows | yes | no |
| Failed read leaves old transfer button enabled | yes | no |
| Existing enabled keyboard-focused action survives fresh render | no | yes |
| Late GET re-enables action during pending move | yes | no |

Additional candidate tests verify manual repeated clicks coalesce into one
queued request, immediate fresh read on entering visible state, ignored
late hidden response, disabled stale controls until successful recovery,
30/60-second error delays (bounded at 120), manual retry during backoff,
explicit move settlement, embedded pause/resume duplicate suppression,
and a restored cached page after pagehide/pageshow. Original provider/proxy
connection checks remain, including the distinct embedded readiness check.
No assumption that merely listing rows confirms proxy connectivity.
A successful visible read still refreshes the connection badge, and the
independent service transfer worker keeps its existing journal/backoff.
The 15-second label describes the healthy visible cadence, measured after
the prior read and connection check settle; no retry schedule is hidden
during a persistent error.

The candidate host ran **13 Python tests passed** (12 existing transfer
monitor tests plus this rendered script regression), all five actual
Flask/Jinja routes rendered, 19 inline and the available standalone JS
syntax checks passed. Python 3.12 and existing runtime dependency ranges
were used in an isolated Linux checkout (Flask 3.1.3, pytest 9.2.0, Node24).
The full macOS lock and full repository test inventory are not claimed;
Mac packaging requires the native system as documented. No new
runtime dependencies, signing, account access, torrent acquisition,
CI, upload, merge, native browser/energy or public release claim.

Design references: [Page Visibility, HTML standard](https://html.spec.whatwg.org/multipage/document-lifecycle.html)
and [page transition events](https://html.spec.whatwg.org/multipage/nav-history-apis.html).
No change to the visual layout, translations, target identity, data paths,
native wrapper, transfer confirmation or labelling of unknown provider
health. Native WKWebView minimize/restore/back-forward behavior and genuine
keyboard/VoiceOver acceptance still require testing on Mac.

## Shared connection badge follow-up

A separate connection-status read can start from the sidebar dialog, common
page initialization or a successful Downloads list refresh. The provider
readiness check is intentionally independent. An older result previously
replaced a newer result; a failed request only changed the text label,
leaving the green dot, dialog and previous torrent count inconsistent.
The follow-up gives each request a generation, ignores outdated results
(success and failure), validates HTTP status and the boolean connection
field, and clears all stale indicators on a current failure. No new HTTP
requests, provider behavior, proxy semantics, retry policy, labels, or
backend changes.

Run `node tests/connection_badge_harness.cjs` (also included as a targeted
pytest test). The host V8 test executed the exact common inline function
from the GitHub baseline and candidate, using a deferred fake fetch and
DOM. Baseline 3/9; candidate 9/9: late old disconnection/failure/success,
network/HTTP/invalid-response failure, clean disconnect, magnet handoff,
and recovery. The initial full Flask-rendered regression was completed for
#20, but this second pass was interrupted by cloud executor loss; the new
Node/pytest entrypoint and all-suite/Mac WebKit rerun remain pending. No
real provider or credentials were used.

Integration: #16 and #18 both change `goodreads_sync.py`; #16 and #17
both change `tests/test_app.py`; #16/#17/#18/#20 share `docs/DEVELOPMENT.md`
and some project-context edits. Reconcile those overlaps explicitly when
integrating; the Downloads and shared badge code itself is separate from
those three changes. No combined runtime suite is claimed.
