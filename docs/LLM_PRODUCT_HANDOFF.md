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
