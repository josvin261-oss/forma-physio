# Forma Physio

[Open Forma Physio on ChatGPT Sites](https://forma-physio-journey.confidentberry32.chatgpt.site/) · [Netlify shortcut](https://preeminent-rolypoly-4b9581.netlify.app/) · [Source on GitHub](https://github.com/josvin261-oss/forma-physio)

Rotate the 3D skin model, circle sore spots or use the area picker. Select a region to explore its layers. Describe your symptoms in your own words and answer the history and safety questions. You can also attach a report for local text extraction and review the result before using it.

The care plan includes daily activity tips, illustrated movement guides, and questions to discuss with a doctor or pharmacist. There are 16 movement demonstrations across eight rehabilitation groups. Urgent warning signs redirect the assessment to medical care. Follow-up chat runs in the browser with predefined rules.

## Call Forma

Choose **Call Forma**, start the call and allow the microphone. English speech is transcribed on your device with a bundled Whisper model. The guide reads replies using a local English voice when available and always shows captions. You can mute, repeat a question, edit a transcript, type, or end the call. Safety and movement-clearance answers require confirmation. No API key is needed. The first private call downloads about 55 MB of speech resources. For a quicker start on supported browsers, explicitly choose browser voice. The browser may send audio to its own recognition service in that mode. See the [speech model and software credits](dist/assets/voice/NOTICE.txt).

## Run or deploy

Run `node serve.cjs` and open the printed address. No API key or build is needed. To deploy to Netlify, import this repository using the included `netlify.toml`, or drop the contents of `dist` as a deployable folder. The primary public app runs on ChatGPT Sites. Netlify is connected to this repository and its homepage redirects to the primary app. Pushes to main deploy the repository to Netlify. Changes to the ChatGPT Site require a separate Sites publication.

## Clinical and privacy limits

The teaching model and assessment have not been clinically validated. They cannot diagnose, prescribe, interpret medical images or clear someone to exercise. Report text is processed in the browser. Exercise and medication information is educational and needs individual clinical confirmation.

See [the usage guide](README.txt) and [anatomy credits](dist/assets/atlas/credits.txt) for details.



