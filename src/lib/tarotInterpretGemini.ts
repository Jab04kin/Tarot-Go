import { geminiText, geminiViaProxy } from "./aiProxy";

export const TAROT_INTERPRET_SYSTEM_RU = `Ты — лаконичный таро-консультант. Отвечай по-русски.

Жёсткие правила:
— НЕ упоминай названия карт, масти, нумерацию. Пользователь сам видит карты на экране.
— НЕ используй markdown-разметку (звёздочки, решётки, списки). Только чистый текст с абзацами.
— НЕ используй эмодзи и декоративные символы.
— НЕ давай прямых предсказаний (да/нет, даты, «сделай X»). Передавай смысл символики.
— На каждую карту — максимум 2–3 коротких предложения, отражающих суть в контексте вопроса.
— В конце — общее заключение (2–3 предложения), объединяющее послание всех карт.
— Весь ответ — не длиннее 6–8 предложений при одной карте, 10–14 при трёх.
— Стиль: тёплый, понятный, без пафоса и мистического тумана. Как совет от мудрого друга.`;

export type TarotCardInterpretInput = {
  positionLabel: string;
  displayName: string;
  keywords: string[];
  fortuneLine?: string;
};

function modelId(): string {
  const m = process.env.EXPO_PUBLIC_GEMINI_MODEL?.trim();
  return m && m.length > 0 ? m : "gemini-flash-latest";
}

function buildUserPayload(
  question: string,
  cards: TarotCardInterpretInput[],
): string {
  const q = question.trim() || "(вопрос не указан)";
  const lines = cards.map((c, i) => {
    const kw = c.keywords.length ? c.keywords.join(", ") : "—";
    const ft = c.fortuneLine?.trim();
    const parts = [`Карта ${i + 1} (${c.positionLabel || "—"}): ${kw}`];
    if (ft) parts.push(ft);
    return parts.join(". ");
  });
  return `Вопрос: ${q}\n\n${lines.join("\n")}`;
}

export async function interpretTarotReadingRu(input: {
  question: string;
  cards: TarotCardInterpretInput[];
}): Promise<string> {
  const data = await geminiViaProxy({
    model: modelId(),
    systemInstruction: {
      parts: [{ text: TAROT_INTERPRET_SYSTEM_RU }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: buildUserPayload(input.question, input.cards) }],
      },
    ],
    generationConfig: {
      temperature: 0.55,
      maxOutputTokens: 600,
    },
  });

  return geminiText(data);
}
