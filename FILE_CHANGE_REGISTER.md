# File change register

## Changed in this development increment

| File | Change |
|---|---|
| `app.js` | Safe structured Markdown response rendering; exposes a narrow knowledge UI bridge for resource actions. |
| `assistant-routing.js` | Enforces Local/Maritime source scope, makes fallback wording transparent, structures answers and appends resource links/titles. |
| `model-manager.js` | Browser CPU/WASM model configuration and mode-scoped prompting; generated bundle is rebuilt from this source. |
| `model-ui.js` | Model manager interface aligned with available model/runtime actions. |
| `build.cjs` | Build browser model bundle. |
| `vendor/model-manager.bundle.js` | Generated artifact, do not hand edit. |
| `index.html` | Publication catalogue and question-bank entry points, styles and script registration. |
| `publication-library.js` | New reader, search, filters, saved items and resource actions. |
| `publication-library.css` | New responsive publication/reader styles. |
| `maritime-publications.js` | New source/edition/access/rights metadata and outlines. |
| `question-bank.js` | New authored practice content and self-paced exam/topic selection; completion attempts persisted locally. |
| `question-bank.css` | New question-bank styles. |
| `exam-engine.js` | Timed mock exams, countdown, question navigation, post-submit review and local score summary. |
| `.github/workflows/validate.yml` | Pull request and main-branch build, syntax, packaging and offline-shell validation. |
| `scripts/check-pages-package.cjs` | Checks local page asset references and required offline-shell modules. |
| `service-worker.js` | Precaches new application modules; keep large user-selectable content out of app shell. |
| `pages-build.cjs` | Adds new static assets to GitHub Pages output allowlist. |
| `package.json`, `package-lock.json` | Browser inference dependency/build changes. |
| `README.md` | Documents use, modes, privacy, sources and known release boundary. |
| `THIRD_PARTY_NOTICES.md` | Dependency/model notices. |

## Documentation and schema added in this increment

- `REPOSITORY_AUDIT.md`
- `IMPLEMENTATION_PLAN.md`
- `FILE_CHANGE_REGISTER.md`
- `DATABASE_DESIGN.md`
- `OFFLINE_ARCHITECTURE.md`
- `MARITIME_CONTENT_PLAN.md`
- `QUESTION_BANK_PLAN.md`
- `ANDROID_ARCHITECTURE.md`
- `TESTING_PLAN.md`
- `supabase/migrations/202612180001_maritime_learning_schema.sql`

## Important exclusions

The browser model bundle contains runtime code only; model weights are fetched and cached by the browser. No private keys, official paid publication text, third-party proprietary question bank, APK/AAB, server CMS, database deployment or production deployment is included. These are not represented as completed.

## Latest development increment

| File | Change |
|---|---|
| `maritime-detail-notes.js` | Added Samudra-authored explanations for 41 COLREG rules, SOLAS chapter overviews, MARPOL annex overviews, the 17 FSS chapters and selected navigation/radio instrument topics; links to primary IMO/ITU material. |
| `app.js` | Renders multi-section topic explanations, adds topic diagrams and routes voice questions to speech output when available. |
| `index.html` | Adds the microphone action beside the chat send control and exposes the advanced model choice; loads the detail content after hierarchy extensions. |
| `model-manager.js` | Adds the optional high-memory Qwen3 1.7B ONNX model. |
| `assistant-routing.js` | Clarifies source/model provenance and ensures no-source answers identify that no external references were consulted. |
| `server.js` | Strengthens online answer scoping and structured response instructions. |
| `app-overrides.css` | Adds daylight theme and microphone status styling. |
| `question-bank.js` | Adds original scenario MCQs and written prompts (from the preceding increment). |
| `service-worker.js`, `pages-build.cjs` | Cache and package the new detail module and theme stylesheet. |
| `README.md`, `MARITIME_CONTENT_PLAN.md` | Update model, voice, content scope and known limitations. |
