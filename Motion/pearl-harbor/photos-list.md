# Photo list for Pearl Harbor (10 photos, in order of appearance)

1. USS Arizona burning after the attack, December 7, 1941 (hook)
2. Admiral Isoroku Yamamoto, portrait (the oil / the plan)
3. Japanese carrier at sea with aircraft on deck, 1941 (the voyage)
4. Battleship Row under attack (the famous aerial photo) (Sunday morning)
5. USS Enterprise (or another American carrier) at sea, 1941 (what Japan missed)
6. Roosevelt addressing Congress / signing the declaration of war, December 8, 1941
7. Admiral Chester Nimitz, portrait (codebreakers / Midway)
8. Burning Japanese carrier at Midway, June 1942
9. American aircraft factory, 1944 (production line)
10. Japanese surrender on the USS Missouri, September 2, 1945

## Status (photos received)
- 9 of 10 are in `work/ph/public/photos/` (processed by `work/ph/scripts/prep/photos.py`: dark screenshot frames stripped, 2x Lanczos upscale, light unsharp mask). Originals are in `photos-src/`.
- #3 shows biplanes on the deck (a pre-war photo), so the plate caption is "JAPANESE AIRCRAFT CARRIER" without a year.
- #9 is still open: the supplied photo is a Soviet factory (Cyrillic stand signs), which contradicts the "American aircraft factory, 1944" narrative. Needs an American production-line photo; until then the plate shows the placeholder (`PHOTOS.factory = false` in `src/theme.ts`).
