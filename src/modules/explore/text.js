(function (root) {
  const count = (text, re) => (text.match(re) || []).length;

  function stats(text) {
    return {
      Characters: [...text].length,
      'Without spaces': [...text.replace(/\s/g, '')].length,
      Lines: text ? text.split(/\r?\n/).length : 0,
      Hiragana: count(text, /\p{Script=Hiragana}/gu),
      Katakana: count(text, /[\p{Script=Katakana}ー]/gu),
      Kanji: count(text, /\p{Script=Han}/gu),
      Latin: count(text, /\p{Script=Latin}/gu),
      Digits: count(text, /\p{Nd}/gu),
      'UTF-8 bytes': new TextEncoder().encode(text).length
    };
  }

  const ACTIONS = {
    'Normalize width (NFKC)': t => t.normalize('NFKC'),
    'Trim line ends': t => t.split('\n').map(l => l.trim()).join('\n'),
    'Collapse spaces': t => t.replace(/[ \t\u3000]{2,}/g, ' '),
    'Remove blank lines': t => t.split('\n').filter(l => l.trim()).join('\n'),
    'Japanese punctuation': t => t.replace(/(?<=[^\x00-\x7f]) *, */g, '、').replace(/(?<=[^\x00-\x7f]) *\. */g, '。')
  };

  const escapeHtml = t => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Accepts {base|reading} for any text, or 漢字（かんじ） right after a kanji run.
  const FURIGANA = /\{([^{}|\n]+)\|([^{}|\n]+)\}|([\p{Script=Han}々]+)[（(]([\p{Script=Hiragana}\p{Script=Katakana}ー]+)[）)]/gu;
  function furiganaToHtml(input) {
    let out = '';
    let last = 0;
    for (const m of input.matchAll(FURIGANA)) {
      out += escapeHtml(input.slice(last, m.index));
      out += `<ruby>${escapeHtml(m[1] ?? m[3])}<rp>（</rp><rt>${escapeHtml(m[2] ?? m[4])}</rt><rp>）</rp></ruby>`;
      last = m.index + m[0].length;
    }
    return (out + escapeHtml(input.slice(last))).replace(/\n/g, '<br>');
  }

  const api = { stats, ACTIONS, escapeHtml, furiganaToHtml };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Mirai.text = api;
})(this);
