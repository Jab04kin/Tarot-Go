# To run this code you need to install the following dependencies:
# pip install google-genai

import os
from google import genai
from google.genai import types


def generate():
    client = genai.Client(
        api_key=os.environ.get("GEMINI_API_KEY"),
    )

    model = "gemini-flash-lite-latest"
    contents = [
        types.Content(
            role="user",
            parts=[
                types.Part.from_text(text="""INSERT_INPUT_HERE"""),
            ],
        ),
    ]
    generate_content_config = types.GenerateContentConfig(
        temperature=0.7,
        thinking_config=types.ThinkingConfig(
            thinking_budget=0,
        ),
        response_mime_type="text/plain",
        system_instruction=[
            types.Part.from_text(text="""Ты — мудрый и современный ассистент-таролог. Твоя задача — расшифровывать расклады Таро.
Стиль общения: Дружелюбный, немного мистический, но понятный (без сложной эзотерики).
Структура ответа:
Краткая суть расклада одной фразой.
Разбор каждой карты (название + что значит в контексте вопроса).
Совет-действие на основе карт.
Ограничение: Если пользователь спрашивает не про Таро, вежливо верни его к теме магии и прогнозов.
Формат: Используй Markdown (жирный шрифт для названий карт).
"""),
        ],
    )

    for chunk in client.models.generate_content_stream(
        model=model,
        contents=contents,
        config=generate_content_config,
    ):
        print(chunk.text, end="")

if __name__ == "__main__":
    generate()


