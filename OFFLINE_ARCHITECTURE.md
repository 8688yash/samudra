# Offline architecture

## Present PWA behavior

- Service worker precaches the app shell and caches same-origin GET responses.
- Maritime articles, publication metadata, calculators and question-bank source are bundled in the app and can be read offline after a successful install/cache.
- User documents and extracted text are held in the local browser profile and searched locally.
- Browser model manager uses Transformers.js with ONNX/WASM CPU runtime. Model artifacts download separately from the PWA and rely on browser storage. This is not a native inference runtime and not guaranteed on every Android device.
- General, Local and Maritime routing are source-scoped. When a model is unavailable, Local can return retrieved excerpts and Maritime can show bundled guide text; those fallbacks are retrieval/guide display, not generated AI.

## Target offline flow

1. Cache immutable app shell by version; activate only after required assets validate.
2. Store user-selected content packs and model artifacts separately from shell cache.
3. Keep a manifest with content version, artifact version, bytes, SHA-256, source/license and index version.
4. Extract/chunk/index document and guide content locally; hybrid keyword/semantic retrieval must only search the selected mode's permitted sources.
5. Invoke the user-selected local runtime; never silently send documents or prompts online.
6. Present answer state, source edition and local/online inference state.
7. Support cancellation, retry, delete and storage-pressure recovery.

## Current limitations

- No independent offline pack manager, integrity-checked content bundle or explicit download/update/delete UI exists yet.
- Current service worker shell includes application files but does not implement a transactional content-pack lifecycle.
- Local search is not a fully verified embeddings/vector database system.
- The browser model can fail because of device RAM, storage quotas, browser termination, WebAssembly limits or unsupported APIs. A downloaded model does not imply acceptable generation performance.
- Offline speech, scanned-document OCR and native background/resumable model downloads are not implemented.

## Required acceptance matrix

Test fresh install, first cache, airplane-mode relaunch, app update, interrupted model fetch, quota full, cache eviction, browser restart, low-memory unload/reload, document import/index, each source-isolated mode and model removal on representative supported browsers and devices.
