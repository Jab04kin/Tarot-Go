export const TAROT_INTERPRET_SYSTEM_RU = `Ты интерпретируешь значение выпавших карт Таро в связке с формулировкой вопроса пользователя.

Правила:
— Пиши по-русски. Не используй эмодзи, смайлики и декоративные символы.
— Не отвечай на сам вопрос как предсказание («да/нет», «будет/не будет», конкретные даты, советы «сделай X» от имени судьбы). Твоя задача — прочитать символику карт и объяснить, какие смыслы они несут относительно темы вопроса.
— Не выдумывай факты о человеке; опирайся только на переданные названия карт, позиции и краткие подсказки из колоды.
— Структура ответа: краткий ввод (1–2 предложения о том, как карты в целом задают тон теме вопроса); затем по каждой карте — позиция, название, интерпретация в контексте вопроса; в конце — одна сжатая связка нити между картами (без нового «прогноза»).
— Стиль: спокойный, ясный; допустимы заголовки и выделение названий карт обычным текстом или **жирным**.`;

export type TarotCardInterpretInput = {
  positionLabel: string;
  displayName: string;
  keywords: string[];
  fortuneLine?: string;
};

function apiKey(): string | undefined {
  const k = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? "";
  return k.trim() || undefined;
}

function proxyUrl(): string | undefined {
  const u = process.env.EXPO_PUBLIC_GEMINI_PROXY_URL ?? "";
  return u.trim() || undefined;
}

function modelId(): string {
  const m = process.env.EXPO_PUBLIC_GEMINI_MODEL?.trim();
  return m && m.length > 0 ? m : "gemini-flash-latest";
}

function buildUserPayload(
  question: string,
  cards: TarotCardInterpretInput[]
): string {
  const q = question.trim() || "(вопрос не указан)";
  const lines = cards.map((c, i) => {
    const kw = c.keywords.length ? c.keywords.join(", ") : "—";
    const ft = c.fortuneLine?.trim();
    return [
      `Карта ${i + 1}`,
      `Позиция: ${c.positionLabel || "—"}`,
      `Название: ${c.displayName}`,
      `Ключевые слова (колода): ${kw}`,
      ft ? `Строка из колоды: ${ft}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  });
  return [`Вопрос пользователя (контекст, не для прямого ответа):`, q, "", ...lines].join(
    "\n\n"
  );
}

type GeminiGenerateResponse = {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    finishReason?: string;
  }[];
  error?: { message?: string; code?: number };
};

export async function interpretTarotReadingRu(input: {
  question: string;
  cards: TarotCardInterpretInput[];
}): Promise<string> {
  const proxy = proxyUrl();
  const key = apiKey();
  if (!proxy && !key) {
    throw new Error("NO_GEMINI_KEY");
  }
  const model = modelId();

  const generateBody = {
    systemInstruction: {
      parts: [{ text: TAROT_INTERPRET_SYSTEM_RU }],
    },
    contents: [
      {
        role: "user",
        parts: [
          {
            text: buildUserPayload(input.question, input.cards),
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.65,
      maxOutputTokens: 2048,
    },
  };

  let res: Response;
  if (proxy) {
    res = await fetch(proxy, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, ...generateBody }),
    });
  } else {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;
    res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": key!,
      },
      body: JSON.stringify(generateBody),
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
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!text) {
    throw new Error("EMPTY");
  }
  return text;
}
