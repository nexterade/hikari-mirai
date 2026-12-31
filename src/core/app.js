window.Mirai = window.Mirai || {};
(function (M) {
  M.store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } }
  };
  M.$ = (selector, root = document) => root.querySelector(selector);
  M.el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  let timer;
  M.toast = message => {
    const box = M.$('#toast');
    box.textContent = M.t ? M.t(message) : message;
    box.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => box.classList.remove('show'), 1800);
  };
  M.copy = async text => {
    if (!text) return M.toast('Nothing to copy');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = M.el('textarea', { value: text });
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (!ok) return M.toast('Copy failed');
    }
    M.toast('Copied');
  };
  M.download = (name, data, type = 'text/plain;charset=utf-8') => {
    const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
    M.el('a', { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
})(window.Mirai);
