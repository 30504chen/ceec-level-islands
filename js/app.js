/* ==========================================================================
   Application bootstrap, hash router, vocabulary dialog, global wiring
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;
  var Store = window.CEEC.Store;
  var Vocab = window.CEEC.VocabLoader;
  var Toast = window.CEEC.Toast;
  var UI = window.CEEC.UI;
  var Errors = window.CEEC.Errors;

  var App = {
    overview: null,
    stage: null,
    ready: false
  };

  var saveTimer = null;
  var bootReady = false;

  /* ------------------------------------------------------------------------
     Boot screen
     ------------------------------------------------------------------------ */
  function setBootProgress(value, message) {
    var bar = document.getElementById('boot-bar');
    var track = document.querySelector('.boot-track');
    var status = document.getElementById('boot-status');
    var clamped = U.clamp(Math.round(value), 0, 100);
    if (bar) bar.style.width = clamped + '%';
    if (track) track.setAttribute('aria-valuenow', String(clamped));
    if (status && message) status.textContent = message;
  }

  function finishBoot() {
    if (bootReady) return;
    bootReady = true;
    setBootProgress(100, '群島就緒');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var boot = document.getElementById('boot-screen');
        if (!boot) return;
        boot.classList.add('is-hidden');
        boot.setAttribute('aria-hidden', 'true');
        setTimeout(function () {
          boot.hidden = true;
        }, 780);
      });
    });
  }

  function updateSaveState() {
    var target = document.getElementById('save-state');
    if (!target || target.classList.contains('is-saving')) return;
    target.innerHTML = '<i></i> ' + (Store.isMemoryOnly() ? '僅本次工作階段' : '已同步');
  }

  function flashSaveState() {
    var target = document.getElementById('save-state');
    if (!target) return;
    clearTimeout(saveTimer);
    target.classList.add('is-saving');
    target.innerHTML = '<i></i> 儲存中…';
    saveTimer = setTimeout(function () {
      target.classList.remove('is-saving');
      updateSaveState();
    }, 720);
  }

  /* ------------------------------------------------------------------------
     Routing (Layer 1 Globe -> Layer 2 Theme Hub -> Layer 3 Vocab 3D Islands)
     ------------------------------------------------------------------------ */
  function parseHash() {
    var raw = String(window.location.hash || '').replace(/^#/, '');
    if (!raw || raw === '/' || raw === '/globe') {
      return { screen: 'globe' };
    }
    if (raw === '/hub') {
      return { screen: 'hub' };
    }
    if (raw === '/island/vocab' || raw === 'overview-screen') {
      return { screen: 'overview' };
    }
    if (raw === '/island/grammar') {
      return { screen: 'grammar' };
    }
    if (raw === '/island/topic') {
      return { screen: 'topic' };
    }
    if (raw === '/island/writing') {
      return { screen: 'writing' };
    }
    var match = raw.match(/^\/?level\/([1-6])(?:\/(quiz|library|reading|morphology))?\/?$/i);
    if (match) {
      return {
        screen: 'stage',
        level: Number(match[1]),
        tab: (match[2] || 'quiz').toLowerCase()
      };
    }
    return { screen: 'globe', invalid: true };
  }

  function updateDocumentTitle(route) {
    if (route.screen === 'stage') {
      var level = CONFIG.getLevel(route.level);
      document.title = level ? level.label + ' ' + level.name + ' · 單字島' : '單字島｜Level 1–6';
    } else if (route.screen === 'topic') {
      document.title = '主題島｜大考英文字島';
    } else if (route.screen === 'grammar') {
      document.title = '文法島（現在式・過去式・未來式）｜大考英文字島';
    } else if (route.screen === 'writing') {
      document.title = '寫作島｜大考英文字島';
    } else if (route.screen === 'overview') {
      document.title = '單字島｜Level 1–6 3D 群島';
    } else if (route.screen === 'hub') {
      document.title = '選擇學習島嶼｜大考英文字島';
    } else {
      document.title = '大考英文字島｜3D 地球儀';
    }
  }

  App.navigate = function (hash, replace) {
    var target = hash || '#/';
    if (replace && window.history && typeof window.history.replaceState === 'function') {
      try {
        window.history.replaceState(null, '', target);
        App.handleRoute();
        return;
      } catch (error) {
        /* Fall through to a normal hash navigation. */
      }
    }
    if (window.location.hash === target) {
      App.handleRoute();
      return;
    }
    window.location.hash = target;
  };

  App.openLevel = function (levelId, tab) {
    var id = Number(levelId);
    if (!CONFIG.isValidLevel(id)) return;
    var next = tab === 'library' ? 'library' : (tab === 'reading' ? 'reading' : (tab === 'morphology' ? 'morphology' : 'quiz'));
    App.navigate('#/level/' + id + '/' + next);
  };

  App.goOverview = function () {
    App.navigate('#/island/vocab');
  };

  App.handleRoute = function () {
    if (!App.overview || !App.stage) return;
    var route = parseHash();
    updateDocumentTitle(route);

    if (route.screen === 'globe') {
      if (App.stage.isActive()) App.stage.close();
      App.overview.hide();
      if (App.hub) App.hub.hide();
      if (App.grammar) App.grammar.hide();
      if (App.topic) App.topic.hide();
      hideWriting();
      if (App.globe) App.globe.show();
      return;
    }

    if (route.screen === 'hub') {
      if (App.globe) App.globe.hide();
      if (App.stage.isActive()) App.stage.close();
      App.overview.hide();
      if (App.grammar) App.grammar.hide();
      if (App.topic) App.topic.hide();
      hideWriting();
      if (App.hub) App.hub.show();
      return;
    }

    if (route.screen === 'grammar') {
      if (App.globe) App.globe.hide();
      if (App.hub) App.hub.hide();
      if (App.topic) App.topic.hide();
      if (App.stage.isActive()) App.stage.close();
      App.overview.hide();
      hideWriting();
      if (App.grammar) App.grammar.show();
      return;
    }

    if (route.screen === 'topic') {
      if (App.globe) App.globe.hide();
      if (App.hub) App.hub.hide();
      if (App.grammar) App.grammar.hide();
      if (App.stage.isActive()) App.stage.close();
      App.overview.hide();
      hideWriting();
      if (App.topic) App.topic.show();
      return;
    }

    if (route.screen === 'writing') {
      if (App.globe) App.globe.hide();
      if (App.hub) App.hub.hide();
      if (App.grammar) App.grammar.hide();
      if (App.topic) App.topic.hide();
      if (App.stage.isActive()) App.stage.close();
      App.overview.hide();
      showWriting();
      return;
    }

    if (route.screen === 'stage') {
      if (App.globe) App.globe.hide();
      if (App.hub) App.hub.hide();
      if (App.grammar) App.grammar.hide();
      if (App.topic) App.topic.hide();
      hideWriting();
      App.stage.open(route.level, route.tab);
      App.overview.hide();
      return;
    }

    // route.screen === 'overview' (Layer 3: Vocab Island 3D Level 1-6 Archipelago)
    if (App.globe) App.globe.hide();
    if (App.hub) App.hub.hide();
    if (App.grammar) App.grammar.hide();
    if (App.topic) App.topic.hide();
    hideWriting();
    if (App.stage.isActive()) App.stage.close();
    App.overview.show();
  };

  /* ------------------------------------------------------------------------
     Dialogs & quiz pausing
     ------------------------------------------------------------------------ */
  function anyDialogOpen() {
    return !!document.querySelector('dialog[open]');
  }

  function syncDialogBody() {
    document.body.classList.toggle('is-dialog-open', anyDialogOpen());
  }

  function pauseQuizForDialog() {
    if (App.stage && App.stage.quiz) App.stage.quiz.setActive(false);
  }

  function resumeQuizAfterDialog() {
    if (!anyDialogOpen() && App.stage && App.stage.isActive()) {
      App.stage.quiz.setActive(App.stage.tab === 'quiz');
    }
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') {
        try {
          dialog.showModal();
        } catch (error) {
          dialog.setAttribute('open', '');
        }
      } else {
        dialog.setAttribute('open', '');
      }
    }
    syncDialogBody();
    pauseQuizForDialog();
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      try { dialog.close(); } catch (error) { /* noop */ }
    } else {
      dialog.removeAttribute('open');
    }
    syncDialogBody();
    resumeQuizAfterDialog();
  }

  function handleDialogClosed() {
    syncDialogBody();
    resumeQuizAfterDialog();
  }

  function bindDialogs() {
    var ids = ['vocab-dialog', 'help-dialog', 'error-dialog', 'confirm-dialog'];
    ids.forEach(function (id) {
      var dialog = document.getElementById(id);
      if (!dialog) return;
      dialog.addEventListener('close', handleDialogClosed);
      dialog.addEventListener('cancel', function () {
        setTimeout(handleDialogClosed, 0);
      });
      if (id !== 'confirm-dialog') {
        dialog.addEventListener('click', function (event) {
          if (event.target === dialog) closeDialog(dialog);
        });
      }
    });
    syncDialogBody();
  }

  function openHelpDialog() {
    openDialog(document.getElementById('help-dialog'));
  }

  /* ------------------------------------------------------------------------
     Topic Island × PACE Travel Academy overlay
     ------------------------------------------------------------------------ */
  function openTravelAcademy(stageIndex, embed) {
    var overlay = document.getElementById('travel-overlay');
    var frame = document.getElementById('travel-frame');
    if (!overlay || !frame) return;
    var params = ['v=3'];
    if (typeof stageIndex === 'number' && stageIndex >= 0) params.push('stage=' + (stageIndex + 1));
    if (embed) params.push('embed=1');
    frame.src = 'travel-academy.html?' + params.join('&');
    overlay.hidden = false;
    document.body.classList.add('is-travel-open');
  }

  function closeTravelAcademy() {
    var overlay = document.getElementById('travel-overlay');
    var frame = document.getElementById('travel-frame');
    if (overlay) overlay.hidden = true;
    if (frame) frame.src = 'about:blank';
    document.body.classList.remove('is-travel-open');
  }

  function bindTravelAcademy() {
    var academyBtn = document.getElementById('btn-topic-academy');
    if (academyBtn) academyBtn.addEventListener('click', function () {
      openTravelAcademy(null, false);
    });
    var closeBtn = document.getElementById('btn-travel-close');
    if (closeBtn) closeBtn.addEventListener('click', closeTravelAcademy);
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      var overlay = document.getElementById('travel-overlay');
      if (overlay && !overlay.hidden) closeTravelAcademy();
    });
  }

  /* ------------------------------------------------------------------------
     Writing Island (TravelEase writing studio)
     ------------------------------------------------------------------------ */
  function showWriting() {
    var screen = document.getElementById('writing-screen');
    if (!screen) return;
    var frame = document.getElementById('writing-frame');
    if (frame && !frame.getAttribute('src')) {
      frame.src = frame.dataset.src || 'writing-studio.html';
    }
    screen.classList.remove('is-hidden');
    screen.setAttribute('aria-hidden', 'false');
  }

  function hideWriting() {
    var screen = document.getElementById('writing-screen');
    if (!screen) return;
    screen.classList.add('is-hidden');
    screen.setAttribute('aria-hidden', 'true');
  }

  /* ------------------------------------------------------------------------
     Vocabulary dialog
     ------------------------------------------------------------------------ */
  function setVocabFeedback(message, isError) {
    var box = document.getElementById('vocab-feedback');
    if (!box) return;
    box.hidden = !message;
    box.classList.toggle('is-error', !!isError);
    box.textContent = message || '';
  }

  function updateVocabMeta() {
    var meta = Vocab.getMeta();
    var name = document.getElementById('vocab-source-name');
    var count = document.getElementById('vocab-source-count');
    var updated = document.getElementById('vocab-source-updated');
    var total = meta.total || Vocab.getTotal();

    if (name) name.textContent = meta.name || (meta.isSample ? '內建詞庫' : '外部詞庫');
    if (count) count.textContent = total + ' 個單字';
    if (updated) {
      updated.textContent = meta.importedAt ? '更新 ' + U.formatDateTime(meta.importedAt) : '內建資料';
    }

    ['vocab-count', 'globe-vocab-count', 'hub-vocab-count', 'grammar-vocab-count', 'topic-vocab-count'].forEach(function (bid) { var b = document.getElementById(bid); if (b) b.textContent = String(total); });
  }

  function refreshAfterVocabChange() {
    updateVocabMeta();
    if (App.overview) App.overview.refreshVocabulary();
    if (App.stage) App.stage.reloadVocabulary();
    if (App.stage && App.stage.isActive()) {
      App.stage.quiz.setActive(App.stage.tab === 'quiz');
    }
  }

  function importFeedback(result) {
    var counts = (result.meta && result.meta.counts) || {};
    var levelBits = CONFIG.levels.filter(function (level) {
      return counts[level.id];
    }).map(function (level) {
      return level.label + ' ' + counts[level.id];
    });
    var lines = ['詞庫已更新：' + result.total + ' 個單字。'];
    if (levelBits.length) lines.push(levelBits.join(' · '));
    if (result.externalLevels && result.externalLevels.length) {
      lines.push('本次更新 Level ' + result.externalLevels.join('、') + '；其餘 Level 沿用內建資料。');
    }
    if (result.warnings && result.warnings.length) {
      lines.push('略過 ' + result.warnings.length + ' 筆資料：' + result.warnings.slice(0, 3).join(' / '));
    }
    setVocabFeedback(lines.join('\n'), false);
    Toast.show('已載入 ' + result.total + ' 個單字。', {
      type: 'success',
      title: '詞庫更新完成',
      duration: 3000
    });
  }

  function importFailed(error) {
    var message = (error && error.message) || '詞庫載入失敗。';
    setVocabFeedback(message, true);
    Toast.show(message, { type: 'error', title: '無法載入詞庫', duration: 4200 });
  }

  function importFile(file) {
    if (!file) return;
    setVocabFeedback('正在讀取「' + file.name + '」…', false);
    Vocab.importFile(file).then(function (result) {
      refreshAfterVocabChange();
      importFeedback(result);
    }).catch(importFailed);
  }

  function importURL() {
    var input = document.getElementById('vocab-url');
    var button = document.getElementById('vocab-url-load');
    var url = input ? input.value.trim() : '';
    if (!url) {
      setVocabFeedback('請先輸入詞庫檔案網址。', true);
      if (input) input.focus();
      return;
    }

    if (button) {
      button.disabled = true;
      button.textContent = '載入中…';
    }
    setVocabFeedback('正在從網址載入詞庫…', false);

    Vocab.importURL(url).then(function (result) {
      refreshAfterVocabChange();
      importFeedback(result);
    }).catch(importFailed).then(function () {
      if (button) {
        button.disabled = false;
        button.textContent = '載入';
      }
    });
  }

  function resetVocabulary() {
    UI.confirm({
      kicker: 'VOCABULARY RESET',
      title: '恢復內建詞庫？',
      message: '外部載入的單字會被移除，回到專案內建的完整詞庫。既有學習紀錄會保留；相同單字 id 的進度仍會延續。',
      confirmLabel: '恢復內建',
      cancelLabel: '保留目前詞庫'
    }).then(function (confirmed) {
      if (!confirmed) return;
      Vocab.reset();
      refreshAfterVocabChange();
      setVocabFeedback('已恢復內建詞庫，共 ' + Vocab.getTotal() + ' 個單字。', false);
      Toast.show('已恢復內建詞庫。', { type: 'success', duration: 2600 });
    });
  }

  function resetProgress() {
    UI.confirm({
      kicker: 'PROGRESS RESET',
      title: '清除所有學習紀錄？',
      message: '各 Level 的答題次數、待加強清單、掌握度與快測歷史都會清除。單字庫不會改變，這個動作無法復原。',
      confirmLabel: '清除紀錄',
      cancelLabel: '取消'
    }).then(function (confirmed) {
      if (!confirmed) return;
      Store.resetProgress();
      if (App.stage && App.stage.isActive()) {
        App.stage.setLevel(App.stage.levelId, { forceQuiz: true, forceLibrary: true });
        App.stage.setTab(App.stage.tab, true);
      }
      updateSaveState();
      setVocabFeedback('學習紀錄已清除，詞庫維持不變。', false);
      Toast.show('學習紀錄已清除。', { type: 'info', duration: 2800 });
    });
  }

  function exportProgress() {
    var stamp = new Date().toISOString().slice(0, 10);
    var content = JSON.stringify(Store.exportData(), null, 2);
    var ok = U.download('ceec-archipelago-progress-' + stamp + '.json', content, 'application/json;charset=utf-8');
    Toast.show(ok ? '學習紀錄已匯出為 JSON。' : '瀏覽器阻擋了下載，請稍後再試。', {
      type: ok ? 'success' : 'warn',
      duration: 2800
    });
  }

  function downloadTemplate() {
    var ok = Vocab.downloadTemplate();
    Toast.show(ok ? '已下載 JSON 範本。' : '瀏覽器阻擋了下載，請稍後再試。', {
      type: ok ? 'success' : 'warn',
      duration: 2600
    });
  }

  function bindVocabDialog() {
    var fileInput = document.getElementById('vocab-file');
    var dropzone = document.getElementById('vocab-drop');
    var urlLoad = document.getElementById('vocab-url-load');
    var urlInput = document.getElementById('vocab-url');

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (file) importFile(file);
        fileInput.value = '';
      });
    }

    if (dropzone) {
      ['dragenter', 'dragover'].forEach(function (type) {
        dropzone.addEventListener(type, function (event) {
          event.preventDefault();
          event.stopPropagation();
          dropzone.classList.add('is-dragging');
        });
      });
      ['dragleave', 'dragend'].forEach(function (type) {
        dropzone.addEventListener(type, function () {
          dropzone.classList.remove('is-dragging');
        });
      });
      dropzone.addEventListener('drop', function (event) {
        event.preventDefault();
        event.stopPropagation();
        dropzone.classList.remove('is-dragging');
        var file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
        if (file) importFile(file);
      });
    }

    if (urlLoad) urlLoad.addEventListener('click', importURL);
    if (urlInput) {
      urlInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          importURL();
        }
      });
    }

    var template = document.getElementById('download-sample');
    if (template) template.addEventListener('click', downloadTemplate);

    var resetVocab = document.getElementById('reset-vocab');
    if (resetVocab) resetVocab.addEventListener('click', resetVocabulary);

    var reset = document.getElementById('reset-progress');
    if (reset) reset.addEventListener('click', resetProgress);

    var exportBtn = document.getElementById('export-progress');
    if (exportBtn) exportBtn.addEventListener('click', exportProgress);
  }

  function openVocabDialog() {
    updateVocabMeta();
    setVocabFeedback('', false);
    openDialog(document.getElementById('vocab-dialog'));
  }

  /* ------------------------------------------------------------------------
     Store subscriptions
     ------------------------------------------------------------------------ */
  function refreshEverything() {
    if (App.overview) App.overview.update();
    if (App.stage) App.stage.refresh();
    if (window.CEEC.Review) window.CEEC.Review.refreshBadge();
    if (window.CEEC.Wordbook) window.CEEC.Wordbook.refreshBadge();
    flashSaveState();
  }

  function bindStore() {
    Store.on('change', refreshEverything);
    Store.on('reset', updateSaveState);
    updateSaveState();
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  App.init = function () {
    try {
      Errors.bind();
      setBootProgress(16, '正在載入學習紀錄…');
      Store.init();

      if (!Vocab || typeof Vocab.getTotal !== 'function' || Vocab.getTotal() <= 0) {
        throw new Error('詞庫初始化失敗，沒有可用的單字。');
      }
      setBootProgress(38, '正在啟動 3D 地球儀與主題島嶼…');

      App.globe = new window.CEEC.GlobeScene({
        onEnterHub: function () {
          App.navigate('#/hub');
        }
      });
      App.globe.init();

      var enterHubBtn = document.getElementById('btn-enter-hub');
      if (enterHubBtn) enterHubBtn.addEventListener('click', function () {
        if (App.globe) App.globe.enterHub();
        else App.navigate('#/hub');
      });
      var globeHelpBtn = document.getElementById('btn-globe-help');
      if (globeHelpBtn) globeHelpBtn.addEventListener('click', openHelpDialog);
      var globeVocabBtn = document.getElementById('btn-globe-vocab');
      if (globeVocabBtn) globeVocabBtn.addEventListener('click', openVocabDialog);

      App.hub = new window.CEEC.HubScene({
        onSelectIsland: function (islandId) {
          if (islandId === 'vocab') {
            App.navigate('#/island/vocab');
          } else if (islandId === 'grammar') {
            App.navigate('#/island/grammar');
          } else if (islandId === 'topic') {
            App.navigate('#/island/topic');
          } else if (islandId === 'writing') {
            App.navigate('#/island/writing');
          }
        }
      });

      App.grammar = new window.CEEC.GrammarScene();
      App.grammar.init();

      var grammarBackHub = document.getElementById('btn-grammar-back-hub');
      if (grammarBackHub) grammarBackHub.addEventListener('click', function () {
        App.navigate('#/hub');
      });
      var grammarVocab = document.getElementById('btn-grammar-vocab');
      if (grammarVocab) grammarVocab.addEventListener('click', openVocabDialog);

      App.topic = new window.CEEC.TopicScene({
        onOpenStage: function (stageIndex) {
          openTravelAcademy(stageIndex, true);
        }
      });
      App.topic.init();

      var topicBackHub = document.getElementById('btn-topic-back-hub');
      if (topicBackHub) topicBackHub.addEventListener('click', function () {
        App.navigate('#/hub');
      });
      var writingBackHub = document.getElementById('btn-writing-back-hub');
      if (writingBackHub) writingBackHub.addEventListener('click', function () {
        App.navigate('#/hub');
      });
      var topicVocab = document.getElementById('btn-topic-vocab');
      if (topicVocab) topicVocab.addEventListener('click', openVocabDialog);
      App.hub.init();

      var backGlobeBtn = document.getElementById('btn-back-globe');
      if (backGlobeBtn) backGlobeBtn.addEventListener('click', function () {
        App.navigate('#/');
      });
      var hubVocabBtn = document.getElementById('btn-hub-vocab');
      if (hubVocabBtn) hubVocabBtn.addEventListener('click', openVocabDialog);
      var backHubBtn = document.getElementById('btn-back-hub');
      if (backHubBtn) backHubBtn.addEventListener('click', function () {
        App.navigate('#/hub');
      });

      App.overview = new window.CEEC.Overview({
        onSelectLevel: function (levelId) {
          App.openLevel(levelId, 'quiz');
        },
        onOpenHelp: openHelpDialog,
        onOpenVocab: openVocabDialog
      });

      setBootProgress(56, '正在點亮群島…');
      App.overview.init();

      setBootProgress(76, '正在鋪設 2.5D 關卡…');
      App.stage = new window.CEEC.Stage({
        onClose: function () {
          App.goOverview();
        },
        onOpenVocab: openVocabDialog,
        onTabChange: function (tab, levelId) {
          var next = tab === 'library' ? 'library' : (tab === 'reading' ? 'reading' : (tab === 'morphology' ? 'morphology' : 'quiz'));
          App.navigate('#/level/' + levelId + '/' + next);
        },
        onLevelChange: function (levelId) {
          var tab = App.stage && (App.stage.tab === 'library' || App.stage.tab === 'reading' || App.stage.tab === 'morphology') ? App.stage.tab : 'quiz';
          App.navigate('#/level/' + levelId + '/' + tab);
        }
      });
      App.stage.init();

      if (window.CEEC.Review) window.CEEC.Review.init();
      if (window.CEEC.Wordbook) window.CEEC.Wordbook.init();

      var reviewBtn = document.getElementById('btn-review');
      if (reviewBtn) reviewBtn.addEventListener('click', function () {
        if (window.CEEC.Review) window.CEEC.Review.open();
      });
      var wordbookBtn = document.getElementById('btn-wordbook');
      if (wordbookBtn) wordbookBtn.addEventListener('click', function () {
        if (window.CEEC.Wordbook) window.CEEC.Wordbook.open();
      });

      bindDialogs();
      bindVocabDialog();
      bindTravelAcademy();
      bindStore();
      updateVocabMeta();

      window.addEventListener('hashchange', function () {
        App.handleRoute();
      });

      setBootProgress(92, '正在同步學習進度…');
      App.handleRoute();
      App.ready = true;
      finishBoot();
    } catch (error) {
      if (Errors) {
        Errors.fatal(error, 'app.init');
      }
      finishBoot();
    }
  };

  window.CEEC.App = App;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', App.init);
  } else {
    App.init();
  }
}());
