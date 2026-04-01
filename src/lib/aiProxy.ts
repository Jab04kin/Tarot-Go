/**
 * Thin client for the unified ai-proxy Supabase Edge Function.
 *
 * When EXPO_PUBLIC_AI_PROXY_URL is set, ALL AI calls go through the proxy.
 * The proxy holds the API keys — the client sends none.
 *
 * Fallback: if no proxy URL, calls provider APIs directly using
 * client-side keys (EXPO_PUBLIC_GEMINI_API_KEY, etc.).
 */

/* ───────── config ───────── */

function proxyUrl(): string | undefined {
  const u = process.env.EXPO_PUBLIC_AI_PROXY_URL ?? "";
  return u.trim() || undefined;
}

/* ───────── Gemini via proxy ───────── */

export type GeminiGenerateResponse = {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    finishReason?: string;
  }[];
  error?: { message?: string; code?: number };
};

export async function geminiViaProxy(body: {
  model: string;
  systemInstruction: unknown;
  contents: unknown;
  generationConfig: unknown;
}): Promise<GeminiGenerateResponse> {
  const proxy = proxyUrl();
  let res: Response;

  if (proxy) {
    res = await fetch(proxy, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: "gemini", ...body }),
    });
  } else {
    // Direct fallback (client-side key)
    const key = (process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? "").trim();
    if (!key) throw new Error("NO_GEMINI_KEY");
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      body.model,
    )}:generateContent`;
    res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": key,
      },
      body: JSON.stringify({
        systemInstruction: body.systemInstruction,
        contents: body.contents,
        generationConfig: body.generationConfig,
      }),
    });
  }

  const raw = await res.text();
  let data: GeminiGenerateResponse;
  try {
    data = JSON.parse(raw) as GeminiGenerateResponse;
  } catch {
    throw new Error(`HTTP_${res.status}:${raw.slice(0, 200)}`);
  }
  if (!res.ok) {
    const msg = data.error?.message ?? raw.slice(0, 300);
    if (
      res.status === 400 &&
      /location|not supported|unsupported.*region|User location/i.test(msg)
    ) {
      throw new Error("GEMINI_GEO_BLOCKED");
    }
    throw new Error(`HTTP_${res.status}:${msg}`);
  }
  return data;
}

/** Extract plain text from Gemini response. */
export function geminiText(data: GeminiGenerateResponse): string {
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!text) throw new Error("EMPTY");
  return text;
}

/* ───────── OpenAI via proxy ───────── */

export type OpenAIChatResponse = {
  choices?: { message?: { content?: string } }[];
  error?: { message?: string };
};

export async function openaiViaProxy(body: {
  model?: string;
  messages: unknown;
  max_tokens?: number;
  temperature?: number;
}): Promise<OpenAIChatResponse> {
  const proxy = proxyUrl();
  let res: Response;

  if (proxy) {
    res = await fetch(proxy, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: "openai", ...body }),
    });
  } else {
    // Direct fallback (client-side key)
    const key = (process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? "").trim();
    if (!key) throw new Error("NO_KEY");
    res = await fetch("https://api.openai.com/v1/chat/completions", {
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
  }

  const raw = await res.text();
  let data: OpenAIChatResponse;
  try {
    data = JSON.parse(raw) as OpenAIChatResponse;
  } catch {
    throw new Error(`HTTP_${res.status}:${raw.slice(0, 200)}`);
  }
  if (!res.ok) {
    throw new Error(
      `HTTP_${res.status}:${data.error?.message ?? raw.slice(0, 200)}`,
    );
  }
  return data;
}

/** Extract text from OpenAI chat response. */
export function openaiText(data: OpenAIChatResponse): string {
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("EMPTY");
  return text;
}
