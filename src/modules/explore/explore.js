(function (M) {
  const { $, el } = M;
  const chip = (label, pressed, onClick) => el('button', {
    type: 'button', className: 'chip', textContent: M.t(label), onclick: onClick, ariaPressed: String(pressed)
  });
  const press = (box, current) => [...box.children].forEach(b => { b.ariaPressed = String(b === current); });
  const chips = (box, labels, onPick) => labels.forEach(([value, label], i) =>
    box.append(chip(label, i === 0, event => { press(box, event.currentTarget); onPick(value); })));

  function initKana() {
    let script = 'hira';
    let group = 'basic';
    const show = text => (script === 'kata' ? M.kana.toKatakana(text) : text);
    const inspect = (char, romaji) => {
      $('#kanaBig').textContent = show(char);
      $('#kanaRomaji').textContent = romaji;
      $('#kanaPair').textContent = `Hiragana ${char} · Katakana ${M.kana.toKatakana(char)}`;
      $('#kanaCopy').onclick = () => M.copy(show(char));
    };
    const draw = () => {
      const query = $('#kanaSearch').value.trim().toLowerCase();
      const grid = $('#kanaGrid');
      grid.replaceChildren();
      grid.dataset.columns = group === 'yoon' ? 3 : 5;
      const all = M.kana.GROUPS[group].flat();
      const list = query
        ? all.filter(c => c && (c[1] === query || M.kana.toHiragana(query) === c[0]))
        : M.kana.GROUPS[group].flatMap(row => [...row, ...Array(Number(grid.dataset.columns) - row.length).fill(null)]);
      for (const cell of list) {
        if (!cell) { grid.append(el('span')); continue; }
        grid.append(el('button', { type: 'button', className: 'kana-cell', onclick: () => inspect(...cell) },
          el('b', { textContent: show(cell[0]), lang: 'ja' }), el('small', { textContent: cell[1] })));
      }
      if (query && !list.length) grid.append(el('p', { className: 'empty', textContent: M.t('No kana in this group matches. Try another group.') }));
    };
    chips($('#kanaScript'), [['hira', 'Hiragana'], ['kata', 'Katakana']], v => { script = v; draw(); });
    chips($('#kanaGroup'), [['basic', 'Basic'], ['voiced', 'Voiced'], ['yoon', 'Yōon'], ['small', 'Small']], v => { group = v; draw(); });
    $('#kanaSearch').addEventListener('input', draw);
    draw();
    inspect('あ', 'a');
  }

  function initKanji() {
    const inspect = k => {
      $('#kanjiBig').textContent = k.char;
      $('#kanjiMeaning').textContent = k.meaning;
      $('#kanjiInfo').textContent = `On: ${k.on || '—'}\nKun: ${k.kun || '—'}\n${M.t('Strokes: {0}', k.strokes)}`;
      $('#kanjiCopy').onclick = () => M.copy(k.char);
    };
    const draw = () => {
      const q = $('#kanjiSearch').value.trim().toLowerCase();
      const reading = M.kana.toHiragana(q);
      const plain = s => M.kana.toHiragana(s).replace(/[()]/g, '');
      const list = M.kanji.filter(k => !q || k.char === q || k.meaning.includes(q) || k.en?.includes(q) || String(k.strokes) === q ||
        [k.on, k.kun].some(r => plain(r).split('、').some(x =>
          x && (x.startsWith(reading) || M.romaji.kanaToRomaji(x).startsWith(q)))));
      $('#kanjiCount').textContent = M.t('{0} of {1} kanji', list.length, M.kanji.length);
      $('#kanjiGrid').replaceChildren(...list.map(k => el('button',
        { type: 'button', className: 'kana-cell', onclick: () => inspect(k) },
        el('b', { textContent: k.char, lang: 'ja' }), el('small', { textContent: k.meaning.split(';')[0] }))));
    };
    $('#kanjiSearch').addEventListener('input', draw);
    draw();
    inspect(M.kanji[0]);
  }

  function initRomaji() {
    let mode = 'k2r';
    const input = $('#romajiInput');
    const output = $('#romajiOutput');
    const run = () => {
      output.value = mode === 'k2r' ? M.romaji.kanaToRomaji(input.value) : M.romaji.romajiToKana(input.value, mode === 'r2k');
    };
    chips($('#romajiMode'), [['k2r', 'Kana → Romaji'], ['r2h', 'Romaji → Hiragana'], ['r2k', 'Romaji → Katakana']], v => {
      mode = v;
      input.placeholder = v === 'k2r' ? 'こんにちは' : 'konnichiha';
      run();
    });
    input.addEventListener('input', run);
    $('#romajiCopy').onclick = () => M.copy(output.value);
  }

  function initFurigana() {
    const input = $('#furiInput');
    const run = () => { $('#furiPreview').innerHTML = M.text.furiganaToHtml(input.value); };
    input.addEventListener('input', run);
    $('#furiCopy').onclick = () => M.copy(M.text.furiganaToHtml(input.value));
    run();
  }

  function initText() {
    const input = $('#textInput');
    let previous = null;
    const run = () => $('#textStats').replaceChildren(...Object.entries(M.text.stats(input.value))
      .map(([k, v]) => el('div', {}, el('b', { textContent: v }), el('span', { textContent: M.t(k) }))));
    const set = value => { input.value = value; run(); };
    for (const [label, fn] of Object.entries(M.text.ACTIONS)) {
      $('#textActions').append(el('button', {
        type: 'button', className: 'chip', textContent: M.t(label),
        onclick: () => {
          const next = fn(input.value);
          if (next === input.value) return M.toast('No change');
          previous = input.value;
          set(next);
        }
      }));
    }
    input.addEventListener('input', () => { previous = null; run(); });
    $('#textUndo').onclick = () => {
      if (previous === null) return M.toast('Nothing to undo');
      set(previous);
      previous = null;
    };
    $('#textCopy').onclick = () => M.copy(input.value);
    $('#textSave').onclick = () => M.download('mirai-text.txt', input.value);
    run();
  }

  function initSymbols() {
    const SETS = {
      Punctuation: '、。・：；？！…‥〜ー々〆〃',
      Brackets: '「」『』（）【】〈〉《》〔〕｛｝',
      Marks: '〒※＊★☆○●◎◇◆□■△▲▽▼♪♡♥✿❀',
      Arrows: '→←↑↓⇒⇔↗↘',
      Currency: '¥￥円＄€£％‰℃'
    };
    for (const [name, chars] of Object.entries(SETS)) {
      $('#symbolList').append(el('h3', { textContent: M.t(name) }), el('div', { className: 'symbol-row' },
        ...[...chars].map(c => el('button', { type: 'button', className: 'symbol', textContent: c, onclick: () => M.copy(c) }))));
    }
  }

  M.initExplore = () => {
    initKana(); initKanji(); initRomaji(); initFurigana(); M.initTypography(); initText(); initSymbols();
  };
})(window.Mirai);
