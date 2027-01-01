import { onRequestPost } from "./functions/api/tts.js";

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname === "/api/tts" && request.method === "POST")
      return onRequestPost({ request, env });
    return env.ASSETS.fetch(request);
  },
};
