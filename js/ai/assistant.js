/* ==========================================================================
   Browser-side assistant — Phase 1 local fallback
   Phase 2 hook: replace requestHint() with WebGPU / WASM inference while
   keeping the same async contract and cache shape.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var CONFIG = window.CEEC.CONFIG;
  var U = window.CEEC.Utils;

  var Assistant = {
    mode: 'local',
    label: '本地記憶提示'
  };

  var cache = {};

  function loadCache() {
    try {
      var raw = localStorage.getItem(CONFIG.storageKeys.aiCache);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') cache = parsed;
      }
    } catch (error) {
      cache = {};
    }
  }

  function saveCache() {
    try {
      localStorage.setItem(CONFIG.storageKeys.aiCache, JSON.stringify(cache));
    } catch (error) {
      /* Cache is optional; quota or privacy mode should never break learning. */
    }
  }

  function seed(text) {
    var hash = 0;
    for (var i = 0; i < text.length; i += 1) {
      hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
  }

  function buildHint(word) {
    var meaning = word.meaning || '這個單字';
    var example = word.example || '';
    var phonetic = word.phonetic ? '（' + word.phonetic + '）' : '';
    var pos = word.pos && word.pos !== '—' ? word.pos : '單字';
    var templates = [
      '先抓住聲音：' + word.word + phonetic + '。把「' + meaning + '」放進這個畫面——' + example + ' 複習時只讀例句，試著把單字補回來。',
      '用「人物＋動作＋結果」記 ' + word.word + '（' + pos + '）：' + example + ' 下一次看到它，先問自己：句子裡發生了什麼事？',
      '把 ' + word.word + ' 和「' + meaning + '」綁成一個誇張畫面。例句是：' + example + ' 想像畫面越不合理，通常越容易想起來。',
      '聲音線索：' + word.word + phonetic + '。先慢慢唸兩次，再把「' + meaning + '」接在自己生活中的人或事上，最後對照例句：' + example,
      '不要只背中文。讀一次例句：' + example + ' 停三秒，說出 ' + word.word + ' 在句中的角色（' + pos + '），再回想「' + meaning + '」。'
    ];
    return templates[seed(word.id || word.word) % templates.length];
  }

  Assistant.requestHint = function (word) {
    if (!word || !word.id) {
      return Promise.reject(new Error('缺少單字資料，無法產生提示。'));
    }

    var cached = cache[word.id];
    if (cached && cached.text) {
      return Promise.resolve({
        text: cached.text,
        source: cached.source || 'local',
        cached: true
      });
    }

    var text = buildHint(word);
    cache[word.id] = {
      text: text,
      source: 'local',
      createdAt: new Date().toISOString()
    };

    var keys = Object.keys(cache);
    if (keys.length > 240) {
      keys.slice(0, keys.length - 200).forEach(function (key) { delete cache[key]; });
    }
    saveCache();

    return Promise.resolve({ text: text, source: 'local', cached: false });
  };

  Assistant.getStatus = function () {
    return {
      mode: Assistant.mode,
      label: Assistant.label,
      phase: 'Phase 1',
      note: '目前使用本地記憶提示模板；Phase 2 將接入瀏覽器端輕量模型。'
    };
  };

  Assistant.clearCache = function () {
    cache = {};
    try { localStorage.removeItem(CONFIG.storageKeys.aiCache); } catch (error) { /* noop */ }
  };

  loadCache();
  window.CEEC.Assistant = Assistant;
}());
