# Forma Physio

[![Forma Physio with three views of the same educational model, showing skin, muscles and skeleton](docs/images/cover.webp)](https://forma-physio-journey.confidentberry32.chatgpt.site/)

**[Open the live app](https://forma-physio-journey.confidentberry32.chatgpt.site/)** · [Explore the anatomy](https://forma-physio-journey.confidentberry32.chatgpt.site/#anatomy) · [Browse the rehab library](https://forma-physio-journey.confidentberry32.chatgpt.site/#rehab)

Point to where it hurts, describe what happened, and prepare questions for a clinician. Forma brings a rotatable 3D body, a guided symptom history and illustrated movement guides into one browser tab. You can use the form, type a conversation or speak aloud. No sign-in or API key is required.

> Forma is an educational prototype for adults. It has not been clinically validated. It cannot diagnose an injury, prescribe medication, clear you for exercise or contact emergency services. If you think you may have an emergency, seek local emergency care immediately.

[Try a check-in](#try-a-check-in) · [Explore the body](#explore-the-body) · [Movement guides](#movement-guides) · [Voice and privacy](#voice-and-privacy) · [Run locally](#run-locally) · [Project guide](docs/DEVELOPMENT.md)

## Try a check-in

1. **Choose a location.** Tap the skin, circle one or more sore spots, or use the searchable body-area list. For a quick tour, search for **left knee**. Left and right refer to the person shown on screen.
2. **Describe the symptoms.** Set the pain slider and answer the warning-sign questions. You can add your own story, including what happened and what makes the pain better or worse.
3. **Add relevant history.** Review health conditions and any activity restrictions. If you have a report, you can extract its text and check it against the original.
4. **Review the next step.** Depending on your answers, Forma may direct you to medical care or offer an optional movement check. When available, the care plan includes daily activity tips, illustrated exercises and questions to take to a clinician or pharmacist. Download the visit summary if you want a copy.

![Assessment with the body map, four-step progress indicator, body-area search, pain slider, and chat and call options](docs/images/assessment.webp)

On a phone, **Use area list** jumps directly to the search field. You can finish the form without interacting with the 3D model. [See the mobile screen](docs/images/mobile.webp).

## Understand the care plan

After the check-in, the plan explains four things in plain language.

| Question | Example for uncomplicated knee soreness |
| --- | --- |
| What might explain it? | The joint and the muscles and tendons around it can cause similar symptoms. A pain mark alone cannot identify the cause. |
| What can I do now? | If stairs are the trigger, a handrail or a shorter, level route may make daily activity easier. |
| Why can it hurt? | The thigh muscles help control the bend in the knee as you lower yourself down a step. |
| How can I reduce future flare-ups? | When level walking is comfortable, reintroduce shorter climbs before longer ones. |

[See the example knee care plan](docs/images/care-plan.webp).

The explanations change with the reported location and restrictions. Warning signs put urgent care first and suppress routine exercise suggestions. You can ask about any section in chat or voice, and the visit summary includes the educational notes. Sources appear in the plan. The app cannot tell which tissue is injured or prescribe a treatment.

## Explore the body

Open **Anatomy explorer** to look around without starting an assessment. Tap a region to separate its layers. Choose a muscle, bone or other visible structure to see its name, then isolate it for a closer look. The available structures depend on the region.

![Exploded left knee showing skin, superficial and deep muscles, bones, vessels and nerves](docs/images/anatomy.webp)

| What you want to do | How |
| --- | --- |
| See the other side | Drag to rotate or choose **Front** or **Back**. |
| Look closer | Scroll or pinch to zoom. Shift-drag or use two fingers to pan. |
| Navigate by keyboard | Focus the canvas. Use the arrow keys to rotate, **+** or **−** to zoom and **Home** to reset the view. |
| Mark more than one spot | In the assessment, choose **Circle pain**, draw each loop and choose **Done marking**. You can undo the last circle while marking. |
| Return from a cutaway | Choose **Whole body**. **Map controls** opens the instructions again. |

The model shows selected anatomy. Tissue boundaries and proportions are approximate, and fine nerves and vessels are enlarged for visibility. A pain mark records a location. It cannot identify which structure is injured.

## Movement guides

The library contains **8 regional guides and 16 illustrated movements**. Search by movement or body area, or filter by upper body, spine or lower body. Each guide includes written steps and advice on when to stop. **Watch the movement** opens an illustration that you can play, pause or scrub through at your own pace.

![Rehab library with region filters and eight illustrated guide cards](docs/images/library.webp)

The guides cover the knee, lower back, neck, shoulder, ankle and foot, hip, elbow and forearm, and wrist and hand. [See the heel-slide demonstration](docs/images/movement.webp). Warning signs or reported restrictions can pause movement suggestions. Follow your clinician’s instructions.

## Voice and privacy

**Guided chat** follows the same assessment using predefined questions and replies. **Call Forma** adds speech recognition and reads the guide’s replies when a local English playback voice is available. It is not a phone call to a healthcare professional. Safety-sensitive transcriptions are held for confirmation.

| Mode | What happens to your input |
| --- | --- |
| Form or typed chat | Answers and conversation stay in the page’s memory. Refreshing or starting over clears the assessment. |
| Private voice | The first call downloads about 55 MB of speech tools. The bundled English Whisper model transcribes audio on the device. Audio is discarded after transcription. |
| Optional browser voice | On supported browsers, you can choose a faster start. Your browser may send audio to its speech provider. This mode requires a separate choice. |
| Report or download | Report text extraction runs in the browser. A downloaded visit summary can contain sensitive details and remains on your device until you delete it. |

<details><summary>Preview the guided chat and voice consent screens</summary>

<p><img src="docs/images/chat.webp" width="360" alt="Guided chat confirming a fictional left knee pain location"> <img src="docs/images/voice.webp" width="216" alt="Private voice setup and optional browser speech consent"></p>
</details>

### Using a report

You can paste text or open **PDF, DOCX, TXT, JPG, PNG or WebP** files up to **12 MB**. PDFs are limited to **12 pages** and extracted text to **60,000 characters**. The reader supports English OCR. Review numbers, negations and restrictions before using extracted text. It cannot interpret diagnostic images. For a locked or unsupported document, paste the relevant passage instead.

## Run locally

With Git and Node.js installed, run the following commands. The ready-to-serve app is already committed.

```sh
git clone https://github.com/josvin261-oss/forma-physio.git
cd forma-physio
node serve.cjs
```

Open [localhost on port 4830](http://127.0.0.1:4830/). Use the HTTP server so browser workers, model files and report readers load correctly. Only editing the 3D renderer requires installing its build dependencies.

## Deployment and maintenance

The [ChatGPT Site](https://forma-physio-journey.confidentberry32.chatgpt.site/) is the primary public experience. The [Netlify homepage](https://preeminent-rolypoly-4b9581.netlify.app/) redirects there. GitHub pushes to `main` deploy `dist/` to Netlify. Publishing the ChatGPT Site is a separate step.

See the [developer guide](docs/DEVELOPMENT.md) for the source map, renderer build command, release checks and troubleshooting. The [anatomy credits](dist/assets/atlas/credits.txt), [software and font licences](dist/assets/licenses.txt) and [speech model notices](dist/assets/voice/NOTICE.txt) identify the upstream assets and their terms. The cover uses the bundled educational meshes. Product screenshots use demonstration inputs and contain no patient records.
