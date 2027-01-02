# LLM product handoff — listen-desktop

Read `README.md`, the repository's current `AGENTS.md` if present, project context, existing product/design flow and [PRODUCT_ENGINE_ROADMAP.md](PRODUCT_ENGINE_ROADMAP.md). These are implementation instructions for a future coding agent, not a claim that any proposed feature exists. Re-read the actual GitHub branch and open issues, PR diffs, current Store/release and test evidence before coding. The roadmap is a January 2, 2027 snapshot, not a frozen release branch.

## Execution contract

1. Inventory the exact default branch SHA, active owner worktree, release lane, and open PR heads. Use a fresh isolated checkout/worktree and scope one reviewable slice with tests. Do not checkout, overwrite or sign concurrently with the owner's active work. Observe the existing approved background signing workflow; never fetch credentials, modify keychain ACL, bypass security prompts or disable sandboxing.
2. Inspect existing implementations and their tests first. For each roadmap item, label implemented, draft, partially implemented, blocked, or proposed, then link evidence. Integrate relevant reviewed stacks once; avoid parallel competing PRs.
3. Establish an executable failing regression or observable baseline; implement the smallest sustainable engine contract, UI and recovery surface; repeat test before/after with reproducible fixtures. Respect local data, stable identity, migrations, reversible changes, cancellation, offline errors, privacy. Use no private user photos/books; synthetic fixtures or known rights-cleared material only.
4. Read applicable dot-brand-kit release and platform requirements and local design rules. Run local scoped tests, formatter/type checks, source checks, accessibility and actual native UI where possible. Use Impeccable/Hallmark for rendered UI, appropriate native simulator/device QA, and serial shared simulator usage; source/host/browser pass never equals hardware or release pass. Do not create/erase shared simulators. Record exact results and failures, not estimates. New UI must not add clutter or manipulative engagement.
5. Maintain current free path, explicit feature availability, localization and system/per-app fallback (EN/DE/JA and project-defined languages, language/placeholder/RTL/native long text verification). Keep existing private data and separate provider accounts local. Preserve bundle identifiers, versions and platform contracts; bump version only if needed for an approved release. No Actions/automatic release enablement, no Store, advertising or payment changes in this handoff. Update appropriate README, changelog and PROJECT_CONTEXT with actual behavior if implementation later changes behavior.
6. Push an isolated draft on the personal Somamill GitHub only; verify exact commit tree, changed files, and remote head; document reproducer and tests. Report remaining gates. Never mark tasks complete from mock, screenshot or unsigned archive alone. A future release request still requires verified build/signature/Store readiness and exact authorization.

## First implementation sequence

1. Verify #20→21→22 exact stack and #18, replay stale selection/move and disconnected folder regression in isolated Flask and native WebKit without sending or downloading protected work. 2. Fix edition identity using offline rights-safe fixtures; add variant grouping, confidence and exact dedup semantics. 3. Add non-destructive local file audit and metadata export/restore in separate slices; coordinate old profile compatibility. 4. Review #17/#16 for local Discover filter extension and native accessibility. 5. Package and verify native exact source under existing authorized release workflow only if explicitly requested; never touch current installed client/watchdog/proxy.

## Tool and verification entry points

Read AGENTS and docs/DEVELOPMENT.md; `python3 .agent-tools/check-instructions.py`, requirements checker, `.venv/bin/python -m pytest tests -q`, `.venv/bin/python scripts/check_frontend.py`; isolated app and fake providers. Native macOS arm64 lockfile and `.venv/bin/python scripts/build_macos.py --dmg` ad-hoc QA distinct from Developer ID signing/notarization. Test actual native WKWebView/focus/visibility, offline authorized synthetic fixtures and no credentials in test data.

## Required output

Return a table: slice, source/PR SHA, before/after observed result, test commands and results, unsupported devices/platforms, release blockers. Include sample output and local QA artifact location only when safe, with no private media, credentials or account information. Use the linked current issues/PRs rather than creating duplicate work. Continue next independent slice only after documenting the prior result and preserving owner edits.

## Code candidate: audiobook availability integrity (2027-01-02)

- [listen-desktop #24](https://github.com/Somamill/listen-desktop/pull/24), head `c3df7bcc4de8c42631bad6a301ecee701e1739fe`, main `e29230834`. `has_audio` rejects root or nested linked audio candidates and requires an actual regular file. Folder containing only symlink/broken audio names no longer appears as a valid local audiobook. Synthetic direct, nested and broken links reproduced baseline AssertionError; same exact source with patch passed, leaving referenced original data intact.
- New `tests/test_library_links.py` regression. Scope is eligibility, not a comprehensive whole-tree symlink safety guarantee. Next merge-order gate: reconcile current #22 destination snapshot, run full pytest transfer and local settings error suite plus native WebKit, evaluate race-safe cross-filesystem transfers. No native package or release claim.

## Competitor video workflow pass 2 (2027-01-02)

See [VIDEO_RESEARCH_PASS_2.md](VIDEO_RESEARCH_PASS_2.md): five fresh video references with creator chapter metadata, two companion walkthroughs, separately inspected screenshots, original interface/reliability proposals and acceptance cases using existing task IDs. No claim of fresh playback/transcript observation where inaccessible, no source or release change.
