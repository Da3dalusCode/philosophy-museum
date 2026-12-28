# Auditorium applause

## Source and permission

Reviewed 28 December 2026 before integration. The audience response during each introduction uses two extracts from [400 people applauding a theatre show](https://freesound.org/people/Sadiquecat/sounds/795933/) by Sadiquecat. The recordist captured a live audience in Thuir, France, on 29 March 2025 using a Zoom H2n. Freesound published the recording on 30 March 2025 as sound 795933.

The [high-quality MP3 preview](https://cdn.freesound.org/previews/795/795933_5287430-hq.mp3) linked by that page is the exact offline source. It is a 48 kHz stereo file, 122.820 seconds long, 2,996,568 bytes. Its SHA-256 is `f8e9ea4b97955fba8f0c6d120bec79671964c684fcac69575f31ab4bc4c3adaf`. The source recording is a 96 kHz WAV. Use the specified preview to reproduce the edit.

Sadiquecat dedicated the sound to the public domain under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) and expressly makes credit optional on the source page. Copying, extracting, converting, adapting, mixing, performing and distributing both the original and edited sound are permitted, including commercial use. This covers public GitHub source and release copies, downloadable builds, GitHub Pages hosting and delivery to visitors' browsers. No attribution, notice, license text, fee, share-alike condition or further permission is required for these uses. CC0 gives no warranty or endorsement and does not waive third-party rights. The selected passages contain applause with no audible music or intelligible speech. No separate rights issue was identified for their use. The public release is compatible with the [project standard](../standards/third-party-materials.md).

## Offline mix

Save the preview locally and set `AUDITORIUM_APPLAUSE` to its file path before running [finishDebate.mjs](../../scripts/finishDebate.mjs) with the uncut master and score. The script verifies the exact file before decoding it. Keep the standalone recording outside the published assets. The browser receives only the mixed performance and never connects to Freesound.

The first response starts 2.275 seconds into the source as the first few people begin to clap. The second ends at 122.310 seconds as the room quiets. Each is one continuous passage, fitted to the existing pause using a trim and short cosine fades. The editor sums the stereo recording to the 24 kHz mono dialogue format before the existing gain, limiter and MP3 export. The speech, transcript and timing remain unchanged.

## Release measurements

Measured the encoded performances with FFmpeg's EBU R128 meter. The last two columns show how far each applause passage sits below the two seconds of speech and pauses immediately before it, in loudness units. The shortest response lasts 1.85 seconds in the Plain English purpose debate.

| Performance | Integrated LUFS | True peak dBTP | First response below introduction, LU | Second response below introduction, LU |
| --- | ---: | ---: | ---: | ---: |
| Meaning | −18.1 | −1.9 | 8.6 | 13.4 |
| Purpose · Academic | −18.1 | −1.7 | 11.4 | 12.4 |
| Purpose · Plain English | −18.1 | −2.1 | 13.0 | 16.0 |
| Anger · Academic | −18.1 | −1.9 | 10.9 | 12.4 |
| Anger · Plain English | −18.1 | −1.7 | 13.7 | 11.3 |
| Conscience · Academic | −18.0 | −2.1 | 14.4 | 7.6 |
| Conscience · Plain English | −18.1 | −1.7 | 9.2 | 9.2 |
| Truth · Academic | −18.2 | −1.7 | 11.0 | 8.6 |
| Truth · Plain English | −18.3 | −1.9 | 9.8 | 10.9 |
| Society · Academic | −18.2 | −1.6 | 9.3 | 11.8 |
| Society · Plain English | −18.1 | −1.8 | 11.5 | 13.8 |
| Reason · Academic | −18.1 | −1.7 | 11.7 | 13.6 |
| Reason · Plain English | −18.2 | −2.0 | 11.1 | 8.1 |
