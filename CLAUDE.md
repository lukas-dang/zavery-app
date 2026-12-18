# Závěry: aplikace

PWA na čtení ručně vybraných poznámek, hlavně v mobilu. Data jsou v soukromém repu `lukas-dang/zavery` (lokálně `~/zavery`, formát v jeho `CLAUDE.md`). Aplikace je jen čte přes GitHub API fine-grained tokenem (Contents: read), který si uživatel uloží v zařízení. Tohle repo je veřejné (GitHub Pages), proto sem nikdy nepatří data, tokeny ani osobní údaje.

## Příkazy
- `npm run dev`: vývojový server na http://localhost:5173/zavery-app/
- `npm run check`: lint, testy a build. Musí projít před každým commitem.
- Deploy: push do `main`. GitHub Actions (`.github/workflows/deploy.yml`) spustí `npm run check` a nasadí na https://lukas-dang.github.io/zavery-app/

## Struktura
- `src/library/`: data.
  - `github.ts` volá API.
  - `sync.ts` stahuje jen soubory se změněným SHA, plán sestaví čistá funkce v `syncPlan.ts`.
  - `parseLibrary.ts` čte poznámky a tagy.
  - `snapshotCache.ts` je drží v IndexedDB.
  - `LibraryProvider.tsx` a `useLibrary()` je předávají obrazovkám.
- `src/home/`: homepage.
  - `homeLayout.ts` jsou čisté operace nad rozložením.
  - `homeLayoutStorage.ts` drží rozložení v localStorage zařízení. V repu není, protože aplikace data jen čte.
  - `HomeEditor.tsx` je builder s dnd-kit.
- `src/notes/`: obrazovka Vše (hledání, filtr tagů a řazení v `search.ts`, stav filtrů v URL) a detail poznámky.
- `src/settings/`: token, první spuštění a nastavení.
- `src/app/`: router (hashový kvůli GitHub Pages) a kostra s dolní lištou.
- `src/ui/`: sdílené prvky a české formátování.

## Pravidla
- UI je česky.
- Pravidla patří do čistých funkcí mimo komponenty. Unit test mají jen jádrová pravidla (plán synchronizace a čtení formátu dat).
- Změna formátu dat v `~/zavery` znamená ve stejném kroku změnit `parseLibrary.ts` a jeho test.
- Commity v tomhle veřejném repu jdou pod `noreply` adresou GitHubu (lokální git config), ne pod pracovním e-mailem.
