Данные карты (Меркатор, окно 27–41° в. д., 40.5–47.5° с. ш.):
- `svgeo.py` — параметры проекции и диапазоны тайлов; `dl_sv.sh` — тайлы Terrarium (z6, z8, z11);
- `extract_geo.py` — суша/озёра/реки из Natural Earth → `geodata_raw.json` (копия в `src/geodata.json`);
- `relief_sv.py` — светотень и маски суши → `public/relief*.jpg`, `public/land_*.png`;
- `photos.py` — обработка фото.
