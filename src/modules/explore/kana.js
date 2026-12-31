(function (root) {
  // Rows of "kana:romaji"; "_" keeps a gap so vowel columns stay aligned.
  const rows = text => text.trim().split('\n').map(line =>
    line.trim().split(/\s+/).map(cell => (cell === '_' ? null : cell.split(':'))));

  const GROUPS = {
    basic: rows(`
      あ:a い:i う:u え:e お:o
      か:ka き:ki く:ku け:ke こ:ko
      さ:sa し:shi す:su せ:se そ:so
      た:ta ち:chi つ:tsu て:te と:to
      な:na に:ni ぬ:nu ね:ne の:no
      は:ha ひ:hi ふ:fu へ:he ほ:ho
      ま:ma み:mi む:mu め:me も:mo
      や:ya _ ゆ:yu _ よ:yo
      ら:ra り:ri る:ru れ:re ろ:ro
      わ:wa _ _ _ を:wo
      ん:n`),
    voiced: rows(`
      が:ga ぎ:gi ぐ:gu げ:ge ご:go
      ざ:za じ:ji ず:zu ぜ:ze ぞ:zo
      だ:da ぢ:ji づ:zu で:de ど:do
      ば:ba び:bi ぶ:bu べ:be ぼ:bo
      ぱ:pa ぴ:pi ぷ:pu ぺ:pe ぽ:po`),
    yoon: rows(`
      きゃ:kya きゅ:kyu きょ:kyo
      しゃ:sha しゅ:shu しょ:sho
      ちゃ:cha ちゅ:chu ちょ:cho
      にゃ:nya にゅ:nyu にょ:nyo
      ひゃ:hya ひゅ:hyu ひょ:hyo
      みゃ:mya みゅ:myu みょ:myo
      りゃ:rya りゅ:ryu りょ:ryo
      ぎゃ:gya ぎゅ:gyu ぎょ:gyo
      じゃ:ja じゅ:ju じょ:jo
      びゃ:bya びゅ:byu びょ:byo
      ぴゃ:pya ぴゅ:pyu ぴょ:pyo`),
    small: rows(`
      ぁ:a ぃ:i ぅ:u ぇ:e ぉ:o
      ゃ:ya ゅ:yu ょ:yo っ:tsu ゎ:wa`)
  };

  const toKatakana = text => text.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  const toHiragana = text => text.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));

  const api = { GROUPS, toKatakana, toHiragana };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Mirai.kana = api;
})(this);
