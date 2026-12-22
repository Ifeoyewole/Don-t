# Field workspace verification

**Overall: FAIL — application defects and environment-limited ML checks remain.**

Tested `Ifeoyewole/Don-t`, branch `codex/field-workspace`, source commit **129beeaa623acbd3a4b6ea81dcbfd92b285d919e**. Origin was pulled with `--ff-only` before testing. Host timestamps: 22 December 2026 UTC. Followed [TEST_HANDOFF.md](../../TEST_HANDOFF.md), DEVELOPMENT_SETUP.md and ENGINEERING_REVIEW.md. No application code, assertions or configuration were changed. No deployment, cloud jobs, model downloads, paid inference or training were performed. CPU Torch packages are dependencies, not model weights.

## Required checks

| Check | Result | Evidence |
| --- | --- | --- |
| npm ci | PASS | 219 packages installed |
| Python requirements; pip check | PASS | No broken requirements |
| Playwright Chromium installation | PASS | Lockfile browser installed |
| npm run lint | PASS | Exit 0 |
| npm run build | PASS | Fresh dist; main chunk 990.84 kB warning exceeds 500 kB |
| npx vitest run --maxWorkers=1 | PASS | 14 files, 59 tests |
| node tools/verify-unified-node-runtime.mjs | PASS | Emitted native ESM: disabled=404, no-sign-in PREVIEW=200 |
| node tools/check-workspace.mjs | PASS | Five screens × five widths; final `Workspace checks passed` |
| pytest backend/tests/test_sewer_unified_research.py -q | PASS | 32 passed, 2 warnings |
| pytest backend/tests tests -q -ra | FAIL | Collection interrupted: NameError, Tuple not defined |
| Same combined suite with --continue-on-collection-errors (diagnostic only) | FAIL | 426 passed, 2 skipped, 1 collection error, 2 warnings |
| CPU ML dependencies; pip check | PASS | torch 2.5.1+cpu, torchvision 0.20.1+cpu, numpy 1.26.4 |
| pytest backend/tests/test_commercial_training_preparation.py scripts/sewer_ml_pipeline/tests -q -ra | FAIL / ENVIRONMENT-LIMITED | 79 passed, 2 failed; disk safeguard prevents intended test paths |

Exact commands, UTC start times, elapsed seconds and exit codes are in each command's JSON file; full output is in [output/](output/). Python collection was diagnosed before optional Torch installation: the two skips were Torch-dependent tests at test_commercial_training_preparation.py:37 and :54. The subsequent optional ML run exercised these dependencies. Counts above overlap and must not be added together as unique tests.

### First actionable failures

1. `training/rag/index_pipeline.py:30` annotates `Tuple[np.ndarray, Dict[str, any]]` without importing `Tuple` (or `Dict`). Import through `tests/test_commercial_ml_safety.py:34` fails, preventing a complete suite result. This is an application collection defect; no fix was made in this testing-only task.
2. `scripts/sewer_ml_pipeline/tests/test_cloud_train_v3.py` tests `test_hash_mismatch_fails_closed_and_unlinks` and `test_interrupted_staging_fails_closed_and_unlinks` expect checksum/interruption exceptions, but the real disk-space safeguard executes first. Available disk was about 4.51 GiB against a 15 GiB reserve. Preserve the safeguard. Use a larger test filesystem or appropriately isolate filesystem capacity in the tests before rerunning; these results do not establish that the checksum/interruption implementation is broken.

## Supplemental browser coverage

[Reproducible script](supplemental-ui.mjs), [per-check results](supplemental.json): **29 passed, 3 failed**. It uses a fresh headless profile, built dist, intercepted reserved `.invalid` origin, synthetic unavailable API and synthetic IndexedDB records. It does not run live AI. Run from repository root with Node 22 and installed Playwright: `node docs/verification/field-workspace-129beea/supplemental-ui.mjs`. Set PLAYWRIGHT_BROWSERS_PATH if browsers were installed outside the default location. Evidence writes into this directory.

Passed: long project names, keyboard project creation, persisted reload, portrait/landscape/tablet/desktop document overflow checks, reachable project/manhole/profile Save controls, mixed summary counts, JSON/PDF exported counts, uncalibrated measurement rejection and no browser exceptions. Summary, JSON and PDF agreed on three synthetic inspections: one PASS, one REVIEW and one FAIL. These statuses are deliberately seeded UI test fixtures, **not real inspection findings**. All exported physical gap values remained null despite a synthetic candidate.

Failures:

- Profile dialog did not dismiss with Escape: [screenshot](profile-escape-dismissal.png).
- Closing the profile dialog did not return focus to its opener: [screenshot](profile-focus-return.png).
- CSS zoom 2 at a 390px viewport produced 159px horizontal overflow: [screenshot](css-200-percent-zoom-reflow.png). This is a reflow diagnostic, not certification of actual browser-toolbar zoom behavior.

Other screenshots and synthetic JSON/PDF exports are included alongside this report. The local supplemental harness initially had a syntax error; it was corrected before the reported run. No product assertion was relaxed.

## Not verified / blocked

- Real hardware, touch accessibility, full keyboard focus trapping, actual browser-toolbar 200% zoom, and every Upload/Delete/modal-scroll interaction need further manual testing.
- Service-worker offline reload, interrupted upload/retry deduplication and storage exhaustion were not exercised: intercepted browser checks intentionally block service workers.
- Photo overlay alignment under rotation and physical measurement accuracy require suitable image/reference fixtures; synthetic records cannot establish either.
- Linux testing does not certify execution on a physical Windows workstation. Existing synthetic worker tests passed, but no real checkpoint was loaded locally.
- No live Gemini, calibration provider, private backend or cloud integration was exercised; this handoff requires no cloud credentials.

## Environment and next action

Linux, Node **22.14.0**, Python **3.11.18**, lockfile Chromium. See [environment.json](environment.json) and [python-freeze.txt](python-freeze.txt). Package installation logs have configured private index addresses redacted. No production environment file was used.

Next: repair the missing typing imports and profile accessibility/reflow defects in a separately authorized code change, then repeat the full suite on a filesystem with sufficient capacity and finish the service-worker/manual fixture checks. Keep this branch out of production pending review.
