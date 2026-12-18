# Android architecture

## Current state

There is no Android Studio project, Capacitor shell, Kotlin plugin, llama.cpp integration, GGUF model catalogue, APK or AAB in this repository increment. The PWA can be installed from a supported browser; that is not equivalent to a standalone native release.

## Proposed staged design

- Capacitor wrapper around the existing web experience.
- Kotlin model manager service with a maintained llama.cpp Android binding, ABI-specific runtime and reviewed model catalogue.
- WorkManager downloads to app-private storage with retry/resume where server and runtime support it, SHA-256 verification and notifications.
- Native inference interface streams tokens through a narrow bridge; never transfers model files through JavaScript.
- Room for structured settings, article packs, attempts and migration state; app-private files for model/content assets.
- Device capability report checks ABI, RAM/storage estimates and runtime availability; estimates are advisory and model-specific.
- Native lifecycle covers unload on memory pressure, cancellation, backgrounding, crash recovery and delete.

## Decisions before implementation

Choose minimum Android/API and ABI targets, model families and permissive licenses, runtime version, supported RAM tiers, background behavior, signing owner and distribution channel. Benchmark on low-, mid- and high-range phones; do not promise all-device support. Verify each model's actual artifact hash and license before listing it.

## Release gate

Build reproducibly, run Android instrumentation and offline inference tests on physical devices, sign privately, verify install/update/data retention and publish an APK/AAB only after user-approved release workflow. None of these deliverables is claimed present yet.
