![Banner](./banner.svg)

# †eightmanのお部屋† (`web`)

eightman999（Furin Lab）の個人サイト用リポジトリです。90〜2000 年代の日本語テキストサイト風デザイン（HTML 4.01 / CSS）と、Web Audio API で動作する音楽プログラミング言語 **Uzume** のブラウザ実行環境を含みます。

## 主な内容

- **メインサイト**: HoI4 / Minecraft MOD、プログラミング記事、日記、リンク集、おみくじ、名言集、BBS など
- **Uzume（ウズメ）**: 楽譜をコードで記述してブラウザ上で演奏・編集する音楽コンパイラ（`uzume.js` / `uzume_ui.js` / `uzume_player.html`）。言語仕様の参考は [README_uzume.md](README_uzume.md)（※同ファイルは Python 版向けの記述を含みます）
- **カスタムエラーページ**: `301.html` / `400.html`〜`418.html` / `500.html` / `510.html`

## ファイル構成（抜粋）

| パス | 内容 |
| --- | --- |
| `index.html` / `home.css` / `styles.css` | トップページと共通スタイル |
| `navigation.js` / `script.js` | ナビゲーション・共通スクリプト |
| `works.html` / `blog.html` / `news.html` / `docs.html` | 制作物・記事・更新履歴・資料 |
| `library.html` / `library_r18.html` / `poem.html` / `quotes.html` | ライブラリ・詩・名言（`quotes.js`） |
| `omikuji.html` / `omikuji_script.js` | おみくじ |
| `bbs.html` / `bbs_form.html` / `link.html` / `sitemap.html` | 掲示板・リンク（`link.js`）・サイトマップ |
| `demo.html` / `secret.html` | デモ・隠しページ（`secret.js`） |
| `uzume_player.html` / `uzume.js` / `uzume_ui.js` / `test_uzume.js` | Uzume プレイヤー・コンパイラ本体・テスト |
| `assets/` / `vendor/` | 画像等の静的アセット・外部ライブラリ |

## ローカル確認

ビルド手順は不要です。リポジトリルートで静的サーバーを起動してブラウザから開いてください。

```bash
git clone https://github.com/eightman999/web.git
cd web
python3 -m http.server 8000
```

`http://localhost:8000/` でトップページ、`http://localhost:8000/uzume_player.html` で Uzume プレイヤーを確認できます。

## Author / Sponsor

eightman999 / Furin Lab — [GitHub Sponsors](https://github.com/sponsors/eightman999)
