import { cardByIndex } from "../data/deck";

import { openaiText, openaiViaProxy } from "./aiProxy";
import type { HistoryEntry } from "./storage";

function lineFromEntry(e: HistoryEntry): string {
  const names = e.indices.map((i) => cardByIndex(i).displayName).join(", ");
  const tagStr = e.tags?.length ? ` [${e.tags.join(", ")}]` : "";
  return `${e.at.slice(0, 10)} ${e.mode} (${e.n}): ${names}${tagStr}`;
}

export async function synthesizeHistoryRu(
  entries: HistoryEntry[],
): Promise<string> {
  const slice = entries.slice(0, 10);
  const body = slice.map(lineFromEntry).join("\n");

  const data = await openaiViaProxy({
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
  });

  return openaiText(data);
}
