# Repository audit

Audit date: 2026-12-18. Scope: checked-out `feature/ultimate-platform-foundation`, the checked-in source files and application scripts. This is a source review, not a device acceptance report.

## Baseline and boundaries

- Existing application: vanilla JavaScript, HTML, CSS and a small Node server; no framework migration is needed.
- Distribution: GitHub Pages static PWA plus a local Node server for optional API routes. A static GitHub Pages deployment cannot provide the server-only online-AI routes.
- Persistence: browser storage and Cache Storage are used. Supabase Auth is optional configuration; the reviewed app has no connected Postgres schema, user-data sync, or CMS.
- AI: `assistant-routing.js`, `online-ai.js`, `model-manager.js`, `model-ui.js`. The browser model path uses Transformers.js / ONNX Runtime Web with WASM CPU capability, not WebLLM. Device memory, storage and runtime compatibility still vary.
- Content: existing article, hierarchy, reference and curriculum JavaScript files plus original short guides. The additions on this branch create publication metadata and an original practice bank, not the full corpus in the master prompt.
- Native: no Capacitor/Android Gradle/Kotlin project, llama.cpp runtime, APK, or AAB is present.
- Git baseline: `main` was preserved; work proceeds on `feature/ultimate-platform-foundation`. `backup/pre-master-prompt` marks the starting revision.

## Existing file register

| File | Classification | Audit finding / action |
|---|---|---|
| `index.html` | Extend | PWA shell and page/navigation markup; extended with publication library and original question bank. |
| `styles.css` | Preserve / extend | Main dark assistant and responsive UI styles. |
| `app.js` | Modify | Main navigation, chat, local guides/documents, calculators, account/workspace behavior and safe Markdown rendering. Large legacy module; split only with regression coverage. |
| `assistant-routing.js` | Modify | Mode-isolated retrieval and answer/resource footer; local excerpt fallback is not an LLM. |
| `online-ai.js` | Preserve / modify | Optional provider-backed server AI; requires server credentials and user opt-in. |
| `model-manager.js` | Modify | Browser model catalogue, WASM inference, cache and response prompting. Model availability/download is device/browser dependent. |
| `model-ui.js` | Modify | Model controls and status. Verify all labels against the actual WASM runtime. |
| `vendor/model-manager.bundle.js` | Generated / replace on build | Built browser dependency bundle; do not hand edit. |
| `document-tools.js` | Preserve | File extraction and document search integration. Current formats and OCR limits need user-facing clarity. |
| `vendor/document-tools.bundle.js` | Generated | Third-party browser bundle. |
| `vendor/mammoth.browser.min.js` | Preserve | DOCX browser extraction dependency. |
| `vendor/pdf.worker.mjs` | Preserve | PDF.js worker. |
| `calculators.js` | Preserve / extend | Offline entered-value calculators; no live navigation or sensor feeds. |
| `learning.js` | Preserve / extend | Existing learning features. New exam bank is separate and currently small. |
| `knowledge-data.js` | Preserve | Existing guide/article data. |
| `maritime-content.js` | Preserve / extend | Maritime article content. |
| `maritime-content-extra.js` | Preserve / extend | Additional guide content. |
| `maritime-content-expanded.js` | Preserve / extend | Expanded maritime reference content. |
| `maritime-hierarchy.js` | Preserve / extend | Structured topic / publication navigation. |
| `maritime-reference-2026.js` | Preserve / review | Dated regulatory milestones; verify against current primary sources before operational use. |
| `maritime-local-curriculum.js` | Preserve | Categorized local study content. |
| `maritime-local-systems.js` | Preserve | Local systems topics. |
| `maritime-topic-categorizer.js` | Preserve | Maritime categorization support. |
| `maritime-publications.js` | New | Version-aware publication metadata and original outlines; not full official texts. |
| `publication-library.js` | New | Search/filter/read UI for catalogue and original guides. |
| `publication-library.css` | New | Publication reader and safe response formatting styles. |
| `question-bank.js` | New | Original MCQs and descriptive prompts, basic exam/topic filtering, feedback, browser-local attempt record. No timed exam/analytics yet. |
| `question-bank.css` | New | Exam bank presentation. |
| `auth.js` | Preserve / review | Optional Supabase authentication; no established authorization/CMS roles or sync. |
| `server.js` | Preserve / review | Node static server and optional API; must remain server-only for provider secrets. |
| `service-worker.js` | Modify | App-shell precache and runtime GET caching. Keep shell lean; downloaded content/model assets need separately managed packs. |
| `manifest.webmanifest` | Preserve | PWA install metadata. |
| `logo.png`, `logo-192.png`, `icon.svg` | Preserve | Existing Samudra branding. |
| `build.cjs` | Modify | Rebuilds browser model bundle. |
| `pages-build.cjs` | Modify | Explicit GitHub Pages deployment allowlist; generated output is deployment artifact. |
| `package.json`, `package-lock.json` | Modify | Browser dependencies and build/start scripts; no automated test script currently. |
| `README.md` | Modify | Run, mode, content, privacy and release boundaries documented. |
| `THIRD_PARTY_NOTICES.md` | Modify | Dependency/model attribution and license notices. |
| `.env.example` | Preserve | Optional server configuration template; never commit secrets. |

## Baseline defects / gaps found

1. No automated test suite or test command existed at audit time.
2. No native Android project or Android model runtime exists.
3. Offline answers without a loaded model are retrieval excerpts, not generative AI; this must not be described as full offline intelligence.
4. Model downloads and runtime compatibility have not been tested on representative Android devices. Browser support is not universal.
5. General fallback is a limited local response function; general knowledge quality depends on installed model or configured online provider.
6. Maritime catalogue metadata is not a complete publication corpus; statutory edition metadata must be checked against official catalogue pages.
7. Question bank is a small original sample with immediate MCQ feedback and written prompts; it is not an exhaustive exam question archive or timed exam product.
8. Auth is not equivalent to data synchronization, billing, subscription enforcement, or admin permissions.
9. No rights-aware document ingestion/review pipeline, content version database, offline-pack manager or audit CMS is connected.
10. No service-worker update acceptance, low-storage recovery, Android, OCR, security or operational acceptance tests have been demonstrated.

## Deployment caution

Do not treat a successful static build as proof of a production release. Current branch changes are not a production deploy. GitHub Pages cannot host the optional Node server APIs. Use a protected pull-request workflow and test a preview before publishing.
