/* Popup Ringkas: isi dari tab aktif / pending menu konteks, panggil API,
   tampilkan hasil tanpa https (persis website), simpan riwayat lokal. */
(function () {
  'use strict';

  var lib = globalThis.RingkasLib;
  var HISTORY_KEY = 'historyItems';
  var PENDING_KEY = 'pendingUrl';
  var SETTINGS_KEY = lib.SETTINGS_KEY;
  var HISTORY_MAX = 8;

  var form = document.getElementById('shortenForm');
  var urlInput = document.getElementById('urlInput');
  var tabNote = document.getElementById('tabNote');
  var useAlias = document.getElementById('useAlias');
  var aliasRow = document.getElementById('aliasRow');
  var aliasInput = document.getElementById('aliasInput');
  var shortenButton = document.getElementById('shortenButton');
  var message = document.getElementById('message');
  var autoCopyToggle = document.getElementById('autoCopyToggle');
  var autoShortenToggle = document.getElementById('autoShortenToggle');
  var resultPanel = document.getElementById('resultPanel');
  var resultText = document.getElementById('resultText');
  var resultNote = document.getElementById('resultNote');
  var copyDisplayButton = document.getElementById('copyDisplayButton');
  var copyFullButton = document.getElementById('copyFullButton');
  var openButton = document.getElementById('openButton');
  var historyList = document.getElementById('historyList');
  var historyEmpty = document.getElementById('historyEmpty');
  var clearHistoryButton = document.getElementById('clearHistoryButton');

  var currentResult = null;
  var toastTimer = null;
  var settings = { autoCopy: true, autoShorten: false };
  var inFlight = false;

  function showMessage(text) {
    if (!text) {
      message.hidden = true;
      message.textContent = '';
      return;
    }
    message.textContent = text;
    message.hidden = false;
  }

  function showTransient(text) {
    showMessage(text);
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      showMessage('');
    }, 2600);
  }

  function storageGet(keys) {
    return new Promise(function (resolve) {
      try {
        chrome.storage.local.get(keys, function (items) {
          void chrome.runtime.lastError;
          resolve(items || {});
        });
      } catch (e) {
        resolve({});
      }
    });
  }

  function storageSet(values) {
    return new Promise(function (resolve) {
      try {
        chrome.storage.local.set(values, function () {
          void chrome.runtime.lastError;
          resolve();
        });
      } catch (e) {
        resolve();
      }
    });
  }

  function storageRemove(key) {
    return new Promise(function (resolve) {
      try {
        chrome.storage.local.remove(key, function () {
          void chrome.runtime.lastError;
          resolve();
        });
      } catch (e) {
        resolve();
      }
    });
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return text;
      } catch (e) {
        // Fallback ke execCommand bila fokus popup hilang saat request async selesai.
      }
    }
    var area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var copied = false;
    try {
      copied = document.execCommand('copy');
    } finally {
      area.remove();
    }
    if (!copied) throw new Error('penyalinan ditolak browser');
    return text;
  }

  async function handleCopy(text, label) {
    try {
      await copyText(text);
      showTransient('Tersalin: ' + text + label);
    } catch (e) {
      showMessage('Tidak bisa menyalin otomatis. Salin manual teksnya ya.');
    }
  }

  function openFull(fullUrl) {
    if (chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url: fullUrl });
    } else {
      window.open(fullUrl, '_blank');
    }
  }

  function sanitizeHistory(items) {
    if (!Array.isArray(items)) return [];
    return items
      .filter(function (item) {
        return item && typeof item.code === 'string' && item.code;
      })
      .slice(0, HISTORY_MAX)
      .map(function (item) {
        return {
          code: item.code,
          shortUrl: item.shortUrl ? lib.formatFull(item.shortUrl) : lib.fullFromCode(item.code),
          originalUrl: typeof item.originalUrl === 'string' ? item.originalUrl : '',
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
        };
      });
  }

  async function loadHistory() {
    var stored = await storageGet(HISTORY_KEY);
    return sanitizeHistory(stored[HISTORY_KEY]);
  }

  async function saveHistory(items) {
    await storageSet({ historyItems: items.slice(0, HISTORY_MAX) });
  }

  async function addToHistory(result) {
    var items = await loadHistory();
    var entry = {
      code: result.code,
      shortUrl: result.full,
      originalUrl: result.originalUrl || urlInput.value.trim(),
      createdAt: new Date().toISOString(),
    };
    var deduped = items.filter(function (item) {
      return item.code !== entry.code;
    });
    var next = [entry].concat(deduped).slice(0, HISTORY_MAX);
    await saveHistory(next);
    return next;
  }

  async function removeFromHistory(code) {
    var items = await loadHistory();
    await saveHistory(
      items.filter(function (item) {
        return item.code !== code;
      }),
    );
    await renderHistory();
  }

  function makeButton(label, className, onClick) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    if (className) btn.className = className;
    btn.addEventListener('click', onClick);
    return btn;
  }

  async function renderHistory() {
    var items = await loadHistory();
    historyList.textContent = '';
    historyEmpty.hidden = items.length > 0;
    clearHistoryButton.hidden = items.length === 0;

    items.forEach(function (item) {
      var display = lib.formatDisplay(item.shortUrl);
      var full = lib.formatFull(item.shortUrl);
      var li = document.createElement('li');

      var shortEl = document.createElement('div');
      shortEl.className = 'item-short';
      shortEl.textContent = display;

      var actions = document.createElement('div');
      actions.className = 'item-actions';
      actions.appendChild(
        makeButton('Salin', '', function () {
          handleCopy(display, '');
        }),
      );
      actions.appendChild(
        makeButton(
          'Lengkap',
          'secondary',
          function () {
            handleCopy(full, '');
          },
        ),
      );
      actions.appendChild(
        makeButton('Buka', 'secondary', function () {
          openFull(full);
        }),
      );
      actions.appendChild(
        makeButton('Hapus', 'ghost', function () {
          removeFromHistory(item.code);
        }),
      );

      li.appendChild(shortEl);
      if (item.originalUrl) {
        var originalEl = document.createElement('div');
        originalEl.className = 'item-original';
        originalEl.textContent = item.originalUrl;
        li.appendChild(originalEl);
      }
      li.appendChild(actions);
      historyList.appendChild(li);
    });
  }

  function showResult(result, fromHistory) {
    currentResult = result;
    resultText.textContent = result.display;
    resultNote.hidden = !fromHistory;
    resultPanel.hidden = false;
  }

  function clearResult() {
    currentResult = null;
    resultPanel.hidden = true;
    resultText.textContent = '';
    resultNote.hidden = true;
  }

  async function initFromTabOrPending() {
    var stored = await storageGet(PENDING_KEY);
    var pending = stored[PENDING_KEY];
    if (pending && lib.isShortenableUrl(pending)) {
      urlInput.value = pending;
      await storageRemove(PENDING_KEY);
      return true;
    }
    if (pending) await storageRemove(PENDING_KEY);

    try {
      var tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      var active = tabs && tabs[0];
      if (active && lib.isShortenableUrl(active.url)) {
        urlInput.value = active.url;
      } else {
        tabNote.textContent = 'Tab aktif ini bukan halaman web (mis. halaman pengaturan browser), jadi tidak bisa diringkas otomatis. Tempel tautanmu secara manual ya.';
        tabNote.hidden = false;
      }
    } catch (e) {
      tabNote.textContent = 'Tidak bisa membaca tab aktif. Tempel tautanmu secara manual ya.';
      tabNote.hidden = false;
    }
    return false;
  }

  useAlias.addEventListener('change', function () {
    aliasRow.hidden = !useAlias.checked;
    if (useAlias.checked) aliasInput.focus();
  });

  async function saveSettings() {
    var toSave = {};
    toSave[SETTINGS_KEY] = settings;
    await storageSet(toSave);
  }

  autoCopyToggle.addEventListener('change', async function () {
    settings = { autoCopy: autoCopyToggle.checked, autoShorten: settings.autoShorten };
    await saveSettings();
    showTransient(settings.autoCopy ? 'Salin otomatis aktif.' : 'Salin otomatis nonaktif.');
  });

  if (autoShortenToggle) {
    autoShortenToggle.addEventListener('change', async function () {
      settings = { autoCopy: settings.autoCopy, autoShorten: autoShortenToggle.checked };
      await saveSettings();
      showTransient(
        settings.autoShorten ? 'Ringkas otomatis saat popup dibuka aktif.' : 'Ringkas otomatis nonaktif.',
      );
    });
  }

  /* Ketikan pengguna (event 'input' hanya dari edit manual, bukan set
     programatis saat load) menyingkirkan hasil lama agar tidak tertukar. */
  urlInput.addEventListener('input', function () {
    if (currentResult) clearResult();
    if (!inFlight) showMessage('');
  });

  async function loadSettings() {
    var stored = await storageGet(SETTINGS_KEY);
    settings = lib.parseSettings(stored[SETTINGS_KEY]);
    autoCopyToggle.checked = settings.autoCopy;
    if (autoShortenToggle) autoShortenToggle.checked = settings.autoShorten;
  }

  copyDisplayButton.addEventListener('click', function () {
    if (currentResult) handleCopy(currentResult.display, '');
  });
  copyFullButton.addEventListener('click', function () {
    if (currentResult) handleCopy(currentResult.full, '');
  });
  openButton.addEventListener('click', function () {
    if (currentResult) openFull(currentResult.full);
  });

  clearHistoryButton.addEventListener('click', async function () {
    await saveHistory([]);
    await renderHistory();
    showTransient('Riwayat dibersihkan.');
  });

  function setBusy(busy) {
    shortenButton.disabled = busy;
    shortenButton.textContent = busy ? 'Meringkas...' : 'Ringkas';
  }

  async function maybeAutoCopy(result) {
    if (!settings.autoCopy) return;
    try {
      await copyText(result.display);
      showTransient('Tersalin: ' + result.display);
    } catch (e) {
      // Jangan mengaku tersalin: hasil tetap tampil dengan tombol Salin manual.
      showMessage('Tautan berhasil diringkas, tapi salin otomatis ditolak browser. Pakai tombol Salin ya.');
    }
  }

  /* Satu jalur untuk auto-flow saat popup dibuka dan klik Ringkas manual.
     Guard inFlight mencegah request ganda bila Ringkas diklik berulang.
     Cache riwayat hanya dipakai tanpa alias pilihan pengguna. */
  async function performShorten(options) {
    var alias = (options && options.alias) || '';
    if (inFlight) return null;
    clearResult();
    showMessage('');

    var validationError = lib.validateShortenInput(urlInput.value, alias);
    if (validationError) {
      showMessage(validationError);
      return null;
    }

    inFlight = true;
    setBusy(true);
    if (options && options.fromAuto) showMessage('Meringkas...');
    try {
      if (!alias) {
        var history = await loadHistory();
        var cached = lib.findHistoryByUrl(history, urlInput.value);
        if (cached) {
          var cachedResult = {
            ok: true,
            code: cached.code,
            originalUrl: cached.originalUrl || '',
            shortUrl: lib.formatFull(cached.shortUrl),
            display: lib.formatDisplay(cached.shortUrl),
            full: lib.formatFull(cached.shortUrl),
          };
          showResult(cachedResult, true);
          showMessage('');
          await maybeAutoCopy(cachedResult);
          return cachedResult;
        }
      }

      var result = await lib.shortenWithFetch(fetch, urlInput.value, alias);
      if (!result.ok) {
        showMessage(result.error);
        return null;
      }
      showResult(result, false);
      showMessage('');
      await addToHistory(result);
      await renderHistory();
      await maybeAutoCopy(result);
      return result;
    } finally {
      inFlight = false;
      setBusy(false);
    }
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (inFlight) return;
    var alias = useAlias.checked ? aliasInput.value : '';
    await performShorten({ alias: alias, fromAuto: false });
  });

  (async function init() {
    await loadSettings();
    var openedFromPending = await initFromTabOrPending();
    await renderHistory();
    urlInput.focus();
    if ((openedFromPending || settings.autoShorten) && lib.isShortenableUrl(urlInput.value)) {
      // Hanya ringkas otomatis bila dibuka dari menu konteks atau pengguna mengaktifkan setting.
      await performShorten({ alias: '', fromAuto: true });
    } else if (urlInput.value) {
      urlInput.select();
    }
  })();
})();
