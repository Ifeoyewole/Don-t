# JointInspect engineering review

Baseline `174c232` plus local workspace changes. This review covers the inspection workflow, health reporting, dashboard queries, Windows research tests and the repository's dataset reports. The production deployment, live data, model weights and browser rendering were outside the review.

## Work in this revision

- [Dashboard](../src/pages/DashboardPage.tsx) replaces fixed readiness messages, calibration scale and timestamps with the last API health observation. Availability only describes the last check. The result for each photo determines which evidence can be used.
- [Project list](../src/services/projectService.ts) counts pass, review and fail outcomes during one indexed walk per project. The dashboard previously compared two counts of the same records as a completion percentage. Tracking progress needs a separate planned joint count.
- [Connection handling](../src/hooks/useRealtimeHealth.ts) ignores stale requests after disconnect or unmount. At the default interval repeated unsuccessful automatic checks back off to roughly five minutes. Manual refresh and network recovery can trigger an earlier check.
- [Research tests](../backend/tests/test_sewer_unified_research.py) simulate worker platform identity for synthetic fixtures and check the Windows denial separately. The detector still rejects Windows and unverified weights.
- [Field interface](../src/workspace.css) keeps the navy, blue and white theme, prioritizes projects over reference material and adjusts navigation, project rows, upload, results, summary and setup screens for narrow displays.

## Open issues in order of impact

| Priority | Finding and location | Acceptance check |
| --- | --- | --- |
| Before relying on results | The [health client](../src/lib/cvClient.ts) treats successful JSON as connectivity. A reachable API may lack a model or a working inference route. | Simulate malformed JSON, empty JSON, a missing model, timeouts and recovery. Show availability separately from a successful measurement. |
| Before relying on results | [Processor](../src/services/processor.ts) has separate evidence, preview and measurement paths. Review-only candidates need end-to-end verification. | For missing calibration, poor geometry and offline photos, compare stored values, result cards, summaries and exports. No candidate should become an authoritative gap or automatic pass. |
| Before field use | Records and original photos live in IndexedDB. Browser storage limits, cleared site data and interrupted writes can affect availability. | Test quota exhaustion, reload during processing and repeated retry. Check blob references, confirm no duplicate results, and document recovery and backup limits. |
| Before field use | [App.tsx](../src/App.tsx) creates object URLs for whole queues, result sets and flagged summaries. Many high-resolution images can put pressure on memory. | Load thumbnails on demand, bound active decodes, and release offscreen URLs. Measure peak memory with a representative batch before increasing concurrency. |
| Before field use | Project-level navigation chooses an existing project automatically for some actions. The top search field filters projects. | With two projects, ensure that opening a report or inspection always identifies the intended site. Verify search outside the dashboard and empty results. |
| Before release | Calibration and settings dialogs contain fixed specifications in [AppShell](../src/components/AppShell.tsx). | Compare each value to the active configuration. Identify defaults explicitly and withhold any unverified per-photo scale. |
| Before release | The [service worker](../public/sw.js) and offline queue need a version-upgrade exercise. | Upgrade with queued images, reload offline, reconnect and confirm that new assets and existing records remain usable. |
| Before release | Project list queries still run per project. | Measure a large portfolio, then batch or paginate if necessary. Compare counts to exports after overrides and deletion. |
| Before release | Screen rendering and keyboard behavior remain unverified. | Test 320, 390, 768, 1024 and 1440 CSS pixels, landscape, 200% zoom, long names, modal scrolling, keyboard focus return and reduced motion. Check that navigation never covers actions and image overlays remain registered. |

## Defect data to request

The [inventory audit](ml/UNIFIED_VISION_FULL_DATASET_REPORT.md) lists 1,034 classification candidates, 43 images with source polygons and zero records cleared for that task-aware inference run. The [evaluation plan](ml/UNIFIED_VISION_NEXT_DEVELOPMENT_PLAN.md) identifies 964 records in similarity groups crossing the original splits. These counts describe that audit. They do not describe all model development data or a current cloud inventory.

| Priority | Evidence to collect | Include confusing alternatives |
| --- | --- | --- |
| Open joint | Clear views of both joint edges, reviewed defect identity and local boundary annotations | Normal seams, shadows, deposits and displaced joints |
| Protruding lateral | Junction video and multiple views showing the protrusion relative to the pipe wall | Flush connections and ordinary branches |
| Active infiltration | Time-linked clips or independent field confirmation of flow | Wet surfaces, standing water, staining and reflections |
| Obstruction, broken pipe, surface damage and deformation | Reviewed examples across severity, material, diameter and visibility | Debris, camera occlusion, bends, glare and benign texture |
| Displacement and normal condition | Independent sites and cameras, including hard negatives and ambiguous cases | Normal pipe sections without a visible joint |

Collect the original file, source organisation, asset and video IDs, frame time, camera and site conditions, allowed uses, reviewer and confidence. Preserve uncertain labels. For physical gap validation also record independently measured reference gaps, units, calibration and camera pose. A defect label alone cannot validate millimetres.

1. Verify usage rights per source using the [data strategy](ml/PRODUCTION_DATA_STRATEGY.md). Keep restricted research material separate.
2. Group by source video, pipe asset and near duplicates before splitting. Reserve unseen sites for final evaluation. Keep all related frames together.
3. Review labels without model predictions. Adjudicate disagreements independently. Require reviewed masks for segmentation scoring.
4. Establish independent positive and negative counts per class. Set sample targets from desired uncertainty and acceptable missed-defect rates. Additional adjacent frames alone cannot establish accuracy.
5. Compare against a frozen baseline using per-class recall, precision, false alarms, abstentions and confidence intervals grouped by asset. Report measurement error separately. Keep unsupported classes review-only.
6. Resume paid evaluation only after data eligibility, budget and server access are confirmed. Start with the existing 3, 14 and 80 case review stages before larger runs.

## Verification once resources are available

Use a separate development machine or an approved isolated preview with synthetic data and a mocked health endpoint. Follow the [project setup](../README.md), run the full checks, then test project creation, upload, review, retry and export with the API unavailable. Repeat with a controlled test API before using real inspection data.
