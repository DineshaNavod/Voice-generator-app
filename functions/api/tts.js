const MODEL = "gemini-3.8-flash-tts";
const VOICE = "Kore";
const DESCRIPTION =
  "American English. A warm, real person telling a true-feeling story to one " +
  "close friend late at night. Natural breathing, small pauses, not like an advert";

const part = (text, style) => ({ text, speech_metadata: { style } });
const fail = (status, error) => Response.json({ error }, { status });

function ask(key, parts) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { voice: VOICE } },
      },
    }),
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY)
    return fail(500, "The key is missing. Add GEMINI_API_KEY in Cloudflare, then deploy again.");

  let body;
  try { body = await request.json(); } catch { return fail(400, "Could not read the request."); }

  const rows = Array.isArray(body.rows) ? body.rows : [];
  if (!rows.length || rows.length > 30 || JSON.stringify(rows).length > 6000)
    return fail(400, "Paste between 1 and 30 lines (about 5,000 characters at most).");

  let res = await ask(env.GEMINI_API_KEY,
    rows.map(r => part(String(r.text), `${DESCRIPTION}. Emotion: ${r.emotion}. Pause one second at the end`)));
  let oneStyle = false;

  if (res.status === 400) {
    const detail = await res.clone().text();
    if (detail.includes("INVALID_ARGUMENT")) {
      oneStyle = true;
      res = await ask(env.GEMINI_API_KEY, [part(rows.map(r => r.text).join("\n\n"),
        `${DESCRIPTION}. Start serious, become sad in the middle, end hopeful. Pause one second between paragraphs`)]);
    }
  }

  if (!res.ok) {
    const info = await res.json().catch(() => ({}));
    return fail(res.status, info.error?.message || "Google returned an error.");
  }

  // Pass Google's answer straight through, so the free plan's CPU limit is not used up.
  return new Response(res.body, {
    headers: { "Content-Type": "application/json", "X-One-Style": oneStyle ? "1" : "0" },
  });
}
