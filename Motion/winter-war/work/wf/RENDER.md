# Рендер «Советско-финляндской войны» (Remotion)

Композиции: `Vietnam` (сам ролик, 5130 кадров, 30 fps, 1080×1920; имя осталось от шаблона) и `WarCover` (обложка).
Рендерить из этой папки; `out/` и `node_modules/` в git не попадают.

## Обязательные флаги Chromium

```
--chromium-flags='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'
```

Без `run-all-compositor-stages-before-draw` Chromium иногда снимает кадр раньше, чем дорастеризованы все тайлы.
Это даёт два вида брака: (1) кадр из повторяющихся горизонтальных полос, (2) на один кадр пропадает прямоугольник
(например карточка «К · ПРАВИТЕЛЬСТВО КУУСИНЕНА»). Замер на окне кадров 1290–1400 (карточка Терийоки):
без флагов — 3 битых кадра из 111 в каждом запуске; с `disable-gpu-rasterization` — 0/4/2; с `run-all-compositor-stages-before-draw` — 0 из 333.
Тяжёлых вещей параллельно с рендером не запускать.

## Команды

```bash
# превью (половина размера, ~8–10 мин; новая версия = новое имя файла)
npx remotion render Vietnam out/wf-half-vN.mp4 --scale=0.5 --concurrency=2 --crf=26 \
  --chromium-flags='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'

# финал (когда будут фото: python3 scripts/prep/photos.py SRC public/photos, PHOTOS=true в src/theme.ts)
npx remotion render Vietnam out/wf-final.mp4 --concurrency=3 --crf=20 --jpeg-quality=95 \
  --chromium-flags='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'

# облегчённая копия для git (мастер >100 МБ на GitHub не пускают)
ffmpeg -i out/wf-final.mp4 -c:v libx264 -crf 27 -preset medium -c:a copy -movflags +faststart final/winter-war-ru.mp4

# обложка
npx remotion still WarCover out/wf-cover.png --frame=315 \
  --chromium-flags='{"disable-gpu-rasterization":true,"run-all-compositor-stages-before-draw":true}'

# кусок ролика для проверки (быстро, ~12 с на 110 кадров)
npx remotion render Vietnam out/t/win.mp4 --frames=1290-1400 --scale=0.5 --muted --chromium-flags='…'
```

## Проверка после рендера

```bash
python3 scripts/glitch.py out/wf-final.mp4      # битые кадры: «двойные полосы» и одно-кадровые вспышки
```

Каждого кандидата посмотреть глазами. Честные одно-кадровые вспышки (анимации) тоже попадаются; битые кадры чинить
перерендером (`--frames=N-M`) или всем роликом. Скрипты `camspeed.ts` (скорость камеры) и `checkcalls.ts`
(пересечения выносок и плашек, должно быть `issues: 0`) запускать после правок `src/data.ts`.
