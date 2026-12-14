# Рендер «Mexican–American War» (EN) (Remotion)

Композиции: `Vietnam` (сам ролик, 4980 кадров, 30 fps, 1080×1920; имя осталось от шаблона) и `WarCover` (обложка).
Рендерить из этой папки; `out/` и `node_modules/` в git не попадают.

## Обязательные флаги Chromium

```
--chromium-flags='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'
```

Без них Chromium иногда снимает кадр раньше, чем дорастеризованы все тайлы. Это даёт два вида брака:
(1) кадр из повторяющихся горизонтальных полос, (2) на один кадр пропадает прямоугольник (например карточка или штамп). Замер на ролике «Зимняя война»: без флагов — 3 битых кадра из 111; с флагами — 0 из 333, но в полном рендере всё равно бывает 1–2 кадра на ролик. Поэтому после рендера всегда проверка и починка (ниже).
Тяжёлых вещей параллельно с рендером не запускать.

## Команды

```bash
# превью (половина размера, ~8–10 мин; новая версия = новое имя файла)
npx remotion render Vietnam out/mx-half-vN.mp4 --scale=0.5 --concurrency=2 --crf=26 \
  --chromium-flags='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'

# финал (когда будут фото: python3 scripts/prep/photos.py SRC public/photos, PHOTOS=true в src/theme.ts)
npx remotion render Vietnam out/mx-final.mp4 --concurrency=3 --crf=20 --jpeg-quality=95 \
  --chromium-flags='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'

# облегчённая копия для git (мастер >100 МБ на GitHub не пускают)
ffmpeg -i out/mx-final.mp4 -c:v libx264 -crf 27 -preset medium -c:a copy -movflags +faststart final/mexican-war-en.mp4

# обложка
npx remotion still WarCover out/mx-cover.png --frame=60 \
  --chromium-flags='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'
```

## Проверка и починка после рендера

```bash
python3 scripts/glitch.py out/mx-final.mp4                 # ищет «двойные полосы» и одно-кадровые «вспышки» блоков
python3 scripts/patch.py out/mx-final.mp4 out/mx-final-ok.mp4 --scale=1 --crf=20 --jpeg-quality=95
```

`patch.py` сам находит битые кадры (или берёт номера из аргументов), перерендеривает только GOP (250 кадров) с ними теми же
параметрами, проверяет заплатку детектором и подставляет её в видеопоток без перекодирования остального; звук копируется как есть.
`--scale` и `--crf` должны совпадать с исходным рендером. Тот же инструмент годится для **точечного перерендера после мелкой правки**
в `src/data.ts`: `python3 scripts/patch.py in.mp4 out.mp4 <любой кадр нужного GOP> …` (кадр N лежит в GOP `[N//250*250, N//250*250+250)`).
Проверка результата: число кадров не изменилось, кадры вне заплаток побитово равны (`ffmpeg -f framemd5`), md5 звука тот же.

Порог детектора — 6 блоков из 144 (на счётчиках и титрах «честные» скачки дают 1–5 блоков). Надёжная проверка мелкого брака —
сравнить два независимых рендера: кадры вне брака совпадают пиксель в пиксель (с точностью до шума кодера, блок < 6).

Скрипты `camspeed.ts` (скорость камеры) и `checkcalls.ts` (пересечения выносок и плашек, должно быть `issues: 0`)
запускать после правок `src/data.ts`.

## Проект Mexican–American War

Голос — английский (`public/voice.mp3`, 162.5 с), субтитры `src/audio-words.json` (скрипт `scripts/make_words.py`). Календарь: DAY 1 = 25 апреля 1846,
хук показывает финальную карту (2 февраля 1848 = DAY 649), затем откат к 1845 («BEFORE THE WAR»). Данные карты: `scripts/prep/README.md`.
Фото (10 штук) — `public/photos/*.jpg` (имена: polk, taylor, veracruz, chapultepec, treaty, gold, wilmot, lee, grant, sumter); включаются флагами в `src/theme.ts`.
