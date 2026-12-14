"use strict";
(() => {
  const labels = {
    "zh-Hans": { support: "支持", privacy: "隐私政策", terms: "使用说明" },
    "zh-Hant": { support: "支援", privacy: "隱私權政策", terms: "使用說明" },
    en: { support: "Support", privacy: "Privacy Policy", terms: "Usage Guide" },
    ja: { support: "サポート", privacy: "Privacy Policy（英語）", terms: "Usage Guide（英語）" }
  };
  const pageKey = { "index.html": "support", "privacy.html": "privacy", "terms.html": "terms" };
  const channels = new Set(["xhs", "douyin", "wechat"]);
  const channel = new URLSearchParams(location.search).get("from");
  if (channels.has(channel)) {
    for (const link of document.querySelectorAll("[data-download]")) {
      const url = new URL(link.href);
      url.searchParams.set("ct", `lume-${channel}-${link.dataset.download}`);
      link.href = url.href;
    }
  }
  const articles = document.querySelectorAll("article[lang]");
  const languages = new Set(Array.from(articles, article => article.lang));
  function selectLanguage() {
    const requested = location.hash.slice(1);
    const lang = languages.has(requested) ? requested : document.documentElement.lang;
    document.documentElement.lang = lang;
    for (const article of articles) {
      article.hidden = article.id !== lang;
      if (!article.hidden) document.title = article.dataset.pageTitle;
    }
    for (const link of document.querySelectorAll("[data-language]")) {
      if (link.dataset.language === lang) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    const navigationLanguage = Object.prototype.hasOwnProperty.call(labels, lang) ? lang : "en";
    for (const link of document.querySelectorAll("[data-page]")) {
      const pageLang = lang === "ja" && link.dataset.page !== "index.html" ? "en" : navigationLanguage;
      link.href = link.dataset.page + "#" + pageLang;
      if (link.closest(".page-nav")) link.textContent = labels[navigationLanguage][pageKey[link.dataset.page]];
    }
    const skip = document.querySelector(".skip");
    const pageNavigation = document.querySelector(".page-nav");
    const languageNavigation = document.querySelector(".language-nav");
    if (skip) skip.textContent = lang === "ja" ? "本文へスキップ" : "Skip to content";
    if (pageNavigation) pageNavigation.setAttribute("aria-label", lang === "ja" ? "ページ" : "Pages");
    if (languageNavigation) languageNavigation.setAttribute("aria-label", lang === "ja" ? "言語" : "Language");
  }
  addEventListener("hashchange", selectLanguage);
  selectLanguage();
})();
