/**
 * Universal AI proxy with key rotation.
 *
 * Gemini keys rotate on 429 / 5xx / geo-block:
 *   GEMINI_API_KEY → GEMINI_API_KEY_2 → GEMINI_API_KEY_3
 *
 * Secrets (supabase secrets set):
 *   GEMINI_API_KEY, GEMINI_API_KEY_2, GEMINI_API_KEY_3
 *   OPENAI_API_KEY (optional)
 *
 * POST { provider: "gemini"|"openai", model, ... }
 */

const cors: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

function jsonErr(msg: string, status = 500) {
  return json({ error: { message: msg } }, status);
}

/* ───── Gemini key pool ───── */

function geminiKeys(): string[] {
  const keys: string[] = [];
  const k1 = Deno.env.get("GEMINI_API_KEY");
  const k2 = Deno.env.get("GEMINI_API_KEY_2");
  const k3 = Deno.env.get("GEMINI_API_KEY_3");
  if (k1) keys.push(k1);
  if (k2) keys.push(k2);
  if (k3) keys.push(k3);
  return keys;
}

/** Should we try the next key? */
function isRetryableGemini(status: number, body: string): boolean {
  if (status === 429) return true; // rate limit
  if (status === 403) return true; // geo-block / quota
  if (status >= 500) return true; // server error
  if (
    status === 400 &&
    /location|not supported|unsupported.*region|User location/i.test(body)
  ) {
    return true; // geo-block disguised as 400
  }
  return false;
}

async function callGemini(
  model: string,
  generateBody: unknown,
): Promise<Response> {
  const keys = geminiKeys();
  if (keys.length === 0) return jsonErr("No GEMINI_API_KEY configured", 500);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent`;

  let lastStatus = 500;
  let lastBody = "";

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const keyLabel = i === 0 ? "primary" : `key_${i + 1}`;

    try {
      const r = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": key,
        },
        body: JSON.stringify(generateBody),
      });

      const text = await r.text();
      lastStatus = r.status;
      lastBody = text;

      if (r.ok) {
        // Success — return with header indicating which key was used
        return new Response(text, {
          status: 200,
          headers: {
            ...cors,
            "Content-Type": "application/json",
            "X-Key-Used": keyLabel,
          },
        });
      }

      // Check if we should try next key
      if (isRetryableGemini(r.status, text) && i < keys.length - 1) {
        console.log(
          `Gemini ${keyLabel} returned ${r.status}, rotating to next key...`,
        );
        continue;
      }

      // Non-retryable error or last key — return as-is
      return new Response(text, {
        status: r.status,
        headers: {
          ...cors,
          "Content-Type": "application/json",
          "X-Key-Used": keyLabel,
        },
      });
    } catch (err) {
      console.error(`Gemini ${keyLabel} fetch error:`, err);
      lastBody = String(err);
      if (i < keys.length - 1) continue;
    }
  }

  return jsonErr(`All ${keys.length} Gemini keys exhausted. Last: ${lastStatus} ${lastBody.slice(0, 200)}`, 502);
}

/* ───── OpenAI ───── */

async function callOpenAI(body: Record<string, unknown>): Promise<Response> {
  const key = Deno.env.get("OPENAI_API_KEY");
  if (!key) return jsonErr("OPENAI_API_KEY not set", 500);

  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: body.model ?? "gpt-4o-mini",
      messages: body.messages,
      max_tokens: body.max_tokens ?? 400,
      temperature: body.temperature,
    }),
  });

  const text = await r.text();
  return new Response(text, {
    status: r.status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

/* ───── Entry point ───── */

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }
  if (req.method !== "POST") {
    return jsonErr("Method not allowed", 405);
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonErr("Invalid JSON", 400);
  }

  const provider = String(body.provider ?? "gemini");

  if (provider === "gemini") {
    const model = body.model;
    if (typeof model !== "string" || !model) {
      return jsonErr("Missing model", 400);
    }
    return callGemini(model, {
      systemInstruction: body.systemInstruction,
      contents: body.contents,
      generationConfig: body.generationConfig,
    });
  }

  if (provider === "openai") {
    return callOpenAI(body);
  }

  return jsonErr(`Unknown provider: ${provider}`, 400);
});
