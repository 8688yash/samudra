# Testing plan

## Baseline

No project test runner or automated test suite was present in the initial package scripts. A build and JavaScript syntax checks are useful smoke checks but do not prove feature correctness or device compatibility.

## Immediate checks for each code increment

- Run production and Pages build scripts.
- Run `node --check` on first-party JavaScript files.
- Check all `index.html` script/style references exist and Pages allowlist includes required files.
- CI now runs the build, Pages packaging, first-party syntax checks and offline-shell asset checks on pull requests and main pushes.
- Verify no duplicate shell entries and that shell caching excludes user documents/model weights.
- Exercise app navigation, publication filtering/detail, question selection/answer/completion/new attempt and mode routing in a browser.

## Automated suite to add

- Unit: source scoping, retrieval ranking, citation/resource normalization, response renderer escaping, calculations, question scoring and storage migrations.
- Integration: document import/retrieval, publication detail/related guide, exam save/load, service-worker update and offline pack integrity.
- End-to-end: guest flows, General/Local/Maritime selection, no-source responses, model unavailable, storage failure, install/offline relaunch.
- Security: malicious document instructions, HTML/script injection, unauthorized admin RLS, file limits, API key exposure and API rate limits.
- Android: ABI/model compatibility, checksum, interrupted download, low storage/memory, backgrounding, offline generation, uninstall/update and Room persistence.

## Acceptance principle

Record exact device/browser/runtime/model versions and results. Do not claim coverage for untested devices. A failed/unavailable model should leave reading, search and calculators useful and must state that no generative answer was produced.
