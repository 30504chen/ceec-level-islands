/* ==========================================================================
   Utilities — no dependencies, shared through window.CEEC
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};

  var U = {};

  U.$ = function (selector, root) {
    return (root || document).querySelector(selector);
  };

  U.$$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  U.el = function (tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };

  U.escapeHTML = function (value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  U.clamp = function (value, min, max) {
    return Math.min(max, Math.max(min, value));
  };

  U.pad2 = function (value) {
    return String(value).padStart(2, '0');
  };

  U.shuffle = function (list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  };

  U.sample = function (list, count) {
    return U.shuffle(list).slice(0, count);
  };

  U.uniqueBy = function (list, getKey) {
    var seen = Object.create(null);
    return list.filter(function (item) {
      var key = getKey(item);
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });
  };

  U.debounce = function (fn, wait) {
    var timer = null;
    return function () {
      var args = arguments;
      var context = this;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(context, args);
      }, wait);
    };
  };

  U.slugify = function (value) {
    return String(value || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  U.percent = function (value, total) {
    if (!total) return 0;
    return Math.round((value / total) * 100);
  };

  U.formatDuration = function (ms) {
    if (!isFinite(ms) || ms < 0) return '—';
    if (ms < 1000) return Math.round(ms) + ' ms';
    return (ms / 1000).toFixed(1) + ' 秒';
  };

  U.formatDateTime = function (iso) {
    if (!iso) return '—';
    var date = new Date(iso);
    if (isNaN(date.getTime())) return '—';
    try {
      return date.toLocaleString('zh-TW', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    } catch (error) {
      return date.toISOString().slice(5, 16).replace('T', ' ');
    }
  };

  U.safeJSON = function (text, fallback) {
    try {
      return JSON.parse(text);
    } catch (error) {
      return fallback;
    }
  };

  U.prefersReducedMotion = function () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  U.isTouch = function () {
    return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  };

  U.download = function (filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime || 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
      return true;
    } catch (error) {
      return false;
    }
  };

  U.copyText = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return U.copyTextFallback(text);
      });
    }
    return Promise.resolve(U.copyTextFallback(text));
  };

  U.copyTextFallback = function (text) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch (error) {
      return false;
    }
  };

  U.speak = function (text, lang) {
    if (!text || !('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') {
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      var utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = lang || 'en-US';
      utterance.rate = 0.88;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
      return true;
    } catch (error) {
      return false;
    }
  };

  U.onTransitionEnd = function (node, callback, timeout) {
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      node.removeEventListener('transitionend', onEnd);
      callback();
    }
    function onEnd(event) {
      if (event.target === node) finish();
    }
    node.addEventListener('transitionend', onEnd);
    setTimeout(finish, timeout || 700);
  };

  U.getFocusable = function (root) {
    return U.$$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', root)
      .filter(function (node) { return node.offsetParent !== null; });
  };

  window.CEEC.Utils = U;
}());
