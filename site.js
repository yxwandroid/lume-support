"use strict";
(() => {
  const labels = {
    "zh-Hans": { support: "支持", privacy: "隐私政策", terms: "使用说明" },
    "zh-Hant": { support: "支援", privacy: "隱私權政策", terms: "使用說明" },
    en: { support: "Support", privacy: "Privacy Policy", terms: "Usage Guide" }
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
    // Support, privacy and usage pages currently have English and Chinese versions.
    const pageLang = Object.prototype.hasOwnProperty.call(labels, lang) ? lang : "en";
    for (const link of document.querySelectorAll("[data-page]")) {
      link.href = link.dataset.page + "#" + pageLang;
      if (link.closest(".page-nav")) link.textContent = labels[pageLang][pageKey[link.dataset.page]];
    }
  }
  addEventListener("hashchange", selectLanguage);
  selectLanguage();
})();
