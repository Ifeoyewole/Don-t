# JointInspect workspace test handoff

**Retest pending.** The [original verification report](verification/field-workspace-129beea/README.md) covers 129beea. Keep that evidence intact and record new results under the new commit SHA.

After setup, run sections 3–5. Check the following changes in particular.

- Compare the initial JS chunk against 990.84 kB. PDF and ZIP libraries should be separate chunks. Keep the default size warning enabled. Check JSON, PDF and ZIP downloads online and after the service worker has cached the chunks. For an uncached offline export, expect a visible error if the download cannot complete.
- The smoke script now checks focus return after Escape, Cancel, Save and Close, plus reflow at 390px with CSS zoom 2. Also repeat the original supplemental script in a disposable checkout because it writes to its own evidence directory. Confirm the three previous failures pass. Check real browser zoom separately.
- Run the combined Python suite to ensure the commercial safety module collects. In the CPU environment rerun the staging tests on the same small disk. The reserve boundary, wrong digest and interrupted download must each reach their own assertion.
- For a focused rerun after installing the dependencies, use the commands below.

```powershell
.\.venv\Scripts\python.exe -m pytest tests/test_commercial_ml_safety.py -q
.\.venv\Scripts\python.exe -m pytest scripts/sewer_ml_pipeline/tests/test_cloud_train_v3.py -k "insufficient_storage or hash_mismatch or interrupted_staging" -q
```

Use a development machine with Node 22.12 or later in the 22.x line, npm, Git and Python 3.11. The commands below use PowerShell at the repository root. No cloud credentials, production photos, deployment or paid inference are needed. Run each command separately and record failures before moving on. Do not use a production environment file.

## 1. Get the branch

Use a clean checkout of Ifeoyewole/Don-t. Save any unrelated edits before switching branches.

```powershell
git fetch origin
git switch codex/field-workspace
git pull --ff-only origin codex/field-workspace
git rev-parse HEAD
```

## 2. Install project dependencies

```powershell
npm.cmd ci
npx.cmd playwright install chromium
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m pip check
```

Use the repository lockfile even if npm tools are installed globally. On Linux, substitute `python3.11` and `.venv/bin/python`, remove the `.cmd` suffix and use `npx playwright install --with-deps chromium` if browser libraries are missing.

## 3. Frontend and gateway

```powershell
npm.cmd run lint
npm.cmd run build
npx.cmd vitest run --maxWorkers=1
node tools/verify-unified-node-runtime.mjs
```

Expect zero exit codes. The last two commands cover the two parts of `npm test` separately. [The project service test](../src/services/projectService.test.ts) checks mixed results, an empty project and one indexed scan per project. The runtime check verifies the emitted gateway modules.

## 4. Browser smoke test

Run only after a successful fresh build. A failed build can leave an old dist folder.

```powershell
node tools/check-workspace.mjs
```

[The Playwright script](../tools/check-workspace.mjs) opens one headless Chromium instance with a fresh profile. It serves dist through request interception on a reserved .invalid origin, blocks service workers and external requests, and mocks the health endpoint. No Vite server or FastAPI process is required.

- Expect an unavailable API followed by recovery on manual refresh. The classifier should remain unconfirmed.
- Expect project creation, manhole setup and upload navigation to work. A reload should preserve Riverside North. Searching for a missing project should offer a clear action.
- The script checks document overflow at 320, 390, 768, 1024 and 1440 CSS pixels on five screens. The interaction steps use the last viewport after each sweep. The final line should read `Workspace checks passed`.
- A failure may identify a stale selector, a missing build asset or a product defect. Record the screen, width and first error. Keep the assertion until the cause is understood.

### Manual coverage

On the developer workstation, use `npm.cmd run preview -- --host 127.0.0.1` after the build. Use a fresh browser profile and synthetic records. Stop the preview with Ctrl+C. Check these separately from the automated smoke test.

- [ ] Phone portrait and landscape, tablet and desktop. Try long project names, keyboard-only navigation, 200% zoom and modal scrolling. Confirm bottom navigation never obscures Save, Upload or Delete.
- [ ] Verify unavailable API messaging with no backend. No fixed live, model-ready or calibration claims should appear on the dashboard.
- [ ] With local fixtures, verify result cards, summary and export counts agree. Check that a candidate without calibration cannot become an authoritative physical measurement. Confirm photo overlays stay aligned when rotating the viewport.
- [ ] Check offline reload, interrupted upload and retry for duplicate records. These require service workers and are outside the intercepted test. Mark unavailable fixtures as blocked.

## 5. Python and optional ML checks

```powershell
.\.venv\Scripts\python.exe -m pytest backend/tests/test_sewer_unified_research.py -q
.\.venv\Scripts\python.exe -m pytest backend/tests tests -q -ra
```

Check that a Windows workstation still rejects weight loading. Synthetic worker tests should reach the checksum and permission checks. Report skipped tests separately.

For the CPU training contracts, use a machine with enough disk and memory for PyTorch. These extra packages follow the [CI workflow](../.github/workflows/ci.yml). No cloud job is needed.

```powershell
.\.venv\Scripts\python.exe -m pip install requests pyyaml numpy==1.26.4
.\.venv\Scripts\python.exe -m pip install --index-url https://download.pytorch.org/whl/cpu torch==2.5.1 torchvision==0.20.1
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -m pytest backend/tests/test_commercial_training_preparation.py scripts/sewer_ml_pipeline/tests -q -ra
```

## 6. Return the results

Record the commit SHA, OS, Node and Python versions. For lint, build, Vitest, gateway, Playwright, Python, ML and manual review, mark pass, fail, skipped or blocked. Include counts, the first actionable error and a screenshot for layout failures. Remove private data and credentials from logs. Keep the branch out of production until reviewed. See [engineering review](ENGINEERING_REVIEW.md) for the remaining data and measurement checks.
