# Pictos: where things stand (09-12-2026)

Live: https://chrismaduro.github.io/pictos/ (repo chrismaduro/pictos, branch main; commits use the GitHub no-reply address).
Local copy: `index.html` (the app) and `demo.js` (test runners, `?demo=<name>&run=1`, separate test storage).
Local server: `.claude/launch.json` → `node .claude/serve.js` (port 8731, falls back to 8732).

## Built (sprint "First Pictures", punch list not yet submitted)
- Parent screen: Make, Board (find or make, drag, edit, delete, sync, backup), Choose (choice board, First – Then, default task time, Put on child screen), Practice (questions), Print.
- Child screen (default on every device; hold the lock 3 s for the parent screen): My cards (search his cards, drag, YES/NO/MORE/AGAIN bar), Questions, First – Then task sequences (pick, "do you want…?", YES/NO, visual timer, MORE, AGAIN). The Choose tile was dropped (Chris, 09-12-2026: "choose does not seem useful"); choices go through Questions.
- Sync: secret gist `pictos-cards.json` (id c8d1653f45134ad4c96ceadf94174bd8), state `{cards, questions, board, deleted, orderAt}`, merged by `updated` stamps and tombstones. Test pages never sync.
- Picture search covers ARASAAC plus the free Mulberry Symbols (3,436) and OpenMoji (2,019) libraries; their indexes are in `libs/` (built from the Mulberry repo tree and openmoji.json 15.1.0). Local words map to library words (`ALIAS`: sate → skewer, pan → bread …). Chris chose free libraries over paid AI pictures (09-12-2026).
- Neutral colours (Chris: colours were confusing). English by default; NL set kept.
- Test runners: starter, search, photo, build, voice, quick, arrange, board, choose, firstthen, print, sync, practice, child, tasks.

## Data put in by Claude on 09-12-2026
Cleared test cards/questions from the gist; added cards Chicken nuggets, Bread with chocolate, Chicken sate, the question "What do you want to eat?" and a choice board of the three.

## Open
- Chris's idea: browse by categories that get finer (Food → lunch → nuggets) instead of typing words. Proposed, not built.
- Finding Sammy's language level (gestalt stages); a simple language log was proposed.
- Punch list (15 lines) waiting for Chris's verdicts.

## Plans and week (09-12-2026, Chris chose A1)
- Parent tab "Plans" (was Choose): plans = name + 2–8 steps from his cards, each with optional minutes. Stored in `pictos.v1.plans`, synced as `plans` (newest `updated` wins, tombstones delete).
- Week grid: Mon–Sun × five parts of the day (Morning 07:00, School 08:00, After school 13:00, Evening 17:00, Bedtime 19:30; start times editable). `meta.week = {slots, grid: {day: {slot: planId}}, at}`, synced whole (newest `at` wins). "Copy Monday to Tue–Fri".
- Child: Plan tile first on Home, named after the plan for now (or next). Opens a list (Now · part, Next · part, then other plans); runner shows the steps, current one big, timer disc if timed, DONE / MORE, chime, AGAIN at the end.
- His own First – Then stays separate; default time per task sits at the bottom of the Plans tab.

## Parent menu and New card (09-12-2026)
- Parent tabs mirror his Home, same names and order: Plans · My cards · Questions · First – Then | + New card · Print ("i need the same menu on my screen as on his").
- New card is 3 steps: 1 What does he say? → 2 Pick a picture (search fills itself from the phrase's last real word unless typed in) → 3 Save. Ideas (starter phrases), language switch, task time, text on top and voice recording are folded away ("More options").

- Cards hold up to 4 pictures; 2–4 show as a 2×2 grid in reading order, numbered 1–4 in the outer corners (Chris, 09-12-2026). The editor numbers the picked pictures too.

## Edit, numbers, drag, menu (09-12-2026)
- My cards → Edit opens the card as "Edit card" with "‹ My cards" back; Save changes returns to My cards and flashes the card; Cancel leaves without changes; "+ New card" always starts fresh.
- "Number the pictures" switch (shows with 2–4 pictures; card field `seq: false` hides the numbers, for a word made of pictures).
- Drag a picture onto another in the small row to swap places (the card preview now places freely, see Free Placement).
- Print tab removed (code kept, hidden). Menu order on both screens: My cards · First – Then · Questions · Plans. Parent menu: My cards + New card together in a blue group, the rest in a grey group.
- Test runners: editcard, menu.

## Punch list "Edit and Arrange" (09-12-2026)
- Accepted: Edit from My cards; Numbers on or off; Menu order, colours, no Print.
- Rejected: Drag to swap pictures. Chris: "i meant that i could drag the picture on the card when there are two or more so as to position them better". → sprint "Free Placement" (Fable 5.2, high), background agent in its own worktree.

## Free Placement (live 09-12-2026, punch list waiting)
Chris: "i meant that i could drag the picture on the card when there are two or more so as to position them better".
- Editor: with 2–4 pictures, drag each picture on the big card anywhere in the picture area (mouse, pen, touch). It lifts, moves under the finger, stays where dropped and stops at the edge. The one dropped last lies on top.
- Card field `pos: [{x, y, z}]`, one per picture: x, y = top-left of the picture's cell as a fraction (0–0.525) of the picture area, z = stacking order (optional). No `pos` = the 2×2 grid, so old cards look exactly as before; the first drag starts from the grid. Pictures keep the grid cell size (no resizing).
- `cardEl` draws from `pos` everywhere (My cards, child screen, plans, First – Then, print). Each number stays on its own picture's corner (1 top-left, 2 top-right, 3 bottom-left, 4 bottom-right, as in the grid).
- Add a picture: it takes the first free grid place. Remove one: its position goes too; back to 1 picture drops `pos`. "Reset layout" (under "Number the pictures", only when there is a layout) deletes `pos`.
- Small row: still drag-to-swap. It swaps the pictures only; positions stay with the place (1st, 2nd…), so the two pictures trade spots and the numbers stay put.
- Sync: `pos` travels inside the card (whole cards are merged by `updated`), nothing extra.
- Test runner `editcard` shows all of this, ending on My cards and the child screen.

## Five in a circle (09-12-2026, local commit, not pushed)
- Chris: "5 pictos max", "in a circle pattern". A card holds up to 5 pictures; a 6th is refused.
- 5 pictures are smaller (30% wide) and sit in a circle: 1 at the top, then clockwise (GRID5). Their numbers sit top-left of each picture, a little smaller. They still drag anywhere; Reset layout brings the circle back. 2–4 pictures unchanged.
- Test runner: five.
