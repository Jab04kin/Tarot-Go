type GeminiBody = {
  model?: string;
  systemInstruction?: unknown;
  contents?: unknown;
  generationConfig?: unknown;
};

export default async function handler(
  req: {
    method?: string;
    body: unknown;
  },
  res: {
    status: (c: number) => void;
    setHeader: (k: string, v: string) => void;
    send: (b: string) => void;
    json: (o: unknown) => void;
  }
) {
  if (req.method !== "POST") {
    res.status(405);
    res.json({
      error: { message: "Method not allowed" },
    });
    return;
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    res.status(500);
    res.json({
      error: { message: "Server: set GEMINI_API_KEY in deployment env" },
    });
    return;
  }

  const body = (typeof req.body === "object" && req.body !== null
    ? req.body
    : JSON.parse(String(req.body ?? "{}"))) as GeminiBody;

  const { model, systemInstruction, contents, generationConfig } = body;
  if (!model || typeof model !== "string") {
    res.status(400);
    res.json({ error: { message: "Missing model" } });
    return;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const r = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": key,
    },
    body: JSON.stringify({ systemInstruction, contents, generationConfig }),
  });

  const text = await r.text();
  res.status(r.status);
  res.setHeader("Content-Type", "application/json");
  res.send(text);
}
