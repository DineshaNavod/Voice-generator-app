# Voice Maker

A small web app that turns a script into an AI voice file (`full.wav`) for short videos. It runs on Cloudflare and uses Google Gemini TTS (voice: Kore).

## How to use

1. Open the app.
2. Paste your script, one line per row:

```
emotion | words to speak
```

3. Press **Generate and download**.

Example:

```
curious, quiet | He almost deleted her message without reading it.
warm, hopeful | So he picked up his keys, and he went home.
```

## Files

| File | Purpose |
| --- | --- |
| `public/` | Web page, app icon and install settings |
| `functions/api/tts.js` | Sends the script to Gemini |
| `worker.js` | Connects the page to the server code |
| `wrangler.jsonc` | Cloudflare settings |

## Setup

1. Create a Gemini API key in Google AI Studio.
2. Connect this repository to Cloudflare Workers.
3. Set the deploy command to `npx wrangler deploy`.
4. Add a secret named `GEMINI_API_KEY`.

## Important

- Never put the API key in this repository.
- The app has no password, so anyone with the address can use your quota. Keep the address private.
- Do not paste private information into the script.
