/* ==========================================================================
   Vocabulary loading, validation, persistence & merging
   Supports JSON (array / {words} / {levels}) and CSV / TSV
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;

  var Loader = {};
  var state = {
    words: [],
    meta: null
  };

  var FIELD_ALIASES = {
    id: ['id', 'wordid', '編號', '代號'],
    level: ['level', 'lv', '級別', '等級', '級數'],
    word: ['word', 'english', 'englishword', '單字', '英文', '英文單字'],
    pos: ['pos', 'partofspeech', 'part_of_speech', '詞性'],
    meaning: ['meaning', 'chinese', 'chinesemeaning', '中文', '中文意思', '釋義', '解釋', '字義'],
    example: ['example', 'sentence', 'examplesentence', '例句'],
    phonetic: ['phonetic', 'phonetics', 'ipa', 'kk', '音標', '發音']
  };

  function cleanKey(key) {
    return String(key || '').toLowerCase().replace(/[\s_\-()（）]/g, '');
  }

  function detectField(key) {
    var cleaned = cleanKey(key);
    var names = Object.keys(FIELD_ALIASES);
    for (var i = 0; i < names.length; i += 1) {
      var field = names[i];
      if (FIELD_ALIASES[field].some(function (alias) { return cleanKey(alias) === cleaned; })) {
        return field;
      }
    }
    return null;
  }

  function parseLevel(value) {
    if (typeof value === 'number' && Number.isInteger(value)) {
      return value >= 1 && value <= 6 ? value : null;
    }
    var text = String(value === undefined || value === null ? '' : value).trim();
    var match = text.match(/[1-6]/);
    return match ? Number(match[0]) : null;
  }

  function parseDelimited(text, delimiter) {
    var rows = [];
    var row = [];
    var cell = '';
    var inQuotes = false;

    for (var i = 0; i < text.length; i += 1) {
      var char = text[i];
      var next = text[i + 1];

      if (inQuotes) {
        if (char === '"' && next === '"') {
          cell += '"';
          i += 1;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          cell += char;
        }
      } else if (char === '"') {
        inQuotes = true;
      } else if (char === delimiter) {
        row.push(cell);
        cell = '';
      } else if (char === '\n') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      } else if (char !== '\r') {
        cell += char;
      }
    }

    if (cell.length || row.length) {
      row.push(cell);
      rows.push(row);
    }

    return rows.filter(function (cells) {
      return cells.some(function (value) { return String(value).trim() !== ''; });
    });
  }

  function parseCSV(text) {
    var firstLine = text.split(/\r?\n/)[0] || '';
    var commas = (firstLine.match(/,/g) || []).length;
    var tabs = (firstLine.match(/\t/g) || []).length;
    var delimiter = tabs > commas ? '\t' : ',';
    var rows = parseDelimited(text, delimiter);
    if (rows.length < 2) {
      throw new Error('CSV / TSV 檔案沒有資料列。');
    }

    var headers = rows[0].map(function (header) { return detectField(header); });
    if (headers.indexOf('word') === -1) {
      throw new Error('找不到 word（單字）欄位。請確認第一列包含 field names。');
    }
    if (headers.indexOf('level') === -1) {
      throw new Error('找不到 level（級別）欄位。');
    }
    if (headers.indexOf('meaning') === -1) {
      throw new Error('找不到 meaning（中文釋義）欄位。');
    }

    return rows.slice(1).map(function (cells) {
      var record = {};
      headers.forEach(function (field, index) {
        if (field) {
          record[field] = cells[index] === undefined ? '' : String(cells[index]).trim();
        }
      });
      return record;
    });
  }

  function parseJSON(text) {
    var data;
    try {
      data = JSON.parse(text.replace(/^\uFEFF/, ''));
    } catch (error) {
      throw new Error('JSON 格式錯誤：' + error.message);
    }

    if (Array.isArray(data)) {
      return data;
    }

    if (data && Array.isArray(data.words)) {
      return data.words;
    }

    if (data && data.levels && typeof data.levels === 'object') {
      var fromLevels = [];
      Object.keys(data.levels).forEach(function (levelKey) {
        var level = parseLevel(levelKey);
        var list = data.levels[levelKey];
        if (level && Array.isArray(list)) {
          list.forEach(function (item) {
            if (item && typeof item === 'object') {
              fromLevels.push(Object.assign({}, item, { level: item.level === undefined ? level : item.level }));
            }
          });
        }
      });
      return fromLevels;
    }

    if (data && typeof data === 'object') {
      var keys = Object.keys(data).filter(function (key) { return Array.isArray(data[key]); });
      if (keys.length) {
        var flattened = [];
        keys.forEach(function (key) {
          var level = parseLevel(key);
          data[key].forEach(function (item) {
            if (item && typeof item === 'object') {
              flattened.push(Object.assign({}, item, { level: item.level === undefined ? level : item.level }));
            }
          });
        });
        return flattened;
      }
    }

    throw new Error('無法辨識 JSON 結構。請使用陣列、{ words: [] } 或 { levels: { "1": [] } }。');
  }

  function parseText(text) {
    var content = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!content) throw new Error('詞彙檔是空的。');
    if (content.charAt(0) === '{' || content.charAt(0) === '[') {
      return parseJSON(content);
    }
    return parseCSV(content);
  }

  function normalizeRecords(records) {
    var warnings = [];
    var usedIds = Object.create(null);
    var usedWords = Object.create(null);
    var words = [];

    records.forEach(function (record, index) {
      if (!record || typeof record !== 'object') {
        warnings.push('第 ' + (index + 1) + ' 筆資料不是物件，已略過。');
        return;
      }

      var level = parseLevel(record.level);
      var word = String(record.word || '').trim();
      var meaning = String(record.meaning || '').trim();

      if (!level) {
        warnings.push('第 ' + (index + 1) + ' 筆缺少有效 level（1–6），已略過。');
        return;
      }
      if (!word) {
        warnings.push('Level ' + level + ' 第 ' + (index + 1) + ' 筆缺少 word，已略過。');
        return;
      }
      if (!meaning) {
        warnings.push('Level ' + level + ' 的「' + word + '」缺少 meaning，已略過。');
        return;
      }

      var wordKey = level + '::' + word.toLowerCase();
      if (usedWords[wordKey]) {
        warnings.push('Level ' + level + ' 的重複單字「' + word + '」已略過。');
        return;
      }
      usedWords[wordKey] = true;

      var baseId = String(record.id || '').trim() || ('L' + level + '-' + (U.slugify(word) || 'word-' + (index + 1)));
      var id = baseId;
      var suffix = 2;
      while (usedIds[id]) {
        id = baseId + '-' + suffix;
        suffix += 1;
      }
      usedIds[id] = true;

      words.push({
        id: id,
        level: level,
        word: word,
        pos: String(record.pos || '').trim() || '—',
        meaning: meaning,
        example: String(record.example || '').trim(),
        phonetic: String(record.phonetic || '').trim()
      });
    });

    if (!words.length) {
      throw new Error('沒有可用的單字。' + (warnings.length ? '\n' + warnings.slice(0, 5).join('\n') : ''));
    }

    var levelCounts = {};
    words.forEach(function (word) {
      levelCounts[word.level] = (levelCounts[word.level] || 0) + 1;
    });
    if (!Object.keys(levelCounts).length) {
      throw new Error('詞彙檔沒有包含任何 Level 1–6 單字。');
    }

    return { words: words, warnings: warnings, counts: levelCounts };
  }

  function computeCounts(words) {
    return words.reduce(function (map, word) {
      map[word.level] = (map[word.level] || 0) + 1;
      return map;
    }, {});
  }

  /* The built-in vocabulary prefers the full CEEC 7000-word set
     (js/data/vocab-7000.js) and falls back to the 120-word sample. */
  function builtinWords() {
    var full = window.CEEC.GAME_VOCAB;
    return (Array.isArray(full) && full.length ? full : window.CEEC.SAMPLE_VOCAB).slice();
  }

  function builtinMeta() {
    var full = window.CEEC.GAME_VOCAB;
    var isFull = Array.isArray(full) && full.length > 0;
    return {
      name: isFull ? '內建 7000 字詞庫' : window.CEEC.SAMPLE_META.name,
      importedAt: null,
      isSample: true,
      counts: computeCounts(builtinWords())
    };
  }

  function sampleWords() {
    return builtinWords();
  }

  function sampleMeta() {
    return builtinMeta();
  }

  function persist(words, meta) {
    try {
      localStorage.setItem(CONFIG.storageKeys.vocab, JSON.stringify({
        version: 1,
        meta: meta,
        words: words
      }));
      return true;
    } catch (error) {
      return false;
    }
  }

  function readPersisted() {
    try {
      var raw = localStorage.getItem(CONFIG.storageKeys.vocab);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.words) || !parsed.words.length) return null;
      return parsed;
    } catch (error) {
      return null;
    }
  }

  function initialize() {
    var stored = readPersisted();
    if (stored) {
      try {
        var normalized = normalizeRecords(stored.words);
        if (normalized.words.length) {
          state.words = normalized.words;
          state.meta = Object.assign({}, stored.meta || {}, {
            counts: computeCounts(normalized.words),
            isSample: false
          });
          return;
        }
      } catch (error) {
        /* Corrupt stored vocabulary: fall back to the built-in set. */
      }
    }
    state.words = sampleWords();
    state.meta = sampleMeta();
  }

  function applyExternal(records, meta) {
    var normalized = normalizeRecords(records);
    var externalLevels = Object.keys(normalized.counts).map(Number);
    var byLevel = {};
    normalized.words.forEach(function (word) {
      if (!byLevel[word.level]) byLevel[word.level] = [];
      byLevel[word.level].push(word);
    });

    var merged = [];
    CONFIG.levels.forEach(function (level) {
      if (byLevel[level.id] && byLevel[level.id].length) {
        merged = merged.concat(byLevel[level.id]);
      } else {
        merged = merged.concat(builtinWords().filter(function (word) {
          return word.level === level.id;
        }));
      }
    });

    var nextMeta = {
      name: (meta && meta.name) || '外部詞庫',
      importedAt: new Date().toISOString(),
      isSample: false,
      counts: computeCounts(merged),
      replacedLevels: externalLevels
    };

    var saved = persist(merged, nextMeta);
    state.words = merged;
    state.meta = nextMeta;

    return {
      meta: nextMeta,
      warnings: normalized.warnings,
      externalLevels: externalLevels,
      saved: saved,
      total: merged.length
    };
  }

  Loader.initialize = initialize;

  Loader.importText = function (text, name) {
    var records = parseText(text);
    return applyExternal(records, { name: name || '外部詞庫' });
  };

  Loader.importFile = function (file) {
    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error('沒有選擇檔案。'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('無法讀取檔案。')); };
      reader.onload = function () {
        try {
          resolve(Loader.importText(String(reader.result || ''), file.name));
        } catch (error) {
          reject(error);
        }
      };
      reader.readAsText(file, 'utf-8');
    });
  };

  Loader.importURL = function (url) {
    var target = String(url || '').trim();
    if (!target) return Promise.reject(new Error('請輸入詞庫網址。'));
    if (window.location.protocol === 'file:') {
      return Promise.reject(new Error('以 file:// 開啟時無法抓取網址，請改用檔案選擇，或透過本機伺服器開啟。'));
    }
    return fetch(target, { mode: 'cors', credentials: 'omit' }).then(function (response) {
      if (!response.ok) throw new Error('載入失敗（HTTP ' + response.status + '）。');
      return response.text();
    }).then(function (text) {
      var name = target.split('/').pop() || 'URL 詞庫';
      return Loader.importText(text, name);
    });
  };

  Loader.reset = function () {
    try {
      localStorage.removeItem(CONFIG.storageKeys.vocab);
    } catch (error) { /* noop */ }
    state.words = sampleWords();
    state.meta = sampleMeta();
    return { total: state.words.length, meta: state.meta };
  };

  Loader.getWords = function () {
    return state.words.slice();
  };

  Loader.getMeta = function () {
    return Object.assign({}, state.meta, {
      counts: computeCounts(state.words),
      total: state.words.length
    });
  };

  Loader.getByLevel = function (level) {
    var target = Number(level);
    return state.words.filter(function (word) { return word.level === target; });
  };

  Loader.getWordMap = function () {
    return state.words.reduce(function (map, word) {
      map[word.id] = word;
      return map;
    }, Object.create(null));
  };

  Loader.getCountsByLevel = function () {
    return computeCounts(state.words);
  };

  Loader.getTotal = function () {
    return state.words.length;
  };

  Loader.downloadTemplate = function () {
    var levels = {};
    CONFIG.levels.forEach(function (level) {
      levels[level.id] = builtinWords().filter(function (word) {
        return word.level === level.id;
      }).slice(0, 2);
    });
    var content = JSON.stringify({
      name: 'CEEC Level 1–6 詞彙範本',
      levels: levels
    }, null, 2);
    return U.download('ceec-levels-template.json', content, 'application/json;charset=utf-8');
  };

  initialize();
  window.CEEC.VocabLoader = Loader;
  window.CEEC.Vocab = Loader;
}());
