(function (M) {
  if (M.lang === 'id') M.localize(M.n5, M.kanji, M.id);
  M.translatePage();
  M.initTheme();
  M.initNavigation();
  M.initExplore();
  M.initLearn();
  M.initRouter();
  M.initLanguage();
})(window.Mirai);
