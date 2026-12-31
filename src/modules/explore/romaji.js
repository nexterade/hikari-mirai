(function (root) {
  const kana = typeof module !== 'undefined' ? require('./kana.js') : root.Mirai.kana;

  const toRomajiMap = new Map();
  const toKanaMap = new Map();
  for (const name of ['basic', 'voiced', 'yoon']) {
    for (const [char, romaji] of kana.GROUPS[name].flat().filter(Boolean)) {
      toRomajiMap.set(char, romaji);
      if (!toKanaMap.has(romaji)) toKanaMap.set(romaji, char); // じ wins over ぢ, ず over づ
    }
  }
  for (const [char, romaji] of kana.GROUPS.small.flat()) toRomajiMap.set(char, romaji);
  // Combinations used mainly for loanwords.
  const extra = 'ふぁ:fa ふぃ:fi ふぇ:fe ふぉ:fo てぃ:ti でぃ:di とぅ:tu どぅ:du しぇ:she じぇ:je ちぇ:che うぃ:wi うぇ:we うぉ:wo ゔ:vu ゔぁ:va ゔぃ:vi ゔぇ:ve ゔぉ:vo';
  for (const pair of extra.split(' ')) {
    const [char, romaji] = pair.split(':');
    toRomajiMap.set(char, romaji);
    // "ti", "tu", "wo" keep their usual Japanese readings when typing romaji.
    if (!['ti', 'tu', 'wo'].includes(romaji)) toKanaMap.set(romaji, char);
  }
  const aliases = 'si:し ti:ち tu:つ hu:ふ zi:じ sya:しゃ syu:しゅ syo:しょ tya:ちゃ tyu:ちゅ tyo:ちょ zya:じゃ zyu:じゅ zyo:じょ jya:じゃ jyu:じゅ jyo:じょ di:ぢ du:づ';
  for (const pair of aliases.split(' ')) {
    const [romaji, char] = pair.split(':');
    toKanaMap.set(romaji, char);
  }
  const macrons = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ee', ō: 'ou' };
  const PUNCT = { '、': ',', '。': '.', '！': '!', '？': '?', '　': ' ' };

  function kanaToRomaji(input) {
    const text = kana.toHiragana(input);
    let out = '';
    let double = false;
    for (let i = 0; i < text.length;) {
      const two = text.slice(i, i + 2);
      const size = two.length === 2 && toRomajiMap.has(two) ? 2 : 1;
      const chunk = text.slice(i, i + size);
      i += size;
      if (chunk === 'っ') { double = true; continue; }
      if (chunk === 'ー') { out += /[aiueo]$/.test(out) ? out.slice(-1) : '-'; continue; }
      let romaji = toRomajiMap.get(chunk);
      if (romaji === undefined) {
        out += PUNCT[chunk] ?? input[i - 1];
        double = false;
        continue;
      }
      if (chunk === 'ん' && /^[あいうえおやゆよ]/.test(text.slice(i))) romaji = "n'";
      if (double && !/^[aiueon]/.test(romaji)) romaji = (romaji.startsWith('ch') ? 't' : romaji[0]) + romaji;
      double = false;
      out += romaji;
    }
    return out;
  }

  function romajiToKana(input, katakana = false) {
    let text = input.toLowerCase().replace(/[āīūēō]/g, c => macrons[c]);
    let out = '';
    for (let i = 0; i < text.length;) {
      const c = text[i];
      const next = text[i + 1] || '';
      if (c === 'n' && next === "'") { out += 'ん'; i += 2; continue; }
      if (c === 'n' && next === 'n' && !/[aiueoy]/.test(text[i + 2] || '')) { out += 'ん'; i += 2; continue; }
      if (c === 'n' && !/[aiueoy]/.test(next)) { out += 'ん'; i += 1; continue; }
      if ((c === next && /[bcdfghjkmpqrstvwz]/.test(c)) || (c === 't' && next === 'c')) { out += 'っ'; i += 1; continue; }
      let found = false;
      for (let size = 3; size > 0 && !found; size--) {
        const hit = toKanaMap.get(text.slice(i, i + size));
        if (hit && i + size <= text.length) { out += hit; i += size; found = true; }
      }
      if (found) continue;
      out += c === '-' ? 'ー' : c === ',' ? '、' : c === '.' ? '。' : c;
      i += 1;
    }
    return katakana ? kana.toKatakana(out) : out;
  }

  const api = { kanaToRomaji, romajiToKana };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Mirai.romaji = api;
})(this);
