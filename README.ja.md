<div align="center">

# KomaRig

**AI による 2D イラスト自動パーツ分解・リアルタイムリギング＆物理演算ワークベンチ**<br />
*AI-Powered 2D Character Layer Decomposition, Real-Time Rigging & Physics Workbench*

[简体中文](./README.md) · [English](./README.en.md) · **日本語**

[![Live Demo](https://img.shields.io/badge/Live_Demo-koma.vibeshell.ai-F38020?logo=cloudflare&logoColor=white)](https://koma.vibeshell.ai)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini](https://img.shields.io/badge/Model-Gemini_Nano_Banana_3-4285F4?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E.svg)](./LICENSE)

**オンラインデモ（Live Demo）**：[https://koma.vibeshell.ai](https://koma.vibeshell.ai) ｜ **デモ動画（Demo Video）**：['薔薇のゴシック少女'のダイナミックな動きを見る（MP4）](https://file.vibeshell.ai/f/permanent/2wgS0a7.mp4) ｜ **姉妹プロジェクト**：[Mawari · 360° 3D キャラクタースタジオ](https://mawari.vibeshell.ai/?from=koma&slot=readme)

<br />

![KomaRig メインスタジオ](./docs/screenshots/hero-studio.png)

</div>

---

## 概要

**KomaRig**（日本のアニメーション用語「コマ（*koma*）」とリギング（*Rig*）に由来）は、二次元イラストやバーチャルアバターの制作者に向けたオープンソースの Web ワークベンチです。

静止した 2D キャラクターイラストをアップロードするか、プロンプトから透明背景の立ち絵を直接生成するだけで、**Gemini Nano Banana 3** がピクセル単位で位置を合わせた RGBA レイヤー（髪、ツインテール、顔のベース、白目・瞳、閉眼・口形の差分、眉、体など）へ自動分解します。ブラウザ上でリアルタイムのメッシュ変形とバネ物理エンジンによって動かし、構造化されたリグ付きアセットパッケージをワンクリックで書き出せます。

> **API キー不要で体験可能**：Nano Banana 3 で精密に分解した 12 層の透明 RGBA サンプルモデル**「ゴシックツインテール少女」**と、ローカル輪郭高速分解エンジンを内蔵。開いただけで、3 軸の頭部追跡、ツインテールのバネ物理、表情・口形差分、メッシュアンカーのキャリブレーションをすぐに試せます。

---

## VibeShell キャラクター制作スイート

同じ 2D 正面立ち絵と 1 つの [VibeShell API キー](https://vibeshell.ai/relay/)（残高共通）で、2 つのオープンソース工房をまとめて活用できます：

| プロジェクト | 役割 | 主な機能 | リンク |
| :--- | :--- | :--- | :--- |
| **KomaRig**（このリポジトリ） | 2D 動くアバター | AI パーツ分解、リアルタイム Live2D 風リギング、物理演算＆会話 | [koma.vibeshell.ai](https://koma.vibeshell.ai) |
| **Mawari** | 360° 3D フィギュア蔵館 | 360° 回転フィギュア生成、アクリル展示＆単一 HTML 書き出し | [GitHub](https://github.com/haskaomni/mawari) · [mawari.vibeshell.ai](https://mawari.vibeshell.ai/?from=koma&slot=readme) |

---

## 主な機能

* **AI キャラクター生成とインテリジェントなパーツ分解**
  * 立ち絵のローカルアップロード、ドラッグ＆ドロップ、クリップボードからの貼り付け（`Ctrl+V` / `⌘V`）、またはプロンプトからの透明背景キャラクター生成に対応。
  * 3 つの分解モードを提供：
    1. **Nano Banana 3 ネイティブ多層分解**（推奨・高速）：後ろ髪、体、顔、前髪、閉眼・開口の差分を自動分離。
    2. **Nano Banana 3 精密全パーツ逐層分解**（高精度・11 層）：1:1 のピクセルアライメントを保ち、隠れた領域を自動補完。
    3. **ローカル輪郭高速分解**（API キー不要）：フロントエンドのみでキャラクターの輪郭と首の位置を素早く認識し、基本的な物理揺れを適用。
* **リアルタイム 2.5D メッシュ変形と物理演算ステージ**
  * 頭部の 3 軸回転（`AngleX / AngleY / AngleZ`）、視線追跡、自動まばたき、自然な呼吸、マウスドラッグへの追従、クリックによるジャンプと跳ね返り。
  * バネ物理エンジン（ツインテール・長い髪の慣性、そよ風による揺らぎ、胴体の重心と揺れ）。
  * **通常 / ツンデレ / 照れ / まばたき / 驚き / おやすみ**などの表情プリセットと、**うなずき / 首かしげ / 会話 / そよ風 / ジャンプ**のモーションプリセットを内蔵。
  * 4 種類のプロ仕様キャンバス背景をワンクリックで切り替え：**ウォーム画用紙**、**透明チェッカーボード**、**OBS グリーンバック**、**インクダークステージ**。
* **視覚的なアンカーキャリブレーションとレイヤー管理**
  * 各パーツの変形メッシュ（メッシュワイヤーフレーム）をリアルタイム表示。レイヤーにホバーすると対応するメッシュをハイライト。
  * 両目、頭の中心、口、首のピボット、左右の髪の生え際、胸の物理ポイントを対話的にドラッグして調整。
  * パーツごとの表示・非表示、深度・レイヤー順の確認、AI による個別パーツの指向的な再描画・修復に対応。
* **ローカル履歴と標準アセットパッケージのインポート／エクスポート**
  * ブラウザの IndexedDB に履歴を永続保存。アップロードした元画像と分解・インポートしたキャラクターは自動保存され、**ページ更新後に自動復元**。ワンクリック切り替え、検索、インラインでの名前変更、削除に対応。
  * キャラクター単体の `.zip` アセットパッケージ（`rig.model.json` + `source.png` + すべての透明 RGBA PNG パーツ）の書き出し、および**全履歴のバックアップ**（`komarig_history_*.zip`）の一括書き出しに対応。
  * 上部の**「インポート」**ボタン、または `.zip` アセットパッケージ・履歴一括バックアップのドラッグ＆ドロップで素早くインポートし、履歴へ自動登録。

---

## 画面プレビュー＆デモ動画

> **デモ動画（994×1080・30fps・11.9 秒）**：['薔薇のゴシック少女'による 3 軸のダイナミックな動き、表情の組み合わせ、ジャンプ、髪の物理演算を見る](https://file.vibeshell.ai/f/permanent/2wgS0a7.mp4)

<table>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/mesh-calibration.png" alt="メッシュ変形とアンカーキャリブレーション" />
      <p align="center"><b>リアルタイムメッシュ変形と視覚的なアンカーキャリブレーション</b></p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/ink-stage.png" alt="インクダークステージと表情プリセット" />
      <p align="center"><b>インクダークステージ背景・照れ表情とパラメータインスペクター</b></p>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <img src="./docs/screenshots/ai-creator.png" alt="AI キャラクター生成・パーツ分解ワークショップ" />
      <p align="center"><b>AI キャラクター生成＆3 モード自動分解ワークショップ</b></p>
    </td>
  </tr>
</table>

---

## クイックスタート

### 動作環境

* Node.js `>= 20`
* npm `>= 10`

### 1. リポジトリをクローンして依存関係をインストール

```bash
git clone https://github.com/haskaomni/koma-rig.git
cd koma-rig
npm install
```

### 2. 環境変数を設定（任意）

Web ページ右上の**「API 設定」**ダイアログでキーを直接入力するか、`.env` を使ってサーバー側で一元設定できます。

```bash
cp .env.example .env
```

必要に応じて `.env` を編集：

```env
# プロバイダー：relay（VibeShell / OpenAI 互換 API の中継サービス）または google（Google 公式 Gemini API）
API_PROVIDER=relay

# オプション 1：VibeShell（デフォルト、OpenAI 互換 API 中継）
API_BASE_URL=https://vibeshell.ai/v1
RELAY_API_KEY=your_vibeshell_api_key

# オプション 2：Google 公式 Gemini API（https://aistudio.google.com/apikey）
GEMINI_API_KEY=your_gemini_api_key

# 任意：画像モデルとビジョンモデルの ID をカスタマイズ
IMAGE_MODEL=
# ビジョンモデル（アンカー認識）の呼び出しに失敗すると、deepseek/deepseek-v4.1-flash-1017 へ自動フォールバック。
# 中継サービスがサポートしないモデル ID（一部の google/… テキストモデルなど）を指定しても分解は中断されません。
VISION_MODEL=

# サーバーポート（開発時は Vite がデフォルトで 3001 へプロキシ、本番時は PORT を使用）
PORT=3001

# 上流の同時実行制御：中継サービスには同時画像タスク数の上限があり、超過すると 429 を返します
# 同時に実行する上流画像リクエストの上限（ハード上限は 2、引き下げのみ可能）
UPSTREAM_MAX_CONCURRENCY=2
# 429 / 5xx / 一時的なネットワーク障害時の最大リトライ回数
UPSTREAM_MAX_ATTEMPTS=5
# リトライのバックオフ基準値（ミリ秒、試行ごとに倍増＋ジッター、1 回の上限は 30 秒）
UPSTREAM_RETRY_BASE_MS=2000
```

### 3. 開発サーバーを起動

```bash
npm run dev
```

起動後、フロントエンドの開発用 URL（デフォルト：`http://localhost:5173`）にアクセスします。バックエンド API は `http://localhost:3001` で動作します。

### 4. ビルドして本番実行（Node.js）

```bash
npm run build
npm start
```

本番モードでは、Express が `dist/` の静的ファイルを直接配信し、`/api/*` エンドポイントをマウントします。`--port 9000` または環境変数 `PORT` でポートを指定できます。

> 分解時には複数の画像タスクを中継サービスへ同時に送信します。上流には通常、同時実行数の制限があり（超過時は 429 / `concurrency limit`）、
> そのためサーバー側でセマフォを使い、**処理中のリクエストを 2 件以内**に制限します（`UPSTREAM_MAX_CONCURRENCY`、ハード上限 2）。
> 429 / 5xx / 一時的なネットワーク障害時には指数バックオフで自動リトライします。個別レイヤーが失敗しても、そのレイヤーをスキップするだけで分解全体は中断されません。

### 5. Cloudflare Workers へワンコマンドでデプロイ

**Cloudflare Workers + Static Assets** アダプター（[`worker/index.ts`](./worker/index.ts) + [`wrangler.jsonc`](./wrangler.jsonc)）を内蔵：
* 静的アセットとプリセットモデルは Cloudflare のエッジ CDN が直接配信するため、コールドスタートがなく、Worker の呼び出しクォータも消費しません。
* `/api/*` エンドポイント（`/api/decompose` の SSE ストリーミングを含む）は Workers 上で動作し、`server/nanoBanana.ts` のコアロジックを再利用します。
* デフォルトは **BYOK（Bring Your Own Key）**モード。ユーザーが Web ページ右上の「API 設定」で各自のキーを入力できるため、共有キーをサーバー側で公開する必要がありません。

```bash
# Cloudflare にログイン（または CLOUDFLARE_API_TOKEN と CLOUDFLARE_ACCOUNT_ID を設定）
npx wrangler login

# フロントエンドをビルドして Cloudflare Workers へデプロイ
npm run deploy:cf

# （任意）サーバー側のデフォルトキーを設定：
npx wrangler secret put RELAY_API_KEY
# または
npx wrangler secret put GEMINI_API_KEY
```

---

## アセットパッケージのインポート／エクスポート形式

右上の**「エクスポート」**をクリックすると、`<キャラクター名>_parts.zip` が生成されます。**「インポート」**をクリックするか、`.zip` を履歴ドロワーへドラッグ＆ドロップすると、そのまま復元できます（履歴一括バックアップ `komarig_history_*.zip` にも対応）。

```text
<avatar_name>_parts.zip
├── rig.model.json          # KomaRig リグ記述ファイル（schema: komarig/v1）
├── source.png              # 透明背景の元キャラクター立ち絵
└── parts/
    ├── 14_twin_tail_l.png  # zIndex の番号順に並んだ透明 RGBA パーツレイヤー
    ├── 15_twin_tail_r.png
    ├── 25_body.png
    ├── 40_head_base.png
    └── ...
```

`rig.model.json` には、キャンバスサイズ、顔と物理アンカーの座標（`landmarks`）、各パーツの `zIndex`、`depth`、`pivot`、`followHead`、`physicsWeight`、`meshCols` / `meshRows` などのメタデータが含まれます。二次開発や他の 2D レンダリングパイプラインへの組み込みが容易です。

> **外部プレーヤーとの互換性**：書き出した `komarig/v1` アセットパッケージ（または `public/presets/` のレイヤー構成ディレクトリ）は、オープンソース WebGL2 プレーヤー [LivLiv Player](https://github.com/livliv-dev/player) の[オンラインインポートページ](https://livliv-dev.github.io/player/example/import.html)（`@livliv-dev/player/import`、Apache-2.0）へ直接ドラッグ＆ドロップできます。再生、音声・テキストとのリップシンク、MediaPipe フェイストラッキング、対話的な顔の調整、標準 `.livliv` ファイルへの書き出しが可能です。

---

## プロジェクト構成

```text
koma-rig/
├── docs/screenshots/          # README 用スクリーンショット
├── public/presets/gothic/     # 内蔵「ゴシックツインテール少女」Nano Banana 3 による 12 層の精密分解済み素材
├── public/presets/cyber/      # 内蔵「サイバー銀髪少女」10 層の精密分解済み素材
├── public/presets/rose/       # 内蔵「薔薇のゴシック少女」12 層の精密分解済み素材（README のデモキャラクター）
├── server/
│   ├── index.ts               # Node.js Express API サーバー（ローカル開発・セルフホスト用）
│   └── nanoBanana.ts          # Gemini 公式 SDK と VibeShell / OpenAI 互換中継のアダプター
├── worker/
│   └── index.ts               # Cloudflare Workers エッジ API エントリーポイント（SSE ストリーミング分解を含む）
├── wrangler.jsonc             # Cloudflare Workers + Static Assets デプロイ設定
├── src/
│   ├── components/
│   │   ├── Live2DStage.tsx    # 対話型 WebGL リギングステージとドラッグ式アンカーキャリブレーション
│   │   ├── PartsLayerRail.tsx # 左側のパーツレイヤースタック（表示切替、ハイライト、個別再描画）
│   │   ├── ParamSidebar.tsx   # 右側のリグ・表情・物理パラメータインスペクター
│   │   ├── HistoryDrawer.tsx  # ローカル履歴ドロワーと一括インポート・エクスポート管理
│   │   ├── CreatorModal.tsx   # AI 立ち絵生成と 3 モード分解ウィザード
│   │   └── ApiSettingsModal.tsx # マルチプロバイダー API 設定・接続テストダイアログ
│   ├── engine/
│   │   ├── live2dRenderer.ts  # リアルタイム 2.5D WebGL 細分割メッシュ変形レンダラー
│   │   ├── physics.ts         # 髪・胴体のバネ物理、呼吸・まばたきの駆動
│   │   ├── localDecomposer.ts # API キー不要のローカル輪郭高速分解エンジン
│   │   ├── presets.ts         # 表情・モーション・プロンプトのプリセット
│   │   ├── defaultPreset.ts   # 内蔵プリセットキャラクターの登録とデフォルトデモモデル
│   │   └── rosePreset.ts      # 「薔薇のゴシック少女」12 層モデル、アンカー、物理パラメータ
│   ├── services/
│   │   ├── api.ts             # フロントエンド API クライアントとローカルマルチプロバイダー設定管理
│   │   └── historyStorage.ts  # IndexedDB によるキャラクター履歴とアップロード元画像の永続化
│   ├── types/rig.ts           # コア型定義
│   └── utils/
│       ├── rigArchive.ts      # キャラクター単体・履歴バックアップの ZIP/JSON インポーター／エクスポーター
│       └── exporter.ts        # 互換性のためのエクスポートエントリーポイント
├── .env.example
├── index.html
├── package.json
└── vite.config.ts
```

---

## 技術スタック

* **フロントエンド**：React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Lucide Icons · JSZip
* **レンダリング・物理演算**：HTML5 Canvas 2D の三角形分割メッシュ変形 + バネ・ダンパー物理エンジン
* **バックエンド**：Express 5 · Server-Sent Events（SSE）· `@google/genai`

---

## ライセンスと免責事項

* 本プロジェクトは [MIT License](./LICENSE) のもとでオープンソースとして公開されています。
* *Live2D* は Live2D Inc. の登録商標です。KomaRig は独立したオープンソースの 2D パーツ分解・Live2D 風リアルタイムリギングワークベンチであり、Live2D Inc. とは一切関係ありません。
