# DeeVoice Studio
**Record your voice. Check the quality. Export a dataset you own.**

A browser-based recording tool by DeeSystems. Record your own voice, including full sentences and long passages, listen to each take, and export a dataset for your own training workflow. The app does not train a voice model.

## How to use
1. Open the hosted app over HTTPS and enter the text you want to read.
2. Confirm you are recording your own voice. Allow microphone access when asked.
3. Record and listen back. Basic warnings flag low volume or possible clipping; they do not detect background noise or guarantee training quality.
4. Download the ZIP. It contains mono, 16-bit PCM WAV files and a JSON manifest with transcripts, sample rates, durations and quality flags. Your training framework may require resampling or converting the manifest.

Up to ten takes per page, five minutes per take. Start in a quiet room and read full sentences at a natural pace. The recorder needs a browser with MediaRecorder and Web Audio support.

## Privacy
This app has no backend, account, analytics, or upload. Microphone samples and transcripts are kept in page memory until you download or leave. Save the ZIP before refreshing. Only record your own voice; keep the exported dataset private unless you intend to share it.

## Run locally
From this directory, run `python3 -m http.server 8000` and open `http://localhost:8000`. Use HTTPS for non-local hosting. The app has no external dependencies. To deploy with GitHub Pages, publish the repository root from its default branch.
