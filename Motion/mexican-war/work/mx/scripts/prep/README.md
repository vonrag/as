# Данные карты «Mexican–American War»

Всё открытое; скрипты воспроизводят `src/geodata.json`, `src/front.ts` и растры рельефа в `public/`.

| Что | Откуда | Скрипт |
|---|---|---|
| Страны, озёра, реки | Natural Earth 10m (GitHub `nvkelso/natural-earth-vector`, raw.githubusercontent.com) | `extract_geo.py` → `geodata_raw.json` |
| Штаты США, линии «Конфедерация/Союз» и «рабовладельческие/свободные штаты 1846» | `us-atlas` states-10m (npm) | `us_states.mjs` → `us_states_raw.json` |
| Рельеф (гильотинная светотень) | AWS Terrarium tiles `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png` | `relief_mx.py`, `detail_mx.py` → `public/relief*.jpg` |
| Граница 1848, полоса Гадсдена, полоса Нуэсес–Рио-Гранде, фронт Тейлора, маршруты | общая граница США–Мексика из Natural Earth + рисованные ломаные | `front_gen.py` → `src/geodata.json`, `src/front.ts` |
| Субтитры | Whisper (faster-whisper medium) по готовому WAV | `../asr_mx.json`, `../make_words.py` → `src/audio-words.json` |

Проекция: Меркатор, окно −128…−64° в. д., 12…52° с. ш., ширина карты 1000 единиц (`mxgeo.py`, `src/geo.ts`).
Границы XIX века — упрощения: Уступка = штаты CA, NV, UT, AZ, NM + запад CO и юго-запад WY; Нуэсес и линия 1848 — ломаные по справочным точкам.
