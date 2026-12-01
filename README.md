# Hueday

地図に写真を残して、旅と思い出を記録するアプリ（PWA）。
行った場所の市区町村が色づく地図に、写真・コメントを投稿して友達やグループと共有できます。

- 公開ドメイン: https://hueday.net
- 地図タイル配信: https://map.hueday.net （Cloudflare R2 バケット `hueday-map`）

## 構成

| ファイル | 役割 |
|---|---|
| `index.html` | アプリ本体（画面・処理・規約/ポリシー/ライセンスの埋め込み写しを含む） |
| `lib.js` | 写真処理などの共通ライブラリ（exifr を含む） |
| `i18n.js` | 多言語（英・韓・中）の翻訳辞書。日本語の原文がキー |
| `manifest.json` / `sw.js` | PWA の設定と Service Worker（アプリシェルのキャッシュ） |
| `privacy.html` / `terms.html` / `licenses.html` | プライバシーポリシー / 利用規約 / ライセンス表記（単体ページ） |
| `vendor/` | MapLibre GL JS、PMTiles、Protomaps Basemaps、Supabase JS |
| `munis.json` / `prefs.json` / `world.json` ほか | 地図の塗り分け用データ |
| `r2-cors.json` | R2 バケットに設定する CORS の内容（ダッシュボードでバケットに適用する） |
| `icon-*.png` / `favicon.png` | アプリアイコン |

## 仕組み

- フロントエンドは静的ファイルのみ（サーバー不要）。GitHub Pages で公開し、カスタムドメイン `hueday.net` を使う
- 地図タイル（japan.pmtiles）は Cloudflare R2 から Range リクエストで取得
- アカウント・投稿データは Supabase（認証・DB・ストレージ）。行単位のアクセス制御（RLS）は Supabase 側で管理しており、このリポジトリには含まれない
- AI 機能は Anthropic の API を Supabase 経由で利用

## ローカルで動かす

```sh
python3 -m http.server 8797
# http://localhost:8797 を開く
```

開発者モード（DEVMODE）は localhost でのみ有効になる。

## リリース時の注意

- `index.html` などアプリシェルを変更したら、`sw.js` の `SHELL_VERSION` を上げること（上げないと利用者に古い画面が出続ける）
- 規約・ポリシー・ライセンスは `index.html` 内の写しと単体ページ（privacy.html 等）の両方を直すこと（片方だけ直すと表示が食い違う）
- 地図タイルを差し替えたら R2 バケット `hueday-map` にアップロードし直す
- CORS を変える場合は `r2-cors.json` を直し、Cloudflare ダッシュボードでバケットにも適用する
