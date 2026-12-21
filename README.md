# Pipe Joint Inspection App

Inspect pipe joints from photographs, review gap measurements and export inspection reports. The app groups inspections by project and manhole. Inspectors can queue photos, revisit flagged results and review a project summary.

## Run locally on Windows

Use Node.js 22.12 or later in the 22.x line and Python 3.11 to match the [CI configuration](.github/workflows/ci.yml). Run the commands below in PowerShell from the repository root. Use two terminals so both servers stay running.

### 1. Start the measurement API

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

Check [API health](http://127.0.0.1:8000/api/v1/cv/health) before trying a measurement. The virtual environment keeps the backend's NumPy and OpenCV versions separate from other projects.

### 2. Start the web app

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite. [Vite](vite.config.ts) forwards requests under `/api/v1` to port 8000. It does not start the serverless handlers in [api/](api/). Features using those handlers, including unified preview, need a separately configured gateway. See [.env.example](.env.example) and [runtime security](docs/RUNTIME_SECURITY.md) before connecting cloud services.

### 3. Try an inspection

Create a project, add a manhole and upload a test photo. Review the image quality and geometry before interpreting a gap. Check the result in the inspection view, then open the project summary and try an export.

Inspection records and photos use IndexedDB in the current browser profile and origin. Use the same local URL when returning to a project. Export any reports you need before clearing site data.

## How measurements work

- [The processor](src/services/processor.ts) coordinates queued images and saves results. Local previews are unverified.
- [The Python backend](backend/app/core/cv/) uses OpenCV for photo checks and measurements of circular openings and seams.
- [Unified preview](api/unified.ts) returns evidence for review. The processor stores a candidate gap separately from an authoritative measurement and marks the result `REVIEW_REQUIRED`. See [calibration rules](docs/CALIBRATION_AUTHORITY.md).

## Development checks

For the workspace redesign, follow the [developer test handoff](docs/TEST_HANDOFF.md). It covers environment setup, the isolated Playwright flow, Python checks and reporting.

Run these from the repository root after installing both sets of dependencies.

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd test
.\.venv\Scripts\python.exe -m pytest backend/tests -q
```

The npm test command runs Vitest and checks the unified gateway's Node runtime. The [CI workflow](.github/workflows/ci.yml) also covers dependency audits and training pipeline checks.

## Where to work

| Area | Starting point |
| --- | --- |
| Navigation and screens | [App.tsx](src/App.tsx), [pages](src/pages/) |
| Browser storage and inspection queue | [Database](src/db/database.ts), [queue](src/services/inspectionQueue.ts) |
| Reports and exports | [Export service](src/services/exportService.ts) |
| API routes and configuration | [FastAPI entry point](backend/app/main.py), [gateway](api/) |
| Research and training | [Training](training/), [ML notes](docs/ml/) |

See the [roadmap](ROADMAP.md) for validation priorities and the [commit guidelines](docs/COMMIT_GUIDELINES.md) for contributions.
