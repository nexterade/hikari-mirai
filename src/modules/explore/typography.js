(function (M) {
  const FONTS = {
    sans: '"Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif',
    serif: '"Noto Serif JP", "Hiragino Mincho ProN", "Yu Mincho", serif',
    mono: '"Fira Mono", "Noto Sans Mono CJK JP", monospace'
  };

  M.initTypography = function () {
    const { $ } = M;
    const preview = $('#typePreview');
    const read = () => ({
      text: $('#typeText').value,
      font: FONTS[$('#typeFont').value],
      size: Number($('#typeSize').value),
      weight: Number($('#typeWeight').value),
      line: Number($('#typeLine').value),
      spacing: Number($('#typeSpacing').value),
      vertical: $('#typeVertical').checked
    });
    const css = o => `font-family: ${o.font};\nfont-size: ${o.size}px;\nfont-weight: ${o.weight};\nline-height: ${o.line};\nletter-spacing: ${o.spacing}em;\nwriting-mode: ${o.vertical ? 'vertical-rl' : 'horizontal-tb'};\nwhite-space: pre-wrap;`;
    const run = () => {
      const o = read();
      preview.textContent = o.text;
      preview.style.cssText = css(o);
      $('#typeValues').textContent = `${o.size}px · ${o.weight} · line ${o.line} · spacing ${o.spacing}em`;
    };
    $('#tool-typography').addEventListener('input', run);

    // Canvas has no vertical writing mode, so columns are laid out glyph by glyph.
    const png = o => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const font = `${o.weight} ${o.size}px ${o.font}`;
      const lines = o.text.split('\n');
      const pad = o.size;
      const step = o.size * (1 + o.spacing);
      const row = o.size * o.line;
      ctx.font = font;
      const longest = o.vertical
        ? Math.max(...lines.map(l => [...l].length * step))
        : Math.max(...lines.map(l => ctx.measureText(l).width + [...l].length * o.spacing * o.size));
      const width = Math.ceil((o.vertical ? lines.length * row : longest) + pad * 2);
      const height = Math.ceil((o.vertical ? longest : lines.length * row) + pad * 2);
      if (width > 8000 || height > 8000) return M.toast('Text too large for PNG');
      canvas.width = width;
      canvas.height = height;
      const style = getComputedStyle(document.documentElement);
      ctx.fillStyle = style.getPropertyValue('--surface').trim();
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = style.getPropertyValue('--text').trim();
      ctx.font = font;
      ctx.textBaseline = 'middle';
      ctx.textAlign = o.vertical ? 'center' : 'left';
      if (!o.vertical) {
        if ('letterSpacing' in ctx) ctx.letterSpacing = `${o.spacing * o.size}px`;
        lines.forEach((l, i) => ctx.fillText(l, pad, pad + row * (i + 0.5)));
      } else {
        lines.forEach((l, col) => {
          const x = width - pad - row * (col + 0.5);
          [...l].forEach((ch, i) => {
            const y = pad + step * i + o.size / 2;
            ctx.save();
            ctx.translate(x, y);
            if (/[ー〜…‥「」『』（）【】〈〉《》()\-~]/.test(ch) || /[!-~]/.test(ch)) ctx.rotate(Math.PI / 2);
            const small = /[、。]/.test(ch) ? o.size * 0.55 : 0;
            ctx.fillText(ch, small, -small);
            ctx.restore();
          });
        });
      }
      canvas.toBlob(blob => M.download('mirai-specimen.png', blob), 'image/png');
    };

    $('#typeExport').addEventListener('click', event => {
      const kind = event.target.dataset.export;
      if (!kind) return;
      const o = read();
      if (!o.text.trim()) return M.toast('Type something first');
      if (kind === 'txt') M.download('mirai-specimen.txt', o.text);
      if (kind === 'css') M.download('mirai-specimen.css', `.specimen {\n  ${css(o).replace(/\n/g, '\n  ')}\n}\n`);
      if (kind === 'html') M.download('mirai-specimen.html',
        `<!doctype html>\n<html lang="ja">\n<meta charset="utf-8">\n<title>Specimen</title>\n<div style="${M.text.escapeHtml(css(o).replace(/\n/g, ' '))}">${M.text.escapeHtml(o.text)}</div>\n</html>\n`,
        'text/html;charset=utf-8');
      if (kind === 'png') png(o);
    });
    run();
  };
})(window.Mirai);
