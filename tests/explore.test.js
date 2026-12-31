const test = require('node:test');
const assert = require('node:assert/strict');
const kana = require('../src/modules/explore/kana.js');
const { kanaToRomaji, romajiToKana } = require('../src/modules/explore/romaji.js');
const { stats, ACTIONS, furiganaToHtml } = require('../src/modules/explore/text.js');
const KANJI = require('../src/data/kanji.js');

test('script conversion', () => {
  assert.equal(kana.toKatakana('ひらがな'), 'ヒラガナ');
  assert.equal(kana.toHiragana('カタカナ'), 'かたかな');
});

test('kana to romaji', () => {
  const cases = { 'こんにちは': 'konnichiha', 'がっこう': 'gakkou', 'まっちゃ': 'matcha', 'しんや': "shin'ya",
    'コーヒー': 'koohii', 'きょうと。': 'kyouto.', 'ファイル': 'fairu', '日本ご': '日本go' };
  for (const [from, to] of Object.entries(cases)) assert.equal(kanaToRomaji(from), to, from);
});

test('romaji to kana', () => {
  const cases = { konnichiha: 'こんにちは', gakkou: 'がっこう', matcha: 'まっちゃ', "shin'ya": 'しんや', hon: 'ほん',
    honn: 'ほん', konna: 'こんな', 'tōkyō': 'とうきょう', sinbun: 'しんぶん', fairu: 'ふぁいる', wo: 'を' };
  for (const [from, to] of Object.entries(cases)) assert.equal(romajiToKana(from), to, from);
  assert.equal(romajiToKana('ko-hi-', true), 'コーヒー');
});

test('every table kana survives a round trip', () => {
  for (const group of ['basic', 'voiced', 'yoon']) {
    for (const [char] of kana.GROUPS[group].flat().filter(Boolean)) {
      if ('ぢづ'.includes(char)) continue;
      assert.equal(romajiToKana(kanaToRomaji(char)), char, char);
    }
  }
});

test('text stats and actions', () => {
  const s = stats('日本語テストです 12');
  assert.deepEqual([s.Kanji, s.Katakana, s.Hiragana, s.Digits, s.Characters], [3, 3, 2, 2, 11]);
  assert.equal(stats('').Lines, 0);
  assert.equal(ACTIONS['Normalize width (NFKC)']('ＡＢ１ｶﾞ'), 'AB1ガ');
  assert.equal(ACTIONS['Japanese punctuation']('はい, そう. 3.14'), 'はい、そう。3.14');
});

test('furigana is escaped', () => {
  assert.match(furiganaToHtml('漢字（かんじ）'), /<ruby>漢字<rp>（<\/rp><rt>かんじ<\/rt>/);
  const out = furiganaToHtml('<img src=x onerror=1>{<b>|"x"}');
  assert.ok(!out.includes('<img') && !out.includes('<b>'));
});

test('kanji records are complete and unique', () => {
  assert.equal(new Set(KANJI.map(k => k.char)).size, KANJI.length);
  for (const k of KANJI) assert.ok(k.meaning && k.strokes > 0 && (k.on || k.kun), k.char);
});
