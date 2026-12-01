/* Hueday Service Worker: アプリシェルのみをキャッシュする。
 * 地図データ（munis/prefs/world、roads/、roadz/、rail.json、stations.json、タイル等）は
 * ここではキャッシュしない。それらは index.html のオフライン地図ダウンロードが
 * "hueday-offline" キャッシュに保存し、このSWは読み出しだけ行う。
 * シェルを更新したら SHELL_VERSION を上げること（上げないと古いシェルが使われ続ける）。 */
const SHELL_VERSION = "v3";
const SHELL_PREFIX = "hueday-shell-";
const SHELL_CACHE = SHELL_PREFIX + SHELL_VERSION;
const SHELL_FILES = [
  "./",
  "index.html",
  "lib.js",
  "i18n.js",
  "manifest.json",
  "favicon.png",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "vendor/basemaps.js",
  "vendor/maplibre-gl.css",
  "vendor/maplibre-gl.js",
  "vendor/pmtiles.js",
  "vendor/supabase.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(SHELL_CACHE)
      .then((c) => c.addAll(SHELL_FILES.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  // 自分のシェルキャッシュの古い版だけ消す（"hueday-offline" などには触れない）
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith(SHELL_PREFIX) && k !== SHELL_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 外部（Supabase・タイル・MapKit等）は素通し
  // オフライン地図の保存処理は cache:"reload" で取り直すので、キャッシュを返さない
  if (req.cache === "reload" || req.cache === "no-store") return;

  const nav = req.mode === "navigate";
  e.respondWith(
    caches.match(req, { ignoreSearch: nav }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch((err) => {
        if (nav) return caches.match("index.html").then((r) => r || Promise.reject(err));
        throw err;
      });
    })
  );
});
