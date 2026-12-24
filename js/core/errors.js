/* ==========================================================================
   Global error capture & diagnostics
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var MAX_ENTRIES = 20;
  var capturing = false;

  var Errors = {
    entries: [],
    initialized: false
  };

  function stringify(value) {
    if (value === undefined || value === null) return '';
    if (value instanceof Error) {
      return value.stack || (value.name + ': ' + value.message);
    }
    if (typeof value === 'string') return value;
    try {
      return JSON.stringify(value, null, 2);
    } catch (error) {
      return String(value);
    }
  }

  function buildEntry(error, context, source) {
    var message = '';
    var stack = '';

    if (error && typeof error === 'object' && (error.message || error.stack)) {
      message = error.message || 'Unknown error';
      stack = error.stack || '';
    } else {
      message = String(error || 'Unknown error');
      stack = '';
    }

    return {
      id: 'err_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      time: new Date().toISOString(),
      context: context || 'application',
      message: message,
      stack: stack,
      source: source || null
    };
  }

  function formatEntry(entry) {
    var lines = [
      '[' + entry.time + '] ' + entry.context,
      entry.message
    ];
    if (entry.source && (entry.source.url || entry.source.line)) {
      lines.push('at ' + (entry.source.url || '') + ':' + (entry.source.line || 0) + ':' + (entry.source.column || 0));
    }
    if (entry.stack && entry.stack.indexOf(entry.message) === -1) {
      lines.push(entry.stack);
    } else if (entry.stack && entry.stack !== entry.message) {
      lines.push(entry.stack);
    }
    return lines.join('\n');
  }

  function allText() {
    if (!Errors.entries.length) return '目前沒有捕捉到錯誤。';
    return Errors.entries.map(formatEntry).join('\n\n' + Array(49).join('-') + '\n\n');
  }

  function showBanner(message) {
    var banner = document.getElementById('error-banner');
    var msg = document.getElementById('error-banner-msg');
    if (!banner) return;
    if (msg) msg.textContent = message;
    banner.hidden = false;
  }

  function hideBanner() {
    var banner = document.getElementById('error-banner');
    if (banner) banner.hidden = true;
  }

  function showDialog() {
    var dialog = document.getElementById('error-dialog');
    var detail = document.getElementById('error-detail');
    if (!dialog || typeof dialog.showModal !== 'function' || dialog.open) return;
    if (detail) detail.textContent = allText();
    try {
      dialog.showModal();
    } catch (error) {
      /* Dialog can throw if already open in a race; the banner remains usable. */
    }
  }

  function showFatal(error, context) {
    var screen = document.getElementById('fatal-screen');
    var detail = document.getElementById('fatal-detail');
    var message = document.getElementById('fatal-message');
    if (!screen) return;

    var entry = Errors.entries[Errors.entries.length - 1] || buildEntry(error, context || 'boot');
    if (detail) detail.textContent = allText();
    if (message) {
      message.textContent = '初始化時發生未預期錯誤。請重新整理頁面；若問題持續，請複製下方資訊回報。';
    }
    screen.hidden = false;

    var reload = document.getElementById('fatal-reload');
    if (reload) {
      setTimeout(function () { reload.focus(); }, 50);
    }
  }

  Errors.capture = function (error, context, options) {
    if (capturing) return null;
    capturing = true;

    var opts = options || {};
    var source = opts.source || null;
    var entry = buildEntry(error, context, source);
    Errors.entries.push(entry);
    if (Errors.entries.length > MAX_ENTRIES) {
      Errors.entries.shift();
    }

    if (opts.fatal) {
      showFatal(error, context);
    } else {
      showBanner(entry.message || '未預期錯誤');
      if (window.CEEC.Toast) {
        window.CEEC.Toast.show('系統已捕捉一個錯誤，學習進度仍會保存。', {
          type: 'error',
          title: '發生未預期錯誤',
          duration: 4200
        });
      }
    }

    capturing = false;
    return entry;
  };

  Errors.fatal = function (error, context) {
    return Errors.capture(error, context || 'boot', { fatal: true });
  };

  Errors.clear = function () {
    Errors.entries = [];
    hideBanner();
    var detail = document.getElementById('error-detail');
    if (detail) detail.textContent = '目前沒有捕捉到錯誤。';
  };

  Errors.bind = function () {
    if (Errors.initialized) return;
    Errors.initialized = true;

    window.addEventListener('error', function (event) {
      if (event.target && event.target !== window && event.target.tagName) {
        if (event.target.tagName === 'SCRIPT' || event.target.tagName === 'LINK' || event.target.tagName === 'IMG') {
          Errors.capture(new Error('資源載入失敗：' + (event.target.src || event.target.href || 'unknown')), 'resource', {
            source: { url: event.target.src || event.target.href || '', line: 0, column: 0 }
          });
          return;
        }
      }

      var source = null;
      if (event.filename) {
        source = { url: event.filename, line: event.lineno, column: event.colno };
      }
      Errors.capture(event.error || new Error(event.message || 'Runtime error'), 'window.onerror', { source: source });
      if (event.preventDefault) event.preventDefault();
    }, true);

    window.addEventListener('unhandledrejection', function (event) {
      var reason = event.reason;
      Errors.capture(reason || new Error('Unhandled promise rejection'), 'unhandledrejection');
      if (event.preventDefault) event.preventDefault();
    });

    var details = document.getElementById('error-banner-details');
    if (details) details.addEventListener('click', showDialog);

    var close = document.getElementById('error-banner-close');
    if (close) close.addEventListener('click', hideBanner);

    var copy = document.getElementById('error-copy');
    if (copy) {
      copy.addEventListener('click', function () {
        U.copyText(allText()).then(function (ok) {
          if (window.CEEC.Toast) {
            window.CEEC.Toast.show(ok ? '錯誤資訊已複製。' : '複製失敗，請手動選取文字。', {
              type: ok ? 'success' : 'warn',
              duration: 2400
            });
          }
        });
      });
    }

    var clear = document.getElementById('error-clear');
    if (clear) {
      clear.addEventListener('click', function () {
        Errors.clear();
        var dialog = document.getElementById('error-dialog');
        if (dialog && dialog.open) dialog.close();
      });
    }

    var fatalCopy = document.getElementById('fatal-copy');
    if (fatalCopy) {
      fatalCopy.addEventListener('click', function () {
        U.copyText(allText()).then(function (ok) {
          fatalCopy.textContent = ok ? '已複製' : '複製失敗';
          setTimeout(function () { fatalCopy.textContent = '複製錯誤資訊'; }, 1800);
        });
      });
    }

    var fatalReload = document.getElementById('fatal-reload');
    if (fatalReload) {
      fatalReload.addEventListener('click', function () { window.location.reload(); });
    }
  };

  Errors.getText = allText;
  window.CEEC.Errors = Errors;
}());
