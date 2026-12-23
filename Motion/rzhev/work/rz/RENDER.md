# Ржевская битва 1942–1943 — проект ролика (Remotion)

Композиции: `Vietnam` (основной ролик, старый id), `WarCover` (обложка).
Все выноски, камера, даты, плашки и линия фронта привязаны к **словам голоса**: `tw('фраза')` ищет слова в `src/audio-words.json`.
Пока записи нет, `audio-words.json` — оценка по тексту (`scripts/prep/est_words.py`). Когда придёт WAV — заменить на реальную расстановку слов (Whisper), и всё перетайминется само.

## Рендер (обязательные флаги Chromium)
```
F='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'
# превью (≈10 мин)
npx remotion render Vietnam out/sv-prev-v1.mp4 --scale=0.5 --concurrency=2 --crf=26 --chromium-flags="$F"
# финал (≈28 мин)
npx remotion render Vietnam out/sv-final-v1.mp4 --concurrency=3 --crf=20 --jpeg-quality=95 --chromium-flags="$F"
# обложка
npx remotion still WarCover out/cover.png --frame=<кадр хука> --chromium-flags="$F"
```
Проверки: `npx tsc --noEmit`; `checkcalls` (должно быть `issues: 0`); `camspeed`. После КАЖДОГО рендера, и превью, и финала: `python3 scripts/glitch.py VIDEO` (битые кадры) и `python3 scripts/subdrop.py VIDEO` (пропавшие на кадр субтитры); чинит `scripts/patch.py`.
Лёгкая копия: `ffmpeg -i in.mp4 -c:v libx264 -crf 25 -preset medium -c:a copy -movflags +faststart out.mp4`.

## Карта
Меркатор 27–41° в. д., 40.5–47.5° с. ш. (`scripts/prep/svgeo.py`). Рельеф: z6 обзор, z8 Крым, z11 Севастополь (`dl_sv.sh`, `relief_sv.py`).
Суша в рамках Крыма и Севастополя — маски по рельефу (`land_cr.png`, `land_sev.png`; бухты Севастополя дорисованы ориентировочно).
Территория у немцев — 6 фаз (`geo.ts`, RAW), ориентировочно по схемам Крымской операции.

## Концовка
Классическая: вопрос диктора → заголовок «ПОЧЕМУ ТАК БЫСТРО?», кнопки 1/2 появляются вместе с вариантами ответа в голосе. Без значка канала и призыва подписаться.
