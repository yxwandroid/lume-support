'use strict';
(() => {
  // App Store country and reading language are independent. Suggest a store
  // on-device without collecting a location. A manual choice lasts for this tab.
  const labels = {
    'zh-Hans': ['App Store 地区', '备用下载地址', '中国大陆','台湾','香港','美国','日本','韩国','加拿大','新加坡','马来西亚','印度','澳大利亚','英国','其他地区'],
    'zh-Hant': ['App Store 地區', '備用下載連結', '中國大陸','台灣','香港','美國','日本','韓國','加拿大','新加坡','馬來西亞','印度','澳洲','英國','其他地區'],
    en: ['App Store region', 'Alternative link', 'China mainland','Taiwan','Hong Kong','United States','Japan','South Korea','Canada','Singapore','Malaysia','India','Australia','United Kingdom','Other regions'],
    ja: ['App Storeの地域', '別のリンクで開く', '中国本土','台湾','香港','アメリカ','日本','韓国','カナダ','シンガポール','マレーシア','インド','オーストラリア','イギリス','その他'],
    ko: ['App Store 지역', '다른 링크로 열기', '중국 본토','대만','홍콩','미국','일본','대한민국','캐나다','싱가포르','말레이시아','인도','호주','영국','기타 지역']
  };
  const regions = ['cn','tw','hk','us','jp','kr','ca','sg','my','in','au','gb','other'];
  const zoneMap = new Map([
    ['cn','Shanghai Chongqing Harbin Urumqi'], ['tw','Taipei'], ['hk','Hong_Kong'],
    ['jp','Tokyo'], ['kr','Seoul'], ['sg','Singapore'], ['my','Kuala_Lumpur Kuching'],
    ['in','Kolkata Calcutta'], ['gb','London'], ['au','Sydney Brisbane Melbourne Perth Adelaide'],
    ['ca','Toronto Vancouver Edmonton Winnipeg Halifax Montreal St_Johns'],
    ['us','New_York Chicago Los_Angeles Denver Phoenix Honolulu Anchorage Detroit']
  ].flatMap(([id,names]) => names.split(' ').map(name => [name,id])));
  const key = 'lume.storefront';
  function suggest() {
    try {
      const saved = sessionStorage.getItem(key);
      if (regions.includes(saved)) return saved;
    } catch (_) {}
    try {
      const city = Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop();
      if (zoneMap.has(city)) return zoneMap.get(city);
      const country = new Intl.Locale(navigator.language).region?.toLowerCase();
      if (regions.includes(country)) return country;
    } catch (_) {}
    return null;
  }
  let region = suggest();
  const groups = new Map();
  function refresh() {
    const candidates = document.querySelectorAll('a[href^="https://apps.apple.com/"]');
    for (const a of candidates) {
      const group = a.closest('.actions, .download-actions');
      if (!group || !a.pathname.endsWith('/id6828319095')) continue;
      if (!groups.has(group)) {
        const row = document.createElement('div');
        row.className = 'store-row';
        const label = document.createElement('label');
        const caption = document.createElement('span');
        const select = document.createElement('select');
        const basic = document.createElement('a');
        label.append(caption,select);
        row.append(label,basic);
        group.after(row);
        groups.set(group,{caption,select,basic});
        select.addEventListener('change', () => {
          if (!regions.includes(select.value)) return;
          region = select.value;
          try { sessionStorage.setItem(key,region); } catch (_) {}
          refresh();
        });
      }
      const {caption,select,basic} = groups.get(group);
      const lang = group.closest('[lang]').lang;
      const [title,alternate,...names] = labels[lang] || labels.en;
      const country = region || ({'zh-Hans':'cn','zh-Hant':'tw',ja:'jp',ko:'kr'})[lang] || 'us';
      if (select.lang !== lang) {
        select.lang = lang;
        select.replaceChildren(...regions.map((r,i)=>new Option(names[i],r)));
        caption.textContent = title;
        basic.textContent = alternate + ' ↗';
      }
      select.value = country;
      const url = new URL(a.href);
      url.pathname = (country === 'other' ? '' : '/' + country) + '/app/id6828319095';
      // Retain Apple attribution and custom page identifiers on primary links.
      a.href = url.href;
      basic.href = url.origin + url.pathname;
    }
  }
  refresh();
  document.addEventListener('lume-store-links',refresh);
})();
