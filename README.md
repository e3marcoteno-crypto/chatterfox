# ChatterFox

Turn a short voice clip into a talking cartoon fox, or use the mouth movements in your own animation. Everything runs in your browser. No account, server, dependencies or API keys.

## Try it

1. Download and extract the project. Open **index.html** in desktop Chrome or Edge.
2. Press **Play** for a silent animation or **Load audio** for a voice recording (try WAV or MP3, up to 60 seconds and 25 MB).
3. Adjust **Expression** to change how far the mouth opens. Drag the timeline to inspect a pose.
4. Choose **Export WebM** to record video with sound at 1280 × 720, targeting 30 fps. Keep the tab visible until the clip finishes. Video export requires a compatible browser and a loaded clip.

## Use the animation data

**Save cues** downloads JSON containing fps, duration in seconds and an opening array. At time t in seconds, read opening[Math.floor(t * fps)] or use zero outside the clip. Each value runs from 0 (closed) to 1 (fully open). The silent demo can export cues too.

The analyzer measures the energy across audio channels every 1/30 second, suppresses quiet noise and smooths changes. It follows loudness, so music can trigger movement and different speech sounds have the same mouth shape. A clear solo voice works best.

## Development

- cues.js computes mouth movement from a Web Audio buffer.
- studio.js draws the fox on Canvas and handles playback and recording.
- index.html holds the controls and styling.

Run **node --test cues.test.js** with Node 20 or newer. No installation step is required. To check changes manually, import a short recording with pauses, scrub across a pause, export both formats and play the downloaded video with sound.

Contributions are welcome. For bugs, include your browser, file format and steps to reproduce. Use synthetic samples instead of private voice recordings. For changes to the analyzer, include a test demonstrating the new behavior.

## License

Apache License 2.0. See [LICENSE](LICENSE).
