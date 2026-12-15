# Битва под Москвой 1941 — проект ролика (Remotion)

Композиции: `Vietnam` (основной ролик, старый id), `WarCover` (обложка).
Все выноски, камера, даты, плашки и линия фронта привязаны к **словам голоса**: `tw('фраза')` ищет слова в `src/audio-words.json`.
Пока записи нет, `audio-words.json` — оценка по тексту (`scripts/prep/est_words.py`). Когда придёт WAV — заменить на реальную расстановку слов (Whisper), и всё перетайминется само.

## Рендер (обязательные флаги Chromium)
```
F='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'
# превью (≈10 мин)
npx remotion render Vietnam out/ms-prev-v1.mp4 --scale=0.5 --concurrency=2 --crf=26 --chromium-flags="$F"
# финал (≈28 мин)
npx remotion render Vietnam out/ms-final-v1.mp4 --concurrency=3 --crf=20 --jpeg-quality=95 --chromium-flags="$F"
# обложка
npx remotion still WarCover out/cover.png --frame=<кадр хука> --chromium-flags="$F"
```
Проверки: `npx tsc --noEmit`; `checkcalls` (должно быть `issues: 0`); `camspeed`; `python3 scripts/glitch.py out/…mp4`.
Лёгкая копия: `ffmpeg -i in.mp4 -c:v libx264 -crf 25 -preset medium -c:a copy -movflags +faststart out.mp4`.

## Концовка (пункты 1–4 из аналитики)
1. от кульминации (5 декабря) до финального вопроса ≤ ~12 с речи; цифры вынесены раньше;
2. тизер «Ответ в самом конце» на пике;
3. кнопки 1/2 появляются на экране **до** вопроса диктора (`FIN_T`, `BTN1_T`, `BTN2_T`);
4. значок канала и «Подпишись…» в конце (`BADGE_T`, `CTA_T`).
