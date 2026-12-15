Данные карты (Меркатор, окно 27.5–47.5° в. д., 49.5–59.5° с. ш.):
- `mosgeo.py` — параметры проекции и диапазоны тайлов; `dl_ms.sh` — тайлы Terrarium (z7 и z8);
- `extract_geo.py` — страны/озёра/реки из Natural Earth → `src/geodata.json`;
- `relief_ms.py`, `detail_ms.py` — светотень → `public/relief.jpg`, `public/relief_mos.jpg`;
- `front_gen.py` — линии фронта (6 фаз, ориентировочно по общим схемам операций) → `src/front.ts`;
- `est_words.py` — временная оценка слов по тексту; `photos.py` — обработка фото.
