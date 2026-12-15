# DeeVoice Studio

![DeeVoice Studio: record, review, and export your own voice](studio-banner.svg)

**Turn a microphone and a script into a portable voice dataset.**

DeeVoice Studio is a browser recorder by **DeeSystems** for people collecting their own voice samples for speech or voice-model workflows. Paste a script, record full sentences or longer passages, and listen back before exporting. Your audio and transcripts stay in the app until you save them. No account or audio uploads. Training happens separately, in a tool you choose.

[**Open the browser studio**](https://deesystem.github.io/DeeVoiceStudio/) · [**Windows and macOS downloads**](https://github.com/DeeSystem/DeeVoiceStudio/releases/tag/v0.1.0)

## From script to dataset

![Three steps: record your voice, review the takes, export WAV and JSON](record-review-export.svg)

1. **Record.** Paste the words you will read. Confirm you're recording your own voice and allow microphone access when prompted. Record up to ten takes per page, five minutes per take.
2. **Review.** Play each take and delete the ones you don't want. Level warnings flag low volume and possible clipping. They don't detect background noise or guarantee training quality.
3. **Export.** Download one ZIP containing mono 16-bit PCM WAV files in `audio/` and a `manifest.json` with the transcript, sample rate, duration, and quality flags for each take. Your training framework may require resampling or a different manifest format.

**Recording tip:** Start in a quiet room, keep your distance from the mic consistent, and read at your normal speaking pace. Match the script to what you actually say.

## Choose how to run it

| Edition | How it works |
| --- | --- |
| [Browser](https://deesystem.github.io/DeeVoiceStudio/) | No install. Use a browser with MediaRecorder and Web Audio. |
| [Windows EXE](https://github.com/DeeSystem/DeeVoiceStudio/releases/download/v0.1.0/DeeVoiceStudio-0.1.0-Windows.exe) | Unsigned preview launcher. Serves the bundled studio locally and opens it in your browser. |
| [macOS DMG](https://github.com/DeeSystem/DeeVoiceStudio/releases/download/v0.1.0/DeeVoice-Studio-0.1.0-macOS.dmg) | Universal preview app for Intel and Apple silicon, macOS 12+. Not notarized. Loads the hosted studio over HTTPS. |
| [Source ZIP](https://github.com/DeeSystem/DeeVoiceStudio/releases/tag/v0.1.0) | Run locally with Python 3. Windows also has a portable `.cmd` launcher in the ZIP. |

## Privacy

The recorder has no app backend or analytics. Audio and transcripts are held in page memory, so **save the ZIP before refreshing or closing the app**. Only record your own voice, and share the export only if you intend to.

## Run locally from source

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository directory, then open `http://localhost:8000`. Use HTTPS for non-local hosting. The web recorder uses plain HTML and JavaScript with no external dependencies. GitHub Pages serves it from the repository root.
