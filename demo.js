/* Test runner for the punch list. Runs only with ?demo=<name>. Uses its own test storage
   (pictos.demo), so real cards are never touched. &run=1 starts it at once. */
(function () {
  const P = new URLSearchParams(location.search), name = P.get('demo');
  if (!name) return;
  const STOP = {};
  let running = false, stopFlag = false;

  const css = document.createElement('style');
  css.textContent = `
  #tbar{position:fixed;top:0;left:0;right:0;z-index:20;display:flex;align-items:center;gap:10px;padding:10px 16px;
    background:rgba(28,28,30,.88);backdrop-filter:blur(20px);color:#fff;font:15px -apple-system,"Inter","Segoe UI",system-ui,sans-serif}
  #tbar b{font-weight:700} #tcap{flex:1;opacity:.9}
  #tbar button{border:0;border-radius:8px;padding:6px 14px;font-weight:600;cursor:pointer;color:#fff}
  #tring{position:fixed;z-index:19;border:3px solid #ff9500;border-radius:12px;pointer-events:none;transition:all .35s;box-shadow:0 0 0 4px rgba(255,149,0,.25)}
  body{padding-top:52px} body.child #kidbar{top:52px}`;
  document.head.append(css);
  const bar = document.createElement('div'); bar.id = 'tbar';
  bar.innerHTML = '<b>Test: ' + name + '</b><span id="tcap">Press Start.</span>' +
    '<button id="tgo" style="background:#34c759">Start</button><button id="tstop" style="background:#ff3b30">Stop</button><button id="treset" style="background:#636366">Reset</button>';
  document.body.append(bar);
  const ring = document.createElement('div'); ring.id = 'tring'; ring.hidden = true; document.body.append(ring);
  const cap = t => { document.getElementById('tcap').textContent = t; };

  const sleep = async ms => { await new Promise(r => setTimeout(r, ms)); if (stopFlag) throw STOP; };
  const q = s => typeof s === 'string' ? document.querySelector(s) : s;
  const byText = (sel, t) => [...document.querySelectorAll(sel)].find(e => e.textContent.trim() === t);
  async function waitFor(fn, ms = 8000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await sleep(150); } throw new Error('timed out'); }
  async function point(sel, text, hold = 1100) {
    const el = q(sel); if (!el) throw new Error('not found: ' + sel);
    if (text) cap(text);
    el.scrollIntoView({ block: 'center', behavior: 'smooth' }); await sleep(350);
    const r = el.getBoundingClientRect();
    Object.assign(ring.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
    ring.hidden = false; await sleep(hold);
  }
  async function click(sel, text, hold) { await point(sel, text, hold); q(sel).click(); await sleep(700); }
  async function type(sel, txt, text) {
    await point(sel, text, 500); const el = q(sel); el.value = '';
    for (const ch of txt) { el.value += ch; el.dispatchEvent(new Event('input', { bubbles: true })); await sleep(70); }
    if (!txt) el.dispatchEvent(new Event('input', { bubbles: true }));
    await sleep(600);
  }
  const tab = t => click('[data-tab=' + t + ']', null, 400);
  const results = () => waitFor(() => document.querySelector('#results button'));
  async function arasaac(word, l = 'en') {
    try { const r = await fetch('https://api.arasaac.org/v1/pictograms/' + l + '/search/' + encodeURIComponent(word)); const j = r.ok ? await r.json() : []; return j[0] && j[0]._id; } catch (e) { return null; }
  }
  async function seed() {
    cap('Putting test cards in the test storage…');
    const list = [["Let's play", 'play', 'action'], ['Coloring', 'paint', 'action'], ['Reading', 'read', 'action'], ['Help!', 'help', 'social'], ['All done!', 'finish', 'social'], ['Sky blue', 'blue', 'thing']];
    cards = [];
    for (const [p, w, cat] of list) { const id = await arasaac(w); cards.push({ id: 'demo' + cards.length, phrase: p, pics: id ? [{ type: 'arasaac', id }] : [], cat, top: false, audio: null, lang: 'en' }); }
    save(); selected = new Set(cards.map(c => c.id));
  }
  function testPhoto() {
    const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d');
    x.fillStyle = '#87ceeb'; x.fillRect(0, 0, 400, 300); x.fillStyle = '#7ec850'; x.fillRect(0, 210, 400, 90);
    x.fillStyle = '#ffd60a'; x.beginPath(); x.arc(330, 60, 34, 0, 7); x.fill();
    x.fillStyle = '#ff6b6b'; x.fillRect(110, 130, 150, 90); x.fillStyle = '#8e5b3a'; x.beginPath(); x.moveTo(95, 135); x.lineTo(185, 70); x.lineTo(275, 135); x.fill();
    x.fillStyle = '#fff'; x.fillRect(170, 165, 30, 55);
    return c.toDataURL('image/jpeg', .85);
  }
  const fresh = () => { draft = blank(); document.getElementById('phrase').value = ''; document.getElementById('q').value = ''; renderDraft(); };

  const S = {
    async starter() {
      await tab('make'); setLang('en');
      await point('#starters', 'Ready-made phrases from what he does at school: help, something else, again, choosing.');
      await click(byText('.chip', 'Something else'), 'Tap a phrase: it fills the text and searches a matching picto.');
      await results(); await sleep(600);
      await click('#results button', 'Tap a picto to put it on the card.');
      await point('#preview', 'The card: picture plus the whole phrase.', 1600);
      await click('#saveBtn', 'Save: it goes to the board (test storage).');
      await tab('board'); await point('#boardGrid .picto', 'Here it is on the board.', 1500);
    },
    async search() {
      await tab('make'); fresh(); setLang('en');
      await type('#q', 'blue', 'Search in English…'); await results(); await click('#results button', 'Add a blue picto.');
      await click('[data-lang=nl]', 'Switch to Dutch…'); await type('#q', 'kleuren', '…and search in Dutch.'); await results(); await click('#results button');
      await click('[data-lang=es]', 'Spanish works too.'); await type('#q', 'pintar'); await results(); await sleep(800);
      await type('#phrase', 'Mi kier pinta', 'The text is yours, in any language, Papiamento too.');
      await point('#preview', 'Two pictures and your own words.', 1600); setLang('en');
    },
    async photo() {
      await tab('make'); fresh();
      await point('#photoBtn', '“Use my own photo” takes a photo from your phone or computer. A test picture is used here.', 1600);
      addPic({ type: 'photo', src: testPhoto() }); await sleep(600);
      await type('#phrase', 'Going home', 'Give it the phrase he says.');
      await point('#preview', 'A card with your own photo.', 1600);
      await click('#saveBtn', 'Saved.');
    },
    async build() {
      await tab('make'); fresh(); setLang('en');
      await type('#phrase', 'Work, then play', 'One phrase can hold up to 3 pictures.');
      await type('#q', 'work'); await results(); await click('#results button');
      await type('#q', 'play'); await results(); await click('#results button');
      await click('#results button:nth-child(2)', 'A third one…');
      await click('#results button:nth-child(3)', 'A fourth is refused: the card holds 3.');
      await click('#picked .p:last-child .x', 'Remove one with ✕.');
      await click('.switch:has(#top) span', 'Text on top, if he reads that way.');
      await point('#preview', 'The finished card.', 1600);
    },
    async voice() {
      await tab('make'); fresh(); setLang('en');
      await click(byText('.chip', 'Again!'), 'Pick a phrase.'); await results(); await click('#results button');
      await click('#hear', 'Hear it: the computer voice says the phrase.', 900); await sleep(1800);
      await point('#rec', 'Record my voice: press, say it in the tune he knows, press Stop (6 s max). Then the card plays YOUR voice. Not run here: it needs your microphone.', 3500);
    },
    async board() {
      await seed(); await tab('board');
      await click('#boardGrid .tile:nth-child(1) .picto', 'Tap a card: it speaks.', 900); await sleep(1500);
      await click('#boardGrid .tile:nth-child(2) .picto', 'Tap again to hear another.', 900); await sleep(1500);
      await click('#boardGrid .tile:nth-child(3) .tools .link', 'Edit opens the card on Make.');
      await type('#phrase', 'I want to read a book', 'Change the words…');
      await click('#saveBtn', '…and save.'); await tab('board');
      const ok = window.confirm; window.confirm = () => true;
      await click('#boardGrid .tile:nth-child(6) .tools .link:last-child', 'Delete asks first, then removes it.'); window.confirm = ok;
      await point('#boardGrid', 'Done.', 1200);
    },
    async editcard() {
      await seed(); setMode('parent');
      const ids = (await Promise.all(['go', 'school', 'bus'].map(w => arasaac(w)))).filter(Boolean);
      if (ids.length < 3) throw new Error('the test pictures need the internet');
      cards.unshift({ id: 'demoE', phrase: 'Go to school by bus', pics: ids.map(id => ({ type: 'arasaac', id })), cat: 'social', top: false, audio: null, lang: 'en' }); save();
      await tab('board');
      await click('#boardGrid .tile:nth-child(1) .tools .link', 'My cards: tap Edit under a card.');
      await point('#editBack', 'The card opens to edit. “‹ My cards” takes you back without changes.', 1600);
      await point('#preview', 'Its pictures are numbered 1, 2, 3 and sit in the grid, as before.', 1600);
      // drag from the middle of `from` to `to`: a selector (onto that element) or [x, y], the spot in the card's picture area (0..1) for the picture's middle
      const ev = (t, x, y, el) => (el || window).dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true }));
      const drag = async (from, to, text) => {
        await point(from, text, 1000);
        const a = q(from).getBoundingClientRect(), ax = a.x + a.width / 2, ay = a.y + a.height / 2;
        const r = (typeof to === 'string' ? q(to) : q('#preview .imgs')).getBoundingClientRect();
        const bx = r.x + r.width * (typeof to === 'string' ? .5 : to[0]), by = r.y + r.height * (typeof to === 'string' ? .5 : to[1]);
        ring.hidden = true;
        ev('pointerdown', ax, ay, q(from));
        try { for (let k = 1; k <= 16; k++) { ev('pointermove', ax + (bx - ax) * k / 16, ay + (by - ay) * k / 16); await sleep(55); } await sleep(600); }
        finally { ev('pointerup', bx, by); }
        await sleep(800);
      };
      const at = i => draft.pos && draft.pos[i] ? draft.pos[i].x + ',' + draft.pos[i].y : '';
      await drag('#preview .cell.c1', [.5, .76], 'Drag picture 1 anywhere on the card: it lifts, moves with your finger…');
      if (!draft.pos || at(0) === '0,0') throw new Error('picture 1 did not move');
      cap('…and stays where you drop it.'); await sleep(1300);
      await drag('#preview .cell.c3', [.24, .24], 'Picture 3 goes up to where 1 was. Each number stays on its own picture.');
      if (at(2) === '0,0.525') throw new Error('picture 3 did not move');
      await point('#preview', 'Your own layout: 3 and 2 on top, 1 in the middle below.', 2000);
      const first = draft.pics[0].id, spots = JSON.stringify(draft.pos);
      await drag('#picked .p:nth-child(1)', '#picked .p:nth-child(2)', 'The small row still swaps the order: drag the first picture onto the second…');
      if (draft.pics[1].id !== first || JSON.stringify(draft.pos) !== spots) throw new Error('the small row did not swap the pictures only');
      await point('#preview', '…the two pictures trade places, the layout and the numbers stay.', 2000);
      await click('.switch:has(#seq) span', 'Not a sequence but one word made of pictures? Switch the numbers off.');
      await point('#preview', 'No numbers now.', 1300);
      await click('#resetPos', 'Reset layout puts the pictures back in the grid.');
      if (draft.pos || !q('#resetPos').hidden) throw new Error('Reset layout did not clear the layout');
      await point('#preview', 'The grid again.', 1300);
      await drag('#preview .cell.c3', [.6, .42], 'Drag again: pictures may overlap. The one you dropped last lies on top.');
      await drag('#preview .cell.c1', [-.5, .5], 'A picture stops at the edge. It never leaves the card.');
      if (at(0).split(',')[0] !== '0') throw new Error('picture 1 left the picture area');
      await type('#phrase', 'School bus', 'Change the words if you like…');
      const want = JSON.stringify(draft.pos);
      await click('#saveBtn', '…and Save changes: you are back on My cards, the card lights up.');
      if (JSON.stringify(cards[0].pos) !== want || !q('#boardGrid .tile:nth-child(1) .imgs.free')) throw new Error('the layout was not saved');
      await point('#boardGrid .tile:nth-child(1)', 'My cards: the card keeps its layout. The other cards look as before.', 2400);
      await click('#toChild', 'His screen…'); await click('#ktiles .ktile:nth-child(1)', '…My cards…', 700);
      if (!q('#boardGrid .tile:nth-child(1) .imgs.free')) throw new Error('the child screen does not show the layout');
      await point('#boardGrid .tile:nth-child(1)', '…shows the same layout.', 2400);
      setMode('parent');
    },
    async five() {
      await seed(); await tab('make'); fresh(); setLang('en');
      await type('#phrase', 'Morning routine', 'A card can hold up to 5 pictures.');
      const words = ['wake up', 'toilet', 'wash', 'dress', 'breakfast', 'school'];
      for (let k = 0; k < 6; k++) {
        const id = await arasaac(words[k]);
        if (k < 5) { cap('Picture ' + (k + 1) + ': ' + words[k] + '.'); addPic({ type: 'arasaac', id }); await sleep(900); }
        else { await point('#preview', 'A 6th picture is refused: the card holds 5.', 600); addPic({ type: 'arasaac', id }); await sleep(1600); }
      }
      await point('#preview', 'With 5 they sit in a circle: 1 at the top, then clockwise.', 2200);
      const a = q('#preview .cell.c1').getBoundingClientRect(), area = q('#preview .imgs').getBoundingClientRect();
      const ev = (t, x, y, el) => (el || window).dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true }));
      await point('#preview .cell.c1', 'They still drag anywhere.', 900);
      ev('pointerdown', a.x + a.width / 2, a.y + a.height / 2, q('#preview .cell.c1'));
      for (let k = 1; k <= 12; k++) { ev('pointermove', a.x + a.width / 2, a.y + a.height / 2 + area.height * .3 * k / 12); await sleep(60); }
      ev('pointerup', 0, 0); await sleep(900);
      await click('#resetPos', 'Reset layout puts the circle back.');
      await click('#saveBtn', 'Save.'); await tab('board');
      await point('#boardGrid .tile:last-child', 'On My cards.', 1500);
    },
    async menu() {
      await seed(); plans = [{ id: 'demoP', name: 'Morning', steps: cards.slice(0, 3).map(c => ({ card: c.id, minutes: null })), updated: Date.now() }]; save();
      setMode('parent'); await sleep(300);
      await point('#tabs', 'Your menu: My cards and + New card together in blue, then First – Then · Questions · Plans. Print is gone.', 2400);
      await click('#toChild', 'His Home has the same order…');
      await point('#ktiles', 'My cards · First – Then · Questions · Plan.', 2400);
    },
    async choose() {
      await seed(); await tab('choose'); await click('[data-mode=choice]');
      await click('#chooseGrid .sel:nth-child(1) .picto', 'Pick the cards he can choose from…', 600);
      await click('#chooseGrid .sel:nth-child(2) .picto', null, 600);
      await click('#chooseGrid .sel:nth-child(3) .picto', null, 600);
      await click('#showBtn', 'Show: the big screen for him.');
      await click('#stageCards .picto:nth-child(2)', 'He taps his choice: it speaks and lights up.', 900); await sleep(1600);
      await click('#stageCards .picto:nth-child(2)', 'Tap again: it repeats (he likes asking for repetition).', 900); await sleep(1600);
      await click('#core button:nth-child(4)', 'The YES · NO · MORE · AGAIN strip is always there.', 900); await sleep(1200);
      await click('#stageClose', 'Close.');
    },
    async firstthen() {
      await seed(); await tab('choose'); await click('[data-mode=firstthen]', 'First – Then board.');
      choice = []; renderChoose();
      await click('#chooseGrid .sel:nth-child(3) .picto', 'Tap the card for FIRST: reading.', 700);
      await click('#chooseGrid .sel:nth-child(1) .picto', 'THEN: play.', 700);
      await click('#showBtn', "Show: it says “First reading, then let's play”.", 900); await sleep(2600);
      await click('#stageCards .ft:first-child .picto', 'When FIRST is done, tap it: ✓, and THEN lights up.', 900); await sleep(2600);
      await click('#core button:nth-child(1)', 'YES…', 700); await sleep(900);
      await click('#core button:nth-child(2)', 'NO…', 700); await sleep(900);
      await click('#core button:nth-child(3)', 'MORE…', 700); await sleep(900);
      await click('#stageClose', 'Close.');
    },
    async quick() {
      await seed(); await tab('board');
      await type('#find', 'blue', 'Your child types a word: their own cards with it show up…');
      await point('#boardGrid', null, 1400);
      await type('#find', 'I want juice', 'A word he has no card for yet…');
      await waitFor(() => document.querySelector('#quick button')); await sleep(900);
      await point('#quickWrap', '…and pictures to make it on the spot.', 1400);
      await click('#quick button', 'One tap: the card is made, spoken, and on the board.', 900);
      await sleep(2200);
    },
    async arrange() {
      await seed(); await tab('board');
      const drag = async (from, to, text) => {
        const a = document.querySelector('#boardGrid .tile:nth-child(' + from + ') .picto'), b = document.querySelector('#boardGrid .tile:nth-child(' + to + ') .picto');
        await point(a, text, 700);
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const ev = (t, x, y, tg) => tg.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse' }));
        let x = ra.left + ra.width / 2, y = ra.top + ra.height / 2; const tx = rb.left + rb.width * .8, ty = rb.top + rb.height / 2;
        ev('pointerdown', x, y, a);
        for (let i = 1; i <= 20; i++) { const nx = x + (tx - x) * i / 20, ny = y + (ty - y) * i / 20; ev('pointermove', nx, ny, window); ring.style.left = nx - 20 + 'px'; ring.style.top = ny - 20 + 'px'; ring.style.width = ring.style.height = '40px'; await sleep(40); }
        ev('pointerup', tx, ty, window); await sleep(900);
      };
      await drag(6, 1, 'Drag a card (here: Sky blue) past another…');
      await drag(1, 3, '…and again. The new order is saved.');
      await point('#boardGrid', 'Order now: ' + cards.map(c => c.phrase).join(' · '), 2500);
    },
    async sync() {
      await seed();
      const remote = { exists: false, content: '' };
      window.SYNC_MOCK = async (m, p, b) => {
        await new Promise(r => setTimeout(r, 250));
        if (m === 'GET' && p.startsWith('/gists?')) return remote.exists ? [{ id: 'g1', files: { 'pictos-cards.json': {} } }] : [];
        if (m === 'POST') { remote.exists = true; remote.content = b.files['pictos-cards.json'].content; return { id: 'g1' }; }
        if (m === 'GET') return { files: { 'pictos-cards.json': { content: remote.content } } };
        if (m === 'PATCH') { remote.content = b.files['pictos-cards.json'].content; return {}; }
      };
      const R = () => JSON.parse(remote.content), W = d => { remote.content = JSON.stringify(d); };
      try {
        await tab('board');
        await point('#syncBtn', 'Sync: you paste your gist key once on each device. A pretend tablet stands in for GitHub here.', 1800);
        await Sync.run(); await point('#syncState', 'Your 6 cards are now in the private gist.', 1600);
        cap('On the tablet your child makes “I want juice”…');
        const id = await arasaac('juice', 'en'); const d = R();
        d.cards.push({ id: 'tab1', phrase: 'I want juice', pics: id ? [{ type: 'arasaac', id }] : [], cat: 'social', top: false, audio: null, lang: 'en', updated: Date.now() }); W(d);
        await sleep(1400); await Sync.run(); renderBoard('tab1');
        await point('#boardGrid .tile:last-child', '…and it shows up here.', 1800);
        cap('He drags Sky blue to the front on his tablet…');
        const d2 = R(), i = d2.cards.findIndex(c => c.phrase === 'Sky blue'), [x] = d2.cards.splice(i, 1); d2.cards.unshift(x); d2.orderAt = Date.now(); W(d2);
        await sleep(1400); await Sync.run();
        await point('#boardGrid .tile:first-child', '…same order here.', 1800);
        const ok = window.confirm; window.confirm = () => true;
        await click('#boardGrid .tile:nth-child(2) .tools .link:last-child', 'You delete a card here…'); window.confirm = ok;
        await Sync.run();
        await point('#syncState', '…and it is gone on the tablet too: tablet ' + R().cards.length + ' cards, here ' + cards.length + '.', 2600);
        if (R().cards.length !== cards.length || R().cards[0].phrase !== 'Sky blue' || !cards.some(c => c.id === 'tab1')) throw new Error('devices do not match');
        cap('Practice questions sync too: you make one on the tablet…');
        const d3 = R(); d3.questions = d3.questions || [];
        d3.questions.push({ id: 'qtab', question: 'What do you want to drink?', keys: 'drink', answer: 'I want', updated: Date.now(), choices: (await Promise.all(['juice', 'water'].map(async w => ({ label: w, pic: { type: 'arasaac', id: await arasaac(w, 'en') } })))) }); W(d3);
        await sleep(1200); await Sync.run(); await tab('practice');
        await point('#pList', '…and it is here.', 2000);
        if (!questions.some(q => q.id === 'qtab')) throw new Error('question did not sync');
      } finally { window.SYNC_MOCK = null; }
    },
    async practice() {
      await seed(); await tab('practice'); setLang('en');
      await click('#pNew', 'You make a question once.');
      await type('#pq', 'What do you want to drink?');
      await type('#pk', 'drink, thirsty', 'Words he can find it by.');
      await point('#pa', 'The answer it says: “I want …”.', 1200);
      for (const w of ['juice', 'water', 'milk']) {
        await type('#ps', w, 'Add a choice: ' + w + '.'); await waitFor(() => document.querySelector('#pRes button'));
        await sleep(500); await click('#pRes button');
      }
      await click('#pSave', 'Save.');
      cap('You ask out loud: “What do you want to drink?”');
      await sleep(1500);
      await type('#pfind', 'drink', 'He types a word from the question…');
      await click('#pList .qrow', '…and opens it. The app reads the question.');
      await sleep(1800);
      await click('#psCards .picto:nth-child(2)', 'He picks one: it says “I want …”.', 900); await sleep(2200);
      await click('#psAgain', 'Again: the choices shuffle, he practises once more.'); await sleep(1800);
      await click('#psCards .picto:nth-child(1)', null, 900); await sleep(2000);
      await click('#psDone', 'Done.');
      await type('#pfind', 'fruit', 'A word with no question yet…');
      await click('#pList .qrow:last-child', '…makes one on the spot from pictures.'); await sleep(1800);
      await waitFor(() => document.querySelector('#psCards .picto'));
      await click('#psCards .picto:nth-child(3)', null, 900); await sleep(2000);
      await click('#psDone', 'Done.');
    },
    async child() {
      await seed(); setLang('en');
      const ids = await Promise.all(['juice', 'water', 'milk'].map(w => arasaac(w, 'en')));
      questions = [{ id: 'qdemo', question: 'What do you want to drink?', keys: 'drink', answer: 'I want', updated: Date.now(), choices: ['juice', 'water', 'milk'].map((w, i) => ({ label: w, pic: { type: 'arasaac', id: ids[i] } })) }];
      save(true);
      await tab('choose'); await click('[data-mode=firstthen]', 'Parent screen: set up a First – Then board…');
      choice = []; renderChoose();
      await click('#chooseGrid .sel:nth-child(3) .picto', null, 500); await click('#chooseGrid .sel:nth-child(1) .picto', null, 500);
      await click('#toKid', '…and put it on the child screen.');
      await click('#toChild', 'Switch this device to the child screen.');
      await point('#ktiles', 'The child screen: three big picture buttons, nothing else.', 2200);
      await click('#ktiles .ktile:nth-child(1)', 'My cards…');
      await click('#boardGrid .tile:nth-child(2) .picto', 'Tap a card to hear it. No Edit or Delete here.', 900); await sleep(1500);
      await type('#find', 'blue', 'He can search his cards…'); await sleep(900);
      await type('#find', '', null);
      await click('#kidCore button:nth-child(3)', 'YES · NO · MORE · AGAIN are always at the bottom.', 900); await sleep(1000);
      await click('#kidHome', 'The big Home button.');
      await click('#ktiles .ktile:nth-child(2)', 'Questions…');
      await type('#pfind', 'drink', 'You ask, he types a word…');
      await click('#pList .qrow', '…opens it…'); await sleep(1600);
      await click('#psCards .picto:nth-child(1)', '…and picks.', 900); await sleep(2000);
      await click('#psDone', null); await click('#kidHome', null);
      await click('#ktiles .ktile:nth-child(3)', 'Now: the board you sent him.'); await sleep(2400);
      await click('#stageCards .ft:first-child .picto', 'FIRST done → THEN lights up.', 900); await sleep(2200);
      await click('#stageClose', 'Close goes back home.');
      const lock = document.getElementById('kidLock');
      await point(lock, 'Grown-ups: hold the lock for 3 seconds to get back to the parent screen.', 900);
      lock.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
      await sleep(3400);
      if (mode !== 'parent') throw new Error('lock did not open the parent screen');
      await point('header', 'Parent screen again.', 1500);
    },
    async tasks() {
      await seed(); setLang('en'); window.TASK_MS = 6000;
      meta.board = null; save(true); T.slots = [null, null]; T.phase = 'pick';
      try {
        await click('#toChild', 'Child screen. (Tasks last 6 seconds in this test, not 5 minutes.)');
        await click('#ktiles .ktile:nth-child(3)', 'First – Then.');
        await click('#tCols .t-col:nth-child(1) .t-slot', 'Tap FIRST…');
        await click('#tPickGrid .picto:nth-child(3)', '…pick from your pictos: Reading.');
        await click('#tCols .t-col:nth-child(2) .t-slot', 'Tap THEN…');
        await click('#tPickGrid .picto:nth-child(1)', "…pick: Let's play.");
        await point('#tQ', 'It asks: do you want to do this first, then that?', 3000);
        await click('#tBtns button:nth-child(2)', 'He says NO: he can choose again.', 1200);
        if (T.phase !== 'pick' || T.slots[0]) throw new Error('NO did not clear the choice');
        await click('#tCols .t-col:nth-child(1) .t-slot', null, 400); await click('#tPickGrid .picto:nth-child(2)', 'Coloring first…', 500);
        await click('#tCols .t-col:nth-child(2) .t-slot', null, 400); await click('#tPickGrid .picto:nth-child(1)', "…then Let's play.", 500);
        await sleep(2500);
        await click('#tBtns button:nth-child(1)', 'YES: the timer starts.', 900);
        await point('#tCols .t-col.active .t-disc', 'The disc shrinks as time runs out.', 2500);
        await click('#tBtns button:nth-child(1)', 'MORE adds time.', 900);
        await point('#tCols .t-col.active .t-disc', null, 1500);
        await click('#tBtns button:nth-child(2)', 'DONE (or the timer ends): a chime, and THEN starts.', 1500);
        if (T.i !== 1) throw new Error('THEN did not start');
        cap('Waiting for the THEN timer to run out…');
        await waitFor(() => T.phase === 'done', 12000);
        await point('#tQ', 'All done!', 2000);
        await click('#tBtns button:nth-child(1)', 'AGAIN: the same sequence once more.', 1500);
        if (T.phase !== 'run' || T.i !== 0) throw new Error('AGAIN did not restart');
        await click('#tBtns button:nth-child(2)', null, 600); await click('#tBtns button:nth-child(2)', null, 600);
        await click('#tBtns button:nth-child(2)', 'Something new: back to picking.', 900);
        await click('#tHome', 'Home.');
        T.slots = [null, null]; T.phase = 'pick';
      } finally { window.TASK_MS = 0; }
    },
    async print() {
      await seed(); await tab('print');
      await click('[data-size=s]', 'Small: 20 on an A4.'); await click('[data-size=l]', 'Large: 6 on an A4.'); await click('[data-size=m]', 'Medium: 12.');
      await click('#none', 'Choose which cards to print…'); await click('#printGrid .sel:nth-child(1) .picto', null, 500);
      await click('#printGrid .sel:nth-child(4) .picto', null, 500); await click('#all', '…or all of them.');
      const real = window.print; window.print = () => document.getElementById('printSheet').classList.add('preview');
      await click('#printBtn', 'Print: this is the page that goes to the printer, with cut lines. The real button opens the printer window.');
      await sleep(3000); window.print = real;
    }
  };

  async function start() {
    if (running) return; running = true; stopFlag = false;
    try { if (!S[name]) throw new Error('unknown test'); await S[name](); cap('✓ Done. Reset to run again.'); }
    catch (e) { cap(e === STOP ? 'Stopped. Start to run again, Reset to clear.' : '✗ ' + (e.message || e)); }
    ring.hidden = true; running = false;
  }
  document.getElementById('tgo').onclick = start;
  document.getElementById('tstop').onclick = () => { stopFlag = true; speechSynthesis.cancel(); };
  document.getElementById('treset').onclick = () => {
    stopFlag = true; localStorage.removeItem('pictos.demo'); localStorage.removeItem('pictos.lang.demo');
    location.href = location.pathname + '?demo=' + name;
  };
  if (P.get('run') === '1') setTimeout(start, 600);
})();
