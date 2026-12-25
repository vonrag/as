# Ржевская битва 1942–1943 — проект ролика (Remotion)

Композиции: `Vietnam` (основной ролик, старый id), `WarCover` (обложка).
Все выноски, камера, даты, плашки и линия фронта привязаны к **словам голоса**: `tw('фраза')` ищет слова в `src/audio-words.json`.
Пока записи нет, `audio-words.json` — оценка по тексту (`scripts/prep/est_words.py`). Когда придёт WAV — заменить на реальную расстановку слов (Whisper), и всё перетайминется само.

## Рендер (только через scripts/render.sh)
Каждый процесс рисует в ОДНОЙ вкладке. При `--concurrency=2` и больше Chromium портит случайные кадры («двойные полосы»), чаще всего в концовке.
```
scripts/render.sh ../../preview/x-preview-v1.mp4 preview   # превью, половинный размер
scripts/render.sh ../../final/x-final.mp4 final            # финал 1080×1920
npx remotion still src/index.ts WarCover ../../final/x-cover.png --frame=<кадр хука> --browser-executable=/opt/pw-browsers/chromium
```
Проверки: `npx tsc --noEmit`; `checkcalls` (должно быть `issues: 0`); `camspeed`. После КАЖДОГО рендера, и превью, и финала: `python3 scripts/glitch.py VIDEO` (битые кадры) и `python3 scripts/subdrop.py VIDEO` (пропавшие на кадр субтитры); чинит `scripts/patch.py`.
Лёгкая копия: `ffmpeg -i in.mp4 -c:v libx264 -crf 25 -preset medium -c:a copy -movflags +faststart out.mp4`.

## Карта
Меркатор 29–41° в. д., 52–59.5° с. ш. (`scripts/prep/rzgeo.py`). Рельеф: обзор и рамка Ржева (`dl_rz.sh`, `relief_rz.py`), реки и озёра из Natural Earth (`extract_geo.py`, `fix_rz.py`: послевоенные водохранилища убраны).
Территория у немцев: один многоугольник, 7 фаз (`geo.ts`, ENEMY_PH), плюс прорывы 33-й армии и «Марса» (W33, W_VAZ, W_BEL, W_LUC). Всё нарисовано ориентировочно по описаниям операций.

## Концовка
Без вопроса и призывов: «РЖЕВ · 14 МЕСЯЦЕВ БОЁВ» → «БОЛЬШЕ 400 000 ПОТЕРЬ» → «НА МОСКВУ ОТСЮДА БОЛЬШЕ НЕ ПОЙДУТ» (`Finale` в `Overlays.tsx`).
