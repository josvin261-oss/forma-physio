Forma Physio
============

The complete static app is in dist. It includes the map, fonts, exercise text, report reader, English OCR model, and software licences. No build or API key is required.

Running locally
---------------
Unzip this folder. With Node.js installed, open a terminal in the unzipped folder and run

    node serve.cjs

Open the local URL printed in the terminal. Use Ctrl+C to stop the server. A local HTTP server is needed for PDF and image-reading workers. To deploy on a static web host, serve the contents of dist over HTTPS. Serve .mjs files as JavaScript and .gz files as binary assets.

Using the app
-------------
Drag the skin model to turn it. Use the wheel or pinch to zoom and Shift-drag or drag with two fingers to pan. The arrow keys, plus and minus, and Home are also available when the canvas is focused. Left and right are the model’s own sides. Tap an area of skin to record a location and separate its layers. Select a named structure, search the Structures list or isolate a part. Use Whole body to return. Remove a selected location with its chip. If your location has no side specified, the paired anatomy preview uses the left side as an example. Choose a side in the location search to be explicit.

Guided chat and the form share the assessment. Chat accepts free text, suggests details for confirmation and asks about warning signs, history and everyday function. If appropriate, it can guide up to two gentle movements in individual steps with a check after each. Reflexes require a clinical examination. The chat follows local rules and can miss or misunderstand context. Do not rely on it for urgent care, diagnosis or exercise clearance. Visit downloads include conversation text. Avoid personal identifiers and protect your download.

Check the pain slider, then continue to the safety and history questions. A clinician review may be suggested before you reach the movement check. For eligible users the check is optional. Choosing to skip it leaves exercise recommendations on hold. The download button saves a text summary for a clinical visit. A summary can contain health details, so store it carefully.

Health and privacy
------------------
This is an educational prototype for adults. Its rule-based guidance has not been clinically validated. It cannot diagnose, rule out emergencies, prescribe treatment or give medical clearance. Get advice from a qualified professional before exercising. For possible emergencies, contact your local emergency service immediately. Clinical references appear under Help & safety.

Report processing runs in the browser. The report reader extracts text and selects lines and keywords for review. It cannot interpret medical images. English OCR can introduce errors, and a keyword match can miss or misread instructions, negation and context. Check the original and follow your clinician's instructions. The reader accepts TXT, DOCX, PDF, JPG, PNG and WebP up to 12 MB, 12 PDF pages and 60,000 extracted characters. Protected documents and some complex layouts may require pasting the relevant text.

The app keeps assessment answers in page memory. Refresh or start over to clear them. A downloaded summary stays on disk. The source package contains no patient records.

Editing
-------
dist/index.html and dist/style.css provide the interface.
dist/core.js handles transitions and forms. dist/map.js manages the 3D viewer controls. dist/chat.js contains the local conversation. dist/experience.css styles the viewer and conversation.
dist/areas.js contains the six illustrated location shortcuts.
dist/events.js handles actions, dialogs and the report review.
dist/app.js contains the decision rules, summaries and library.
dist/data.js contains questions, educational guidance and clinical references.
dist/reports.js extracts report text locally.
dist/assets/ contains the illustrations and bundled resources.
Illustrations.txt records the built-in imagegen prompts used for the images. Each plate was split into front (0) and back (1) WebP assets under dist/assets/. The current 3D viewer thumbnails are rendered from the included geometry.
dist/assets/licenses.txt and dist/assets/atlas/credits.txt list the third-party notices and anatomy licences. The atlas is a simplified teaching model. Regional cut planes and system alignment are approximate. Fine branches are enlarged at low zoom. This is not clinical or patient-specific imaging.

The source folder contains the unbundled 3D renderer. To rebuild after editing, open a terminal in source and run npm install followed by npm run build. The ready-to-run dist folder already contains the resulting atlas3d.js. Model .bin files are gzip-compressed binary resources and should be served without adding a Content-Encoding header for that existing compression.


Using the updated prototype
---------------------------
Open the public site at https://forma-physio-journey.confidentberry32.chatgpt.site/ or find the source at https://github.com/josvin261-oss/forma-physio.
Rotate the model and select an area to open the regional cutaway. Use Circle pain to draw around additional affected areas, or use the accessible area picker. Describe it in your words opens a free-text history.
The assessment includes 16 illustrated movement demonstrations, daily activity suggestions, choices a clinician may discuss, and questions about medicines to take to a pharmacist. Urgent symptoms take priority over rehabilitation. Ask about my plan continues the guided conversation. The chat runs locally using rules and does not connect to a doctor or language model.
Voice calls and deployment
--------------------------
Choose Call Forma and Start voice call. Allow microphone access. Say a short phrase, then pause. Routine replies can be sent automatically. Verify important answers on screen. Use Mute, Repeat question or End call, or switch to typing at any point. Recognition runs in this browser using a bundled English Whisper model. The first voice call downloads about 55 MB. It needs HTTPS or localhost, WebAssembly, microphone permission and a recent browser. If a local English voice is unavailable, responses appear as captions. Private mode uses no external voice service. Supported browsers also offer an optional faster browser-voice mode. Choosing it lets the browser use its own recognition service, which may receive audio. Neither mode needs an API key. The underlying assessment is guided and cannot diagnose, prescribe or contact emergency services.
The primary app is https://forma-physio-journey.confidentberry32.chatgpt.site/. The claimed Netlify homepage redirects visitors there. It uses https://github.com/josvin261-oss/forma-physio, production branch main and publish directory dist. Pushes trigger builds. The ChatGPT Site has its own publication workflow. See dist/assets/voice/NOTICE.txt for speech software and model credits.


Interface and illustrated guide
-------------------------------
The README.md in the source download includes the illustrated walkthrough. Screenshots are in docs/images. Open Map controls for keyboard and touch instructions. On a phone Use area list jumps to the searchable locations. The rehab library previews an example movement on each program card.
See docs/DEVELOPMENT.md for the component map, release checks, hosting details and troubleshooting.

