/* Fungsi murni bersama untuk popup dan background extension Ringkas.
   Format UMD ringan: di browser menjadi globalThis.RingkasLib,
   di Node (untuk tes) juga mengisi module.exports bila tersedia. */
(function (global) {
  'use strict';

  var PUBLIC_DOMAIN = 'rks.biz.id';
  var API_ENDPOINT = 'https://' + PUBLIC_DOMAIN + '/api/shorten';
  var WEBSITE_URL = 'https://' + PUBLIC_DOMAIN + '/';

  var RESERVED_CODES = new Set([
    'api',
    'favicon.ico',
    'favicon.svg',
    'logo-ringkas-lockup.png',
    'robots.txt',
    'sitemap.xml',
  ]);
  var CODE_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;

  function isHttpUrl(value) {
    try {
      var parsed = new URL(String(value == null ? '' : value).trim());
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }

  /* Hanya URL http/https yang boleh diringkas (menolak chrome://, edge://, about:, dll). */
  function isShortenableUrl(value) {
    return isHttpUrl(value);
  }

  function isValidClientUrl(value) {
    return isHttpUrl(value);
  }

  function isValidClientAlias(code) {
    return CODE_PATTERN.test(code) && !RESERVED_CODES.has(String(code).toLowerCase());
  }

  /* Pesan error mengikuti src/lib/links.ts pada website. */
  function validateUrl(raw) {
    var url = String(raw == null ? '' : raw).trim();
    if (!url) return 'Tempel tautan yang ingin diringkas terlebih dahulu.';
    if (!isValidClientUrl(url)) {
      return 'Masukkan alamat URL lengkap yang diawali https:// atau http://.';
    }
    return null;
  }

  function validateAlias(raw) {
    var alias = String(raw == null ? '' : raw).trim();
    if (!alias) return null;
    if (!isValidClientAlias(alias)) {
      return 'Alias harus berisi 3-32 karakter berupa huruf, angka, tanda hubung (-), atau garis bawah (_), dan bukan kata sistem.';
    }
    return null;
  }

  function validateShortenInput(urlRaw, customCodeRaw) {
    var urlError = validateUrl(urlRaw);
    if (urlError) return urlError;
    return validateAlias(customCodeRaw == null ? '' : customCodeRaw);
  }

  function formatDisplay(input) {
    return String(input == null ? '' : input)
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/\/+$/, '');
  }

  function formatFull(input) {
    var value = String(input == null ? '' : input).trim();
    return /^https?:\/\//i.test(value) ? value.replace(/\/+$/, '') : 'https://' + value.replace(/\/+$/, '');
  }

  function displayFromCode(code) {
    return PUBLIC_DOMAIN + '/' + String(code == null ? '' : code).trim().replace(/^\/+/, '');
  }

  function fullFromCode(code) {
    return 'https://' + displayFromCode(code);
  }

  function extractCode(input) {
    var display = formatDisplay(input);
    var slash = display.lastIndexOf('/');
    return slash >= 0 ? display.slice(slash + 1) : display;
  }

  function buildPayload(url, customCode) {
    var payload = { url: String(url == null ? '' : url).trim() };
    var alias = String(customCode == null ? '' : customCode).trim();
    if (alias) payload.customCode = alias;
    return payload;
  }

  function buildShortenRequest(url, customCode) {
    return {
      endpoint: API_ENDPOINT,
      options: {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload(url, customCode)),
      },
    };
  }

  function fallbackErrorForStatus(status) {
    if (status === 400) return 'Permintaan tidak valid. Periksa tautanmu lalu coba lagi.';
    if (status === 409) return 'Alias sudah dipakai. Pilih alias lain.';
    if (status === 429) return 'Batas laju tercapai. Tunggu sebentar lalu coba lagi.';
    return 'Gagal meringkas tautan. Coba lagi sebentar lagi.';
  }

  function parseApiResponse(status, data) {
    var body = data && typeof data === 'object' ? data : {};
    if (status >= 200 && status < 300 && body.ok && body.code) {
      var full = body.shortUrl ? formatFull(body.shortUrl) : fullFromCode(body.code);
      return {
        ok: true,
        code: String(body.code),
        originalUrl: body.originalUrl ? String(body.originalUrl) : '',
        shortUrl: full,
        display: formatDisplay(full),
        full: full,
      };
    }
    var serverError = typeof body.error === 'string' && body.error.trim() ? body.error : '';
    return { ok: false, error: serverError || fallbackErrorForStatus(status), status: status };
  }

  async function shortenWithFetch(fetchFn, url, customCode) {
    var doFetch = fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
    if (!doFetch) {
      return { ok: false, error: 'Tidak dapat terhubung ke server Ringkas. Periksa koneksi internetmu.' };
    }
    var request = buildShortenRequest(url, customCode);
    var response;
    try {
      response = await doFetch(request.endpoint, request.options);
    } catch (e) {
      return { ok: false, error: 'Tidak dapat terhubung ke server Ringkas. Periksa koneksi internetmu.' };
    }
    var data = null;
    try {
      data = await response.json();
    } catch (e) {
      data = null;
    }
    var status = typeof response.status === 'number' ? response.status : response.ok ? 200 : 500;
    return parseApiResponse(status, data);
  }

  var api = {
    PUBLIC_DOMAIN: PUBLIC_DOMAIN,
    API_ENDPOINT: API_ENDPOINT,
    WEBSITE_URL: WEBSITE_URL,
    RESERVED_CODES: Array.from(RESERVED_CODES),
    isHttpUrl: isHttpUrl,
    isShortenableUrl: isShortenableUrl,
    isValidClientUrl: isValidClientUrl,
    isValidClientAlias: isValidClientAlias,
    validateUrl: validateUrl,
    validateAlias: validateAlias,
    validateShortenInput: validateShortenInput,
    formatDisplay: formatDisplay,
    formatFull: formatFull,
    formatDisplayShortUrl: formatDisplay,
    formatFullShortUrl: formatFull,
    displayFromCode: displayFromCode,
    fullFromCode: fullFromCode,
    extractCode: extractCode,
    buildPayload: buildPayload,
    buildShortenRequest: buildShortenRequest,
    parseApiResponse: parseApiResponse,
    shortenWithFetch: shortenWithFetch,
  };

  global.RingkasLib = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(globalThis);
