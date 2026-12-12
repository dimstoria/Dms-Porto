/* Background extension Ringkas: menu konteks untuk meringkas halaman/link.
   URL tujuan disimpan sebagai pending, lalu popup dibuka; bila popup tidak
   bisa dibuka programatis, pengguna diarahkan ke website Ringkas. */
(function () {
  'use strict';

  if (typeof importScripts === 'function') {
    try {
      importScripts('lib.js');
    } catch (e) {
      // Lib bersifat opsional di sini; cek http/https punya fallback sendiri.
    }
  }

  var LIB = globalThis.RingkasLib || null;
  var MENU_PAGE = 'ringkas-halaman';
  var MENU_LINK = 'ringkas-link';
  var PENDING_KEY = 'pendingUrl';
  var FALLBACK_URL = 'https://rks.biz.id/';

  function isShortenable(value) {
    if (LIB && LIB.isShortenableUrl) return LIB.isShortenableUrl(value);
    try {
      var parsed = new URL(value);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }

  function createMenus() {
    if (!chrome.contextMenus || !chrome.contextMenus.create) return;
    // removeAll dulu agar tidak dobel saat service worker restart / update.
    try {
      chrome.contextMenus.removeAll(function () {
        void chrome.runtime.lastError;
        chrome.contextMenus.create({
          id: MENU_PAGE,
          title: 'Ringkas halaman ini',
          contexts: ['page'],
        });
        chrome.contextMenus.create({
          id: MENU_LINK,
          title: 'Ringkas link ini',
          contexts: ['link'],
        });
      });
    } catch (e) {
      // Abaikan: menu akan dibuat lagi pada event install berikutnya.
    }
  }

  chrome.runtime.onInstalled.addListener(createMenus);
  createMenus();

  function openFallback() {
    // Pending dibersihkan karena tab website tidak membaca storage extension;
    // membiarkannya bisa membuat popup berikutnya terisi URL basi.
    chrome.storage.local.remove(PENDING_KEY, function () {
      void chrome.runtime.lastError;
    });
    if (chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url: FALLBACK_URL });
    }
  }

  async function openPopupOrFallback() {
    try {
      if (chrome.action && chrome.action.openPopup) {
        await chrome.action.openPopup();
        return;
      }
      throw new Error('openPopup tidak tersedia');
    } catch (e) {
      openFallback();
    }
  }

  if (chrome.contextMenus && chrome.contextMenus.onClicked) {
    chrome.contextMenus.onClicked.addListener(function (info) {
      var target = info.menuItemId === MENU_LINK ? info.linkUrl : info.pageUrl;
      if (!target || !isShortenable(target)) return;
      chrome.storage.local.set({ pendingUrl: target }, function () {
        void chrome.runtime.lastError;
        openPopupOrFallback();
      });
    });
  }
})();
