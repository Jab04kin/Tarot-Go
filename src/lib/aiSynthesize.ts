import { cardByIndex } from "../data/deck";

import type { HistoryEntry } from "./storage";

function lineFromEntry(e: HistoryEntry): string {
  const names = e.indices.map((i) => cardByIndex(i).displayName).join(", ");
  const tagStr = e.tags?.length ? ` [${e.tags.join(", ")}]` : "";
  return `${e.at.slice(0, 10)} ${e.mode} (${e.n}): ${names}${tagStr}`;
}

export async function synthesizeHistoryRu(
  entries: HistoryEntry[]
): Promise<string> {
  const key = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
  if (!key || key.length < 8) {
    throw new Error("NO_KEY");
  }
  const slice = entries.slice(0, 10);
  const body = slice.map(lineFromEntry).join("\n");
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Ты аналитик таро. Ответь кратко по-русски (3–6 предложений): повторяющиеся масти, настроение, одна практическая мысль. Без мистики про судьбу.",
        },
        {
          role: "user",
          content: `Последние расклады пользователя:\n${body}`,
        },
      ],
      max_tokens: 400,
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`HTTP_${res.status}:${t.slice(0, 120)}`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("EMPTY");
  return text;
}
