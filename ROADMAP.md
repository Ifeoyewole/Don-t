# Pipe joint inspection roadmap

This snapshot reflects the source at `174c232`. The [original MVP plan](https://github.com/Ifeoyewole/Don-t/blob/174c232/ROADMAP.md) records the initial screen designs, service contracts and milestones.

## Implemented in the repository

| Workflow | Implementation |
| --- | --- |
| Create and edit projects and manholes | [Routes](src/App.tsx) and [screens](src/pages/) |
| Upload, store and queue inspection photos | [Local database](src/db/database.ts) and [queue](src/services/inspectionQueue.ts) |
| Process images and review evidence | [Processor](src/services/processor.ts), [computer vision](backend/app/core/cv/) and [unified gateway](api/unified.ts) |
| Review results and export reports | [Results](src/pages/InspectionResultsPage.tsx), [summary](src/pages/InspectionSummaryPage.tsx) and [exports](src/services/exportService.ts) |

## Proposed validation priorities

1. **Reproduce a clean setup.** Follow the [local setup](README.md#run-locally-on-windows), check API health and record the build, lint, Vitest and pytest results for the same commit.
2. **Verify the field workflow.** Create a test project, queue photos, reload the browser and reconnect after going offline. Verify every photo has the expected status and retrying does not duplicate results.
3. **Check measurement handling.** Compare a circular opening and a seam against known reference measurements. Include an image with missing calibration. Confirm that unverified previews and review-required candidates remain distinguishable in the results, summaries and exports.
4. **Validate the gateway separately.** With a configured test gateway, check successful processing, unavailable services and rejected requests. Confirm that a failed request leaves the inspection recoverable.

For each check, record the commit, environment, test input, expected outcome and observed result. Keep unresolved measurement discrepancies visible in the review notes.
