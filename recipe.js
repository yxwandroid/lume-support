'use strict';
(() => {
  const copy = {
    'zh-Hans':['cn','拍同款','在 Lume 中预览','下载 Lume','保存配方文件','先预览，再决定是否导入。还没有 Lume？安装后回到本页，点「在 Lume 中预览」。','链接无法读取，请向分享者索取完整链接或配方文件。','若没有打开，可用 Safari 访问本页，或保存文件后在「设置 → 我的预设 → 导入配方」中打开。','在 App Store 搜索 Lume - 柔光胶片相机','冬夜拍摄指南'],
    'zh-Hant':['tw','拍出同款色調','在 Lume 中預覽','下載 Lume','儲存配方檔案','先預覽，再決定是否匯入。安裝 Lume 後，請回到本頁點「在 Lume 中預覽」。','無法讀取連結。請向分享者索取完整連結或配方檔案。','若無法開啟，可使用 Safari 瀏覽本頁，或儲存檔案後在「設定 → 我的預設 → 匯入配方」中開啟。','在 App Store 搜尋 Lume - 柔光底片相機','冬夜拍攝指南'],
    en:['us','Try this look','Preview in Lume','Get Lume','Save recipe file','Preview the recipe before importing it. New to Lume? Install the app, then come back here and tap “Preview in Lume”.','This link is missing or incomplete. Ask the sender for the full link or the recipe file.','If the app doesn’t open, try Safari or save the file and go to Settings → My Presets → Import Recipe.','Search the App Store for Lume - Retro Camera','Winter photo guide'],
    ja:['jp','同じ色合いで撮る','Lumeでプレビュー','Lumeを入手','レシピを保存','取り込む前に仕上がりを確認できます。初めての方は、インストール後にこのページに戻り、「Lumeでプレビュー」をタップしてください。','リンクを読み込めません。送信者に完全なリンクかレシピファイルを送ってもらってください。','開かない場合はSafariでお試しください。ファイルを保存して、Settings → My Presets → Import Recipe から読み込むこともできます。','App Storeで「Lume - レトロカメラ」を検索','冬の夜の撮影ガイド'],
    ko:['kr','같은 색감으로 찍기','Lume에서 미리 보기','Lume 다운로드','레시피 파일 저장','미리 본 다음 가져올 수 있어요. 처음이라면 앱을 설치한 뒤 이 페이지로 돌아와 ‘Lume에서 미리 보기’를 눌러 주세요.','링크를 읽을 수 없어요. 보낸 분에게 전체 링크나 레시피 파일을 요청해 주세요.','앱이 열리지 않으면 Safari에서 열거나 파일을 저장한 뒤 Settings → My Presets → Import Recipe에서 가져오세요.','App Store에서 ‘Lume - 레트로 카메라’ 검색','겨울밤 촬영 가이드']
  };
  const freeNote = {
    "zh-Hans": "当前免费版可直接用这份配方，无需购买 Pro。",
    "zh-Hant": "目前的免費版可直接使用這組配方，不必購買 Pro。",
    "en": "This recipe works in the current free version. No Pro purchase is needed.",
    "ja": "このレシピは現在の無料版で使えます。Proの購入は不要です。",
    "ko": "현재 무료 버전에서 Pro 결제 없이 이 레시피를 쓸 수 있어요."
  };
  const samples = {
    postcard:['winter/postcard','winter/postcard.jpg'],snow:['winter/snow','winter/snow.jpg'],
    reflection:['winter/reflection','winter/reflection.jpg'],first:['first-light/first-light','first-light/snow-after.jpg']
  };
  const get = key => document.getElementById(key);
  const params = new URLSearchParams(location.search);
  const local = navigator.language.toLowerCase();
  const preferred = local.startsWith('zh') ? (/hant|tw|hk|mo/.test(local) ? 'zh-Hant' : 'zh-Hans') : local.split('-')[0];
  let language = [params.get('lang'),preferred,'en'].find(k => Object.hasOwn(copy,k));
  let state, savedFile, generation = 0;
  function show() {
    const [region,title,open,install,file,intro,error,help,search,more] = copy[language];
    document.documentElement.lang = language;
    document.title = title + ' · Lume';
    document.querySelectorAll('nav button').forEach(el => el.setAttribute('aria-current', String(el.lang === language)));
    for (const [id,label] of Object.entries({title,open,install,file,search,more})) get(id).textContent = label;
    get('more').href = 'winter-' + language + '.html';
    const source = params.get('from') || '';
    const attributed = state?.key && /^(?:light|winter)-(?:x|threads|ig|xhs|douyin|pin|yt|tiktok|ph|x-rain|threads-rain|jp|kr|reddit)$/.test(source);
    const channel = attributed ? source : (state?.key ? 'winter-' + state.key : 'friend');
    get('install').href = 'https://apps.apple.com/' + region + '/app/id6828319095?pt=127613929&ct=lume-' + channel + '&mt=8';
    document.dispatchEvent(new Event('lume-store-links'));
    get('intro').textContent = state === undefined ? '…' : state ? [intro, state.key ? freeNote[language] : ''].join(' ').trim() : error;
    get('help').textContent = state ? help : '';
    get('name').textContent = state?.name || '';
    for (const id of ['name','file','open']) get(id).hidden = !state;
    get('sample').hidden = !state?.key;
    if (state?.key) get('sample').src = 'assets/' + samples[state.key][1];
    if (state) {
      get('open').href = state.link;
      get('file').href = savedFile;
    } else {
      get('open').removeAttribute('href'); get('file').removeAttribute('href');
    }
  }
  // Only a known local preset or a single base64-encoded recipe may be opened.
  // Keep private fragments in this tab. Never fetch a URL supplied in the fragment.
  function parseFragment(hash) {
    if (hash.length > 40960 || !hash.startsWith('#v1=')) throw Error();
    const match = /^retrocamera:\/\/recipe\?data=([A-Za-z0-9+/]+(?:%3D|=){0,2})$/.exec(decodeURIComponent(hash.slice(4)));
    if (!match) throw Error();
    return Uint8Array.from(atob(decodeURIComponent(match[1])), ch => ch.charCodeAt(0));
  }
  async function read() {
    const ticket = ++generation;
    if (savedFile) URL.revokeObjectURL(savedFile);
    state = undefined; show();
    try {
      const key = location.hash ? null : params.get('look');
      let bytes;
      if (Object.hasOwn(samples,key)) {
        const r = await fetch('assets/' + samples[key][0] + '.retrorecipe');
        if (!r.ok) throw Error();
        bytes = new Uint8Array(await r.arrayBuffer());
      } else bytes = parseFragment(location.hash);
      if (ticket !== generation) return;
      if (!bytes.length || bytes.length > 24576) throw Error();
      const doc = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
      if (doc?.format !== 'com.yxw.retrocamera.recipe' || doc.schemaVersion !== 1 ||
          typeof doc.name !== 'string' || !doc.name.trim() || doc.name.length > 200 ||
          !doc.recipe || typeof doc.recipe !== 'object' || Array.isArray(doc.recipe) ||
          typeof doc.catalogSnapshot !== 'string' || typeof doc.id !== 'string' || !Number.isFinite(doc.createdAt)) throw Error();
      state = {name:doc.name, key, link:'retrocamera://recipe?data=' + encodeURIComponent(btoa(String.fromCharCode(...bytes)))};
      savedFile = URL.createObjectURL(new Blob([bytes], {type:'application/octet-stream'}));
    } catch { if (ticket !== generation) return; state = null; }
    show();
  }
  document.querySelectorAll('nav button').forEach(el => el.addEventListener('click', () => { language = el.lang; show(); }));
  addEventListener('hashchange',read);
  read();
})();
