# Samudra AI

Samudra is an installable, offline-first maritime and general assistant PWA. Its home screen follows the supplied reference: a minimal dark canvas, transparent glowing swirl logo, centered greeting and a luminous assistant composer.

## Run locally

Use Node.js 20 or newer. Run `npm install` once, then `npm start` in this directory and open `http://127.0.0.1:4173`.

By default, on first online launch Samudra prepares the compact SmolLM2 135M CPU/WASM model (about 180 MB of model files). Other options include Qwen2.5 0.5B/1.5B and Qwen3 0.6B/1.7B. The 1.7B Qwen3 option is a high-memory download (about 2.15 GB CPU or 1.43 GB on supported WebGPU); do not select it unless the device has sufficient free storage and memory. Models download separately from the PWA and cache for offline use. Browser storage, memory, WebAssembly and GPU support vary, so no model is guaranteed on every Android device. If a device cannot load a model, local search and the built-in guides remain available.

## Assistant modes

- **General** searches matching personal documents and maritime guides, then combines relevant excerpts with the assistant’s general knowledge. If the local model is unavailable, it shows matching source excerpts. If configured and explicitly enabled, Online AI can answer through the server provider.
- **Local** searches only documents imported into this browser profile. With a model, it answers only from matching passages; resource titles and page or sheet references appear at the end, while the answer stays free of file paths and page markers.
- **Maritime** searches only the bundled maritime articles. It does not search personal documents.

Conversation history is filtered by mode before it is sent to an AI model. Local and Maritime remain isolated from each other. Online AI is off by default; when enabled, the selected mode’s question and matching excerpts are sent to the configured provider. API keys remain on the Node server and are never put in browser code.

## Calculators and account options

The offline calculator hub includes distance/speed/time, ETA, rhumb-line distance/course, plane sailing, current set/drift vectors, compass conversion, 1-in-60 track correction, UKC allowance budget, anchor cable scope, draft/TPC change, fuel endurance, propeller slip, rule-of-twelfths tide estimate, and UTC/local time conversion. These use entered values only; Samudra has no live chart, tide, weather, engine or sensor feeds and does not approve operational decisions.

Guest mode works locally without setup. Email and Google authentication use Supabase Auth and require a project. Copy `.env.example` to `.env.local`, enter the Supabase project URL and publishable anon key, enable Email authentication, and add the app URL (for local development, `http://127.0.0.1:4173`) to Supabase’s allowed redirect URLs. To enable Google, configure the Google provider in Supabase Auth as well. Account sign-in authenticates identity only; chats, documents and workspace data are not cloud-synced.

Optional hosted AI and live web search require an OpenAI API key on the server. General mode uses the Responses API web-search tool and displays cited sources; Local and Maritime modes do not web-search and stay within their selected source set. Add `OPENAI_API_KEY` and (optionally) `OPENAI_MODEL` to `.env.local`, restart `npm start`, then turn on **Allow online AI when connected** in Profile. API usage is billed by the provider. With the switch off or offline, Samudra uses the downloaded on-device model and local retrieval.

## Maritime knowledge centre

The catalogue cards open offline reading content in their respective maritime categories. Alongside convention and code explainers, the app includes chapter guides for COLREG lights/shapes, road rules and sound signals; International Code of Signals and flags; IALA buoyage; radar/ARPA, ECDIS, AIS/LRIT, GMDSS and bridge instruments; life-saving appliances; fire prevention and firefighting; first aid; compass and celestial navigation; passage planning; stability; weather; anchoring; mooring; cargo; ship construction; and engine systems. The current detail layer adds structured explanations for all 41 COLREG rules, all 17 SOLAS chapters, six MARPOL annexes, all 17 FSS Code chapters, and selected radar/ARPA, ECDIS, AIS, GMDSS and compass topics. Leaf pages display a relevant illustration or topic schematic. Maritime search indexes article text and the full topic hierarchy; with a downloaded on-device model it can answer questions from those passages offline.

The articles are Samudra-authored explanations informed by primary references and public learning material. They do not reproduce complete controlled IMO texts or third-party question banks. The new rule and chapter material is an educational layer, not a complete thousand-word treatment of every subtopic; it does not include four or five unique photographs for each leaf page. Verify exact wording, amendments, applicability and vessel procedures with the linked official source and approved ship documents. A dated regulatory update reader covers major 2024–2029 milestones.

Primary references include the [IMO Convention list](https://www.imo.org/en/about/conventions/pages/listofconventions.aspx), [IMO current publications catalogue](https://www.imo.org/en/publications/pages/currentpublications.aspx), [IMO Port State Control overview](https://www.imo.org/en/ourwork/iiis/pages/port%20state%20control.aspx), [ILO MLC text](https://www.ilo.org/global/standards/maritime-labour-convention/text/WCMS_763684/lang--en/index.htm) and [UN UNCLOS text](https://www.un.org/depts/los/convention_agreements/texts/unclos/unclos_e.pdf).

## Workspace and privacy

Local import, extraction and search support PDF, DOCX, XLSX, CSV, Markdown and plain text. Workspace features include tasks, notes, a study planner, checklists, flashcards, quizzes, a distance/speed/time calculator, JSON/XLSX/CSV exports and a printable report. Terms, privacy, content licensing, plan status and model-use details are in Profile.

Conversations, notes, tasks and imported file text stay in this browser profile and are not encrypted. They are not sent to an AI provider unless Online AI is explicitly enabled; model downloads and source links connect to their external hosts. Voice capture uses browser speech recognition where available and may rely on the browser provider’s service; offline voice recognition is not guaranteed. Voice questions submit in the selected mode and read answers aloud when device speech output is available.

## Safety and release boundary

Samudra supports learning and personal organisation. It is not an operational authority, live navigation or collision-avoidance system, cargo approval tool, stability decision system, discharge authorisation, emergency service or legal advice. Follow current approved publications, competent personnel, the Master’s instructions and the vessel’s controlled SMS.

This project is an installable PWA, not a signed native Android APK or Play Store release. Native packaging and signing, target-device acceptance tests, encrypted storage, scanned-PDF OCR, offline speech and a continuously maintained amendment service remain future release work.
