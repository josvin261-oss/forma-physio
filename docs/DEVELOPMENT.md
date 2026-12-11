# Working on Forma Physio

[Back to the illustrated overview](../README.md) · [Open the public app](https://forma-physio-journey.confidentberry32.chatgpt.site/)

## Source map

| Location | Responsibility |
| --- | --- |
| [dist/index.html](../dist/index.html) and [dist/studio.css](../dist/studio.css) | Page shell, navigation, responsive workspace, assessment progress and library cards. Supporting styles are loaded in the HTML head. |
| [dist/core.js](../dist/core.js) and [dist/events.js](../dist/events.js) | In-memory assessment state, step navigation, inputs, dialogs and events. |
| [dist/data.js](../dist/data.js) and [dist/app.js](../dist/app.js) | Questions, program content, safety routing, summaries and the library. |
| [dist/map.js](../dist/map.js), [dist/care.js](../dist/care.js) and [dist/motion.js](../dist/motion.js) | Anatomy controls, freehand pain marking, daily care information and illustrated movement demonstrations. |
| [source/](../source) | Unbundled Three.js renderer, model picking, pain overlays, materials and software fallback. |
| [dist/education.js](../dist/education.js) | Location-based explanations, pain science, everyday adjustments, prevention and sources. |
| [dist/chat.js](../dist/chat.js) and [dist/voice.js](../dist/voice.js) | Guided conversation, microphone consent, turn-taking, transcript review and playback. |
| [dist/reports.js](../dist/reports.js) | Local document parsing, OCR and text limits. |
| [dist/assets/](../dist/assets) | Compressed anatomy, thumbnails, fonts, report workers, speech models and licences. |
| [docs/images/](images) | Real application screens and the model-based cover used in the README. |

## Local workflow

Start the included server from the repository root with `node serve.cjs`. The interface is available at [localhost](http://127.0.0.1:4830/). Most interface edits can be tested by refreshing the page. There is no production API key or application database to configure.

To change the 3D renderer, rebuild its checked-in browser bundle.

```sh
cd source
npm install
npm run build
```

The build writes [dist/atlas3d.js](../dist/atlas3d.js). Commit the source and generated bundle together. For edits confined to the form, styles, chat, movement guides or documentation, the renderer does not need a rebuild.

## Checks before publishing

From the repository root, run the offline release checks with a current Node.js version.

```sh
node --test
```

The checks resolve documentation images and local links, parse the app’s script tags, and decompress and inspect the eight atlas data sets. The safety tests also exercise mixed symptom messages, triage priority, pain-score recording and region-specific education. They do not exercise a real microphone or clinically validate an assessment.

For a browser check, use fictional examples and try the following paths.

- At desktop and phone widths, load the skin view, rotate, zoom, open **Map controls** and use **Use area list** on a narrow screen.
- Select a paired region, remove it, then mark two separate circles. Inspect a regional cutaway and return to the whole body.
- Follow the assessment to its next step. Confirm warning signs or reported restrictions pause the exercise path.
- Filter the rehab library, open a movement, then play, pause and scrub the demonstration. Check for a helpful empty state when a search has no matches.
- Test typed chat and the private call with and without microphone permission. End a call and verify the microphone stops. Browser recognition is a separate opt-in.
- Review a fictional report before accepting it. Confirm the download contains the intended summary and that starting over clears page state.

## Hosting

[netlify.toml](../netlify.toml) publishes `dist`. The [published redirect file](../dist/_redirects) sends the Netlify homepage to the primary ChatGPT Site. Keep the README, repository homepage and redirect destination consistent. A successful Netlify deployment does not publish the ChatGPT Site.

For an independent copy that should run directly on **your own Netlify URL**, remove the homepage redirect from both files in your fork and deploy `dist/`. Other static hosts should serve the contents of `dist/` over HTTPS. Serve JavaScript modules as JavaScript and WebAssembly as `application/wasm`. Preserve binary files exactly.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Page opens but the model does not appear | Open the primary public site or use the local HTTP server. Confirm the atlas bundle and `assets/atlas/skin.bin` return successfully. Use the area list to continue the assessment. |
| Atlas layers fail during decoding | The `.bin` resources contain compressed data decoded by the app. Do not label the existing compression as an HTTP `Content-Encoding`. |
| Private voice takes time to start | The model loads on first use and depends on network speed and device memory. Keep typing while it loads, or explicitly choose browser voice if supported. |
| Microphone unavailable or replies are silent | Open the site directly over HTTPS or localhost and review microphone permissions. Captions remain available when there is no local English playback voice. |
| A scanned or protected report does not read correctly | Compare extracted text with the original. Paste the relevant text if needed and confirm clinician restrictions yourself. |
| An edit appears on GitHub but not on the shared site | Check the Git commit on the Netlify deployment and the separately published ChatGPT Site version. |

## Asset attribution

Retain the [anatomy attribution](../dist/assets/atlas/credits.txt), [software notices](../dist/assets/licenses.txt) and [voice attribution](../dist/assets/voice/NOTICE.txt) when redistributing assets. Individual datasets and libraries have their own licence terms.
