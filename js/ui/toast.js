/* ==========================================================================
   Toasts & confirm dialog
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;

  var Toast = {};
  var active = [];

  Toast.show = function (message, options) {
    var opts = options || {};
    var root = document.getElementById('toast-root');
    if (!root) return null;

    var toast = U.el('div', 'toast is-' + (opts.type || 'success'));
    var dot = U.el('span', 'toast-dot');
    dot.setAttribute('aria-hidden', 'true');
    var copy = U.el('div', 'toast-copy');
    if (opts.title) copy.appendChild(U.el('strong', '', opts.title));
    copy.appendChild(document.createTextNode(String(message || '')));
    toast.appendChild(dot);
    toast.appendChild(copy);
    root.appendChild(toast);

    active.push(toast);
    while (active.length > 3) {
      var oldest = active.shift();
      if (oldest && oldest.parentNode) oldest.parentNode.removeChild(oldest);
    }

    var duration = typeof opts.duration === 'number' ? opts.duration : 3200;
    var timer = setTimeout(remove, duration);

    function remove() {
      clearTimeout(timer);
      if (!toast.parentNode || toast.classList.contains('is-leaving')) return;
      toast.classList.add('is-leaving');
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
        var index = active.indexOf(toast);
        if (index !== -1) active.splice(index, 1);
      }, 260);
    }

    toast.addEventListener('click', remove);
    return toast;
  };

  Toast.clear = function () {
    active.forEach(function (toast) {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    });
    active = [];
  };

  window.CEEC.Toast = Toast;

  var UI = window.CEEC.UI || {};
  var confirmResolver = null;

  UI.confirm = function (options) {
    var opts = options || {};
    var dialog = document.getElementById('confirm-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') {
      return Promise.resolve(window.confirm(opts.message || '確定要執行嗎？'));
    }

    if (dialog.open) {
      try { dialog.close(); } catch (error) { /* noop */ }
    }

    var kicker = document.getElementById('confirm-kicker');
    var title = document.getElementById('confirm-title');
    var message = document.getElementById('confirm-message');
    var ok = document.getElementById('confirm-ok');
    var cancel = document.getElementById('confirm-cancel');

    if (kicker) kicker.textContent = opts.kicker || 'PLEASE CONFIRM';
    if (title) title.textContent = opts.title || '確定要執行嗎？';
    if (message) message.textContent = opts.message || '';
    if (ok) ok.textContent = opts.confirmLabel || '確定';
    if (cancel) cancel.textContent = opts.cancelLabel || '取消';

    function finish(value) {
      if (!confirmResolver) return;
      var resolve = confirmResolver;
      confirmResolver = null;
      if (dialog.open) {
        try { dialog.close(); } catch (error) { /* noop */ }
      }
      resolve(value);
    }

    if (ok) ok.onclick = function () { finish(true); };
    if (cancel) cancel.onclick = function () { finish(false); };
    dialog.oncancel = function (event) {
      event.preventDefault();
      finish(false);
    };
    dialog.onclick = function (event) {
      if (event.target === dialog) finish(false);
    };

    return new Promise(function (resolve) {
      confirmResolver = resolve;
      try {
        dialog.showModal();
      } catch (error) {
        confirmResolver = null;
        resolve(false);
      }
    });
  };

  window.CEEC.UI = UI;
}());
